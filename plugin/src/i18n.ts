/** Lokalizace: čeština, angličtina a ruština. Jazyk bereme ze Steamu (tedy i z CEF);
 *  čeština je výchozí, ruština a angličtina se vyberou podle jazyka systému. */

type Dict = {
  units: string[];
  sec: string;
  min: string;
  hour: string;
  day: string;

  // Stavový řádek
  errorPressA: string;
  checking: string;
  fetchingInfo: string;
  downloadedWord: string;
  paused: string;
  seeding: string;
  left: (eta: string) => string;
  estimating: string;

  // Čísla
  downloadedOf: (have: string, total: string) => string;
  toGo: (size: string) => string;
  seedsInfo: (seeds: number, connected: number) => string;
  seedIdleWarning: string;

  // Stavy Transmission
  statusQueuedCheck: string;
  statusQueued: string;
  statusQueuedSeed: string;
  statusDownloading: string;
  statusUnknown: string;

  // Akce
  pause: string;
  resume: string;
  verify: string;
  reannounce: string;
  removeKeep: string;
  removeWithData: string;
  more: string;
  close: string;
  pauseAll: string;
  startAll: string;
  refresh: string;
  retry: string;

  // Dialogy mazání
  removeWithDataTitle: string;
  removeKeepTitle: string;
  removeWithDataText: (name: string, size: string) => string;
  removeKeepText: (name: string) => string;
  cancel: string;

  // Obrazovky bez seznamu
  noDaemonTitle: string;
  noDaemonText: string;
  rpcFailTitle: string;
  rpcFailText: string;
  emptyTitle: string;
  emptyText: string;
  doneToast: string;
  speedModeTitle: string;
  speedFast: string;
  speedSlow: string;
  speedFastDesc: string;
  speedSlowDesc: string;
  speedSwitchToFast: string;
  speedSwitchToSlow: string;
  speedError: string;

  // Varování před nedostatkem místa
  diskTitle: string;
  diskText: (name: string, need: string, after: string, min: string) => string;
  diskCancelNote: (have: string) => string;
  diskContinue: string;
  diskCancel: string;

  // SkTorrent
  tabDownloads: string;
  tabSk: string;
  skAccountTitle: string;
  skUserLabel: string;
  skPassLabel: string;
  skPassKeepDesc: string;
  skLoginSave: string;
  skSaving: string;
  skLoggedInAs: (user: string) => string;
  skAccountSaved: (user: string) => string;
  skSavedButLoginFailed: string;
  skNotConfiguredTitle: string;
  skNotConfiguredText: string;
  skAccountBtn: string;
  skHideAccount: string;
  skForget: string;
  skCredsNote: string;
  skSearchLabel: string;
  skCategoryLabel: string;
  skSearchBtn: string;
  skSearching: string;
  skAllCategories: string;
  skSeedsLeeches: (seeds: number, leeches: number) => string;
  skDownload: string;
  skAutoDownload: string;
  skDownloading: string;
  skAdded: string;
  skAlreadyAdded: string;
  skAddedToast: string;
  skDuplicateToast: string;
  skNoResults: string;
  skErrorTitle: string;
  skErrorNetwork: string;
  skErrorLogin: string;
  skErrorLoginRequired: string;
  skErrorNotConfigured: string;
  skErrorDownload: string;
  skErrorNoDaemon: string;
  skErrorRpc: string;
  skErrorMissing: string;
  skErrorNoPreview: string;
  skErrorPreview: string;
  skPreviewAction: string;
  skPreviewTitle: string;
  skPreviewLoading: string;
  skPreviewClose: string;
  skChooseFiles: string;
  skEditFiles: string;
  skFilesTitle: string;
  skFilesLoading: string;
  skFilesExistingNote: string;
  skFilesExistingDest: (path: string) => string;
  skSelectAll: string;
  skSelectNone: string;
  skSelectedCount: (selected: number, total: number, size: string) => string;
  skDestLabel: string;
  skDestDownloads: string;
  skDestVideos: string;
  skDestMusic: string;
  skConfirmDownload: string;
  skConfirmUpdate: string;
  skApplying: string;
  skErrorNoFiles: string;
  skErrorBadDestination: string;
  skErrorNoTorrent: string;
  skUpdatedToast: string;
  skPrev: string;
  skNext: string;
  skPage: (page: number) => string;
};

