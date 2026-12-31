import asyncio
import base64
import hashlib
import http.cookiejar
import json
import os
import re
import shutil
import ssl
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from html import unescape

import decky

RPC_URL = "http://127.0.0.1:9091/transmission/rpc"
TIMEOUT = 5

# ─── SkTorrent (vyhledávání a stahování .torrentů) ───────────────────────────
SKTORRENT_BASE = "https://sktorrent.eu/torrent"
SKTORRENT_UA = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/126.0 Safari/537.36"
)
SKTORRENT_TIMEOUT = 15

SK_CATEGORIES = [
    {"id": 0, "name": "Vše"},
    # Nejoblíbenější kategorie jsou první, zbytek následuje abecedně podle webu.
    {"id": 1, "name": "Filmy CZ/SK dabing"},
    {"id": 16, "name": "Seriály"},
    {"id": 2, "name": "Hudba"},
    {"id": 3, "name": "3D filmy"},
    {"id": 5, "name": "Filmy animované"},
    {"id": 9, "name": "xXx"},
    {"id": 14, "name": "Filmy kamera"},
    {"id": 15, "name": "Filmy s titulky"},
    {"id": 17, "name": "Dokumenty"},
    {"id": 18, "name": "Hry na Windows"},
    {"id": 19, "name": "HD filmy"},
    {"id": 20, "name": "Filmy DVD"},
    {"id": 21, "name": "Programy"},
    {"id": 22, "name": "Hudba DJ's Mix"},
    {"id": 23, "name": "Knihy a časopisy"},
    {"id": 24, "name": "Mluvené slovo"},
    {"id": 25, "name": "Ostatní"},
    {"id": 26, "name": "Hudební videa"},
    {"id": 27, "name": "Mobil, PDA"},
    {"id": 28, "name": "Blu-ray filmy"},
    {"id": 29, "name": "3D Blu-ray filmy"},
    {"id": 30, "name": "Hry na konzole"},
    {"id": 31, "name": "Filmy bez titulků"},
    {"id": 37, "name": "Hry na Linux"},
    {"id": 42, "name": "TV pořad"},
    {"id": 43, "name": "UHD filmy"},
    {"id": 44, "name": "Sport"},
    {"id": 45, "name": "Soundtrack"},
    {"id": 59, "name": "Hry na Mac"},
    {"id": 60, "name": "xXx hry (18+)"},
    {"id": 62, "name": "SkTSocial"},
    {"id": 63, "name": "VR hry"},
]

_SK_CA_FILES = (
    "/etc/ssl/certs/ca-certificates.crt",
    "/etc/ssl/cert.pem",
    "/etc/pki/tls/certs/ca-bundle.crt",
)


def _sk_ssl_context() -> ssl.SSLContext:
    """Použij systémové CA certifikáty.

    Python uvnitř Decky Loaderu je zabalený v PyInstalleru a jeho OpenSSL
    nemusí najít systémový trust store (na Steam Decku pak selže ověření
    certifikátu Let's Encrypt). Explicitní cesta to spolehlivě obejde.
    """
    for path in _SK_CA_FILES:
        if os.path.isfile(path):
            try:
                return ssl.create_default_context(cafile=path)
            except Exception:
                pass
    return ssl.create_default_context()


_sk_jar = http.cookiejar.CookieJar()
_sk_opener = urllib.request.build_opener(
    urllib.request.HTTPCookieProcessor(_sk_jar),
    urllib.request.HTTPSHandler(context=_sk_ssl_context()),
)
_sk_lock = threading.RLock()
_sk_user: str | None = None


def _settings_path() -> str:
    base = os.environ.get("DECKY_PLUGIN_SETTINGS_DIR")
    if not base:
        base = getattr(decky, "DECKY_PLUGIN_SETTINGS_DIR", None)
    if not base:
        # Záloha pro běh mimo Decky: na Decku jako root nechceme psát do /root.
        home = os.environ.get("DECKY_USER_HOME")
        if not home:
            if os.path.isdir("/home/deck") and os.geteuid() == 0:
                home = "/home/deck"
            else:
                home = os.path.expanduser("~")
        base = os.path.join(home, "homebrew", "settings", "DeckTorrent")
    os.makedirs(base, exist_ok=True)
    return os.path.join(base, "settings.json")


