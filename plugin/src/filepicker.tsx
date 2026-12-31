import {
  DialogButton,
  Focusable,
  ModalRoot,
  showModal,
} from "@decky/ui";
import { useEffect, useState } from "react";
import { FaCheckSquare, FaRegSquare } from "react-icons/fa";

import { COLORS, humanSize } from "./format";
import { L } from "./i18n";
import {
  addSkTorrentSelected,
  prepareSkTorrent,
  prepareTorrentFiles,
  setTorrentFiles,
  type SkDest,
  type SkFile,
  type SkPrepareResponse,
} from "./store";

export function skErrorText(code?: string): string {
  switch (code) {
    case "network_error":
      return L.skErrorNetwork;
    case "login_failed":
      return L.skErrorLogin;
    case "login_required":
      return L.skErrorLoginRequired;
    case "not_configured":
      return L.skErrorNotConfigured;
    case "missing_credentials":
      return L.skErrorMissing;
    case "no_daemon":
      return L.skErrorNoDaemon;
    case "rpc_failed":
      return L.skErrorRpc;
    case "no_preview":
      return L.skErrorNoPreview;
    case "preview_failed":
      return L.skErrorPreview;
    case "no_files":
      return L.skErrorNoFiles;
    case "bad_destination":
      return L.skErrorBadDestination;
    case "not_found":
      return L.skErrorNoTorrent;
    case "download_failed":
    case "bad_request":
    default:
      return L.skErrorDownload;
  }
}

export type FilePickerSource =
  | { kind: "sktorrent"; detail: string; categoryId: number }
  | { kind: "torrent"; torrentId: number };

function FileRow({
  file,
  selected,
  onToggle,
}: {
  file: SkFile;
  selected: boolean;
  onToggle: () => void;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <Focusable
      onActivate={onToggle}
      onGamepadFocus={() => setFocused(true)}
      onGamepadBlur={() => setFocused(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        padding: "7px 8px",
        borderRadius: "4px",
        background: focused ? COLORS.cardFocus : COLORS.card,
        border: focused
          ? `1px solid ${COLORS.down}`
          : "1px solid rgba(255,255,255,0.08)",
        transition: "background 0.12s ease-out",
      }}
    >
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          color: selected ? COLORS.seed : COLORS.faint,
          flexShrink: 0,
        }}
      >
        {selected ? <FaCheckSquare size={14} /> : <FaRegSquare size={14} />}
      </span>
      <span
        style={{
          flex: "1 1 0",
          minWidth: 0,
          fontSize: "12px",
          lineHeight: "15px",
          color: COLORS.text,
          overflowWrap: "anywhere",
          wordBreak: "break-word",
        }}
      >
        {file.name}
      </span>
      <span
        style={{
          flexShrink: 0,
          fontSize: "11px",
          color: COLORS.dim,
          whiteSpace: "nowrap",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {humanSize(file.size)}
      </span>
    </Focusable>
  );
}

