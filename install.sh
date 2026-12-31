#!/bin/bash
# DeckTorrent — instalace jedním příkazem.
#
#   ~/Documents/DeckTorrent/install.sh              plná instalace
#   ~/Documents/DeckTorrent/install.sh --uninstall  odebrat (soubory a stahování zůstanou)
#
# Skript je idempotentní: spouštějte ho kolikrát chcete, opakované spuštění
# opraví, co se rozjelo, a nic nerozbije. sudo se zeptá jednou a jen kvůli
# dvěma věcem: plugin Decky žije v root adresáři a spánkový hook v /etc.

set -uo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PFX="$HOME/.local/opt/transmission"
CFGDIR="$HOME/.config/transmission-daemon"
UNIT="$HOME/.config/systemd/user/transmission-daemon.service"
APPS="$HOME/.local/share/applications"
ICONDIR="$HOME/.local/share/icons/hicolor/scalable/apps"
PLUGDIR="/home/deck/homebrew/plugins/DeckTorrent"
OLDPLUGDIR="/home/deck/homebrew/plugins/TransmissionMonitor"
LOGDIR="/home/deck/homebrew/logs/DeckTorrent"
OLDLOGDIR="/home/deck/homebrew/logs/TransmissionMonitor"
DOWNLOADS="${DECKTORRENT_DOWNLOADS:-$HOME/Downloads}"
WATCH="${DECKTORRENT_WATCH:-$HOME/Torrents}"
MIRROR=https://steamdeck-packages.steamos.cloud/archlinux-mirror/extra-3.8/os/x86_64
PKGS=(transmission-cli-4.0.6-10 libnatpmp-20230423-3 miniupnpc-2.3.3-1 libb64-1.2.1-5)

G='\033[32m'; R='\033[31m'; Y='\033[33m'; B='\033[36m'; D='\033[2m'; N='\033[0m'
step()  { echo -e "\n${B}▸ $*${N}"; }
ok()    { echo -e "  ${G}✓${N} $*"; }
skip()  { echo -e "  ${D}·${N} ${D}$*${N}"; }
warn()  { echo -e "  ${Y}!${N} $*"; WARNED=$((WARNED+1)); }
die()   { echo -e "  ${R}✗${N} $*"; exit 1; }
WARNED=0
SUDO_OK=0
DO_PLUGIN=1
DO_HOOK=1
FORCE_BIN=0
MODE=install

while [ $# -gt 0 ]; do
    case "$1" in
        --uninstall)      MODE=uninstall ;;
        --no-plugin)      DO_PLUGIN=0 ;;
        --no-sleep-hook)  DO_HOOK=0 ;;
        --force-binaries) FORCE_BIN=1 ;;
        -h|--help)
            sed -n '2,10p' "$0" | sed 's/^# \?//'
            echo "Přepínače: --uninstall --no-plugin --no-sleep-hook --force-binaries"
            exit 0 ;;
        *) die "neznámý přepínač: $1 (viz --help)" ;;
    esac
    shift
done

[ "$(id -u)" -ne 0 ] || die "spouštějte jako běžný uživatel, bez sudo – heslo se zeptám sám"

need_sudo() {
    # Jeden dotaz na heslo pro celý běh. Bez hesla to není problém, jen
    # přeskočíme kroky, které potřebují root, a řekneme, co dodělat ručně.
    [ "$SUDO_OK" = 1 ] && return 0
    [ "$SUDO_OK" = 2 ] && return 1
    if sudo -n true 2>/dev/null || sudo -v 2>/dev/null; then
        SUDO_OK=1
        # Udržujeme heslo „teplé“, dokud běží instalace.
        while sudo -n true 2>/dev/null; do sleep 30; kill -0 "$$" 2>/dev/null || exit; done &
        SUDO_KEEPALIVE=$!
        return 0
    fi
    SUDO_OK=2
    return 1
}

cleanup() { [ -n "${SUDO_KEEPALIVE:-}" ] && kill "$SUDO_KEEPALIVE" 2>/dev/null; }
trap cleanup EXIT

# ─── Odinstalace ─────────────────────────────────────────────────────────────