const cs: Dict = {
  units: ["B", "kB", "MB", "GB", "TB"],
  sec: "s",
  min: "min",
  hour: "h",
  day: "d",

  errorPressA: "Chyba – stiskněte A",
  checking: "Kontroluji soubory…",
  fetchingInfo: "Načítám informace o torrentu…",
  downloadedWord: "Staženo",
  paused: "Pozastaveno",
  seeding: "Staženo, seeduji",
  left: (eta) => `Zbývá ${eta}`,
  estimating: "Odhaduji čas…",

  downloadedOf: (have, total) => `Staženo ${have} z ${total}`,
  toGo: (size) => `zbývá ${size}`,
  seedsInfo: (seeds, connected) =>
    `Seedy: ${seeds < 0 ? "?" : seeds} · připojené: ${connected}`,
  seedIdleWarning: "Nikdo nestahuje už 24h",

  statusQueuedCheck: "Čeká na kontrolu",
  statusQueued: "Ve frontě",
  statusQueuedSeed: "Ve frontě na seedování",
  statusDownloading: "Stahuje se",
  statusUnknown: "—",

  pause: "Pozastavit",
  resume: "Pokračovat",
  verify: "Zkontrolovat soubory",
  reannounce: "Najít další zdroje",
  removeKeep: "Odebrat ze seznamu",
  removeWithData: "Smazat včetně souborů",
  more: "Více",
  close: "Zavřít",
  pauseAll: "Pozastavit vše",
  startAll: "Spustit vše",
  refresh: "Obnovit",
  retry: "Zkusit znovu",

  removeWithDataTitle: "Smazat včetně souborů?",
  removeKeepTitle: "Odebrat ze seznamu?",
  removeWithDataText: (name, size) =>
    `„${name}“ a vše stažené (${size}) bude nenávratně smazáno z disku.`,
  removeKeepText: (name) => `„${name}“ zmizí ze seznamu, ale stažené soubory zůstanou na disku.`,
  cancel: "Zrušit",

  noDaemonTitle: "Démon neběží",
  noDaemonText:
    "Spusťte „DeckTorrent (na pozadí)“ v režimu plochy. Pokud je otevřená okenní verze Transmission, zavřete ji – vypíná RPC.",
  rpcFailTitle: "Transmission neodpovídá",
  rpcFailText: "Démon vrací chybu. Zkontrolujte: systemctl --user status transmission-daemon",
  emptyTitle: "Žádná stahování",
  emptyText:
    "Otevřete .torrent soubor nebo magnet odkaz v režimu plochy – stahování se objeví zde a bude pokračovat v herním režimu.",
  doneToast: "Stahování dokončeno",
  speedModeTitle: "Rychlostní režim",
  speedFast: "Rychlý režim",
  speedSlow: "Pomalý režim",
  speedFastDesc: "Běžné limity stahování a odesílání",
  speedSlowDesc: "Alternativní (pomalé) limity stahování a odesílání",
  speedSwitchToFast: "Přepnout na rychlý režim",
  speedSwitchToSlow: "Přepnout na pomalý režim",
  speedError: "Nepodařilo se přepnout rychlostní režim.",

  diskTitle: "Dochází místo na disku",
  diskText: (name, need, after, min) =>
    `Pro „${name}“ je potřeba ještě ${need}. Po stažení zbude ${after} volného místa – méně než rezerva ${min}. Pokračovat?`,
  diskCancelNote: (have) => `Zrušení odstraní torrent i již stažená data (${have}).`,
  diskContinue: "Přesto pokračovat",
  diskCancel: "Zrušit stahování",

  tabDownloads: "Stahování",
  tabSk: "SkTorrent",
  skAccountTitle: "Účet SkTorrent",
  skUserLabel: "Uživatelské jméno",
  skPassLabel: "Heslo",
  skPassKeepDesc: "Prázdné = ponechat stávající heslo",
  skLoginSave: "Přihlásit a uložit",
  skSaving: "Přihlašuji…",
  skLoggedInAs: (user) => `Přihlášeno jako ${user}`,
  skAccountSaved: (user) => `Účet uložen: ${user}`,
  skSavedButLoginFailed: "Údaje uloženy, ale přihlášení selhalo",
  skNotConfiguredTitle: "Přihlášení ke SkTorrentu",
  skNotConfiguredText:
    "SkTorrent vyžaduje přihlášení ke stahování torrentů. Zadejte své přihlašovací údaje – uloží se jen lokálně na tomto zařízení.",
  skAccountBtn: "Účet",
  skHideAccount: "Skrýt účet",
  skForget: "Smazat uložené údaje",
  skCredsNote: "Údaje se ukládají do ~/homebrew/settings/DeckTorrent/settings.json",
  skSearchLabel: "Hledat na SkTorrentu",
  skCategoryLabel: "Kategorie",
  skSearchBtn: "Hledat",
  skSearching: "Hledám…",
  skAllCategories: "Všechny kategorie",
  skSeedsLeeches: (seeds, leeches) => `S: ${seeds} · L: ${leeches}`,
  skDownload: "Stáhnout",
  skAutoDownload: "Stáhnout automaticky",
  skDownloading: "Stahuji…",
  skAdded: "Přidáno",
  skAlreadyAdded: "Už přidáno",
  skAddedToast: "Přidáno ke stahování",
  skDuplicateToast: "Torrent už je ve stahování",
  skNoResults: "Nic nenalezeno",
  skErrorTitle: "SkTorrent",
  skErrorNetwork: "Nepodařilo se spojit se SkTorrentem.",
  skErrorLogin: "Přihlášení selhalo – zkontrolujte jméno a heslo.",
  skErrorLoginRequired: "Pro stažení se musíte přihlásit.",
  skErrorNotConfigured: "Nejdřív uložte přihlašovací údaje.",
  skErrorDownload: "Stažení torrentu selhalo.",
  skErrorNoDaemon: "Démon Transmission neběží.",
  skErrorRpc: "Transmission torrent odmítl.",
  skErrorMissing: "Vyplňte jméno i heslo.",
  skErrorNoPreview: "K tomuto torrentu není náhledový obrázek.",
  skErrorPreview: "Náhledový obrázek se nepodařilo načíst.",
  skPreviewAction: "Náhled",
  skPreviewTitle: "Náhledový obrázek",
  skPreviewLoading: "Načítám náhled…",
  skPreviewClose: "Zavřít",
  skChooseFiles: "Vybrat soubory",
  skEditFiles: "Změnit výběr",
  skFilesTitle: "Výběr souborů",
  skFilesLoading: "Načítám seznam souborů…",
  skFilesExistingNote: "Torrent už je ve stahování. Vyberte soubory, které se mají stahovat.",
  skFilesExistingDest: (path) => `Umístění: ${path}`,
  skSelectAll: "Vybrat vše",
  skSelectNone: "Zrušit výběr",
  skSelectedCount: (selected, total, size) => `Vybráno ${selected} z ${total} souborů · ${size}`,
  skDestLabel: "Uložit do",
  skDestDownloads: "Stahování",
  skDestVideos: "Videa",
  skDestMusic: "Hudba",
  skConfirmDownload: "Stáhnout vybrané",
  skConfirmUpdate: "Uložit výběr",
  skApplying: "Ukládám…",
  skErrorNoFiles: "Vyberte alespoň jeden soubor.",
  skErrorBadDestination: "Cílovou složku se nepodařilo vytvořit.",
  skErrorNoTorrent: "Torrent už v Transmissionu není.",
  skUpdatedToast: "Výběr souborů aktualizován",
  skPrev: "Předchozí",
  skNext: "Další",
  skPage: (page) => `Strana ${page}`,
};