function FilePickerModal({
  title,
  source,
  onDone,
  onClose,
}: {
  title: string;
  source: FilePickerSource;
  onDone: (kind: "added" | "updated") => void;
  onClose: () => void;
}) {
  const isTorrent = source.kind === "torrent";
  const detail = source.kind === "sktorrent" ? source.detail : "";
  const categoryId = source.kind === "sktorrent" ? source.categoryId : 0;
  const torrentId = source.kind === "torrent" ? source.torrentId : 0;

  const [data, setData] = useState<SkPrepareResponse | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [dest, setDest] = useState<SkDest>("downloads");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = isTorrent
          ? await prepareTorrentFiles(torrentId)
          : await prepareSkTorrent(detail, categoryId);
        if (!alive) return;
        if (!res.ok || !res.files || res.files.length === 0) {
          setError(skErrorText(res.error));
          return;
        }
        setData(res);
        const all = res.files.map((f) => f.index);
        setSelected(new Set(res.selected ?? all));
        setDest(res.destination ?? "downloads");
      } catch {
        if (alive) setError(L.skErrorNetwork);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [isTorrent, detail, categoryId, torrentId]);

  const files = data?.files ?? [];
  const selectedBytes = files.reduce(
    (sum, f) => sum + (selected.has(f.index) ? f.size : 0),
    0,
  );
  const destOrder: SkDest[] = ["downloads", "videos", "music"];
  const destLabels: Record<SkDest, string> = {
    downloads: L.skDestDownloads,
    videos: L.skDestVideos,
    music: L.skDestMusic,
  };
  const destPath = data?.existing
    ? data.destinationPath || data.destinations?.[data.destination ?? dest] || ""
    : data?.destinations?.[dest] || data?.destinationPath || "";

  const toggle = (index: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
    setError(null);
  };

  const confirm = async () => {
    if (selected.size === 0) {
      setError(L.skErrorNoFiles);
      return;
    }
    setSaving(true);
    setError(null);
    const indices = Array.from(selected).sort((a, b) => a - b);
    try {
      if (isTorrent) {
        const res = await setTorrentFiles(torrentId, indices);
        if (!res.ok) {
          setError(skErrorText(res.error));
          return;
        }
        onDone("updated");
      } else {
        const res = await addSkTorrentSelected(
          detail,
          indices,
          data?.existing ? data.destination ?? "downloads" : dest,
        );
        if (!res.ok) {
          setError(skErrorText(res.error));
          return;
        }
        onDone(res.duplicate ? "updated" : "added");
      }
      onClose();
    } catch {
      setError(L.skErrorNetwork);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalRoot onCancel={onClose} bAllowFullSize>
      <Focusable
        flow-children="vertical"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          padding: "8px 10px",
          width: "100%",
          maxWidth: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          maxHeight: "82vh",
          overflowX: "hidden",
          color: "#fff",
        }}
      >
        <div
          style={{
            fontSize: "13px",
            lineHeight: "17px",
            fontWeight: 700,
            textAlign: "center",
            overflowWrap: "anywhere",
            wordBreak: "break-word",
          }}
        >
          {title}
        </div>

        {loading ? (
          <div
            style={{
              padding: "30px 16px",
              textAlign: "center",
              fontSize: "13px",
              color: "#c7d5e0",
            }}
          >
            {L.skFilesLoading}
          </div>
        ) : !data ? (
          <div style={{ fontSize: "12px", color: COLORS.error, textAlign: "center" }}>
            {error ?? L.skErrorDownload}
          </div>
        ) : (
          <>
            {data.existing && (
              <div style={{ fontSize: "11px", lineHeight: "14px", color: COLORS.check, overflowWrap: "anywhere" }}>
                {L.skFilesExistingNote}
              </div>
            )}
            <div style={{ fontSize: "11px", color: COLORS.dim, overflowWrap: "anywhere" }}>
              {L.skSelectedCount(selected.size, files.length, humanSize(selectedBytes))}
            </div>

            <Focusable
              flow-children="horizontal"
              style={{ display: "flex", gap: "6px", width: "100%", minWidth: 0, boxSizing: "border-box" }}
            >
              <DialogButton
                style={{ flex: "1 1 0", minWidth: 0, maxWidth: "100%", boxSizing: "border-box", padding: "6px", fontSize: "11px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                onClick={() => {
                  setSelected(new Set(files.map((f) => f.index)));
                  setError(null);
                }}
              >
                {L.skSelectAll}
              </DialogButton>
              <DialogButton
                style={{ flex: "1 1 0", minWidth: 0, maxWidth: "100%", boxSizing: "border-box", padding: "6px", fontSize: "11px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                onClick={() => {
                  setSelected(new Set());
                  setError(null);
                }}
              >
                {L.skSelectNone}
              </DialogButton>
            </Focusable>

            <Focusable
              flow-children="vertical"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "4px",
                width: "100%",
                maxWidth: "100%",
                minWidth: 0,
                boxSizing: "border-box",
                maxHeight: "38vh",
                overflowY: "auto",
                overflowX: "hidden",
                paddingRight: "4px",
              }}
            >
              {files.map((f) => (
                <FileRow
                  key={f.index}
                  file={f}
                  selected={selected.has(f.index)}
                  onToggle={() => toggle(f.index)}
                />
              ))}
            </Focusable>

            {!data.existing && (
              <>
                <div style={{ fontSize: "12px", fontWeight: 600, marginTop: "2px" }}>
                  {L.skDestLabel}
                </div>
                <Focusable
                  flow-children="horizontal"
                  style={{ display: "flex", gap: "6px", width: "100%", minWidth: 0, boxSizing: "border-box" }}
                >
                  {destOrder.map((mode) => {
                    const active = dest === mode;
                    return (
                      <DialogButton
                        key={mode}
                        style={{
                          flex: "1 1 0",
                          minWidth: 0,
                          maxWidth: "100%",
                          boxSizing: "border-box",
                          padding: "7px",
                          fontSize: "12px",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          color: active ? COLORS.text : COLORS.dim,
                          background: active
                            ? "rgba(26,159,255,0.28)"
                            : "rgba(0,0,0,0.22)",
                          border: active
                            ? `1px solid ${COLORS.down}`
                            : "1px solid rgba(255,255,255,0.12)",
                        }}
                        onClick={() => setDest(mode)}
                      >
                        {destLabels[mode]}
                      </DialogButton>
                    );
                  })}
                </Focusable>
                {destPath && (
                  <div
                    style={{
                      fontSize: "10px",
                      lineHeight: "13px",
                      color: COLORS.faint,
                      overflowWrap: "anywhere",
                      wordBreak: "break-word",
                    }}
                  >
                    {destPath}
                  </div>
                )}
              </>
            )}
            {data.existing && destPath && (
              <div
                style={{
                  fontSize: "10px",
                  lineHeight: "13px",
                  color: COLORS.faint,
                  overflowWrap: "anywhere",
                  wordBreak: "break-word",
                }}
              >
                {L.skFilesExistingDest(destPath)}
              </div>
            )}

            {error && (
              <div style={{ fontSize: "11px", lineHeight: "14px", color: COLORS.error }}>
                {error}
              </div>
            )}

            <Focusable
              flow-children="horizontal"
              style={{ display: "flex", gap: "8px", marginTop: "2px", width: "100%", minWidth: 0, boxSizing: "border-box" }}
            >
              <DialogButton
                style={{ flex: "1 1 0", minWidth: 0, maxWidth: "100%", boxSizing: "border-box", padding: "8px", fontSize: "12px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                onClick={onClose}
              >
                {L.skPreviewClose}
              </DialogButton>
              <DialogButton
                disabled={saving || selected.size === 0}
                style={{ flex: "1.4 1 0", minWidth: 0, maxWidth: "100%", boxSizing: "border-box", padding: "8px", fontSize: "12px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                onClick={() => void confirm()}
              >
                {saving
                  ? L.skApplying
                  : data.existing
                    ? L.skConfirmUpdate
                    : L.skConfirmDownload}
              </DialogButton>
            </Focusable>
          </>
        )}

        {!data && (
          <DialogButton
            style={{ marginTop: "4px", padding: "8px", fontSize: "12px", width: "100%", maxWidth: "100%", boxSizing: "border-box" }}
            onClick={onClose}
          >
            {L.skPreviewClose}
          </DialogButton>
        )}
      </Focusable>
    </ModalRoot>
  );
}

export function showFilePicker({
  title,
  source,
  onDone,
}: {
  title: string;
  source: FilePickerSource;
  onDone: (kind: "added" | "updated") => void;
}) {
  let modal: ReturnType<typeof showModal> | null = null;
  const close = () => {
    try {
      modal?.Close();
    } catch {
      // okno už může být zavřené
    }
  };
  modal = showModal(
    <FilePickerModal title={title} source={source} onDone={onDone} onClose={close} />,
    undefined,
    { strTitle: L.skFilesTitle },
  );
}
