import { toaster } from "@decky/api";
import {
  DialogButton,
  Dropdown,
  Field,
  Focusable,
  ModalRoot,
  PanelSection,
  PanelSectionRow,
  showModal,
  TextField,
} from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { FaDownload, FaImage } from "react-icons/fa";

import { Card, Keyframes, cardStyle } from "./components";
import { showFilePicker, skErrorText } from "./filepicker";
import { COLORS } from "./format";
import { L } from "./i18n";
import {
  addSkTorrentAuto,
  forgetSk,
  getSkPreview,
  getSkState,
  loginSk,
  saveSkCredentials,
  searchSk,
  type SkResult,
  type SkState,
} from "./store";

/* Stav záložky přežije i remount panelu (např. po výběru z Dropdownu). */
interface SkCache {
  query: string;
  category: number;
  searchedQuery: string;
  searchedCategory: number;
  results: SkResult[];
  page: number;
  hasPrev: boolean;
  hasNext: boolean;
  hasSearched: boolean;
}

const skCache: SkCache = {
  query: "",
  category: 0,
  searchedQuery: "",
  searchedCategory: 0,
  results: [],
  page: 0,
  hasPrev: false,
  hasNext: false,
  hasSearched: false,
};

const skPreviewCache = new Map<string, string>();

function cachePreview(id: string, dataUrl: string) {
  skPreviewCache.set(id, dataUrl);
  while (skPreviewCache.size > 40) {
    const oldest = skPreviewCache.keys().next().value;
    if (oldest === undefined) break;
    skPreviewCache.delete(oldest);
  }
}

function PreviewModal({
  title,
  image,
  onClose,
}: {
  title: string;
  image?: string;
  onClose: () => void;
}) {
  return (
    <ModalRoot onCancel={onClose} bAllowFullSize>
      <Focusable
        flow-children="vertical"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "10px",
          padding: "12px",
          maxWidth: "86vw",
          maxHeight: "82vh",
        }}
      >
        <div
          style={{
            fontSize: "14px",
            lineHeight: "18px",
            fontWeight: 700,
            textAlign: "center",
            maxWidth: "78vw",
            color: "#fff",
          }}
        >
          {title}
        </div>
        {image ? (
          <img
            src={image}
            alt={title}
            style={{
              maxWidth: "78vw",
              maxHeight: "62vh",
              objectFit: "contain",
              borderRadius: "6px",
              boxShadow: "0 4px 18px rgba(0,0,0,0.6)",
            }}
          />
        ) : (
          <div style={{ padding: "40px 24px", fontSize: "13px", color: "#c7d5e0" }}>
            {L.skPreviewLoading}
          </div>
        )}
        <DialogButton style={{ width: "180px" }} onClick={onClose}>
          {L.skPreviewClose}
        </DialogButton>
      </Focusable>
    </ModalRoot>
  );
}

function showPreviewModal(title: string, image: string) {
  let modal: ReturnType<typeof showModal> | null = null;
  const close = () => {
    try {
      modal?.Close();
    } catch {
      // okno už může být zavřené
    }
  };
  modal = showModal(<PreviewModal title={title} image={image} onClose={close} />, undefined, {
    strTitle: L.skPreviewTitle,
  });
}

function ResultCard({
  result,
  previewing,
  autoBusy,
  added,
  onAutoDownload,
  onChoose,
  onPreview,
}: {
  result: SkResult;
  previewing: boolean;
  autoBusy: boolean;
  added?: "added" | "updated";
  onAutoDownload: () => void;
  onChoose: () => void;
  onPreview: () => void;
}) {
  const [focused, setFocused] = useState(false);
  const accent = added ? COLORS.seed : previewing ? COLORS.check : COLORS.down;
  const meta = [result.category, result.size, result.date].filter(Boolean).join(" · ");

  return (
    <Focusable
      onActivate={(e) => {
        // A stáhne torrent automaticky (všechny soubory do složky podle kategorie).
        e.preventDefault();
        e.stopPropagation();
        if (!autoBusy) onAutoDownload();
      }}
      onClick={onChoose}
      onOptionsButton={(e) => {
        e.preventDefault();
        if (!e.detail?.is_repeat) onChoose();
      }}
      onSecondaryButton={(e) => {
        e.preventDefault();
        if (!e.detail?.is_repeat) onPreview();
      }}
      onGamepadFocus={() => setFocused(true)}
      onGamepadBlur={() => setFocused(false)}
      onOKActionDescription={autoBusy ? L.skDownloading : L.skAutoDownload}
      onOptionsActionDescription={added ? L.skEditFiles : L.skChooseFiles}
      onSecondaryActionDescription={L.skPreviewAction}
      style={{
        ...cardStyle(accent),
        padding: "10px",
        gap: "6px",
        background: focused ? COLORS.cardFocus : COLORS.card,
        boxShadow: focused ? `0 0 0 1px ${accent}88, 0 2px 10px rgba(0,0,0,0.35)` : "none",
        transition: "background 0.15s ease-out, box-shadow 0.15s ease-out",
      }}
    >
      <div
        style={{
          fontSize: "12px",
          lineHeight: "15px",
          fontWeight: 600,
          color: COLORS.text,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {result.name}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "8px",
          fontSize: "11px",
          lineHeight: "14px",
          color: COLORS.dim,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {meta}
        </span>
        <span style={{ whiteSpace: "nowrap" }}>{L.skSeedsLeeches(result.seeds, result.leeches)}</span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          fontSize: "11px",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            color: added ? COLORS.seed : COLORS.down,
          }}
        >
          <FaDownload size={11} />
          {autoBusy ? L.skDownloading : added ? L.skAdded : L.skAutoDownload}
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            color: previewing ? COLORS.check : COLORS.dim,
          }}
        >
          <FaImage size={11} />
          {L.skPreviewAction}
        </span>
      </div>
    </Focusable>
  );
}

