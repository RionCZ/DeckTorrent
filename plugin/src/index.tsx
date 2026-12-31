import { addEventListener, definePlugin, removeEventListener, toaster } from "@decky/api";
import {
  ConfirmModal,
  DialogButton,
  Field,
  Focusable,
  PanelSection,
  PanelSectionRow,
  showModal,
  staticClasses,
} from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { FaDownload, FaPause, FaPlay, FaSyncAlt } from "react-icons/fa";

import { Card, Keyframes, TorrentCard } from "./components";
import { COLORS, humanSize, humanSpeed, isRunning } from "./format";
import { L } from "./i18n";
import { SkTorrentView } from "./sktorrent";
import {
  resolveDiskWarning,
  setAll,
  store,
  toggleSpeedMode,
  type DiskWarning,
  type Snapshot,
} from "./store";

/** Všechny komponenty panelu čtou stejný snímek ze společného storu. */
function useSnapshot(): Snapshot | null {
  const [, force] = useState(0);
  useEffect(() => store.subscribe(() => force((n) => n + 1)), []);
  return store.snap;
}

function Skeleton() {
  return (
    <Card>
      {[70, 100, 45].map((w, i) => (
        <div
          key={i}
          style={{
            height: i === 0 ? "14px" : "8px",
            width: `${w}%`,
            borderRadius: "4px",
            background: COLORS.track,
            animation: "dtPulse 1.4s ease-in-out infinite",
          }}
        />
      ))}
    </Card>
  );
}

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <PanelSectionRow>
      <Field label={title} description={text} bottomSeparator="none" />
    </PanelSectionRow>
  );
}

/** Varování před nedostatkem místa: pokračovat, nebo stahování zrušit. */
function showDiskWarning(warning: DiskWarning, done: () => void) {
  const description = (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <span>
        {L.diskText(
          warning.name,
          humanSize(warning.remaining),
          humanSize(Math.max(warning.after, 0)),
          humanSize(warning.minFree),
        )}
      </span>
      {warning.have > 0 && <span>{L.diskCancelNote(humanSize(warning.have))}</span>}
    </div>
  );

  showModal(
    <ConfirmModal
      bDestructiveWarning
      strTitle={L.diskTitle}
      strDescription={description}
      strOKButtonText={L.diskContinue}
      strCancelButtonText={L.diskCancel}
      onOK={async () => {
        try {
          await resolveDiskWarning(warning.id, true);
        } finally {
          done();
        }
      }}
      onCancel={async () => {
        try {
          await resolveDiskWarning(warning.id, false);
        } finally {
          done();
        }
      }}
    />,
  );
}

type View = "downloads" | "sktorrent";

/* Panel se při některých akcích (např. výběru z Dropdownu) remountuje –
   zvolenou záložku si proto pamatujeme mimo komponentu. */
let savedView: View = "downloads";
let savedSkOpened = false;

function ViewSwitch({ view, setView }: { view: View; setView: (v: View) => void }) {
  const style = (active: boolean): React.CSSProperties => ({
    flex: 1,
    minWidth: 0,
    padding: "7px",
    fontSize: "12px",
    fontWeight: active ? 700 : 500,
    color: active ? COLORS.text : COLORS.dim,
    background: active ? "rgba(26,159,255,0.28)" : "rgba(0,0,0,0.22)",
    border: active ? `1px solid ${COLORS.down}` : "1px solid rgba(255,255,255,0.12)",
  });

  return (
    <Focusable style={{ display: "flex", gap: "6px" }}>
      <DialogButton style={style(view === "downloads")} onClick={() => setView("downloads")}>
        {L.tabDownloads}
      </DialogButton>
      <DialogButton style={style(view === "sktorrent")} onClick={() => setView("sktorrent")}>
        {L.tabSk}
      </DialogButton>
    </Focusable>
  );
}