if [ "$MODE" = uninstall ]; then
    step "Zastavuji démona"
    systemctl --user disable --now transmission-daemon 2>/dev/null && ok "služba vypnuta" || skip "služba stejně neběžela"

    step "Odstraňuji zástupce a obsluhu odkazů"
    rm -f "$APPS"/decktorrent-*.desktop "$APPS"/transmission-daemon-add.desktop \
          "$APPS"/transmission-daemon.desktop "$APPS"/transmission-gui.desktop
    update-desktop-database "$APPS" 2>/dev/null
    ok "zástupci odstraněni"

    step "Odstraňuji plugin Decky"
    if need_sudo; then
        sudo rm -rf "$PLUGDIR" "$OLDPLUGDIR"
        sudo rm -f /etc/systemd/system-sleep/transmission.sh
        sudo systemctl restart plugin_loader 2>/dev/null
        ok "plugin a spánkový hook odstraněny"
    else
        warn "bez sudo nelze odstranit: sudo rm -rf $PLUGDIR /etc/systemd/system-sleep/transmission.sh"
    fi

    # Adresáře logů Decky patří uživateli, sudo na ně není potřeba.
    # OLDLOGDIR zůstal po starém názvu pluginu – také ho uklidíme.
    step "Odstraňuji logy pluginu"
    if rm -rf "$LOGDIR" "$OLDLOGDIR" 2>/dev/null; then
        ok "logy odstraněny"
    else
        warn "nepodařilo se odstranit: $LOGDIR $OLDLOGDIR"
    fi

    echo -e "\n${G}Hotovo.${N} Binárky ($PFX), nastavení ($CFGDIR) a samotná stahování zůstala na místě."
    echo -e "${D}Smazat i je: rm -rf $PFX $CFGDIR $UNIT${N}\n"
    exit 0
fi

# ─── Instalace ───────────────────────────────────────────────────────────────

echo -e "\n${B}DeckTorrent${N} — torrenty v herním režimu Steam Decku"
echo -e "${D}repozitář: $REPO${N}"

step "1/9  Kontroluji prostředí"
for tool in curl bsdtar python3 systemctl; do
    command -v "$tool" >/dev/null || die "chybí příkaz $tool – bez něj instalace není možná"
done
ok "potřebné nástroje jsou na místě"
[ -d /home/deck/homebrew ] || { warn "Decky Loader nenalezen – plugin není kam nainstalovat"; DO_PLUGIN=0; }

step "2/9  Transmission 4.0.6 v domovském adresáři"
if [ "$FORCE_BIN" = 0 ] && [ -x "$PFX/bin/transmission-daemon" ]; then
    skip "už rozbaleno ($PFX)"
else
    # Do /usr instalovat nelze: SteamOS přepisuje kořen při každé aktualizaci,
    # a služba zůstane s neexistující binárkou. $HOME aktualizace nechává být.
    TMP=$(mktemp -d)
    for f in "${PKGS[@]}"; do
        echo -ne "  ${D}stahuji $f…${N}\r"
        curl -sfLO --output-dir "$TMP" "$MIRROR/$f-x86_64.pkg.tar.zst" \
            || die "nestáhl se $f – zkontrolujte internet"
        bsdtar -xf "$TMP/$f-x86_64.pkg.tar.zst" -C "$TMP" || die "nerozbalil se $f"
    done
    mkdir -p "$PFX/bin" "$PFX/lib" "$PFX/share"
    cp "$TMP"/usr/bin/transmission-* "$PFX/bin/"
    cp -P "$TMP"/usr/lib/libb64.so.0* "$TMP"/usr/lib/libminiupnpc.so.21* "$TMP"/usr/lib/libnatpmp.so.1* "$PFX/lib/" 2>/dev/null
    cp -r "$TMP"/usr/share/transmission "$PFX/share/"
    rm -rf "$TMP"
    ok "rozbaleno do $PFX ($(du -sh "$PFX" | cut -f1))"
fi

mkdir -p "$HOME/.local/bin"
cat > "$HOME/.local/bin/transmission-remote" <<WRAP
#!/bin/bash
# Obal: bez LD_LIBRARY_PATH binárka nenajde své tři knihovny.
export LD_LIBRARY_PATH="$PFX/lib\${LD_LIBRARY_PATH:+:\$LD_LIBRARY_PATH}"
exec "$PFX/bin/transmission-remote" "\$@"
WRAP
chmod +x "$HOME/.local/bin/transmission-remote"
ok "transmission-remote je dostupné z PATH"

step "3/9  Adresáře stahování"
mkdir -p "$DOWNLOADS" "$WATCH" "$CFGDIR"
ok "stahování: $DOWNLOADS"
ok "sledovaná složka: $WATCH  ${D}(vložíte .torrent – začne se stahovat)${N}"

step "4/9  Nastavení démona"
systemctl --user stop transmission-daemon 2>/dev/null   # konfiguraci upravujeme jen se zastaveným démonem: živý si ji přepíše svou
python3 - "$CFGDIR/settings.json" "$DOWNLOADS" "$WATCH" <<'PY'
import json, os, sys

path, downloads, watch = sys.argv[1], sys.argv[2], sys.argv[3]
try:
    with open(path) as f:
        cfg = json.load(f)
except Exception:
    cfg = {}