def _load_settings() -> dict:
    try:
        with open(_settings_path(), encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def _save_settings(data: dict) -> None:
    path = _settings_path()
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    try:
        os.chmod(tmp, 0o600)
    except OSError:
        pass
    os.replace(tmp, path)


# ─── Sledování skutečné doby seedování bez stahování ─────────────────────────

SEED_IDLE_WARN_SECONDS = 24 * 60 * 60
# Max. prodleva mezi dvěma pohledy hlídky, která se ještě započítá. Delší
# mezeru (spánek nebo vypnutí Decku) nepočítáme – čas mimo běh se nemá počítat.
SEED_WATCH_MAX_GAP = 90.0
# Jak často ukládat průběžný stav na disk (mimo okamžitého uložení při resetu).
SEED_WATCH_SAVE_INTERVAL = 60.0


def _seed_watch_path() -> str:
    return os.path.join(os.path.dirname(_settings_path()), "seed_watch.json")


def _load_seed_watch() -> dict:
    try:
        with open(_seed_watch_path(), encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError):
        return {}
    if not isinstance(data, dict):
        return {}
    states: dict[str, dict] = {}
    for key, val in data.items():
        if not isinstance(key, str) or not isinstance(val, dict):
            continue
        try:
            idle = max(float(val.get("idleSeconds", 0) or 0), 0.0)
        except (TypeError, ValueError):
            idle = 0.0
        try:
            uploaded = max(int(val.get("uploadedEver", 0) or 0), 0)
        except (TypeError, ValueError):
            uploaded = 0
        states[key] = {"idleSeconds": idle, "uploadedEver": uploaded}
    return states


def _save_seed_watch(states: dict) -> None:
    try:
        path = _seed_watch_path()
        tmp = path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(states, f, indent=2, sort_keys=True)
        try:
            os.chmod(tmp, 0o600)
        except OSError:
            pass
        os.replace(tmp, path)
    except OSError as e:
        decky.logger.warning(f"Nepodařilo se uložit stav seedování: {e}")


def _sk_request(
    url: str,
    data: bytes | None = None,
    headers: dict | None = None,
    timeout: int = SKTORRENT_TIMEOUT,
) -> tuple[bytes, str]:
    req = urllib.request.Request(url, data=data, method="POST" if data is not None else "GET")
    req.add_header("User-Agent", SKTORRENT_UA)
    req.add_header("Accept", "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")
    req.add_header("Accept-Language", "cs,sk;q=0.9,en;q=0.8")
    for key, value in (headers or {}).items():
        req.add_header(key, value)
    with _sk_opener.open(req, timeout=timeout) as resp:
        return resp.read(), resp.geturl()


def _sk_login_locked(username: str, password: str) -> bool:
    global _sk_user
    _sk_jar.clear()
    _sk_user = None
    payload = urllib.parse.urlencode({"uid": username, "pwd": password}).encode()
    try:
        body, _ = _sk_request(SKTORRENT_BASE + "/login.php", data=payload)
    except Exception as e:
        decky.logger.warning(f"SkTorrent přihlášení selhalo: {e}")
        return False
    text = body.decode("utf-8", "replace")
    # Po úspěšném přihlášení zmizí přihlašovací formulář s polem hesla.
    if 'name="pwd"' in text.lower():
        _sk_jar.clear()
        return False
    _sk_user = username
    return True


def _sk_ensure_login_locked() -> tuple[bool, str]:
    settings = _load_settings()
    user = str(settings.get("sktorrent_username", "") or "").strip()
    pwd = str(settings.get("sktorrent_password", "") or "")
    if not user or not pwd:
        return False, "not_configured"
    if _sk_user == user:
        return True, ""
    if _sk_login_locked(user, pwd):
        return True, ""
    return False, "login_failed"


_TAG_RE = re.compile(r"<[^>]+>")
_WS_RE = re.compile(r"\s+")
_DETAILS_RE = re.compile(
    r'<a\s+[^>]*href\s*=\s*["\']?([^"\'\s>]*details\.php\?[^"\'\s>]+)["\']?[^>]*>(.*?)</a>',
    re.I | re.S,
)


def _clean_html(value: str) -> str:
    return _WS_RE.sub(" ", unescape(_TAG_RE.sub(" ", value))).strip()


def _parse_sk_list(page_html: str) -> list[dict]:
    results: list[dict] = []
    seen: set[str] = set()
    blocks = re.findall(
        r'<td[^>]*class\s*=\s*["\']?lista[^>]*>.*?</td>', page_html, re.I | re.S
    )
    for block in blocks:
        if "details.php" not in block:
            continue
        am = _DETAILS_RE.search(block)
        if not am:
            continue
        href = unescape(am.group(1)).replace("&amp;", "&")
        if "details.php?" not in href:
            continue
        params = urllib.parse.parse_qs(href.split("details.php?", 1)[1])
        tid = (params.get("id") or [""])[0]
        detail_name = (params.get("name") or [""])[0]
        if not tid or tid in seen or not re.fullmatch(r"[0-9A-Za-z]{8,64}", tid):
            continue
        title = _clean_html(am.group(2)) or detail_name or tid
        cm = re.search(
            r'href\s*=\s*["\']?[^"\'\s>]*torrents_v2\.php\?category=(\d+)[^>]*>(.*?)</a>',
            block,
            re.I | re.S,
        )
        category = _clean_html(cm.group(2)) if cm else ""
        category_id = int(cm.group(1)) if cm else 0
        sm = re.search(r"Velkost\s*([^<|]+)", block, re.I)
        size = _clean_html(sm.group(1)) if sm else ""
        dm = re.search(r"Pridany\s*([^<]+)", block, re.I)
        date = _clean_html(dm.group(1)) if dm else ""
        seeds_m = re.search(r"Odosielaju\s*:\s*(\d+)", block, re.I)
        leech_m = re.search(r"Stahuju\s*:\s*(\d+)", block, re.I)
        query = {"id": tid}
        if detail_name:
            query["name"] = detail_name
        results.append({
            "id": tid,
            "name": title,
            "detail": "details.php?" + urllib.parse.urlencode(query),
            "category": category,
            "categoryId": category_id,
            "size": size,
            "date": date,
            "seeds": int(seeds_m.group(1)) if seeds_m else 0,
            "leeches": int(leech_m.group(1)) if leech_m else 0,
        })
        seen.add(tid)
    return results


def _sk_page_links(page_html: str) -> set[int]:
    pages: set[int] = set()
    for href in re.findall(r'href\s*=\s*["\']([^"\']+)["\']', page_html, re.I):
        if "torrents_v2.php" not in href:
            continue
        m = re.search(r"[?&;]page=(\d+)", href)
        if m:
            pages.add(int(m.group(1)))
    return pages


def _sk_search_blocking(query: str, category: int, page: int) -> dict:
    with _sk_lock:
        params = {
            "active": "0",
            "search": query,
            "category": str(category),
            "order": "data",
            "by": "DESC",
        }
        if page > 0:
            params["page"] = str(page)
        url = SKTORRENT_BASE + "/torrents_v2.php?" + urllib.parse.urlencode(params)
        try:
            body, _ = _sk_request(url)
        except Exception as e:
            decky.logger.warning(f"SkTorrent vyhledávání selhalo: {e}")
            return {"ok": False, "error": "network_error"}
        text = body.decode("utf-8", "replace")
        pages = _sk_page_links(text)
        return {
            "ok": True,
            "results": _parse_sk_list(text),
            "page": page,
            "hasPrev": page > 0,
            "hasNext": (page + 1) in pages,
        }


_META_RE = re.compile(r"<meta\b[^>]*>", re.I | re.S)
_ATTR_RE = re.compile(
    r'([A-Za-z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s>]+))'
)
_IMG_RE = re.compile(r"<img\b[^>]*>", re.I | re.S)


def _tag_attrs(tag: str) -> dict[str, str]:
    attrs: dict[str, str] = {}
    for m in _ATTR_RE.finditer(tag):
        value = m.group(2) if m.group(2) is not None else (
            m.group(3) if m.group(3) is not None else m.group(4)
        )
        attrs[m.group(1).lower()] = unescape(value or "")
    return attrs


def _sk_extract_preview_url(page_html: str, base_url: str) -> str | None:
    """Najde na stránce detailu hlavní náhledový obrázek (plakát)."""
    candidates: list[str] = []
    for tag in _META_RE.findall(page_html):
        attrs = _tag_attrs(tag)
        key = (
            attrs.get("property") or attrs.get("itemprop") or attrs.get("name") or ""
        ).lower()
        content = attrs.get("content", "").strip()
        if not content:
            continue
        if key in ("og:image", "og:image:secure_url", "twitter:image"):
            candidates.append(content)
    for tag in _IMG_RE.findall(page_html):
        attrs = _tag_attrs(tag)
        if attrs.get("itemprop", "").lower() == "image":
            src = attrs.get("src", "").strip()
            if src:
                candidates.append(src)
    for candidate in candidates:
        url = urllib.parse.urljoin(base_url, candidate.strip())
        if url.startswith("https://") or url.startswith("http://"):
            return url
    return None


def _image_mime(data: bytes) -> str:
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data[:6] in (b"GIF87a", b"GIF89a"):
        return "image/gif"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return ""


def _sk_preview_blocking(detail: str) -> dict:
    if (
        not detail.startswith("details.php?")
        or len(detail) > 800
        or any(ch.isspace() for ch in detail)
    ):
        return {"ok": False, "error": "bad_request"}
    details_url = SKTORRENT_BASE + "/" + detail
    with _sk_lock:
        try:
            body, _ = _sk_request(details_url)
        except Exception as e:
            decky.logger.warning(f"SkTorrent – náhled: stránka detailu selhala: {e}")
            return {"ok": False, "error": "network_error"}
        html_text = body.decode("utf-8", "replace")
        image_url = _sk_extract_preview_url(html_text, details_url)
        if not image_url:
            return {"ok": False, "error": "no_preview"}
        try:
            data, _ = _sk_request(
                image_url,
                headers={
                    "Referer": details_url,
                    "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
                },
            )
        except Exception as e:
            decky.logger.warning(f"SkTorrent – stažení náhledu selhalo: {e}")
            return {"ok": False, "error": "preview_failed"}
    if not data or len(data) > 12 * 1024 * 1024:
        return {"ok": False, "error": "no_preview"}
    mime = _image_mime(data)
    if not mime:
        return {"ok": False, "error": "no_preview"}
    # Náhled se předává jako data URL, aby ho webview nemusel stahovat z cizí domény.
    return {
        "ok": True,
        "dataUrl": f"data:{mime};base64,{base64.b64encode(data).decode('ascii')}",
    }


def _looks_like_torrent(data: bytes) -> bool:
    return data.lstrip()[:1] == b"d" and b"4:info" in data[:500000]


# ─── Bencode a výběr souborů z torrentu ─────────────────────────────────────

class _BencodeError(ValueError):
    pass


class _BDecoder:
    def __init__(self, data: bytes):
        self.data = data
        self.i = 0
        self.info_span: tuple[int, int] | None = None

    def decode(self, depth: int = 0):
        if depth > 64:
            raise _BencodeError("too deep")
        data = self.data
        if self.i >= len(data):
            raise _BencodeError("eof")
        c = data[self.i:self.i + 1]
        if c == b"i":
            end = data.find(b"e", self.i + 1)
            if end < 0:
                raise _BencodeError("unterminated int")
            try:
                val = int(data[self.i + 1:end])
            except ValueError as e:
                raise _BencodeError("bad int") from e
            self.i = end + 1
            return val
        if c == b"l":
            self.i += 1
            out = []
            while data[self.i:self.i + 1] != b"e":
                if self.i >= len(data):
                    raise _BencodeError("unterminated list")
                out.append(self.decode(depth + 1))
            self.i += 1
            return out
        if c == b"d":
            self.i += 1
            out: dict[bytes, object] = {}
            while data[self.i:self.i + 1] != b"e":
                if self.i >= len(data):
                    raise _BencodeError("unterminated dict")
                key = self.decode(depth + 1)
                if not isinstance(key, bytes):
                    raise _BencodeError("non-bytes key")
                start = self.i
                value = self.decode(depth + 1)
                if depth == 0 and key == b"info":
                    self.info_span = (start, self.i)
                out[key] = value
            self.i += 1
            return out
        if c.isdigit():
            colon = data.find(b":", self.i)
            if colon < 0:
                raise _BencodeError("bad string")
            try:
                length = int(data[self.i:colon])
            except ValueError as e:
                raise _BencodeError("bad length") from e
            start = colon + 1
            end = start + length
            if length < 0 or end > len(data):
                raise _BencodeError("short string")
            self.i = end
            return data[start:end]
        raise _BencodeError("unknown token")


def _parse_torrent_meta(data: bytes) -> dict | None:
    """Vrátí název, seznam souborů a info hash z .torrent souboru."""
    try:
        dec = _BDecoder(data)
        top = dec.decode()
    except _BencodeError:
        return None
    if not isinstance(top, dict):
        return None
    info = top.get(b"info")
    if not isinstance(info, dict) or dec.info_span is None:
        return None
    raw_name = info.get(b"name")
    name = raw_name.decode("utf-8", "replace") if isinstance(raw_name, bytes) else "torrent"
    files: list[dict] = []
    raw_files = info.get(b"files")
    if isinstance(raw_files, list):
        for idx, item in enumerate(raw_files):
            if not isinstance(item, dict):
                continue
            length = item.get(b"length")
            if not isinstance(length, int) or length < 0:
                length = 0
            raw_path = item.get(b"path")
            parts: list[str] = []
            if isinstance(raw_path, list):
                parts = [
                    p.decode("utf-8", "replace") if isinstance(p, bytes) else str(p)
                    for p in raw_path
                ]
            path = "/".join([p for p in parts if p]) or f"file-{idx + 1}"
            files.append({"index": idx, "name": path, "size": length})
    elif isinstance(info.get(b"length"), int):
        length = max(int(info[b"length"]), 0)
        files.append({"index": 0, "name": name, "size": length})
    if not files:
        return None
    return {
        "name": name,
        "files": files,
        "totalSize": sum(f["size"] for f in files),
        "infoHash": hashlib.sha1(dec.data[dec.info_span[0]:dec.info_span[1]]).hexdigest(),
    }


# Cache stažených .torrentů: nejdřív se načte seznam souborů, pak se přidává.
_SK_TORRENT_TTL = 30 * 60
_SK_TORRENT_CACHE_MAX = 8
_sk_torrent_cache: dict[str, tuple[float, bytes]] = {}


def _sk_get_torrent_cached(detail: str) -> dict:
    now = time.time()
    with _sk_lock:
        item = _sk_torrent_cache.get(detail)
        if item and now - item[0] < _SK_TORRENT_TTL:
            return {"ok": True, "data": item[1]}
    res = _sk_download_blocking(detail)
    if res.get("ok"):
        with _sk_lock:
            for key, (ts, _) in list(_sk_torrent_cache.items()):
                if now - ts >= _SK_TORRENT_TTL:
                    _sk_torrent_cache.pop(key, None)
            while len(_sk_torrent_cache) >= _SK_TORRENT_CACHE_MAX:
                oldest = min(_sk_torrent_cache, key=lambda k: _sk_torrent_cache[k][0])
                _sk_torrent_cache.pop(oldest, None)
            _sk_torrent_cache[detail] = (now, res["data"])
    return res


def _deck_home() -> str:
    home = os.environ.get("DECKY_USER_HOME")
    if home:
        return os.path.abspath(os.path.expanduser(home))
    if os.path.isdir("/home/deck"):
        return "/home/deck"
    return os.path.expanduser("~")


def _sk_expand_path(path: str, home: str) -> str:
    path = (path or "").strip()
    if not path:
        return os.path.join(home, "Downloads")
    if path == "~":
        return home
    if path.startswith("~/"):
        return os.path.join(home, path[2:])
    if not os.path.isabs(path):
        return os.path.abspath(os.path.join(home, path))
    return path


def _sk_destinations() -> dict[str, str]:
    home = _deck_home()
    default_dir = ""
    res = _rpc_blocking("session-get")
    if res.get("ok"):
        args = res["data"].get("arguments") or {}
        default_dir = str(args.get("download-dir") or "")
    default_dir = _sk_expand_path(default_dir, home)
    return {
        "downloads": default_dir,
        "videos": os.path.join(home, "Videos"),
        "music": os.path.join(home, "Music"),
    }


_VIDEO_CATEGORY_IDS = {
    1, 3, 5, 14, 15, 16, 17, 19, 20, 26, 28, 29, 31, 42, 43, 44,
}
_MUSIC_CATEGORY_IDS = {2, 22, 24, 45}
_VIDEO_EXTS = {
    ".mkv", ".mp4", ".avi", ".mov", ".wmv", ".m4v", ".ts", ".webm",
    ".mpg", ".mpeg", ".flv", ".iso",
}


def _sk_suggest_dest(category_id: int, files: list[dict]) -> str:
    if category_id in _VIDEO_CATEGORY_IDS:
        return "videos"
    if category_id in _MUSIC_CATEGORY_IDS:
        return "music"
    if category_id == 0 and files:
        if any(os.path.splitext(f["name"])[1].lower() in _VIDEO_EXTS for f in files):
            return "videos"
    return "downloads"


def _ensure_download_dir(path: str) -> bool:
    try:
        existed = os.path.isdir(path)
        os.makedirs(path, exist_ok=True)
        if not existed and os.geteuid() == 0:
            try:
                st = os.stat(_deck_home())
                os.chown(path, st.st_uid, st.st_gid)
            except OSError:
                pass
        return True
    except OSError as e:
        decky.logger.warning(f"Nepodařilo se vytvořit složku {path}: {e}")
        return False


def _dest_mode_for_path(path: str, dirs: dict[str, str]) -> str:
    norm = os.path.normpath(path)
    for mode, candidate in dirs.items():
        if os.path.normpath(candidate) == norm:
            return mode
    return "downloads"


def _sk_find_existing_blocking(info_hash: str) -> dict | None:
    res = _rpc_blocking(
        "torrent-get",
        {
            "ids": [info_hash],
            "fields": ["id", "hashString", "name", "downloadDir", "wanted"],
        },
    )
    if not res.get("ok"):
        return None
    torrents = (res["data"].get("arguments") or {}).get("torrents") or []
    return torrents[0] if torrents else None


def _sk_prepare_blocking(detail: str, category_id: int) -> dict:
    if (
        not detail.startswith("details.php?")
        or len(detail) > 800
        or any(ch.isspace() for ch in detail)
    ):
        return {"ok": False, "error": "bad_request"}
    res = _sk_get_torrent_cached(detail)
    if not res.get("ok"):
        return {"ok": False, "error": res.get("error", "download_failed")}
    meta = _parse_torrent_meta(res["data"])
    if not meta:
        return {"ok": False, "error": "download_failed"}
    files = meta["files"]
    dirs = _sk_destinations()
    existing = _sk_find_existing_blocking(meta["infoHash"])
    if existing:
        wanted = existing.get("wanted")
        if isinstance(wanted, list) and len(wanted) >= len(files):
            selected = [i for i, v in enumerate(wanted[: len(files)]) if bool(v)]
        else:
            selected = list(range(len(files)))
        existing_dir = _sk_expand_path(
            str(existing.get("downloadDir") or dirs["downloads"]), _deck_home()
        )
        destination = _dest_mode_for_path(existing_dir, dirs)
        return {
            "ok": True,
            "name": str(existing.get("name") or meta["name"]),
            "files": files,
            "totalSize": meta["totalSize"],
            "selected": selected,
            "existing": True,
            "destination": destination,
            "destinationPath": existing_dir,
            "destinations": dirs,
        }
    destination = _sk_suggest_dest(category_id, files)
    return {
        "ok": True,
        "name": meta["name"],
        "files": files,
        "totalSize": meta["totalSize"],
        "selected": list(range(len(files))),
        "existing": False,
        "destination": destination,
        "destinationPath": dirs[destination],
        "destinations": dirs,
    }


def _sk_add_selected_blocking(
    detail: str, selected: list[int] | None, dest_mode: str
) -> dict:
    if (
        not detail.startswith("details.php?")
        or len(detail) > 800
        or any(ch.isspace() for ch in detail)
    ):
        return {"ok": False, "error": "bad_request"}
    res = _sk_get_torrent_cached(detail)
    if not res.get("ok"):
        return {"ok": False, "error": res.get("error", "download_failed")}
    data: bytes = res["data"]
    meta = _parse_torrent_meta(data)
    if not meta:
        return {"ok": False, "error": "download_failed"}
    files = meta["files"]
    count = len(files)
    if selected is None:
        wanted_indices = list(range(count))
    elif not isinstance(selected, (list, tuple)):
        return {"ok": False, "error": "bad_request"}
    else:
        clean: set[int] = set()
        for item in selected:
            try:
                idx = int(item)
            except (TypeError, ValueError):
                continue
            if 0 <= idx < count:
                clean.add(idx)
        if not clean:
            return {"ok": False, "error": "no_files"}
        wanted_indices = sorted(clean)
    unwanted_indices = [i for i in range(count) if i not in set(wanted_indices)]
    dirs = _sk_destinations()
    destination = dest_mode if dest_mode in dirs else "downloads"
    target_dir = dirs[destination]

    existing = _sk_find_existing_blocking(meta["infoHash"])
    if existing:
        torrent_id = existing.get("id")
        if torrent_id is None:
            return {"ok": False, "error": "rpc_failed"}
        args: dict = {"ids": [torrent_id], "files-wanted": wanted_indices}
        if unwanted_indices:
            args["files-unwanted"] = unwanted_indices
        sr = _rpc_blocking("torrent-set", args)
        if not sr.get("ok"):
            return {"ok": False, "error": sr.get("error", "rpc_failed")}
        start_res = _rpc_blocking("torrent-start", {"ids": [torrent_id]})
        if not start_res.get("ok"):
            return {"ok": False, "error": start_res.get("error", "rpc_failed")}
        return {
            "ok": True,
            "duplicate": True,
            "updated": True,
            "name": str(existing.get("name") or meta["name"]),
            "id": torrent_id,
            "hashString": str(existing.get("hashString") or meta["infoHash"]),
            "downloadDir": str(existing.get("downloadDir") or target_dir),
            "selected": wanted_indices,
        }

    if not _ensure_download_dir(target_dir):
        return {"ok": False, "error": "bad_destination"}
    add_args: dict = {
        "metainfo": base64.b64encode(data).decode("ascii"),
        "paused": True,
        "download-dir": target_dir,
    }
    if unwanted_indices:
        add_args["files-wanted"] = wanted_indices
        add_args["files-unwanted"] = unwanted_indices
    rpc = _rpc_blocking("torrent-add", add_args)
    if not rpc.get("ok"):
        return {"ok": False, "error": rpc.get("error", "rpc_failed")}
    args_data = rpc["data"].get("arguments") or {}
    added = args_data.get("torrent-added")
    duplicate = args_data.get("torrent-duplicate")
    result = rpc["data"].get("result", "")
    if result and result != "success":
        return {"ok": False, "error": "rpc_failed", "detail": str(result)}
    entry = added or duplicate or {}
    torrent_id = entry.get("id")
    if torrent_id is None:
        return {"ok": False, "error": "rpc_failed"}
    if duplicate:
        # Torrent se mezitím přidal jinde – upravit výběr a spustit.
        set_args: dict = {"ids": [torrent_id], "files-wanted": wanted_indices}
        if unwanted_indices:
            set_args["files-unwanted"] = unwanted_indices
        sr = _rpc_blocking("torrent-set", set_args)
        if not sr.get("ok"):
            return {"ok": False, "error": sr.get("error", "rpc_failed")}
    start_res = _rpc_blocking("torrent-start", {"ids": [torrent_id]})
    if not start_res.get("ok"):
        return {"ok": False, "error": start_res.get("error", "rpc_failed")}
    return {
        "ok": True,
        "duplicate": bool(duplicate),
        "updated": bool(duplicate),
        "name": str(entry.get("name") or meta["name"]),
        "id": torrent_id,
        "hashString": str(entry.get("hashString") or meta["infoHash"]),
        "downloadDir": target_dir,
        "selected": wanted_indices,
    }


def _sk_add_auto_blocking(detail: str, category_id: int) -> dict:
    """Automatické stažení: výchozí výběr a cílová složka podle kategorie/typu."""
    prep = _sk_prepare_blocking(detail, category_id)
    if not prep.get("ok"):
        return {"ok": False, "error": prep.get("error", "download_failed")}
    dest = str(prep.get("destination") or "downloads")
    selected = prep.get("selected")
    if not isinstance(selected, list):
        selected = None
    return _sk_add_selected_blocking(detail, selected, dest)


def _valid_torrent_id(torrent_id) -> int | None:
    try:
        tid = int(torrent_id)
    except (TypeError, ValueError):
        return None
    return tid if tid >= 0 else None


def _torrent_prepare_files_blocking(torrent_id: int) -> dict:
    """Připraví seznam souborů existujícího torrentu v Transmissionu."""
    tid = _valid_torrent_id(torrent_id)
    if tid is None:
        return {"ok": False, "error": "bad_request"}
    res = _rpc_blocking(
        "torrent-get",
        {
            "ids": [tid],
            "fields": ["id", "name", "files", "wanted", "downloadDir", "totalSize"],
        },
    )
    if not res.get("ok"):
        return {"ok": False, "error": res.get("error", "rpc_failed")}
    torrents = (res["data"].get("arguments") or {}).get("torrents") or []
    if not torrents:
        return {"ok": False, "error": "not_found"}
    t = torrents[0]
    name = str(t.get("name") or "torrent")
    raw_files = t.get("files")
    if not isinstance(raw_files, list) or not raw_files:
        return {"ok": False, "error": "no_files"}
    prefix = name + "/"
    files: list[dict] = []
    for idx, item in enumerate(raw_files):
        if not isinstance(item, dict):
            continue
        file_name = str(item.get("name") or f"file-{idx + 1}")
        if file_name.startswith(prefix):
            file_name = file_name[len(prefix):]
        raw_length = item.get("length")
        try:
            size = max(int(raw_length), 0) if raw_length is not None else 0
        except (TypeError, ValueError):
            size = 0
        files.append({"index": idx, "name": file_name, "size": size})
    if not files:
        return {"ok": False, "error": "no_files"}
    wanted = t.get("wanted")
    if isinstance(wanted, list) and len(wanted) >= len(raw_files):
        selected = [i for i, v in enumerate(wanted[: len(raw_files)]) if bool(v)]
    else:
        selected = [f["index"] for f in files]
    dirs = _sk_destinations()
    existing_dir = _sk_expand_path(
        str(t.get("downloadDir") or dirs["downloads"]), _deck_home()
    )
    destination = _dest_mode_for_path(existing_dir, dirs)
    return {
        "ok": True,
        "name": name,
        "files": files,
        "totalSize": sum(f["size"] for f in files),
        "selected": selected,
        "existing": True,
        "destination": destination,
        "destinationPath": existing_dir,
        "destinations": dirs,
    }


def _torrent_set_files_blocking(torrent_id: int, selected: list[int] | None) -> dict:
    """Změní výběr souborů existujícího torrentu v Transmissionu."""
    tid = _valid_torrent_id(torrent_id)
    if tid is None:
        return {"ok": False, "error": "bad_request"}
    res = _rpc_blocking(
        "torrent-get",
        {"ids": [tid], "fields": ["id", "name", "files", "downloadDir"]},
    )
    if not res.get("ok"):
        return {"ok": False, "error": res.get("error", "rpc_failed")}
    torrents = (res["data"].get("arguments") or {}).get("torrents") or []
    if not torrents:
        return {"ok": False, "error": "not_found"}
    t = torrents[0]
    raw_files = t.get("files")
    count = len(raw_files) if isinstance(raw_files, list) else 0
    if count <= 0:
        return {"ok": False, "error": "no_files"}
    if selected is None:
        wanted_indices = list(range(count))
    elif not isinstance(selected, (list, tuple)):
        return {"ok": False, "error": "bad_request"}
    else:
        clean: set[int] = set()
        for item in selected:
            try:
                idx = int(item)
            except (TypeError, ValueError):
                continue
            if 0 <= idx < count:
                clean.add(idx)
        if not clean:
            return {"ok": False, "error": "no_files"}
        wanted_indices = sorted(clean)
    unwanted_indices = [i for i in range(count) if i not in set(wanted_indices)]
    set_args: dict = {"ids": [tid], "files-wanted": wanted_indices}
    if unwanted_indices:
        set_args["files-unwanted"] = unwanted_indices
    sr = _rpc_blocking("torrent-set", set_args)
    if not sr.get("ok"):
        return {"ok": False, "error": sr.get("error", "rpc_failed")}
    start_res = _rpc_blocking("torrent-start", {"ids": [tid]})
    if not start_res.get("ok"):
        return {"ok": False, "error": start_res.get("error", "rpc_failed")}
    return {
        "ok": True,
        "duplicate": True,
        "updated": True,
        "name": str(t.get("name") or "torrent"),
        "id": tid,
        "downloadDir": str(t.get("downloadDir") or ""),
        "selected": wanted_indices,
    }


def _sk_download_once_locked(detail: str) -> tuple[bytes | None, str]:
    details_url = SKTORRENT_BASE + "/" + detail
    try:
        body, _ = _sk_request(details_url)
    except Exception as e:
        decky.logger.warning(f"SkTorrent – stránka detailu selhala: {e}")
        return None, "network_error"
    html_text = body.decode("utf-8", "replace")
    m = re.search(r'href\s*=\s*["\']?(download\.php\?[^"\'\s>]+)', html_text, re.I)
    if not m:
        if 'name="pwd"' in html_text.lower():
            return None, "login_required"
        return None, "download_failed"
    rel = unescape(m.group(1)).replace("&amp;", "&")
    if rel.startswith("http://") or rel.startswith("https://"):
        dl_url = rel if rel.startswith(SKTORRENT_BASE) else ""
    else:
        dl_url = SKTORRENT_BASE + "/" + rel.lstrip("/")
    if not dl_url:
        return None, "download_failed"
    try:
        data, _ = _sk_request(
            dl_url,
            headers={"Referer": details_url, "Accept": "application/x-bittorrent,*/*"},
        )
    except Exception as e:
        decky.logger.warning(f"SkTorrent – stažení torrentu selhalo: {e}")
        return None, "network_error"
    if _looks_like_torrent(data):
        return data, ""
    snippet = data[:4000].decode("utf-8", "replace").lower()
    if 'name="pwd"' in snippet or "prihl" in snippet:
        return None, "login_required"
    return None, "download_failed"


def _sk_download_blocking(detail: str) -> dict:
    global _sk_user
    if (
        not detail.startswith("details.php?")
        or len(detail) > 800
        or any(ch.isspace() for ch in detail)
    ):
        return {"ok": False, "error": "bad_request"}
    with _sk_lock:
        ok, err = _sk_ensure_login_locked()
        if not ok:
            return {"ok": False, "error": err}
        data, err = _sk_download_once_locked(detail)
        if data is not None:
            return {"ok": True, "data": data}
        if err == "network_error":
            return {"ok": False, "error": "network_error"}
        # Relace mohla vypršet – jednou se přihlásíme znovu a zkusíme to znovu.
        _sk_jar.clear()
        _sk_user = None
        ok, err = _sk_ensure_login_locked()
        if not ok:
            return {"ok": False, "error": err}
        data, err = _sk_download_once_locked(detail)
        if data is not None:
            return {"ok": True, "data": data}
        return {"ok": False, "error": err or "download_failed"}

# Volné místo, které musí po dokončení všech stahování zůstat na disku.
DISK_MARGIN_BYTES = 10 * 1024 ** 3

FIELDS = [
    "id", "hashString", "name", "status", "percentDone", "rateDownload", "rateUpload",
    "eta", "totalSize", "sizeWhenDone", "downloadedEver", "uploadedEver",
    "peersConnected", "peersSendingToUs", "peersGettingFromUs",
    "trackerStats", "recheckProgress", "metadataPercentComplete",
    "uploadRatio", "isFinished", "error", "errorString",
]

_METHODS = {
    "start": "torrent-start",
    "stop": "torrent-stop",
    "verify": "torrent-verify",
    "reannounce": "torrent-reannounce",
}

# Jak často hlídka obchází démona: když se něco stahuje – často, jinak zřídka.
WATCH_ACTIVE = 15
WATCH_IDLE = 60

WATCH_FIELDS = [
    "id", "hashString", "name", "status", "isFinished", "percentDone",
    "sizeWhenDone", "totalSize", "metadataPercentComplete",
    "downloadDir", "errorString",
    "peersGettingFromUs", "uploadedEver",
]

# Stavy, ze kterých se torrent ještě může dostat do konce: fronta na kontrolu,
# kontrola, fronta na stahování, stahování. Ostatní (stojí, seeduje,
# staženo) už skončit nemohou – není co chytat.
_LIVE_STATUSES = (1, 2, 3, 4)

# Transmission vrací na první dotaz 409 s novým tokenem – to je normální, ne chyba.
_session_id = ""


def _post(payload: bytes) -> dict:
    req = urllib.request.Request(RPC_URL, data=payload, method="POST")
    req.add_header("Content-Type", "application/json")
    if _session_id:
        req.add_header("X-Transmission-Session-Id", _session_id)
    with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
        return json.loads(resp.read().decode())


def _rpc_blocking(method: str, args: dict | None = None) -> dict:
    """Synchronní RPC. Volat jen přes asyncio.to_thread – urllib blokuje."""
    global _session_id
    payload = json.dumps({"method": method, "arguments": args or {}}).encode()
    try:
        return {"ok": True, "data": _post(payload)}
    except urllib.error.HTTPError as e:
        if e.code == 409:
            _session_id = e.headers.get("X-Transmission-Session-Id", "")
            try:
                return {"ok": True, "data": _post(payload)}
            except Exception as retry_err:
                decky.logger.warning(f"Opakování RPC po 409 selhalo: {retry_err}")
                return {"ok": False, "error": "rpc_failed"}
        decky.logger.warning(f"RPC HTTP {e.code}")
        return {"ok": False, "error": "rpc_failed"}
    except urllib.error.URLError:
        # Démon neběží, nebo je rpc-enabled=false (tak to dělá transmission-gui.sh).
        return {"ok": False, "error": "no_daemon"}
    except Exception as e:
        decky.logger.warning(f"Chyba RPC: {e}")
        return {"ok": False, "error": "rpc_failed"}


async def _rpc(method: str, args: dict | None = None) -> dict:
    return await asyncio.to_thread(_rpc_blocking, method, args)


def _needed_bytes(t: dict) -> int:
    """Kolik ještě torrent musí stáhnout (s ohledem na odškrtnuté soubory)."""
    want = t.get("sizeWhenDone", 0) or t.get("totalSize", 0)
    if want <= 0:
        return 0
    have = int(want * (t.get("percentDone", 0) or 0))
    return max(want - have, 0)


async def _free_bytes(path: str | None) -> int | None:
    """Volné místo na oddílu se stahováním; None, pokud se ho nepodařilo zjistit."""
    if not path:
        res = await _rpc("session-get")
        if not res["ok"]:
            return None
        path = (res["data"].get("arguments") or {}).get("download-dir")
    if not path:
        return None
    try:
        usage = await asyncio.to_thread(shutil.disk_usage, os.path.expanduser(path))
        return usage.free
    except OSError as e:
        decky.logger.warning(f"Nepodařilo se zjistit volné místo v {path}: {e}")
        return None


def _tracker_seed_count(t: dict) -> int:
    """Celkový počet seedů hlášený trackery; -1, pokud ho žádný neudává."""
    stats = t.get("trackerStats")
    if not isinstance(stats, list):
        return -1
    best = -1
    for item in stats:
        if not isinstance(item, dict):
            continue
        try:
            count = int(item.get("seederCount"))
        except (TypeError, ValueError):
            continue
        if count > best:
            best = count
    return best


def _shape(raw: dict) -> dict:
    torrents = []
    down_total = 0
    up_total = 0
    have_total = 0
    want_total = 0
    for t in raw.get("torrents", []):
        down = t.get("rateDownload", 0)
        up = t.get("rateUpload", 0)
        down_total += down
        up_total += up
        percent = t.get("percentDone", 0)
        # sizeWhenDone je to, co se skutečně stahuje (bez odškrtnutých souborů),
        # právě z něj Transmission počítá percentDone. totalSize by u torrentů
        # s vyloučenými soubory lhal.
        want = t.get("sizeWhenDone", 0) or t.get("totalSize", 0)
        have = int(want * percent)
        have_total += have
        want_total += want
        torrents.append({
            "id": t.get("id"),
            "hashString": str(t.get("hashString") or ""),
            "name": t.get("name", "?"),
            "status": t.get("status", 0),
            "percent": round(percent * 100, 1),
            "checkPercent": round(t.get("recheckProgress", 0) * 100, 1),
            "metaPercent": round(t.get("metadataPercentComplete", 1) * 100, 1),
            "downSpeed": down,
            "upSpeed": up,
            "eta": t.get("eta", -1),
            "totalSize": t.get("totalSize", 0),
            "wantedSize": want,
            "haveSize": have,
            "downloaded": t.get("downloadedEver", 0),
            "uploaded": t.get("uploadedEver", 0),
            "ratio": round(max(t.get("uploadRatio", 0), 0), 2),
            "peers": t.get("peersConnected", 0),
            "peersFrom": t.get("peersSendingToUs", 0),
            "peersTo": t.get("peersGettingFromUs", 0),
            "seeds": _tracker_seed_count(t),
            "seedsConnected": int(t.get("peersSendingToUs", 0) or 0),
            "finished": t.get("isFinished", False),
            "error": t.get("errorString", "") or "",
        })
    # Aktivní nahoře, pak podle názvu – aby seznam mezi dotazy neposkakoval.
    torrents.sort(key=lambda x: (x["status"] not in (4, 6), x["name"].lower()))
    return {
        "ok": True,
        "torrents": torrents,
        "downTotal": down_total,
        "upTotal": up_total,
        "haveTotal": have_total,
        "wantTotal": want_total,
        "activeCount": sum(1 for t in torrents if t["status"] in (4, 6)),
    }


class Plugin:
    async def _main(self):
        self.loop = asyncio.get_event_loop()
        self._seen_done: set[int] = set()
        # Torrenty, kterým už bylo povoleno stahovat (místo je rezervované nebo
        # uživatel klikl na „pokračovat“). Jejich zbytek vstupuje do rezervy.
        self._admitted: set[int] = set()
        # Čekají na odpověď uživatele: id -> popis varování.
        self._disk_pending: dict[int, dict] = {}
        self._wake = asyncio.Event()
        self._primed = False
        self._seed_watch: dict[str, dict] = _load_seed_watch()
        self._seed_last: dict[str, float] = {}
        self._seed_saved_at = time.monotonic()
        decky.logger.info("DeckTorrent spuštěn")
        self._watcher = self.loop.create_task(self._watch())

    async def _unload(self):
        watcher = getattr(self, "_watcher", None)
        if watcher:
            watcher.cancel()
        states = getattr(self, "_seed_watch", None)
        if isinstance(states, dict):
            _save_seed_watch(states)
        decky.logger.info("DeckTorrent odpojen")

    async def _uninstall(self):
        decky.logger.info("DeckTorrent odinstalován")

    async def get_snapshot(self) -> dict:
        """Frontend ho volá každé 2 s, dokud je panel otevřený."""
        res = await _rpc("torrent-get", {"fields": FIELDS})
        if not res["ok"]:
            return {"ok": False, "error": res["error"]}
        args = res["data"].get("arguments")
        if args is None:
            return {"ok": False, "error": "rpc_failed"}
        snap = _shape(args)
        # Skutečná doba seedování bez stahování (počítá hlídka na pozadí).
        seed_watch = getattr(self, "_seed_watch", None)
        if not isinstance(seed_watch, dict):
            seed_watch = {}
        for item in snap["torrents"]:
            key = str(item.get("hashString") or "") or f"id:{item.get('id')}"
            entry = seed_watch.get(key)
            idle = 0.0
            if isinstance(entry, dict):
                try:
                    idle = max(float(entry.get("idleSeconds", 0) or 0), 0.0)
                except (TypeError, ValueError):
                    idle = 0.0
            item["seedIdleSeconds"] = int(idle)
        # Režim rychlosti řídí Transmission přes alternativní limity (želva).
        # Rychlý režim = běžné limity, pomalý = alternativní limity z webového UI.
        speed_res = await _rpc("session-get")
        speed_args = (
            ((speed_res.get("data") or {}).get("arguments") or {})
            if speed_res.get("ok")
            else {}
        )
        snap["speedMode"] = "slow" if speed_args.get("alt-speed-enabled") else "fast"
        # Varování žijí v backendu: panel mohl být v okamžiku události zavřený,
        # proto je vracíme i ve snímku, nejen přes emit.
        snap["diskWarnings"] = [self._disk_pending[k] for k in sorted(self._disk_pending)]
        # Panel snímek dotazuje každé 2 s – pokud se objevil nový živý torrent,
        # hned budíme hlídku, bez čekání na pomalý idle interval.
        wake = getattr(self, "_wake", None)
        if wake is not None and any(
            t["status"] in _LIVE_STATUSES
            and not t["finished"]
            and t["percent"] < 100
            and t["id"] not in self._admitted
            and t["id"] not in self._disk_pending
            for t in snap["torrents"]
        ):
            wake.set()
        return snap

    async def set_torrent(self, torrent_id: int, action: str) -> dict:
        method = _METHODS.get(action)
        if method is None:
            return {"ok": False, "error": "bad_action"}
        res = await _rpc(method, {"ids": [torrent_id]})
        return {"ok": res["ok"], "error": res.get("error", "")}

    async def remove_torrent(self, torrent_id: int, delete_data: bool) -> dict:
        """delete_data=True nevratně smaže stažená data z disku, frontend si vyžádá potvrzení."""
        res = await _rpc("torrent-remove", {
            "ids": [torrent_id],
            "delete-local-data": bool(delete_data),
        })
        if res["ok"]:
            self._seen_done.discard(torrent_id)
            self._admitted.discard(torrent_id)
            self._disk_pending.pop(torrent_id, None)
        return {"ok": res["ok"], "error": res.get("error", "")}

    async def resolve_disk_warning(self, torrent_id: int, allow: bool) -> dict:
        """Odpověď na varování o nedostatku místa: pokračovat, nebo stahování zrušit."""
        if torrent_id not in self._disk_pending:
            return {"ok": False, "error": "no_warning"}
        if allow:
            # Nejdřív místo přiřadíme torrentu, aby ho hlídka znovu nezastavila,
            # dokud RPC spouští stahování.
            self._admitted.add(torrent_id)
            res = await _rpc("torrent-start", {"ids": [torrent_id]})
            if res["ok"]:
                self._disk_pending.pop(torrent_id, None)
            else:
                self._admitted.discard(torrent_id)
            return {"ok": res["ok"], "error": res.get("error", "")}
        res = await _rpc("torrent-remove", {
            "ids": [torrent_id],
            "delete-local-data": True,
        })
        if res["ok"]:
            self._disk_pending.pop(torrent_id, None)
            self._admitted.discard(torrent_id)
            self._seen_done.discard(torrent_id)
        return {"ok": res["ok"], "error": res.get("error", "")}

    async def set_all(self, action: str) -> dict:
        method = _METHODS.get(action)
        if method is None:
            return {"ok": False, "error": "bad_action"}
        res = await _rpc(method, {})
        return {"ok": res["ok"], "error": res.get("error", "")}

    async def toggle_speed_mode(self) -> dict:
        """Přepne mezi rychlým (běžné limity) a pomalým (alternativní limity) režimem."""
        res = await _rpc("session-get")
        if not res.get("ok"):
            return {"ok": False, "error": res.get("error", "rpc_failed")}
        args = (res.get("data") or {}).get("arguments") or {}
        slow = not bool(args.get("alt-speed-enabled", False))
        set_res = await _rpc("session-set", {"alt-speed-enabled": slow})
        if not set_res.get("ok"):
            return {"ok": False, "error": set_res.get("error", "rpc_failed")}
        result = (set_res.get("data") or {}).get("result")
        if result not in (None, "success"):
            return {"ok": False, "error": "rpc_failed"}
        mode = "slow" if slow else "fast"
        decky.logger.info(f"Rychlostní režim: {'pomalý' if slow else 'rychlý'}")
        return {"ok": True, "speedMode": mode}

    # ─── Výběr souborů existujícího torrentu (záložka Stahování) ─────────────

    async def torrent_prepare_files(self, torrent_id: int) -> dict:
        return await asyncio.to_thread(_torrent_prepare_files_blocking, torrent_id)

    async def torrent_set_files(
        self, torrent_id: int, files: list[int] | None = None
    ) -> dict:
        res = await asyncio.to_thread(_torrent_set_files_blocking, torrent_id, files)
        if res.get("ok"):
            tid = res.get("id")
            if tid is not None:
                # Změnil se výběr souborů – necháme hlídku prostor přepočítat.
                admitted = getattr(self, "_admitted", None)
                if admitted is not None:
                    admitted.discard(tid)
            wake = getattr(self, "_wake", None)
            if wake is not None:
                wake.set()
            decky.logger.info(
                f"Transmission: upraven výběr torrentu {res.get('name')} "
                f"({len(res.get('selected') or [])} souborů)"
            )
        return res

    # ─── SkTorrent ───────────────────────────────────────────────────────────

    async def sktorrent_get_state(self) -> dict:
        def work() -> dict:
            with _sk_lock:
                settings = _load_settings()
                user = str(settings.get("sktorrent_username", "") or "").strip()
                pwd = str(settings.get("sktorrent_password", "") or "")
                return {
                    "ok": True,
                    "username": user,
                    "configured": bool(user and pwd),
                    "loggedIn": bool(user and _sk_user == user),
                    "categories": SK_CATEGORIES,
                }

        return await asyncio.to_thread(work)

    async def sktorrent_save_credentials(self, username: str, password: str) -> dict:
        def work() -> dict:
            user = (username or "").strip()
            pwd = password or ""
            with _sk_lock:
                settings = _load_settings()
                # Prázdné pole hesla při úpravě účtu znamená ponechat stávající heslo.
                if not pwd and user:
                    pwd = str(settings.get("sktorrent_password", "") or "")
                if not user or not pwd:
                    return {"ok": False, "error": "missing_credentials"}
                settings["sktorrent_username"] = user
                settings["sktorrent_password"] = pwd
                _save_settings(settings)
                ok = _sk_login_locked(user, pwd)
                return {
                    "ok": True,
                    "username": user,
                    "loggedIn": ok,
                    "error": "" if ok else "login_failed",
                }

        return await asyncio.to_thread(work)

    async def sktorrent_login(self) -> dict:
        def work() -> dict:
            with _sk_lock:
                ok, err = _sk_ensure_login_locked()
                return {"ok": ok, "loggedIn": ok, "error": "" if ok else err}

        return await asyncio.to_thread(work)

    async def sktorrent_forget(self) -> dict:
        def work() -> dict:
            global _sk_user
            with _sk_lock:
                settings = _load_settings()
                settings.pop("sktorrent_username", None)
                settings.pop("sktorrent_password", None)
                _save_settings(settings)
                _sk_jar.clear()
                _sk_user = None
                return {"ok": True}

        return await asyncio.to_thread(work)

    async def sktorrent_search(self, query: str, category: int = 0, page: int = 0) -> dict:
        try:
            cat = int(category)
        except (TypeError, ValueError):
            cat = 0
        try:
            pg = max(int(page), 0)
        except (TypeError, ValueError):
            pg = 0
        return await asyncio.to_thread(_sk_search_blocking, str(query or ""), cat, pg)

    async def sktorrent_get_preview(self, detail: str) -> dict:
        return await asyncio.to_thread(_sk_preview_blocking, str(detail or ""))

    async def sktorrent_prepare(self, detail: str, category: int = 0) -> dict:
        try:
            category_id = int(category)
        except (TypeError, ValueError):
            category_id = 0
        return await asyncio.to_thread(
            _sk_prepare_blocking, str(detail or ""), category_id
        )

    async def sktorrent_add_selected(
        self, detail: str, files: list[int] | None = None, dest: str = "downloads"
    ) -> dict:
        res = await asyncio.to_thread(
            _sk_add_selected_blocking,
            str(detail or ""),
            files,
            str(dest or "downloads"),
        )
        if res.get("ok"):
            tid = res.get("id")
            if res.get("duplicate") and tid is not None:
                # Změnil se výběr souborů – necháme hlídku prostor přepočítat.
                admitted = getattr(self, "_admitted", None)
                if admitted is not None:
                    admitted.discard(tid)
            wake = getattr(self, "_wake", None)
            if wake is not None:
                wake.set()
            decky.logger.info(
                f"SkTorrent: přidán torrent {res.get('name')} "
                f"({len(res.get('selected') or [])} souborů, {res.get('downloadDir')})"
                + (" (už byl v seznamu)" if res.get("duplicate") else "")
            )
        return res

    async def sktorrent_add_auto(self, detail: str, category: int = 0) -> dict:
        """Automatické stažení všech souborů do složky podle kategorie a typu souborů."""
        try:
            category_id = int(category)
        except (TypeError, ValueError):
            category_id = 0
        res = await asyncio.to_thread(
            _sk_add_auto_blocking, str(detail or ""), category_id
        )
        if res.get("ok"):
            tid = res.get("id")
            if res.get("duplicate") and tid is not None:
                admitted = getattr(self, "_admitted", None)
                if admitted is not None:
                    admitted.discard(tid)
            wake = getattr(self, "_wake", None)
            if wake is not None:
                wake.set()
            decky.logger.info(
                f"SkTorrent: automaticky přidán torrent {res.get('name')} "
                f"({len(res.get('selected') or [])} souborů, {res.get('downloadDir')})"
                + (" (už byl v seznamu)" if res.get("duplicate") else "")
            )
        return res

    async def sktorrent_add(self, torrent_id: str, detail: str) -> dict:
        # Původní rozhraní: stáhne všechny soubory do výchozí složky stahování.
        res = await self.sktorrent_add_selected(detail, None, "downloads")
        if not res.get("ok"):
            return {"ok": False, "error": res.get("error", "download_failed")}
        return {
            "ok": True,
            "duplicate": bool(res.get("duplicate")),
            "name": res.get("name", ""),
        }

    async def _check_disk_guard(self, torrents: list[dict]) -> None:
        """Rezervuje místo pro stahování a zastaví ta, která se nevejdou.

        Místo se počítá takto: volno teď minus zbytek všech už povolených
        stahování. Po dokončení nového stahování musí zůstat více než
        DISK_MARGIN_BYTES volného místa, jinak se torrent pozastaví a
        čeká na odpověď uživatele: pokračovat, nebo zrušit.
        """
        by_id = {t.get("id"): t for t in torrents if t.get("id") is not None}

        # Z evidenčního stavu odstraníme torrenty, které už v démonovi nejsou.
        for tid in list(self._admitted):
            if tid not in by_id:
                self._admitted.discard(tid)
        for tid in list(self._disk_pending):
            if tid not in by_id:
                self._disk_pending.pop(tid, None)

        # Dokud uživatel neodpoví, torrent nesmí stahovat – ani když ho spustili
        # mimo plugin (webové rozhraní, transmission-remote).
        for tid in list(self._disk_pending):
            if by_id[tid].get("status") in _LIVE_STATUSES:
                await _rpc("torrent-stop", {"ids": [tid]})

        for tid in sorted(by_id):
            t = by_id[tid]
            if tid in self._admitted or tid in self._disk_pending:
                continue
            if t.get("errorString"):
                continue  # s chybou stejně nestahuje; zkusíme znovu, až se opraví
            meta = t.get("metadataPercentComplete", 1)
            if meta is not None and meta < 1:
                continue  # magnet ještě nemá velikost – zkontrolujeme po metadatech

            want = t.get("sizeWhenDone", 0) or t.get("totalSize", 0)
            percent = t.get("percentDone", 0) or 0
            if want <= 0 or percent >= 1 or t.get("isFinished"):
                self._admitted.add(tid)
                continue

            need = _needed_bytes(t)
            if need <= 0:
                self._admitted.add(tid)
                continue

            free = await _free_bytes(t.get("downloadDir"))
            if free is None:
                # Disk nešlo zkontrolovat – nebudeme stahování blokovat navždy.
                self._admitted.add(tid)
                continue

            # Rezervu už povolených torrentů přepočítáme po await: mezitím mohl
            # uživatel odpovědět na jiné varování.
            committed = sum(
                _needed_bytes(by_id[i]) for i in self._admitted if i in by_id
            )
            after = free - committed - need
            if after > DISK_MARGIN_BYTES:
                self._admitted.add(tid)
                continue

            warning = {
                "id": tid,
                "name": t.get("name", "?"),
                "remaining": need,
                "have": max(int(want * percent), 0),
                "free": free,
                "reserved": committed,
                "after": after,
                "minFree": DISK_MARGIN_BYTES,
            }
            self._disk_pending[tid] = warning
            await _rpc("torrent-stop", {"ids": [tid]})
            await decky.emit("disk_space_warning", warning)
            decky.logger.info(
                f"Málo místa pro „{warning['name']}“: potřeba {need}, "
                f"po stažení zbude {after} (minimum {DISK_MARGIN_BYTES})"
            )

    def _update_seed_watch(self, torrents: list[dict], now: float | None = None) -> tuple[bool, bool]:
        """Počítá skutečnou dobu seedování bez stahování.

        Vrací (dirty, reset). Do stavu se přičte jen čas, kdy torrent skutečně
        seedoval (status 6) a nikdo z něj nestahoval. Delší mezera mezi dvěma
        pohledy hlídky (spánek/vypnutí) se nezapočítá. Pokud někdo začne
        stahovat (přibude uploadedEver nebo peersGettingFromUs > 0), počítadlo
        se vynuluje.
        """
        now = time.monotonic() if now is None else now
        states = getattr(self, "_seed_watch", None)
        if not isinstance(states, dict):
            states = {}
            self._seed_watch = states
        last = getattr(self, "_seed_last", None)
        if not isinstance(last, dict):
            last = {}
            self._seed_last = last

        present: set[str] = set()
        dirty = False
        reset = False
        for t in torrents:
            if not isinstance(t, dict):
                continue
            key = str(t.get("hashString") or "") or f"id:{t.get('id')}"
            present.add(key)
            try:
                uploaded = max(int(t.get("uploadedEver", 0) or 0), 0)
            except (TypeError, ValueError):
                uploaded = 0
            entry = states.get(key)
            if not isinstance(entry, dict):
                states[key] = {"idleSeconds": 0.0, "uploadedEver": uploaded}
                last[key] = now
                dirty = True
                continue
            try:
                idle = max(float(entry.get("idleSeconds", 0) or 0), 0.0)
            except (TypeError, ValueError):
                idle = 0.0
            try:
                prev_uploaded = max(int(entry.get("uploadedEver", uploaded) or 0), 0)
            except (TypeError, ValueError):
                prev_uploaded = uploaded
            try:
                getting_from_us = int(t.get("peersGettingFromUs", 0) or 0)
            except (TypeError, ValueError):
                getting_from_us = 0
            uploading = uploaded > prev_uploaded or getting_from_us > 0
            if uploading:
                if idle > 0:
                    idle = 0.0
                    reset = True
                if uploaded != prev_uploaded or float(entry.get("idleSeconds", 0) or 0) != idle:
                    dirty = True
                entry["idleSeconds"] = idle
                entry["uploadedEver"] = uploaded
            else:
                if uploaded != prev_uploaded:
                    entry["uploadedEver"] = uploaded
                    dirty = True
                prev = last.get(key)
                if prev is not None and t.get("status") == 6:
                    delta = now - prev
                    if 0 < delta <= SEED_WATCH_MAX_GAP:
                        entry["idleSeconds"] = idle + delta
                        dirty = True
            last[key] = now

        for key in list(states.keys()):
            if key not in present:
                states.pop(key, None)
                last.pop(key, None)
                dirty = True
        return dirty, reset

    async def _watch(self):
        """Kontrola na pozadí: dokončení stahování a ochrana proti zaplnění disku.

        Živé rychlosti si frontend tahá sám; tady je řídký dotaz, aby se neždila
        baterie, když je panel zavřený. Když není co stahovat (seznam je prázdný,
        vše staženo nebo pozastaveno), interval se prodlouží z 15 s na 60 s: v tu
        chvíli stejně není co dokončit a první tik po startu stahování vrátí častý
        dotaz.
        """
        delay = WATCH_ACTIVE
        while True:
            try:
                res = await _rpc("torrent-get", {"fields": WATCH_FIELDS})
                if res["ok"]:
                    args = res["data"].get("arguments") or {}
                    torrents = args.get("torrents", [])
                    delay = (
                        WATCH_ACTIVE
                        if any(t.get("status") in _LIVE_STATUSES for t in torrents)
                        else WATCH_IDLE
                    )
                    dirty, reset = self._update_seed_watch(torrents)
                    now_mono = time.monotonic()
                    saved_at = getattr(self, "_seed_saved_at", 0.0)
                    if dirty and (reset or now_mono - saved_at >= SEED_WATCH_SAVE_INTERVAL):
                        states = getattr(self, "_seed_watch", None)
                        if isinstance(states, dict):
                            _save_seed_watch(states)
                        self._seed_saved_at = now_mono
                    done_now = {t["id"] for t in torrents if t.get("percentDone", 0) >= 1.0}
                    names = {t["id"]: t.get("name", "?") for t in torrents}
                    if not self._primed:
                        # První průchod jen zapamatuje stav, jinak by při startu
                        # pluginu vysypaly toasty o dávno staženém.
                        self._seen_done = done_now
                        self._primed = True
                    else:
                        for tid in done_now - self._seen_done:
                            await decky.emit("transmission_done", names.get(tid, "?"))
                        self._seen_done = done_now
                    await self._check_disk_guard(torrents)
                else:
                    # Démon není – není co chytat. Stav rezervy resetujeme:
                    # po restartu démona mají torrenty nová id.
                    self._primed = False
                    self._admitted.clear()
                    self._disk_pending.clear()
                    seed_last = getattr(self, "_seed_last", None)
                    if isinstance(seed_last, dict):
                        seed_last.clear()
                    delay = WATCH_IDLE
            except asyncio.CancelledError:
                raise
            except Exception as e:
                decky.logger.warning(f"Kontrola na pozadí selhala: {e}")
                delay = WATCH_IDLE
            try:
                await asyncio.wait_for(self._wake.wait(), timeout=delay)
            except asyncio.TimeoutError:
                pass
            self._wake.clear()
