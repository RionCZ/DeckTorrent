import { callable } from "@decky/api";

export interface Torrent {
  id: number;
  hashString?: string;
  name: string;
  status: number;
  percent: number;
  checkPercent: number;
  metaPercent: number;
  downSpeed: number;
  upSpeed: number;
  eta: number;
  totalSize: number;
  wantedSize: number;
  haveSize: number;
  downloaded: number;
  uploaded: number;
  ratio: number;
  peers: number;
  peersFrom: number;
  peersTo: number;
  seeds: number;
  seedsConnected: number;
  seedIdleSeconds: number;
  finished: boolean;
  error: string;
}

export interface DiskWarning {
  id: number;
  name: string;
  remaining: number;
  have: number;
  free: number;
  reserved: number;
  after: number;
  minFree: number;
}

export type SpeedMode = "fast" | "slow";

export interface Snapshot {
  ok: boolean;
  error?: string;
  torrents?: Torrent[];
  downTotal?: number;
  upTotal?: number;
  haveTotal?: number;
  wantTotal?: number;
  activeCount?: number;
  speedMode?: SpeedMode;
  diskWarnings?: DiskWarning[];
}

export const getSnapshot = callable<[], Snapshot>("get_snapshot");
export const setTorrent = callable<[torrent_id: number, action: string], { ok: boolean }>("set_torrent");
export const setAll = callable<[action: string], { ok: boolean }>("set_all");
export const removeTorrent =
  callable<[torrent_id: number, delete_data: boolean], { ok: boolean }>("remove_torrent");
export const resolveDiskWarning =
  callable<[torrent_id: number, allow: boolean], { ok: boolean; error?: string }>("resolve_disk_warning");
export const toggleSpeedMode =
  callable<[], { ok: boolean; speedMode?: SpeedMode; error?: string }>("toggle_speed_mode");

/* ─── SkTorrent ──────────────────────────────────────────────────────────── */

export interface SkCategory {
  id: number;
  name: string;
}

export interface SkResult {
  id: string;
  name: string;
  detail: string;
  category: string;
  categoryId: number;
  size: string;
  date: string;
  seeds: number;
  leeches: number;
}

export interface SkState {
  ok: boolean;
  username: string;
  configured: boolean;
  loggedIn: boolean;
  categories: SkCategory[];
  error?: string;
}

export interface SkSearchResponse {
  ok: boolean;
  results?: SkResult[];
  page?: number;
  hasPrev?: boolean;
  hasNext?: boolean;
  error?: string;
}

export interface SkSaveResponse {
  ok: boolean;
  username?: string;
  loggedIn?: boolean;
  error?: string;
}

export interface SkAddResponse {
  ok: boolean;
  duplicate?: boolean;
  name?: string;
  error?: string;
  detail?: string;
}

export interface SkPreviewResponse {
  ok: boolean;
  dataUrl?: string;
  error?: string;
}

export type SkDest = "downloads" | "videos" | "music";

export interface SkFile {
  index: number;
  name: string;
  size: number;
}

export interface SkPrepareResponse {
  ok: boolean;
  name?: string;
  files?: SkFile[];
  totalSize?: number;
  selected?: number[];
  existing?: boolean;
  destination?: SkDest;
  destinationPath?: string;
  destinations?: Record<SkDest, string>;
  error?: string;
}

export interface SkAddSelectedResponse {
  ok: boolean;
  duplicate?: boolean;
  updated?: boolean;
  name?: string;
  id?: number;
  hashString?: string;
  downloadDir?: string;
  selected?: number[];
  error?: string;
}

export const getSkState = callable<[], SkState>("sktorrent_get_state");
export const saveSkCredentials =
  callable<[username: string, password: string], SkSaveResponse>("sktorrent_save_credentials");
export const loginSk =
  callable<[], { ok: boolean; loggedIn: boolean; error?: string }>("sktorrent_login");
export const forgetSk = callable<[], { ok: boolean }>("sktorrent_forget");
export const searchSk =
  callable<[query: string, category: number, page: number], SkSearchResponse>("sktorrent_search");
export const addSkTorrent =
  callable<[torrent_id: string, detail: string], SkAddResponse>("sktorrent_add");
export const getSkPreview =
  callable<[detail: string], SkPreviewResponse>("sktorrent_get_preview");
export const prepareSkTorrent =
  callable<[detail: string, category: number], SkPrepareResponse>("sktorrent_prepare");
export const addSkTorrentSelected =
  callable<[detail: string, files: number[], dest: string], SkAddSelectedResponse>(
    "sktorrent_add_selected",
  );
export const addSkTorrentAuto =
  callable<[detail: string, category: number], SkAddSelectedResponse>("sktorrent_add_auto");

/* ─── Výběr souborů existujícího torrentu (záložka Stahování) ────────────── */

export const prepareTorrentFiles =
  callable<[torrentId: number], SkPrepareResponse>("torrent_prepare_files");
export const setTorrentFiles =
  callable<[torrentId: number, files: number[]], SkAddSelectedResponse>("torrent_set_files");

const POLL_MS = 2000;

type Listener = () => void;

/** Jeden dotaz pro celý panel: hlavička i seznam čtou ze společného snímku.
 *  Dřív každá komponenta volala RPC sama – zbytečný provoz a rozsynchronizovaná čísla. */
class Store {
  snap: Snapshot | null = null;

  private listeners = new Set<Listener>();
  private timer: number | undefined;
  private inflight = false;

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    if (this.listeners.size === 1) {
      this.refresh();
      this.timer = window.setInterval(() => this.refresh(), POLL_MS);
    }
    return () => {
      this.listeners.delete(fn);
      if (this.listeners.size === 0 && this.timer !== undefined) {
        window.clearInterval(this.timer);
        this.timer = undefined;
      }
    };
  }

  async refresh(): Promise<void> {
    if (this.inflight) return;
    this.inflight = true;
    try {
      this.snap = await getSnapshot();
    } catch {
      this.snap = { ok: false, error: "rpc_failed" };
    } finally {
      this.inflight = false;
      this.listeners.forEach((fn) => fn());
    }
  }

  /** Okamžitě promítne změnu rychlostního režimu, než doběhne další dotaz. */
  setSpeedMode(mode: SpeedMode): void {
    if (!this.snap) return;
    this.snap = { ...this.snap, speedMode: mode };
    this.listeners.forEach((fn) => fn());
  }
}

export const store = new Store();