# Nastavujeme jen to, bez čeho DeckTorrent nefunguje nebo funguje špatně.
# Ostatní – rychlosti, limity, šifrování – zůstává, jak si uživatel nastavil.
cfg.update({
    "rpc-enabled": True,                     # bez RPC není plugin ani web
    "rpc-port": 9091,
    "rpc-bind-address": "127.0.0.1",         # ven to nesvítí
    "rpc-whitelist": "127.0.0.1,::1",
    "rpc-whitelist-enabled": True,
    "rpc-authentication-required": False,    # posloucháme jen na localhostu, heslo je zbytečné
    "download-dir": downloads,
    "watch-dir": watch,
    "watch-dir-enabled": True,
    "start-added-torrents": True,
    "rename-partial-files": True,
    "ratio-limit": 0,                        # po stažení neseedujeme: Deck je stejně na baterce
    "ratio-limit-enabled": True,
    "idle-seeding-limit": 5,
    "idle-seeding-limit-enabled": True,
    "peer-port-random-on-start": False,
    "port-forwarding-enabled": True,
    "utp-enabled": True,
})
cfg.setdefault("peer-port", 51413)
cfg.setdefault("cache-size-mb", 16)          # méně zápisů na SSD/kartu
cfg.setdefault("encryption", 1)

os.makedirs(os.path.dirname(path), exist_ok=True)
with open(path, "w") as f:
    json.dump(cfg, f, indent=4, sort_keys=True, ensure_ascii=False)
print(f"  klíčů v konfiguraci: {len(cfg)}")
PY
[ $? -eq 0 ] && ok "RPC zapnuto, automatické seedování po stažení vypnuto" || die "nepodařilo se zapsat settings.json"

step "5/9  Služba na pozadí"
mkdir -p "$(dirname "$UNIT")"
cat > "$UNIT" <<UNITFILE
[Unit]
Description=Transmission BitTorrent Daemon (DeckTorrent)
After=network-online.target
Wants=network-online.target
# Bez limitu by služba s chybějící binárkou upadala do nekonečného cyklu restartů
# (jednou to za jedno stahování napočítalo 3393 restartů).
StartLimitIntervalSec=300
StartLimitBurst=3

[Service]
Type=simple
Environment=LD_LIBRARY_PATH=%h/.local/opt/transmission/lib
Environment=TRANSMISSION_WEB_HOME=%h/.local/opt/transmission/share/transmission/public_html
ExecStart=%h/.local/opt/transmission/bin/transmission-daemon --foreground --config-dir %h/.config/transmission-daemon
Restart=on-failure
RestartSec=10

[Install]
WantedBy=default.target
UNITFILE
systemctl --user daemon-reload
systemctl --user enable --now transmission-daemon >/dev/null 2>&1
for _ in $(seq 1 20); do systemctl --user -q is-active transmission-daemon && break; sleep 0.25; done
if systemctl --user -q is-active transmission-daemon; then
    ok "démon běží a je v automatickém spouštění"
else
    warn "démon nenaběhl – podívejte se: journalctl --user -u transmission-daemon -n 30"
fi

# Bez linger démon umře spolu s relací – a přechod plocha ⇄ herní režim ji mění.
if [ "$(loginctl show-user "$USER" --property=Linger --value 2>/dev/null)" != "yes" ]; then
    if need_sudo && sudo loginctl enable-linger "$USER" 2>/dev/null; then
        ok "stahování přežijí odhlášení (linger zapnut)"
    else
        warn "zapněte ručně, jinak se stahování zastaví při změně režimu: sudo loginctl enable-linger $USER"
    fi
else
    skip "linger už je zapnutý"
fi

step "6/9  Zástupci a obsluha magnet odkazů"
mkdir -p "$APPS" "$ICONDIR"
cp "$REPO/assets/decktorrent.svg" "$ICONDIR/decktorrent.svg" 2>/dev/null && ok "ikona nainstalována"
rm -f "$APPS/transmission-daemon.desktop" "$APPS/transmission-gui.desktop" "$APPS/transmission-daemon-add.desktop"

make_desktop() {  # název_souboru  název  popis  příkaz  skrytý
    cat > "$APPS/$1" <<DESKTOP
[Desktop Entry]
Type=Application
Name=$2
Comment=$3
Exec=$4
Icon=decktorrent
Terminal=false
Categories=Network;FileTransfer;
DESKTOP
    [ -n "${5:-}" ] && printf '%s\n' "$5" >> "$APPS/$1"
}

make_desktop decktorrent-gui.desktop "DeckTorrent" \
    "Správa stahování – webové rozhraní démona na pozadí" \
    "$REPO/scripts/transmission-gui.sh"
make_desktop decktorrent-daemon.desktop "DeckTorrent (na pozadí)" \
    "Spustit stahování na pozadí – funguje i v herním režimu" \
    "$REPO/scripts/transmission-daemon.sh"
make_desktop decktorrent-add.desktop "DeckTorrent (přidat torrent)" \
    "Přidat .torrent nebo magnet odkaz do démona na pozadí" \
    "$REPO/scripts/torrent-add.sh %U" \
    "NoDisplay=true