const ru: Dict = {
  units: ["Б", "КБ", "МБ", "ГБ", "ТБ"],
  sec: "с",
  min: "мин",
  hour: "ч",
  day: "д",

  errorPressA: "Ошибка — нажмите A",
  checking: "Проверяю файлы…",
  fetchingInfo: "Получаю сведения о раздаче…",
  downloadedWord: "Скачано",
  paused: "На паузе",
  seeding: "Скачано, раздаю",
  left: (eta) => `Осталось ${eta}`,
  estimating: "Считаю время…",

  downloadedOf: (have, total) => `Скачано ${have} из ${total}`,
  toGo: (size) => `ещё ${size}`,
  seedsInfo: (seeds, connected) =>
    `Сиды: ${seeds < 0 ? "?" : seeds} · подключено: ${connected}`,
  seedIdleWarning: "Никто не скачивает уже 24ч",

  statusQueuedCheck: "Ожидает проверки",
  statusQueued: "В очереди",
  statusQueuedSeed: "В очереди на раздачу",
  statusDownloading: "Качается",
  statusUnknown: "—",

  pause: "Пауза",
  resume: "Продолжить",
  verify: "Проверить файлы",
  reannounce: "Найти ещё источники",
  removeKeep: "Убрать из списка",
  removeWithData: "Удалить с файлами",
  more: "Ещё",
  close: "Закрыть",
  pauseAll: "Пауза всех",
  startAll: "Запустить все",
  refresh: "Обновить",
  retry: "Повторить",

  removeWithDataTitle: "Удалить вместе с файлами?",
  removeKeepTitle: "Убрать из списка?",
  removeWithDataText: (name, size) =>
    `«${name}» и всё скачанное (${size}) будут стёрты с диска. Отменить нельзя.`,
  removeKeepText: (name) => `«${name}» исчезнет из списка, но скачанные файлы останутся на диске.`,
  cancel: "Отмена",

  noDaemonTitle: "Демон не запущен",
  noDaemonText:
    "Запустите «DeckTorrent (фон)» в десктопе. Если открыта оконная версия — закройте её, она отключает RPC.",
  rpcFailTitle: "Нет ответа от Transmission",
  rpcFailText: "Демон отвечает с ошибкой. Проверьте: systemctl --user status transmission-daemon",
  emptyTitle: "Загрузок нет",
  emptyText:
    "Откройте .torrent или magnet-ссылку в десктопе — закачка появится здесь и продолжится в игровом режиме.",
  doneToast: "Загрузка завершена",
  speedModeTitle: "Режим скорости",
  speedFast: "Быстрый режим",
  speedSlow: "Медленный режим",
  speedFastDesc: "Обычные лимиты загрузки и отдачи",
  speedSlowDesc: "Альтернативные (медленные) лимиты загрузки и отдачи",
  speedSwitchToFast: "Переключить на быстрый режим",
  speedSwitchToSlow: "Переключить на медленный режим",
  speedError: "Не удалось переключить режим скорости.",

  diskTitle: "Заканчивается место на диске",
  diskText: (name, need, after, min) =>
    `Для «${name}» нужно ещё ${need}. После загрузки останется ${after} свободного места — меньше запаса ${min}. Продолжить?`,
  diskCancelNote: (have) => `Отмена удалит торрент и уже скачанное (${have}).`,
  diskContinue: "Всё равно продолжить",
  diskCancel: "Отменить загрузку",

  tabDownloads: "Загрузки",
  tabSk: "SkTorrent",
  skAccountTitle: "Аккаунт SkTorrent",
  skUserLabel: "Имя пользователя",
  skPassLabel: "Пароль",
  skPassKeepDesc: "Пусто = оставить текущий пароль",
  skLoginSave: "Войти и сохранить",
  skSaving: "Вхожу…",
  skLoggedInAs: (user) => `Вход выполнен: ${user}`,
  skAccountSaved: (user) => `Аккаунт сохранён: ${user}`,
  skSavedButLoginFailed: "Данные сохранены, но вход не удался",
  skNotConfiguredTitle: "Вход в SkTorrent",
  skNotConfiguredText:
    "Для скачивания торрентов SkTorrent требует входа. Введите логин и пароль — они сохранятся только локально на этом устройстве.",
  skAccountBtn: "Аккаунт",
  skHideAccount: "Скрыть аккаунт",
  skForget: "Удалить сохранённые данные",
  skCredsNote: "Данные хранятся в ~/homebrew/settings/DeckTorrent/settings.json",
  skSearchLabel: "Поиск на SkTorrent",
  skCategoryLabel: "Категория",
  skSearchBtn: "Искать",
  skSearching: "Ищу…",
  skAllCategories: "Все категории",
  skSeedsLeeches: (seeds, leeches) => `S: ${seeds} · L: ${leeches}`,
  skDownload: "Скачать",
  skAutoDownload: "Скачать автоматически",
  skDownloading: "Скачиваю…",
  skAdded: "Добавлено",
  skAlreadyAdded: "Уже добавлено",
  skAddedToast: "Добавлено в загрузки",
  skDuplicateToast: "Торрент уже в списке загрузок",
  skNoResults: "Ничего не найдено",
  skErrorTitle: "SkTorrent",
  skErrorNetwork: "Не удалось связаться со SkTorrent.",
  skErrorLogin: "Не удалось войти — проверьте логин и пароль.",
  skErrorLoginRequired: "Для скачивания нужно войти.",
  skErrorNotConfigured: "Сначала сохраните логин и пароль.",
  skErrorDownload: "Не удалось скачать торрент.",
  skErrorNoDaemon: "Демон Transmission не запущен.",
  skErrorRpc: "Transmission отклонил торрент.",
  skErrorMissing: "Заполните логин и пароль.",
  skErrorNoPreview: "Для этого торрента нет изображения-превью.",
  skErrorPreview: "Не удалось загрузить изображение-превью.",
  skPreviewAction: "Превью",
  skPreviewTitle: "Изображение-превью",
  skPreviewLoading: "Загружаю превью…",
  skPreviewClose: "Закрыть",
  skChooseFiles: "Выбрать файлы",
  skEditFiles: "Изменить выбор",
  skFilesTitle: "Выбор файлов",
  skFilesLoading: "Загружаю список файлов…",
  skFilesExistingNote: "Торрент уже загружается. Выберите файлы, которые нужно скачать.",
  skFilesExistingDest: (path) => `Расположение: ${path}`,
  skSelectAll: "Выбрать все",
  skSelectNone: "Снять выбор",
  skSelectedCount: (selected, total, size) => `Выбрано ${selected} из ${total} файлов · ${size}`,
  skDestLabel: "Сохранить в",
  skDestDownloads: "Загрузки",
  skDestVideos: "Видео",
  skDestMusic: "Музыка",
  skConfirmDownload: "Скачать выбранные",
  skConfirmUpdate: "Сохранить выбор",
  skApplying: "Сохраняю…",
  skErrorNoFiles: "Выберите хотя бы один файл.",
  skErrorBadDestination: "Не удалось создать целевую папку.",
  skErrorNoTorrent: "Торрента больше нет в Transmission.",
  skUpdatedToast: "Выбор файлов обновлён",
  skPrev: "Назад",
  skNext: "Далее",
  skPage: (page) => `Страница ${page}`,
};