function Downloads({ snap }: { snap: Snapshot | null }) {
  if (!snap) {
    return (
      <PanelSection>
        <Keyframes />
        <PanelSectionRow>
          <Skeleton />
        </PanelSectionRow>
      </PanelSection>
    );
  }

  if (!snap.ok) {
    const noDaemon = snap.error === "no_daemon";
    return (
      <PanelSection>
        <Keyframes />
        <Notice
          title={noDaemon ? L.noDaemonTitle : L.rpcFailTitle}
          text={noDaemon ? L.noDaemonText : L.rpcFailText}
        />
        <PanelSectionRow>
          <DialogButton onClick={() => store.refresh()}>{L.retry}</DialogButton>
        </PanelSectionRow>
      </PanelSection>
    );
  }

  const torrents = snap.torrents ?? [];

  if (torrents.length === 0) {
    return (
      <PanelSection>
        <Keyframes />
        <Notice
          title={L.emptyTitle}
          text={L.emptyText}
        />
      </PanelSection>
    );
  }

  const anyRunning = torrents.some(isRunning);

  return (
    <PanelSection>
      <Keyframes />

      {torrents.map((t) => (
        <PanelSectionRow key={t.id}>
          <TorrentCard torrent={t} />
        </PanelSectionRow>
      ))}

      <PanelSectionRow>
        <Focusable style={{ display: "flex", gap: "8px", marginTop: "2px" }}>
          <DialogButton
            style={{ flex: 1, minWidth: 0, padding: "9px", fontSize: "13px" }}
            onClick={async () => {
              await setAll(anyRunning ? "stop" : "start");
              store.refresh();
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
              {anyRunning ? <FaPause size={12} /> : <FaPlay size={12} />}
              {anyRunning ? L.pauseAll : L.startAll}
            </span>
          </DialogButton>
          <DialogButton
            style={{ flex: 1, minWidth: 0, padding: "9px", fontSize: "13px" }}
            onClick={() => store.refresh()}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
              <FaSyncAlt size={12} />
              {L.refresh}
            </span>
          </DialogButton>
        </Focusable>
      </PanelSectionRow>
    </PanelSection>
  );
}

function Content() {
  const snap = useSnapshot();
  const [view, setView] = useState<View>(savedView);
  const [skOpened, setSkOpened] = useState(savedSkOpened);
  const activeWarning = useRef<number | null>(null);

  // Panel se mohl otevřít až po události – varování přicházejí i ve snímku.
  useEffect(() => {
    if (activeWarning.current !== null) return;
    const warning = snap?.diskWarnings?.[0];
    if (!warning) return;
    activeWarning.current = warning.id;
    showDiskWarning(warning, () => {
      activeWarning.current = null;
      store.refresh();
    });
  }, [snap]);

  const changeView = (next: View) => {
    savedView = next;
    if (next === "sktorrent") {
      savedSkOpened = true;
      setSkOpened(true);
    }
    setView(next);
  };

  return (
    <>
      <PanelSection>
        <PanelSectionRow>
          <ViewSwitch view={view} setView={changeView} />
        </PanelSectionRow>
      </PanelSection>
      {/* SkTorrent se poprvé načte až při otevření záložky a pak zůstane v paměti,
          aby se při přepnutí zpět nemusel znovu vyhledávat. */}
      <div style={{ display: view === "downloads" ? undefined : "none" }}>
        <Downloads snap={snap} />
      </div>
      {skOpened && (
        <div style={{ display: view === "sktorrent" ? undefined : "none" }}>
          <SkTorrentView />
        </div>
      )}
    </>
  );
}

/** Rychlost přímo v hlavičce panelu – vidět bez rozbalení seznamu.
 *  Kliknutím (nebo A na nadpisu) se přepíná rychlý / pomalý rychlostní režim;
 *  pomalý režim je zvýrazněný červeným písmem. */
function TitleView() {
  const snap = useSnapshot();
  const down = snap?.ok ? snap.downTotal ?? 0 : 0;
  const slow = snap?.ok === true && snap.speedMode === "slow";
  const busy = useRef(false);
  const [, force] = useState(0);

  const toggleSpeed = async () => {
    if (busy.current) return;
    busy.current = true;
    force((n) => n + 1);
    try {
      const res = await toggleSpeedMode();
      if (!res.ok) {
        toaster.toast({ title: L.speedModeTitle, body: L.speedError });
      } else if (res.speedMode) {
        store.setSpeedMode(res.speedMode);
        toaster.toast({
          title: res.speedMode === "slow" ? L.speedSlow : L.speedFast,
          body: res.speedMode === "slow" ? L.speedSlowDesc : L.speedFastDesc,
        });
      }
      void store.refresh();
    } catch {
      toaster.toast({ title: L.speedModeTitle, body: L.speedError });
    } finally {
      busy.current = false;
      force((n) => n + 1);
    }
  };

  const hint = slow ? L.speedSwitchToFast : L.speedSwitchToSlow;

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
      <Focusable
        onActivate={(e) => {
          e.preventDefault();
          void toggleSpeed();
        }}
        onClick={() => void toggleSpeed()}
        onOKActionDescription={hint}
        style={{
          display: "inline-flex",
          alignItems: "center",
          minWidth: 0,
          padding: "2px 4px",
          margin: "-2px -4px",
          borderRadius: "4px",
          cursor: busy.current ? "default" : "pointer",
        }}
      >
        <div
          className={staticClasses.Title}
          title={hint}
          style={{
            color: slow ? COLORS.error : undefined,
            transition: "color 0.15s ease-out",
          }}
        >
          DeckTorrent
        </div>
      </Focusable>
      {down > 0 && (
        <div
          style={{
            fontSize: "12px",
            fontWeight: 600,
            color: COLORS.down,
            fontVariantNumeric: "tabular-nums",
            paddingRight: "4px",
          }}
        >
          ↓ {humanSpeed(down)}
        </div>
      )}
    </div>
  );
}

export default definePlugin(() => {
  const onDone = (name: string) => {
    toaster.toast({ title: L.doneToast, body: name });
  };
  const onDiskWarning = (_warning: DiskWarning) => {
    store.refresh();
  };
  addEventListener<[name: string]>("transmission_done", onDone);
  addEventListener<[warning: DiskWarning]>("disk_space_warning", onDiskWarning);

  return {
    name: "DeckTorrent",
    titleView: <TitleView />,
    content: <Content />,
    icon: <FaDownload />,
    onDismount() {
      removeEventListener("transmission_done", onDone);
      removeEventListener("disk_space_warning", onDiskWarning);
    },
  };
});