MimeType=application/x-bittorrent;x-scheme-handler/magnet;"

chmod +x "$REPO"/scripts/*.sh
update-desktop-database "$APPS" 2>/dev/null
xdg-mime default decktorrent-add.desktop application/x-bittorrent 2>/dev/null
xdg-mime default decktorrent-add.desktop x-scheme-handler/magnet 2>/dev/null
ok "zástupci v menu, magnet odkazy míří přímo do démona"

step "7/9  Plugin Decky"
if [ "$DO_PLUGIN" = 0 ]; then
    skip "přeskočeno"
elif [ ! -f "$REPO/plugin/dist/index.js" ] && ! command -v npm >/dev/null; then
    warn "chybí buď sestavený plugin/dist/index.js, nebo npm – sestavte na stroji s Node a zopakujte"
else
    # Přeskládáme, jen když jsou zdrojáky novější než bundle – jinak dáme hotový dist z repozitáře.
    STALE=$(find "$REPO/plugin/src" -newer "$REPO/plugin/dist/index.js" -print -quit 2>/dev/null)
    if command -v npm >/dev/null && { [ ! -f "$REPO/plugin/dist/index.js" ] || [ -n "$STALE" ]; }; then
        echo -e "  ${D}sestavuji frontend…${N}"
        (
            cd "$REPO/plugin" || exit 1
            [ -d node_modules ] || npm ci >/dev/null 2>&1
            npm run build >/dev/null 2>&1
        ) && ok "frontend sestaven" || warn "sestavení selhalo, instaluji předchozí dist"
    fi
    if need_sudo; then
        sudo rm -rf "$PLUGDIR" "$OLDPLUGDIR"   # starý název pluginu – jinak by v menu byly dvě kopie
        sudo mkdir -p "$PLUGDIR/dist"
        for f in plugin.json package.json main.py LICENSE README.md; do
            [ -f "$REPO/plugin/$f" ] && sudo cp "$REPO/plugin/$f" "$PLUGDIR/$f"
        done
        sudo cp "$REPO/plugin/dist/index.js" "$PLUGDIR/dist/index.js"
        sudo chown -R root:root "$PLUGDIR"
        sudo systemctl restart plugin_loader
        for _ in $(seq 1 20); do
            grep -qs "DeckTorrent spuštěn" "$HOME"/homebrew/logs/DeckTorrent/*.log && break
            sleep 0.5
        done
        if grep -qs "DeckTorrent spuštěn" "$HOME"/homebrew/logs/DeckTorrent/*.log; then
            ok "plugin načten ($(du -sh "$PLUGDIR" | cut -f1))"
        else
            warn "zavaděč se neozval – sudo journalctl -u plugin_loader -n 50"
        fi
    else
        warn "bez sudo plugin nenainstaluji: sudo $REPO/scripts/deploy.sh"
    fi
fi

step "8/9  Spánkový hook"
if [ "$DO_HOOK" = 0 ]; then
    skip "přeskočeno"
elif need_sudo; then
    sudo mkdir -p /etc/systemd/system-sleep
    sudo install -m 755 "$REPO/scripts/transmission-sleep-hook.sh" /etc/systemd/system-sleep/transmission.sh \
        && ok "torrenty se před spánkem pozastaví a po probuzení pokračují" \
        || warn "nepodařilo se nainstalovat hook"
else
    warn "bez sudo: sudo install -m 755 $REPO/scripts/transmission-sleep-hook.sh /etc/systemd/system-sleep/transmission.sh"
fi

step "9/9  Kontrola"
sleep 1
if "$HOME/.local/bin/transmission-remote" -l >/dev/null 2>&1; then
    ok "RPC odpovídá na localhost:9091"
else
    warn "RPC mlčí – spusťte: systemctl --user restart transmission-daemon"
fi

echo
if [ "$WARNED" -eq 0 ]; then
    echo -e "${G}Hotovo. Vše funguje.${N}"
else
    echo -e "${Y}Hotovo, ale $WARNED položek vyžaduje pozornost – viz řádky „!“ výše.${N}"
fi
printf '%b' "$(cat <<SUMMARY

  ${B}Jak používat${N}
   • Herní režim: tlačítko „⋯“ → Decky → ${B}DeckTorrent${N} – průběh, rychlosti, pauza, Y = akce
   • Plocha: zástupce ${B}DeckTorrent${N} (webové rozhraní), nebo prostě otevřete magnet odkaz
   • Automatické načtení: vložte .torrent do ${B}$WATCH${N}
   • Stahování: ${B}$DOWNLOADS${N}

  ${D}Diagnostika: $REPO/scripts/selftest.sh${N}
  ${D}Odinstalace: $REPO/install.sh --uninstall${N}

SUMMARY
)"