const en: Dict = {
  units: ["B", "KB", "MB", "GB", "TB"],
  sec: "s",
  min: "min",
  hour: "h",
  day: "d",

  errorPressA: "Error — press A",
  checking: "Checking files…",
  fetchingInfo: "Fetching torrent info…",
  downloadedWord: "Downloaded",
  paused: "Paused",
  seeding: "Done, seeding",
  left: (eta) => `${eta} left`,
  estimating: "Estimating…",

  downloadedOf: (have, total) => `Downloaded ${have} of ${total}`,
  toGo: (size) => `${size} to go`,
  seedsInfo: (seeds, connected) =>
    `Seeds: ${seeds < 0 ? "?" : seeds} · connected: ${connected}`,
  seedIdleWarning: "No downloads for 24h",

  statusQueuedCheck: "Queued for check",
  statusQueued: "Queued",
  statusQueuedSeed: "Queued to seed",
  statusDownloading: "Downloading",
  statusUnknown: "—",

  pause: "Pause",
  resume: "Resume",
  verify: "Verify files",
  reannounce: "Find more sources",
  removeKeep: "Remove from list",
  removeWithData: "Delete with files",
  more: "More",
  close: "Close",
  pauseAll: "Pause all",
  startAll: "Start all",
  refresh: "Refresh",
  retry: "Retry",

  removeWithDataTitle: "Delete with files?",
  removeKeepTitle: "Remove from list?",
  removeWithDataText: (name, size) =>
    `“${name}” and everything downloaded (${size}) will be erased from disk. This cannot be undone.`,
  removeKeepText: (name) => `“${name}” disappears from the list, but downloaded files stay on disk.`,
  cancel: "Cancel",

  noDaemonTitle: "Daemon is not running",
  noDaemonText:
    "Launch “DeckTorrent (background)” in desktop mode. Close the windowed Transmission if it is open — it turns RPC off.",
  rpcFailTitle: "Transmission is not responding",
  rpcFailText: "The daemon returns an error. Check: systemctl --user status transmission-daemon",
  emptyTitle: "No downloads",
  emptyText:
    "Open a .torrent file or a magnet link in desktop mode — it shows up here and keeps going in game mode.",
  doneToast: "Download finished",
  speedModeTitle: "Speed mode",
  speedFast: "Fast mode",
  speedSlow: "Slow mode",
  speedFastDesc: "Normal download and upload limits",
  speedSlowDesc: "Alternative (slow) download and upload limits",
  speedSwitchToFast: "Switch to fast mode",
  speedSwitchToSlow: "Switch to slow mode",
  speedError: "Could not switch the speed mode.",

  diskTitle: "Low disk space",
  diskText: (name, need, after, min) =>
    `“${name}” needs ${need} more. After it finishes only ${after} would remain free — below the ${min} safety margin. Continue anyway?`,
  diskCancelNote: (have) => `Cancelling removes the torrent and its downloaded files (${have}).`,
  diskContinue: "Continue anyway",
  diskCancel: "Cancel download",

  tabDownloads: "Downloads",
  tabSk: "SkTorrent",
  skAccountTitle: "SkTorrent account",
  skUserLabel: "Username",
  skPassLabel: "Password",
  skPassKeepDesc: "Leave empty to keep the current password",
  skLoginSave: "Sign in and save",
  skSaving: "Signing in…",
  skLoggedInAs: (user) => `Signed in as ${user}`,
  skAccountSaved: (user) => `Account saved: ${user}`,
  skSavedButLoginFailed: "Saved, but sign-in failed",
  skNotConfiguredTitle: "SkTorrent sign-in",
  skNotConfiguredText:
    "SkTorrent requires a login to download torrents. Enter your credentials — they are stored only locally on this device.",
  skAccountBtn: "Account",
  skHideAccount: "Hide account",
  skForget: "Delete saved credentials",
  skCredsNote: "Stored in ~/homebrew/settings/DeckTorrent/settings.json",
  skSearchLabel: "Search SkTorrent",
  skCategoryLabel: "Category",
  skSearchBtn: "Search",
  skSearching: "Searching…",
  skAllCategories: "All categories",
  skSeedsLeeches: (seeds, leeches) => `S: ${seeds} · L: ${leeches}`,
  skDownload: "Download",
  skAutoDownload: "Auto download",
  skDownloading: "Downloading…",
  skAdded: "Added",
  skAlreadyAdded: "Already added",
  skAddedToast: "Added to downloads",
  skDuplicateToast: "Torrent is already in the list",
  skNoResults: "Nothing found",
  skErrorTitle: "SkTorrent",
  skErrorNetwork: "Could not reach SkTorrent.",
  skErrorLogin: "Sign-in failed — check your username and password.",
  skErrorLoginRequired: "You need to sign in to download.",
  skErrorNotConfigured: "Save your credentials first.",
  skErrorDownload: "Failed to download the torrent.",
  skErrorNoDaemon: "Transmission daemon is not running.",
  skErrorRpc: "Transmission rejected the torrent.",
  skErrorMissing: "Fill in username and password.",
  skErrorNoPreview: "No preview image for this torrent.",
  skErrorPreview: "Failed to load the preview image.",
  skPreviewAction: "Preview",
  skPreviewTitle: "Preview image",
  skPreviewLoading: "Loading preview…",
  skPreviewClose: "Close",
  skChooseFiles: "Choose files",
  skEditFiles: "Change selection",
  skFilesTitle: "File selection",
  skFilesLoading: "Loading file list…",
  skFilesExistingNote: "Torrent is already downloading. Pick the files to download.",
  skFilesExistingDest: (path) => `Location: ${path}`,
  skSelectAll: "Select all",
  skSelectNone: "Select none",
  skSelectedCount: (selected, total, size) => `Selected ${selected} of ${total} files · ${size}`,
  skDestLabel: "Save to",
  skDestDownloads: "Downloads",
  skDestVideos: "Videos",
  skDestMusic: "Music",
  skConfirmDownload: "Download selected",
  skConfirmUpdate: "Save selection",
  skApplying: "Saving…",
  skErrorNoFiles: "Select at least one file.",
  skErrorBadDestination: "Could not create the destination folder.",
  skErrorNoTorrent: "The torrent is no longer in Transmission.",
  skUpdatedToast: "File selection updated",
  skPrev: "Previous",
  skNext: "Next",
  skPage: (page) => `Page ${page}`,
};

function pickLanguage(): Dict {
  const lang = (navigator?.language || "cs").toLowerCase();
  if (lang.startsWith("ru")) return ru;
  if (lang.startsWith("en")) return en;
  return cs;
}

export const L: Dict = pickLanguage();