export function SkTorrentView() {
  const [state, setState] = useState<SkState | null>(null);
  const [showAccount, setShowAccount] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const [query, setQuery] = useState(skCache.query);
  const [category, setCategory] = useState(skCache.category);
  const [searchedQuery, setSearchedQuery] = useState(skCache.searchedQuery);
  const [searchedCategory, setSearchedCategory] = useState(skCache.searchedCategory);
  const [results, setResults] = useState<SkResult[]>(skCache.results);
  const [page, setPage] = useState(skCache.page);
  const [hasPrev, setHasPrev] = useState(skCache.hasPrev);
  const [hasNext, setHasNext] = useState(skCache.hasNext);
  const [hasSearched, setHasSearched] = useState(skCache.hasSearched);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<Record<string, "added" | "updated">>({});
  const [autoBusy, setAutoBusy] = useState<Record<string, boolean>>({});
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const requestSeq = useRef(0);

  skCache.query = query;
  skCache.category = category;
  skCache.searchedQuery = searchedQuery;
  skCache.searchedCategory = searchedCategory;
  skCache.results = results;
  skCache.page = page;
  skCache.hasPrev = hasPrev;
  skCache.hasNext = hasNext;
  skCache.hasSearched = hasSearched;

  const configured = !!state?.configured;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const st = await getSkState();
        if (!alive) return;
        setState(st);
        setUsername(st.username || "");
        if (st.configured && !st.loggedIn) {
          const res = await loginSk();
          if (!alive) return;
          if (res.loggedIn) setState((prev) => (prev ? { ...prev, loggedIn: true } : prev));
        }
      } catch {
        if (alive) {
          setState({ ok: false, username: "", configured: false, loggedIn: false, categories: [] });
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const runSearch = async (q: string, cat: number, p: number) => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const res = await searchSk(q, cat, p);
      if (seq !== requestSeq.current) return;
      setHasSearched(true);
      if (!res.ok) {
        setError(skErrorText(res.error));
        setResults([]);
        setHasPrev(false);
        setHasNext(false);
        return;
      }
      const nextResults = res.results || [];
      const nextPage = res.page ?? p;
      const nextHasPrev = !!res.hasPrev;
      const nextHasNext = !!res.hasNext;
      skCache.results = nextResults;
      skCache.page = nextPage;
      skCache.hasPrev = nextHasPrev;
      skCache.hasNext = nextHasNext;
      skCache.hasSearched = true;
      skCache.searchedQuery = q;
      skCache.searchedCategory = cat;
      setResults(nextResults);
      setPage(nextPage);
      setHasPrev(nextHasPrev);
      setHasNext(nextHasNext);
      setSearchedQuery(q);
      setSearchedCategory(cat);
      setAdded({});
    } catch {
      if (seq === requestSeq.current) {
        setError(L.skErrorNetwork);
        setResults([]);
        setHasPrev(false);
        setHasNext(false);
      }
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (!skCache.hasSearched) void runSearch("", 0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeQuery = (value: string) => {
    skCache.query = value;
    setQuery(value);
  };

  const changeCategory = (value: number) => {
    skCache.category = value;
    setCategory(value);
  };

  const submitSearch = () => {
    skCache.searchedQuery = query;
    skCache.searchedCategory = category;
    void runSearch(query, category, 0);
  };

  const saveAccount = async () => {
    setSaving(true);
    setSaveMsg(null);
    try {
      const res = await saveSkCredentials(username, password);
      if (!res.ok) {
        setSaveMsg({ kind: "err", text: skErrorText(res.error) });
        return;
      }
      const fresh = await getSkState();
      setState(fresh);
      setUsername(fresh.username || username);
      if (fresh.loggedIn) {
        setPassword("");
        setShowAccount(false);
        setSaveMsg({ kind: "ok", text: L.skLoggedInAs(fresh.username) });
      } else {
        setSaveMsg({ kind: "err", text: L.skErrorLogin });
      }
    } catch {
      setSaveMsg({ kind: "err", text: L.skErrorNetwork });
    } finally {
      setSaving(false);
    }
  };

  const forgetAccount = async () => {
    try {
      await forgetSk();
      const fresh = await getSkState();
      setState(fresh);
      setUsername("");
      setPassword("");
      setSaveMsg(null);
      setShowAccount(true);
    } catch {
      setSaveMsg({ kind: "err", text: L.skErrorNetwork });
    }
  };

  const openPreview = async (r: SkResult) => {
    const cached = skPreviewCache.get(r.id);
    if (cached) {
      showPreviewModal(r.name, cached);
      return;
    }
    if (previewingId) return;
    setPreviewingId(r.id);
    let open = true;
    let modal: ReturnType<typeof showModal> | null = null;
    const close = () => {
      open = false;
      try {
        modal?.Close();
      } catch {
        // okno už může být zavřené
      }
    };
    modal = showModal(<PreviewModal title={r.name} onClose={close} />, undefined, {
      strTitle: L.skPreviewTitle,
    });
    try {
      const res = await getSkPreview(r.detail);
      if (!res.ok || !res.dataUrl) {
        close();
        toaster.toast({ title: L.skErrorTitle, body: skErrorText(res.error) });
        return;
      }
      cachePreview(r.id, res.dataUrl);
      if (open) {
        try {
          modal.Update(
            <PreviewModal title={r.name} image={res.dataUrl} onClose={close} />,
          );
        } catch {
          // okno mezitím zmizelo
        }
      }
    } catch {
      close();
      toaster.toast({ title: L.skErrorTitle, body: L.skErrorNetwork });
    } finally {
      setPreviewingId(null);
    }
  };

  const autoDownload = async (r: SkResult) => {
    if (autoBusy[r.id]) return;
    setAutoBusy((prev) => ({ ...prev, [r.id]: true }));
    try {
      const res = await addSkTorrentAuto(r.detail, r.categoryId ?? 0);
      if (!res.ok) {
        toaster.toast({ title: L.skErrorTitle, body: skErrorText(res.error) });
        return;
      }
      const kind = res.duplicate ? "updated" : "added";
      setAdded((prev) => ({ ...prev, [r.id]: kind }));
      toaster.toast({
        title: res.duplicate ? L.skUpdatedToast : L.skAddedToast,
        body: r.name,
      });
    } catch {
      toaster.toast({ title: L.skErrorTitle, body: L.skErrorNetwork });
    } finally {
      setAutoBusy((prev) => {
        const next = { ...prev };
        delete next[r.id];
        return next;
      });
    }
  };

  const openFiles = (r: SkResult) => {
    showFilePicker({
      title: r.name,
      source: { kind: "sktorrent", detail: r.detail, categoryId: r.categoryId ?? 0 },
      onDone: (kind) => {
        setAdded((prev) => ({ ...prev, [r.id]: kind }));
        toaster.toast({
          title: kind === "updated" ? L.skUpdatedToast : L.skAddedToast,
          body: r.name,
        });
      },
    });
  };

  const categories = state?.categories ?? [];
  const categoryOptions = [
    { data: 0, label: L.skAllCategories },
    ...categories.filter((c) => c.id !== 0).map((c) => ({ data: c.id, label: c.name })),
  ];

  return (
    <PanelSection>
      <Keyframes />

      {state === null ? (
        <PanelSectionRow>
          <Field label={L.skAccountTitle} description={L.skSearching} bottomSeparator="none" />
        </PanelSectionRow>
      ) : !configured || showAccount ? (
        <>
          {!configured && (
            <PanelSectionRow>
              <Field
                label={L.skNotConfiguredTitle}
                description={L.skNotConfiguredText}
                bottomSeparator="none"
              />
            </PanelSectionRow>
          )}
          <PanelSectionRow>
            <TextField
              label={L.skUserLabel}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </PanelSectionRow>
          <PanelSectionRow>
            <TextField
              label={L.skPassLabel}
              bIsPassword
              value={password}
              description={configured ? L.skPassKeepDesc : undefined}
              onChange={(e) => setPassword(e.target.value)}
            />
          </PanelSectionRow>
          <PanelSectionRow>
            <DialogButton
              disabled={saving}
              onClick={() => void saveAccount()}
              style={{ padding: "8px", fontSize: "12px" }}
            >
              {saving ? L.skSaving : L.skLoginSave}
            </DialogButton>
          </PanelSectionRow>
          {saveMsg && (
            <PanelSectionRow>
              <div
                style={{
                  fontSize: "11px",
                  lineHeight: "14px",
                  color: saveMsg.kind === "err" ? COLORS.error : COLORS.seed,
                }}
              >
                {saveMsg.text}
              </div>
            </PanelSectionRow>
          )}
          {configured && (
            <PanelSectionRow>
              <Focusable style={{ display: "flex", gap: "8px" }}>
                <DialogButton
                  style={{ flex: 1, minWidth: 0, padding: "7px", fontSize: "12px" }}
                  onClick={() => {
                    setShowAccount(false);
                    setSaveMsg(null);
                  }}
                >
                  {L.skHideAccount}
                </DialogButton>
                <DialogButton
                  style={{ flex: 1, minWidth: 0, padding: "7px", fontSize: "12px" }}
                  onClick={() => void forgetAccount()}
                >
                  {L.skForget}
                </DialogButton>
              </Focusable>
            </PanelSectionRow>
          )}
          <PanelSectionRow>
            <div style={{ fontSize: "10px", lineHeight: "13px", color: COLORS.faint }}>
              {L.skCredsNote}
            </div>
          </PanelSectionRow>
        </>
      ) : (
        <PanelSectionRow>
          <Focusable
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "12px", fontWeight: 600, color: COLORS.text }}>
                {L.skAccountTitle}
              </div>
              <div
                style={{
                  fontSize: "11px",
                  color: state.loggedIn ? COLORS.seed : COLORS.dim,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {state.loggedIn
                  ? L.skLoggedInAs(state.username)
                  : L.skAccountSaved(state.username)}
              </div>
            </div>
            <DialogButton
              style={{ width: "auto", padding: "6px 10px", fontSize: "12px" }}
              onClick={() => setShowAccount(true)}
            >
              {L.skAccountBtn}
            </DialogButton>
          </Focusable>
        </PanelSectionRow>
      )}

      <PanelSectionRow>
        <TextField
          label={L.skSearchLabel}
          value={query}
          onChange={(e) => changeQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submitSearch();
          }}
        />
      </PanelSectionRow>
      <PanelSectionRow>
        <Dropdown
          menuLabel={L.skCategoryLabel}
          rgOptions={categoryOptions}
          selectedOption={category}
          onChange={(opt) => changeCategory(Number(opt.data))}
        />
      </PanelSectionRow>
      <PanelSectionRow>
        <DialogButton
          disabled={loading}
          onClick={submitSearch}
          style={{ padding: "8px", fontSize: "12px" }}
        >
          {loading ? L.skSearching : L.skSearchBtn}
        </DialogButton>
      </PanelSectionRow>

      {error && (
        <PanelSectionRow>
          <div style={{ fontSize: "11px", lineHeight: "14px", color: COLORS.error }}>{error}</div>
        </PanelSectionRow>
      )}

      {loading && results.length === 0 && (
        <PanelSectionRow>
          <Card>
            <div style={{ fontSize: "12px", color: COLORS.dim }}>{L.skSearching}</div>
          </Card>
        </PanelSectionRow>
      )}

      {!loading && hasSearched && results.length === 0 && !error && (
        <PanelSectionRow>
          <Field label={L.skNoResults} bottomSeparator="none" />
        </PanelSectionRow>
      )}

      {results.map((r) => (
        <PanelSectionRow key={r.id}>
          <ResultCard
            result={r}
            previewing={previewingId === r.id}
            autoBusy={!!autoBusy[r.id]}
            added={added[r.id]}
            onAutoDownload={() => void autoDownload(r)}
            onChoose={() => openFiles(r)}
            onPreview={() => void openPreview(r)}
          />
        </PanelSectionRow>
      ))}

      {results.length > 0 && (
        <PanelSectionRow>
          <Focusable
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
            }}
          >
            <DialogButton
              disabled={!hasPrev || loading}
              onClick={() => void runSearch(searchedQuery, searchedCategory, Math.max(page - 1, 0))}
              style={{ flex: 1, minWidth: 0, padding: "7px", fontSize: "12px" }}
            >
              {L.skPrev}
            </DialogButton>
            <span style={{ fontSize: "11px", color: COLORS.dim, whiteSpace: "nowrap" }}>
              {L.skPage(page + 1)}
            </span>
            <DialogButton
              disabled={!hasNext || loading}
              onClick={() => void runSearch(searchedQuery, searchedCategory, page + 1)}
              style={{ flex: 1, minWidth: 0, padding: "7px", fontSize: "12px" }}
            >
              {L.skNext}
            </DialogButton>
          </Focusable>
        </PanelSectionRow>
      )}
    </PanelSection>
  );
}
