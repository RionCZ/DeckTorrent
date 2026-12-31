const manifest = {"name":"DeckTorrent"};
const API_VERSION = 2;
const internalAPIConnection = window.__DECKY_SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED_deckyLoaderAPIInit;
if (!internalAPIConnection) {
    throw new Error('[@decky/api]: Failed to connect to the loader as as the loader API was not initialized. This is likely a bug in Decky Loader.');
}
let api;
try {
    api = internalAPIConnection.connect(API_VERSION, manifest.name);
}
catch {
    api = internalAPIConnection.connect(1, manifest.name);
    console.warn(`[@decky/api] Requested API version ${API_VERSION} but the running loader only supports version 1. Some features may not work.`);
}
if (api._version != API_VERSION) {
    console.warn(`[@decky/api] Requested API version ${API_VERSION} but the running loader only supports version ${api._version}. Some features may not work.`);
}
const callable = api.callable;
const addEventListener = api.addEventListener;
const removeEventListener = api.removeEventListener;
const toaster = api.toaster;
const definePlugin = (fn) => {
    return (...args) => {
        return fn(...args);
    };
};

var DefaultContext = {
  color: undefined,
  size: undefined,
  className: undefined,
  style: undefined,
  attr: undefined
};
var IconContext = SP_REACT.createContext && /*#__PURE__*/SP_REACT.createContext(DefaultContext);

var _excluded = ["attr", "size", "title"];
function _objectWithoutProperties(e, t) { if (null == e) return {}; var o, r, i = _objectWithoutPropertiesLoose(e, t); if (Object.getOwnPropertySymbols) { var n = Object.getOwnPropertySymbols(e); for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]); } return i; }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (-1 !== e.indexOf(n)) continue; t[n] = r[n]; } return t; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), true).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: true, configurable: true, writable: true }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function Tree2Element(tree) {
  return tree && tree.map((node, i) => /*#__PURE__*/SP_REACT.createElement(node.tag, _objectSpread({
    key: i
  }, node.attr), Tree2Element(node.child)));
}
function GenIcon(data) {
  return props => /*#__PURE__*/SP_REACT.createElement(IconBase, _extends({
    attr: _objectSpread({}, data.attr)
  }, props), Tree2Element(data.child));
}
function IconBase(props) {
  var elem = conf => {
    var attr = props.attr,
      size = props.size,
      title = props.title,
      svgProps = _objectWithoutProperties(props, _excluded);
    var computedSize = size || conf.size || "1em";
    var className;
    if (conf.className) className = conf.className;
    if (props.className) className = (className ? className + " " : "") + props.className;
    return /*#__PURE__*/SP_REACT.createElement("svg", _extends({
      stroke: "currentColor",
      fill: "currentColor",
      strokeWidth: "0"
    }, conf.attr, attr, svgProps, {
      className: className,
      style: _objectSpread(_objectSpread({
        color: props.color || conf.color
      }, conf.style), props.style),
      height: computedSize,
      width: computedSize,
      xmlns: "http://www.w3.org/2000/svg"
    }), title && /*#__PURE__*/SP_REACT.createElement("title", null, title), props.children);
  };
  return IconContext !== undefined ? /*#__PURE__*/SP_REACT.createElement(IconContext.Consumer, null, conf => elem(conf)) : elem(DefaultContext);
}

// THIS FILE IS AUTO GENERATED
function FaSyncAlt (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M370.72 133.28C339.458 104.008 298.888 87.962 255.848 88c-77.458.068-144.328 53.178-162.791 126.85-1.344 5.363-6.122 9.15-11.651 9.15H24.103c-7.498 0-13.194-6.807-11.807-14.176C33.933 94.924 134.813 8 256 8c66.448 0 126.791 26.136 171.315 68.685L463.03 40.97C478.149 25.851 504 36.559 504 57.941V192c0 13.255-10.745 24-24 24H345.941c-21.382 0-32.09-25.851-16.971-40.971l41.75-41.749zM32 296h134.059c21.382 0 32.09 25.851 16.971 40.971l-41.75 41.75c31.262 29.273 71.835 45.319 114.876 45.28 77.418-.07 144.315-53.144 162.787-126.849 1.344-5.363 6.122-9.15 11.651-9.15h57.304c7.498 0 13.194 6.807 11.807 14.176C478.067 417.076 377.187 504 256 504c-66.448 0-126.791-26.136-171.315-68.685L48.97 471.03C33.851 486.149 8 475.441 8 454.059V320c0-13.255 10.745-24 24-24z"},"child":[]}]})(props);
}function FaSeedling (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M64 96H0c0 123.7 100.3 224 224 224v144c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V320C288 196.3 187.7 96 64 96zm384-64c-84.2 0-157.4 46.5-195.7 115.2 27.7 30.2 48.2 66.9 59 107.6C424 243.1 512 147.9 512 32h-64z"},"child":[]}]})(props);
}function FaPlay (props) {
  return GenIcon({"attr":{"viewBox":"0 0 448 512"},"child":[{"tag":"path","attr":{"d":"M424.4 214.7L72.4 6.6C43.8-10.3 0 6.1 0 47.9V464c0 37.5 40.7 60.1 72.4 41.3l352-208c31.4-18.5 31.5-64.1 0-82.6z"},"child":[]}]})(props);
}function FaPause (props) {
  return GenIcon({"attr":{"viewBox":"0 0 448 512"},"child":[{"tag":"path","attr":{"d":"M144 479H48c-26.5 0-48-21.5-48-48V79c0-26.5 21.5-48 48-48h96c26.5 0 48 21.5 48 48v352c0 26.5-21.5 48-48 48zm304-48V79c0-26.5-21.5-48-48-48h-96c-26.5 0-48 21.5-48 48v352c0 26.5 21.5 48 48 48h96c26.5 0 48-21.5 48-48z"},"child":[]}]})(props);
}function FaPauseCircle (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M256 8C119 8 8 119 8 256s111 248 248 248 248-111 248-248S393 8 256 8zm-16 328c0 8.8-7.2 16-16 16h-48c-8.8 0-16-7.2-16-16V176c0-8.8 7.2-16 16-16h48c8.8 0 16 7.2 16 16v160zm112 0c0 8.8-7.2 16-16 16h-48c-8.8 0-16-7.2-16-16V176c0-8.8 7.2-16 16-16h48c8.8 0 16 7.2 16 16v160z"},"child":[]}]})(props);
}function FaMagnet (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M164.07 148.1H12a12 12 0 0 1-12-12v-80a36 36 0 0 1 36-36h104a36 36 0 0 1 36 36v80a11.89 11.89 0 0 1-11.93 12zm347.93-12V56a36 36 0 0 0-36-36H372a36 36 0 0 0-36 36v80a12 12 0 0 0 12 12h152a11.89 11.89 0 0 0 12-11.9zm-164 44a12 12 0 0 0-12 12v52c0 128.1-160 127.9-160 0v-52a12 12 0 0 0-12-12H12.1a12 12 0 0 0-12 12.1c.1 21.4.6 40.3 0 53.3 0 150.6 136.17 246.6 256.75 246.6s255-96 255-246.7c-.6-12.8-.2-33 0-53.2a12 12 0 0 0-12-12.1z"},"child":[]}]})(props);
}function FaImage (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M464 448H48c-26.51 0-48-21.49-48-48V112c0-26.51 21.49-48 48-48h416c26.51 0 48 21.49 48 48v288c0 26.51-21.49 48-48 48zM112 120c-30.928 0-56 25.072-56 56s25.072 56 56 56 56-25.072 56-56-25.072-56-56-56zM64 384h384V272l-87.515-87.515c-4.686-4.686-12.284-4.686-16.971 0L208 320l-55.515-55.515c-4.686-4.686-12.284-4.686-16.971 0L64 336v48z"},"child":[]}]})(props);
}function FaExclamationTriangle (props) {
  return GenIcon({"attr":{"viewBox":"0 0 576 512"},"child":[{"tag":"path","attr":{"d":"M569.517 440.013C587.975 472.007 564.806 512 527.94 512H48.054c-36.937 0-59.999-40.055-41.577-71.987L246.423 23.985c18.467-32.009 64.72-31.951 83.154 0l239.94 416.028zM288 354c-25.405 0-46 20.595-46 46s20.595 46 46 46 46-20.595 46-46-20.595-46-46-46zm-43.673-165.346l7.418 136c.347 6.364 5.609 11.346 11.982 11.346h48.546c6.373 0 11.635-4.982 11.982-11.346l7.418-136c.375-6.874-5.098-12.654-11.982-12.654h-63.383c-6.884 0-12.356 5.78-11.981 12.654z"},"child":[]}]})(props);
}function FaDownload (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M216 0h80c13.3 0 24 10.7 24 24v168h87.7c17.8 0 26.7 21.5 14.1 34.1L269.7 378.3c-7.5 7.5-19.8 7.5-27.3 0L90.1 226.1c-12.6-12.6-3.7-34.1 14.1-34.1H192V24c0-13.3 10.7-24 24-24zm296 376v112c0 13.3-10.7 24-24 24H24c-13.3 0-24-10.7-24-24V376c0-13.3 10.7-24 24-24h146.7l49 49c20.1 20.1 52.5 20.1 72.6 0l49-49H488c13.3 0 24 10.7 24 24zm-124 88c0-11-9-20-20-20s-20 9-20 20 9 20 20 20 20-9 20-20zm64 0c0-11-9-20-20-20s-20 9-20 20 9 20 20 20 20-9 20-20z"},"child":[]}]})(props);
}function FaCircleNotch (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M288 39.056v16.659c0 10.804 7.281 20.159 17.686 23.066C383.204 100.434 440 171.518 440 256c0 101.689-82.295 184-184 184-101.689 0-184-82.295-184-184 0-84.47 56.786-155.564 134.312-177.219C216.719 75.874 224 66.517 224 55.712V39.064c0-15.709-14.834-27.153-30.046-23.234C86.603 43.482 7.394 141.206 8.003 257.332c.72 137.052 111.477 246.956 248.531 246.667C393.255 503.711 504 392.788 504 256c0-115.633-79.14-212.779-186.211-240.236C302.678 11.889 288 23.456 288 39.056z"},"child":[]}]})(props);
}function FaCheckSquare (props) {
  return GenIcon({"attr":{"viewBox":"0 0 448 512"},"child":[{"tag":"path","attr":{"d":"M400 480H48c-26.51 0-48-21.49-48-48V80c0-26.51 21.49-48 48-48h352c26.51 0 48 21.49 48 48v352c0 26.51-21.49 48-48 48zm-204.686-98.059l184-184c6.248-6.248 6.248-16.379 0-22.627l-22.627-22.627c-6.248-6.248-16.379-6.249-22.628 0L184 302.745l-70.059-70.059c-6.248-6.248-16.379-6.248-22.628 0l-22.627 22.627c-6.248 6.248-6.248 16.379 0 22.627l104 104c6.249 6.25 16.379 6.25 22.628.001z"},"child":[]}]})(props);
}function FaCheckCircle (props) {
  return GenIcon({"attr":{"viewBox":"0 0 512 512"},"child":[{"tag":"path","attr":{"d":"M504 256c0 136.967-111.033 248-248 248S8 392.967 8 256 119.033 8 256 8s248 111.033 248 248zM227.314 387.314l184-184c6.248-6.248 6.248-16.379 0-22.627l-22.627-22.627c-6.248-6.249-16.379-6.249-22.628 0L216 308.118l-70.059-70.059c-6.248-6.248-16.379-6.248-22.628 0l-22.627 22.627c-6.248 6.248-6.248 16.379 0 22.627l104 104c6.249 6.249 16.379 6.249 22.628.001z"},"child":[]}]})(props);
}function FaRegSquare (props) {
  return GenIcon({"attr":{"viewBox":"0 0 448 512"},"child":[{"tag":"path","attr":{"d":"M400 32H48C21.5 32 0 53.5 0 80v352c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48V80c0-26.5-21.5-48-48-48zm-6 400H54c-3.3 0-6-2.7-6-6V86c0-3.3 2.7-6 6-6h340c3.3 0 6 2.7 6 6v340c0 3.3-2.7 6-6 6z"},"child":[]}]})(props);
}

/** Lokalizace: čeština, angličtina a ruština. Jazyk bereme ze Steamu (tedy i z CEF);
 *  čeština je výchozí, ruština a angličtina se vyberou podle jazyka systému. */
const cs = {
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
    seedsInfo: (seeds, connected) => `Seedy: ${seeds < 0 ? "?" : seeds} · připojené: ${connected}`,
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
    removeWithDataText: (name, size) => `„${name}“ a vše stažené (${size}) bude nenávratně smazáno z disku.`,
    removeKeepText: (name) => `„${name}“ zmizí ze seznamu, ale stažené soubory zůstanou na disku.`,
    cancel: "Zrušit",
    noDaemonTitle: "Démon neběží",
    noDaemonText: "Spusťte „DeckTorrent (na pozadí)“ v režimu plochy. Pokud je otevřená okenní verze Transmission, zavřete ji – vypíná RPC.",
    rpcFailTitle: "Transmission neodpovídá",
    rpcFailText: "Démon vrací chybu. Zkontrolujte: systemctl --user status transmission-daemon",
    emptyTitle: "Žádná stahování",
    emptyText: "Otevřete .torrent soubor nebo magnet odkaz v režimu plochy – stahování se objeví zde a bude pokračovat v herním režimu.",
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
    diskText: (name, need, after, min) => `Pro „${name}“ je potřeba ještě ${need}. Po stažení zbude ${after} volného místa – méně než rezerva ${min}. Pokračovat?`,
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
    skNotConfiguredText: "SkTorrent vyžaduje přihlášení ke stahování torrentů. Zadejte své přihlašovací údaje – uloží se jen lokálně na tomto zařízení.",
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
const ru = {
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
    seedsInfo: (seeds, connected) => `Сиды: ${seeds < 0 ? "?" : seeds} · подключено: ${connected}`,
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
    removeWithDataText: (name, size) => `«${name}» и всё скачанное (${size}) будут стёрты с диска. Отменить нельзя.`,
    removeKeepText: (name) => `«${name}» исчезнет из списка, но скачанные файлы останутся на диске.`,
    cancel: "Отмена",
    noDaemonTitle: "Демон не запущен",
    noDaemonText: "Запустите «DeckTorrent (фон)» в десктопе. Если открыта оконная версия — закройте её, она отключает RPC.",
    rpcFailTitle: "Нет ответа от Transmission",
    rpcFailText: "Демон отвечает с ошибкой. Проверьте: systemctl --user status transmission-daemon",
    emptyTitle: "Загрузок нет",
    emptyText: "Откройте .torrent или magnet-ссылку в десктопе — закачка появится здесь и продолжится в игровом режиме.",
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
    diskText: (name, need, after, min) => `Для «${name}» нужно ещё ${need}. После загрузки останется ${after} свободного места — меньше запаса ${min}. Продолжить?`,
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
    skNotConfiguredText: "Для скачивания торрентов SkTorrent требует входа. Введите логин и пароль — они сохранятся только локально на этом устройстве.",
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
const en = {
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
    seedsInfo: (seeds, connected) => `Seeds: ${seeds < 0 ? "?" : seeds} · connected: ${connected}`,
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
    removeWithDataText: (name, size) => `“${name}” and everything downloaded (${size}) will be erased from disk. This cannot be undone.`,
    removeKeepText: (name) => `“${name}” disappears from the list, but downloaded files stay on disk.`,
    cancel: "Cancel",
    noDaemonTitle: "Daemon is not running",
    noDaemonText: "Launch “DeckTorrent (background)” in desktop mode. Close the windowed Transmission if it is open — it turns RPC off.",
    rpcFailTitle: "Transmission is not responding",
    rpcFailText: "The daemon returns an error. Check: systemctl --user status transmission-daemon",
    emptyTitle: "No downloads",
    emptyText: "Open a .torrent file or a magnet link in desktop mode — it shows up here and keeps going in game mode.",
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
    diskText: (name, need, after, min) => `“${name}” needs ${need} more. After it finishes only ${after} would remain free — below the ${min} safety margin. Continue anyway?`,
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
    skNotConfiguredText: "SkTorrent requires a login to download torrents. Enter your credentials — they are stored only locally on this device.",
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
function pickLanguage() {
    const lang = (navigator?.language || "cs").toLowerCase();
    if (lang.startsWith("ru"))
        return ru;
    if (lang.startsWith("en"))
        return en;
    return cs;
}
const L = pickLanguage();

const UNITS = L.units;
const unitOf = (bytes) => bytes <= 0 ? 0 : Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), UNITS.length - 1);
function humanSize(bytes) {
    if (bytes <= 0)
        return `0 ${UNITS[0]}`;
    const i = unitOf(bytes);
    const value = bytes / Math.pow(1024, i);
    return `${value.toFixed(i === 0 ? 0 : value >= 100 ? 0 : 1)} ${UNITS[i]}`;
}
function humanSpeed(bytesPerSec) {
    return bytesPerSec > 0 ? `${humanSize(bytesPerSec)}/${L.sec}` : `0 ${UNITS[1]}/${L.sec}`;
}
function humanEta(seconds) {
    if (seconds < 0)
        return "";
    if (seconds < 60)
        return `${seconds} ${L.sec}`;
    const m = Math.floor(seconds / 60);
    if (m < 60)
        return `${m} ${L.min}`;
    const h = Math.floor(m / 60);
    if (h < 24)
        return `${h} ${L.hour} ${m % 60} ${L.min}`;
    return `${Math.floor(h / 24)} ${L.day} ${h % 24} ${L.hour}`;
}
/** Skutečná doba seedování bez stahování, po které se zobrazí varování. */
const SEED_IDLE_WARN_SECONDS = 24 * 60 * 60;
function fmtPercent(p) {
    if (p >= 100)
        return "100%";
    if (p <= 0)
        return "0%";
    return `${p.toFixed(1)}%`;
}
/* ─── Stavy Transmission (pole status ze specifikace RPC) ────────────────── */
const COLORS = {
    down: "#1a9fff",
    seed: "#5ba32b",
    check: "#e5a50a",
    idle: "#7a8894",
    error: "#e0503f",
    text: "#ffffff",
    dim: "rgba(255,255,255,0.58)",
    faint: "rgba(255,255,255,0.38)",
    track: "rgba(255,255,255,0.13)",
    card: "rgba(0,0,0,0.28)",
    cardFocus: "rgba(255,255,255,0.14)",
};
const isRunning = (t) => t.status !== 0;
const isMagnet = (t) => t.metaPercent < 100;
function accentFor(t) {
    if (t.error)
        return COLORS.error;
    switch (t.status) {
        case 2: return COLORS.check;
        case 4: return isMagnet(t) ? COLORS.check : COLORS.down;
        case 6: return COLORS.seed;
        default: return COLORS.idle;
    }
}
function statusLabel(t) {
    switch (t.status) {
        case 1: return L.statusQueuedCheck;
        case 3: return L.statusQueued;
        case 4: return L.statusDownloading;
        case 5: return L.statusQueuedSeed;
        default: return L.statusUnknown;
    }
}
/** Pruh ukazuje, co se právě skutečně děje: kontrolu hashů,
 *  načítání metadat magnetu nebo podíl staženého. */
function barPercent(t) {
    if (t.status === 2)
        return t.checkPercent;
    if (isMagnet(t))
        return t.metaPercent;
    return t.percent;
}

const getSnapshot = callable("get_snapshot");
const setTorrent = callable("set_torrent");
const setAll = callable("set_all");
const removeTorrent = callable("remove_torrent");
const resolveDiskWarning = callable("resolve_disk_warning");
const toggleSpeedMode = callable("toggle_speed_mode");
const getSkState = callable("sktorrent_get_state");
const saveSkCredentials = callable("sktorrent_save_credentials");
const loginSk = callable("sktorrent_login");
const forgetSk = callable("sktorrent_forget");
const searchSk = callable("sktorrent_search");
callable("sktorrent_add");
const getSkPreview = callable("sktorrent_get_preview");
const prepareSkTorrent = callable("sktorrent_prepare");
const addSkTorrentSelected = callable("sktorrent_add_selected");
const addSkTorrentAuto = callable("sktorrent_add_auto");
/* ─── Výběr souborů existujícího torrentu (záložka Stahování) ────────────── */
const prepareTorrentFiles = callable("torrent_prepare_files");
const setTorrentFiles = callable("torrent_set_files");
const POLL_MS = 2000;
/** Jeden dotaz pro celý panel: hlavička i seznam čtou ze společného snímku.
 *  Dřív každá komponenta volala RPC sama – zbytečný provoz a rozsynchronizovaná čísla. */
class Store {
    constructor() {
        this.snap = null;
        this.listeners = new Set();
        this.inflight = false;
    }
    subscribe(fn) {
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
    async refresh() {
        if (this.inflight)
            return;
        this.inflight = true;
        try {
            this.snap = await getSnapshot();
        }
        catch {
            this.snap = { ok: false, error: "rpc_failed" };
        }
        finally {
            this.inflight = false;
            this.listeners.forEach((fn) => fn());
        }
    }
    /** Okamžitě promítne změnu rychlostního režimu, než doběhne další dotaz. */
    setSpeedMode(mode) {
        if (!this.snap)
            return;
        this.snap = { ...this.snap, speedMode: mode };
        this.listeners.forEach((fn) => fn());
    }
}
const store = new Store();

function skErrorText(code) {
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
function FileRow({ file, selected, onToggle, }) {
    const [focused, setFocused] = SP_REACT.useState(false);
    return (SP_JSX.jsxs(DFL.Focusable, { onActivate: onToggle, onGamepadFocus: () => setFocused(true), onGamepadBlur: () => setFocused(false), style: {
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
        }, children: [SP_JSX.jsx("span", { style: {
                    display: "inline-flex",
                    alignItems: "center",
                    color: selected ? COLORS.seed : COLORS.faint,
                    flexShrink: 0,
                }, children: selected ? SP_JSX.jsx(FaCheckSquare, { size: 14 }) : SP_JSX.jsx(FaRegSquare, { size: 14 }) }), SP_JSX.jsx("span", { style: {
                    flex: "1 1 0",
                    minWidth: 0,
                    fontSize: "12px",
                    lineHeight: "15px",
                    color: COLORS.text,
                    overflowWrap: "anywhere",
                    wordBreak: "break-word",
                }, children: file.name }), SP_JSX.jsx("span", { style: {
                    flexShrink: 0,
                    fontSize: "11px",
                    color: COLORS.dim,
                    whiteSpace: "nowrap",
                    fontVariantNumeric: "tabular-nums",
                }, children: humanSize(file.size) })] }));
}
function FilePickerModal({ title, source, onDone, onClose, }) {
    const isTorrent = source.kind === "torrent";
    const detail = source.kind === "sktorrent" ? source.detail : "";
    const categoryId = source.kind === "sktorrent" ? source.categoryId : 0;
    const torrentId = source.kind === "torrent" ? source.torrentId : 0;
    const [data, setData] = SP_REACT.useState(null);
    const [selected, setSelected] = SP_REACT.useState(new Set());
    const [dest, setDest] = SP_REACT.useState("downloads");
    const [loading, setLoading] = SP_REACT.useState(true);
    const [saving, setSaving] = SP_REACT.useState(false);
    const [error, setError] = SP_REACT.useState(null);
    SP_REACT.useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const res = isTorrent
                    ? await prepareTorrentFiles(torrentId)
                    : await prepareSkTorrent(detail, categoryId);
                if (!alive)
                    return;
                if (!res.ok || !res.files || res.files.length === 0) {
                    setError(skErrorText(res.error));
                    return;
                }
                setData(res);
                const all = res.files.map((f) => f.index);
                setSelected(new Set(res.selected ?? all));
                setDest(res.destination ?? "downloads");
            }
            catch {
                if (alive)
                    setError(L.skErrorNetwork);
            }
            finally {
                if (alive)
                    setLoading(false);
            }
        })();
        return () => {
            alive = false;
        };
    }, [isTorrent, detail, categoryId, torrentId]);
    const files = data?.files ?? [];
    const selectedBytes = files.reduce((sum, f) => sum + (selected.has(f.index) ? f.size : 0), 0);
    const destOrder = ["downloads", "videos", "music"];
    const destLabels = {
        downloads: L.skDestDownloads,
        videos: L.skDestVideos,
        music: L.skDestMusic,
    };
    const destPath = data?.existing
        ? data.destinationPath || data.destinations?.[data.destination ?? dest] || ""
        : data?.destinations?.[dest] || data?.destinationPath || "";
    const toggle = (index) => {
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(index))
                next.delete(index);
            else
                next.add(index);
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
            }
            else {
                const res = await addSkTorrentSelected(detail, indices, data?.existing ? data.destination ?? "downloads" : dest);
                if (!res.ok) {
                    setError(skErrorText(res.error));
                    return;
                }
                onDone(res.duplicate ? "updated" : "added");
            }
            onClose();
        }
        catch {
            setError(L.skErrorNetwork);
        }
        finally {
            setSaving(false);
        }
    };
    return (SP_JSX.jsx(DFL.ModalRoot, { onCancel: onClose, bAllowFullSize: true, children: SP_JSX.jsxs(DFL.Focusable, { "flow-children": "vertical", style: {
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
            }, children: [SP_JSX.jsx("div", { style: {
                        fontSize: "13px",
                        lineHeight: "17px",
                        fontWeight: 700,
                        textAlign: "center",
                        overflowWrap: "anywhere",
                        wordBreak: "break-word",
                    }, children: title }), loading ? (SP_JSX.jsx("div", { style: {
                        padding: "30px 16px",
                        textAlign: "center",
                        fontSize: "13px",
                        color: "#c7d5e0",
                    }, children: L.skFilesLoading })) : !data ? (SP_JSX.jsx("div", { style: { fontSize: "12px", color: COLORS.error, textAlign: "center" }, children: error ?? L.skErrorDownload })) : (SP_JSX.jsxs(SP_JSX.Fragment, { children: [data.existing && (SP_JSX.jsx("div", { style: { fontSize: "11px", lineHeight: "14px", color: COLORS.check, overflowWrap: "anywhere" }, children: L.skFilesExistingNote })), SP_JSX.jsx("div", { style: { fontSize: "11px", color: COLORS.dim, overflowWrap: "anywhere" }, children: L.skSelectedCount(selected.size, files.length, humanSize(selectedBytes)) }), SP_JSX.jsxs(DFL.Focusable, { "flow-children": "horizontal", style: { display: "flex", gap: "6px", width: "100%", minWidth: 0, boxSizing: "border-box" }, children: [SP_JSX.jsx(DFL.DialogButton, { style: { flex: "1 1 0", minWidth: 0, maxWidth: "100%", boxSizing: "border-box", padding: "6px", fontSize: "11px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, onClick: () => {
                                        setSelected(new Set(files.map((f) => f.index)));
                                        setError(null);
                                    }, children: L.skSelectAll }), SP_JSX.jsx(DFL.DialogButton, { style: { flex: "1 1 0", minWidth: 0, maxWidth: "100%", boxSizing: "border-box", padding: "6px", fontSize: "11px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, onClick: () => {
                                        setSelected(new Set());
                                        setError(null);
                                    }, children: L.skSelectNone })] }), SP_JSX.jsx(DFL.Focusable, { "flow-children": "vertical", style: {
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
                            }, children: files.map((f) => (SP_JSX.jsx(FileRow, { file: f, selected: selected.has(f.index), onToggle: () => toggle(f.index) }, f.index))) }), !data.existing && (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx("div", { style: { fontSize: "12px", fontWeight: 600, marginTop: "2px" }, children: L.skDestLabel }), SP_JSX.jsx(DFL.Focusable, { "flow-children": "horizontal", style: { display: "flex", gap: "6px", width: "100%", minWidth: 0, boxSizing: "border-box" }, children: destOrder.map((mode) => {
                                        const active = dest === mode;
                                        return (SP_JSX.jsx(DFL.DialogButton, { style: {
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
                                            }, onClick: () => setDest(mode), children: destLabels[mode] }, mode));
                                    }) }), destPath && (SP_JSX.jsx("div", { style: {
                                        fontSize: "10px",
                                        lineHeight: "13px",
                                        color: COLORS.faint,
                                        overflowWrap: "anywhere",
                                        wordBreak: "break-word",
                                    }, children: destPath }))] })), data.existing && destPath && (SP_JSX.jsx("div", { style: {
                                fontSize: "10px",
                                lineHeight: "13px",
                                color: COLORS.faint,
                                overflowWrap: "anywhere",
                                wordBreak: "break-word",
                            }, children: L.skFilesExistingDest(destPath) })), error && (SP_JSX.jsx("div", { style: { fontSize: "11px", lineHeight: "14px", color: COLORS.error }, children: error })), SP_JSX.jsxs(DFL.Focusable, { "flow-children": "horizontal", style: { display: "flex", gap: "8px", marginTop: "2px", width: "100%", minWidth: 0, boxSizing: "border-box" }, children: [SP_JSX.jsx(DFL.DialogButton, { style: { flex: "1 1 0", minWidth: 0, maxWidth: "100%", boxSizing: "border-box", padding: "8px", fontSize: "12px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, onClick: onClose, children: L.skPreviewClose }), SP_JSX.jsx(DFL.DialogButton, { disabled: saving || selected.size === 0, style: { flex: "1.4 1 0", minWidth: 0, maxWidth: "100%", boxSizing: "border-box", padding: "8px", fontSize: "12px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, onClick: () => void confirm(), children: saving
                                        ? L.skApplying
                                        : data.existing
                                            ? L.skConfirmUpdate
                                            : L.skConfirmDownload })] })] })), !data && (SP_JSX.jsx(DFL.DialogButton, { style: { marginTop: "4px", padding: "8px", fontSize: "12px", width: "100%", maxWidth: "100%", boxSizing: "border-box" }, onClick: onClose, children: L.skPreviewClose }))] }) }));
}
function showFilePicker({ title, source, onDone, }) {
    let modal = null;
    const close = () => {
        try {
            modal?.Close();
        }
        catch {
            // okno už může být zavřené
        }
    };
    modal = DFL.showModal(SP_JSX.jsx(FilePickerModal, { title: title, source: source, onDone: onDone, onClose: close }), undefined, { strTitle: L.skFilesTitle });
}

/** Klíčové snímky jsou na jednom místě: inline styly je neumí
 *  a tahat do buildu CSS plugin kvůli třem animacím je zbytečné. */
const Keyframes = () => (SP_JSX.jsx("style", { children: `
@keyframes dtSweep { 0% { transform: translateX(-140%); } 100% { transform: translateX(140%); } }
@keyframes dtPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }
@keyframes dtSpin  { 100% { transform: rotate(360deg); } }
@keyframes dtFade  { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } }
` }));
/* ─── Pruh pokroku ───────────────────────────────────────────────────────── */
function ProgressLine({ percent, color, height = 10, live = false, }) {
    const width = Math.max(0, Math.min(100, percent));
    return (SP_JSX.jsx("div", { style: {
            position: "relative",
            height,
            borderRadius: height / 2,
            background: COLORS.track,
            overflow: "hidden",
            flex: 1,
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.4)",
        }, children: SP_JSX.jsx("div", { style: {
                position: "absolute",
                top: 0,
                left: 0,
                bottom: 0,
                width: `${width}%`,
                borderRadius: height / 2,
                background: `linear-gradient(90deg, ${color}cc 0%, ${color} 100%)`,
                transition: "width 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
                overflow: "hidden",
            }, children: live && width > 2 && (SP_JSX.jsx("div", { style: {
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
                    animation: "dtSweep 1.8s linear infinite",
                } })) }) }));
}
/* ─── Společné ───────────────────────────────────────────────────────────── */
function cardStyle(accent) {
    return {
        display: "flex",
        flexDirection: "column",
        gap: "9px",
        padding: "12px",
        marginBottom: "8px",
        borderRadius: "5px",
        borderLeft: accent ? `3px solid ${accent}` : undefined,
        background: COLORS.card,
        animation: "dtFade 0.2s ease-out",
    };
}
function Card({ children, accent }) {
    return SP_JSX.jsx("div", { style: cardStyle(accent), children: children });
}
function StatusIcon({ torrent, color }) {
    const common = { size: 13, color, style: { flexShrink: 0 } };
    if (torrent.error)
        return SP_JSX.jsx(FaExclamationTriangle, { ...common });
    if (torrent.status === 2)
        return SP_JSX.jsx(FaCircleNotch, { ...common, style: { ...common.style, animation: "dtSpin 1.1s linear infinite" } });
    if (torrent.status === 4 && isMagnet(torrent))
        return SP_JSX.jsx(FaMagnet, { ...common });
    if (torrent.status === 6)
        return SP_JSX.jsx(FaSeedling, { ...common });
    if (torrent.status === 0)
        return torrent.percent >= 100 ? SP_JSX.jsx(FaCheckCircle, { ...common }) : SP_JSX.jsx(FaPauseCircle, { ...common });
    return null;
}
/* ─── Karta torrentu ─────────────────────────────────────────────────────── */
function confirmRemove(torrent, withData, after) {
    DFL.showModal(SP_JSX.jsx(DFL.ConfirmModal, { bDestructiveWarning: withData, strTitle: withData ? L.removeWithDataTitle : L.removeKeepTitle, strDescription: withData
            ? L.removeWithDataText(torrent.name, humanSize(torrent.haveSize))
            : L.removeKeepText(torrent.name), strOKButtonText: withData ? L.removeWithData : L.removeKeep, strCancelButtonText: L.cancel, onOK: async () => {
            await removeTorrent(torrent.id, withData);
            after();
        } }));
}
/** Hlavní řádek pod pruhem odpovídá na jedinou otázku „kdy to bude hotové“.
 *  Peery, poměr a stavové kódy sem nepatří – ty jsou v menu akcí. */
function headline(t) {
    if (t.error)
        return { text: L.errorPressA, color: COLORS.error };
    if (t.status === 2)
        return { text: L.checking, color: COLORS.check };
    if (isMagnet(t))
        return { text: L.fetchingInfo, color: COLORS.check };
    if (t.status === 0)
        return t.percent >= 100
            ? { text: L.downloadedWord, color: COLORS.seed }
            : { text: L.paused, color: COLORS.idle };
    if (t.status === 6 || t.finished)
        return { text: L.seeding, color: COLORS.seed };
    if (t.status === 4) {
        const eta = humanEta(t.eta);
        return eta ? { text: L.left(eta), color: COLORS.text } : { text: L.estimating, color: COLORS.dim };
    }
    return { text: statusLabel(t), color: COLORS.dim };
}
function TorrentCard({ torrent }) {
    const [focused, setFocused] = SP_REACT.useState(false);
    const ref = SP_REACT.useRef(null);
    const accent = accentFor(torrent);
    const running = isRunning(torrent);
    const pct = barPercent(torrent);
    const head = headline(torrent);
    const left = Math.max(torrent.wantedSize - torrent.haveSize, 0);
    const staleSeed = torrent.status === 6 && torrent.seedIdleSeconds >= SEED_IDLE_WARN_SECONDS;
    const refresh = () => store.refresh();
    const act = async (action) => {
        await setTorrent(torrent.id, action);
        refresh();
    };
    const openFiles = () => {
        showFilePicker({
            title: torrent.name,
            source: { kind: "torrent", torrentId: torrent.id },
            onDone: () => {
                toaster.toast({ title: L.skUpdatedToast, body: torrent.name });
                refresh();
            },
        });
    };
    const openMenu = () => {
        DFL.showContextMenu(SP_JSX.jsxs(DFL.Menu, { label: torrent.name, cancelText: L.close, children: [SP_JSX.jsx(DFL.MenuItem, { onSelected: () => act(running ? "stop" : "start"), children: running ? L.pause : L.resume }), SP_JSX.jsx(DFL.MenuItem, { onSelected: openFiles, children: L.skEditFiles }), SP_JSX.jsx(DFL.MenuItem, { onSelected: () => act("verify"), children: L.verify }), SP_JSX.jsx(DFL.MenuItem, { onSelected: () => act("reannounce"), children: L.reannounce }), SP_JSX.jsx(DFL.MenuSeparator, {}), SP_JSX.jsx(DFL.MenuItem, { onSelected: () => confirmRemove(torrent, false, refresh), children: L.removeKeep }), SP_JSX.jsx(DFL.MenuItem, { tone: "destructive", onSelected: () => confirmRemove(torrent, true, refresh), children: L.removeWithData })] }), ref.current ?? undefined);
    };
    return (SP_JSX.jsxs(DFL.Focusable, { ref: ref, onActivate: () => act(running ? "stop" : "start"), onSecondaryButton: openMenu, onOptionsButton: (e) => {
            e.preventDefault();
            if (!e.detail?.is_repeat)
                openFiles();
        }, onGamepadFocus: () => setFocused(true), onGamepadBlur: () => setFocused(false), onOKActionDescription: running ? L.pause : L.resume, onSecondaryActionDescription: L.more, onOptionsActionDescription: L.skEditFiles, style: {
            ...cardStyle(accent),
            background: focused ? COLORS.cardFocus : COLORS.card,
            boxShadow: focused ? `0 0 0 1px ${accent}88, 0 2px 10px rgba(0,0,0,0.35)` : "none",
            transition: "background 0.15s ease-out, box-shadow 0.15s ease-out",
        }, children: [SP_JSX.jsxs("div", { style: { display: "flex", alignItems: "center", gap: "6px" }, children: [SP_JSX.jsx(StatusIcon, { torrent: torrent, color: accent }), SP_JSX.jsx("div", { style: {
                            flex: 1,
                            minWidth: 0,
                            fontSize: "12px",
                            lineHeight: "15px",
                            color: COLORS.dim,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                        }, children: torrent.name })] }), SP_JSX.jsxs("div", { style: { display: "flex", alignItems: "center", gap: "12px" }, children: [SP_JSX.jsx("span", { style: {
                            fontSize: "30px",
                            fontWeight: 800,
                            lineHeight: "32px",
                            color: accent,
                            fontVariantNumeric: "tabular-nums",
                            letterSpacing: "-0.02em",
                        }, children: fmtPercent(pct) }), SP_JSX.jsxs("div", { style: { flex: 1, display: "flex", flexDirection: "column", gap: "6px", minWidth: 0 }, children: [SP_JSX.jsx(ProgressLine, { percent: pct, color: accent, live: torrent.status === 4 || torrent.status === 2 }), SP_JSX.jsx("span", { style: {
                                    fontSize: "13px",
                                    fontWeight: 600,
                                    color: head.color,
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                }, children: head.text })] })] }), !isMagnet(torrent) && (SP_JSX.jsxs("div", { style: {
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "8px",
                    fontSize: "12px",
                    lineHeight: "15px",
                    color: COLORS.dim,
                    fontVariantNumeric: "tabular-nums",
                    whiteSpace: "nowrap",
                }, children: [SP_JSX.jsx("span", { children: L.downloadedOf(humanSize(torrent.haveSize), humanSize(torrent.wantedSize)) }), torrent.status === 4 && left > 0 && SP_JSX.jsx("span", { children: L.toGo(humanSize(left)) }), torrent.downSpeed > 0 && torrent.status !== 4 && SP_JSX.jsx("span", { children: humanSpeed(torrent.downSpeed) })] })), SP_JSX.jsx("div", { style: {
                    fontSize: "11px",
                    lineHeight: "14px",
                    color: COLORS.dim,
                    fontVariantNumeric: "tabular-nums",
                    whiteSpace: "nowrap",
                }, children: L.seedsInfo(torrent.seeds, torrent.seedsConnected) }), staleSeed && (SP_JSX.jsxs("div", { style: {
                    display: "inline-flex",
                    alignItems: "center",
                    alignSelf: "flex-start",
                    gap: "6px",
                    padding: "4px 7px",
                    borderRadius: "4px",
                    border: `1px solid ${COLORS.check}88`,
                    background: "rgba(229,165,10,0.16)",
                    color: COLORS.check,
                    fontSize: "11px",
                    lineHeight: "14px",
                    fontWeight: 700,
                    fontVariantNumeric: "tabular-nums",
                    maxWidth: "100%",
                    boxSizing: "border-box",
                }, children: [SP_JSX.jsx(FaExclamationTriangle, { size: 11, style: { flexShrink: 0 } }), SP_JSX.jsx("span", { children: L.seedIdleWarning })] })), torrent.error && (SP_JSX.jsx("div", { style: { fontSize: "11px", lineHeight: "14px", color: COLORS.error }, children: torrent.error }))] }));
}

const skCache = {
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
const skPreviewCache = new Map();
function cachePreview(id, dataUrl) {
    skPreviewCache.set(id, dataUrl);
    while (skPreviewCache.size > 40) {
        const oldest = skPreviewCache.keys().next().value;
        if (oldest === undefined)
            break;
        skPreviewCache.delete(oldest);
    }
}
function PreviewModal({ title, image, onClose, }) {
    return (SP_JSX.jsx(DFL.ModalRoot, { onCancel: onClose, bAllowFullSize: true, children: SP_JSX.jsxs(DFL.Focusable, { "flow-children": "vertical", style: {
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "10px",
                padding: "12px",
                maxWidth: "86vw",
                maxHeight: "82vh",
            }, children: [SP_JSX.jsx("div", { style: {
                        fontSize: "14px",
                        lineHeight: "18px",
                        fontWeight: 700,
                        textAlign: "center",
                        maxWidth: "78vw",
                        color: "#fff",
                    }, children: title }), image ? (SP_JSX.jsx("img", { src: image, alt: title, style: {
                        maxWidth: "78vw",
                        maxHeight: "62vh",
                        objectFit: "contain",
                        borderRadius: "6px",
                        boxShadow: "0 4px 18px rgba(0,0,0,0.6)",
                    } })) : (SP_JSX.jsx("div", { style: { padding: "40px 24px", fontSize: "13px", color: "#c7d5e0" }, children: L.skPreviewLoading })), SP_JSX.jsx(DFL.DialogButton, { style: { width: "180px" }, onClick: onClose, children: L.skPreviewClose })] }) }));
}
function showPreviewModal(title, image) {
    let modal = null;
    const close = () => {
        try {
            modal?.Close();
        }
        catch {
            // okno už může být zavřené
        }
    };
    modal = DFL.showModal(SP_JSX.jsx(PreviewModal, { title: title, image: image, onClose: close }), undefined, {
        strTitle: L.skPreviewTitle,
    });
}
function ResultCard({ result, previewing, autoBusy, added, onAutoDownload, onChoose, onPreview, }) {
    const [focused, setFocused] = SP_REACT.useState(false);
    const accent = added ? COLORS.seed : previewing ? COLORS.check : COLORS.down;
    const meta = [result.category, result.size, result.date].filter(Boolean).join(" · ");
    return (SP_JSX.jsxs(DFL.Focusable, { onActivate: (e) => {
            // A stáhne torrent automaticky (všechny soubory do složky podle kategorie).
            e.preventDefault();
            e.stopPropagation();
            if (!autoBusy)
                onAutoDownload();
        }, onClick: onChoose, onOptionsButton: (e) => {
            e.preventDefault();
            if (!e.detail?.is_repeat)
                onChoose();
        }, onSecondaryButton: (e) => {
            e.preventDefault();
            if (!e.detail?.is_repeat)
                onPreview();
        }, onGamepadFocus: () => setFocused(true), onGamepadBlur: () => setFocused(false), onOKActionDescription: autoBusy ? L.skDownloading : L.skAutoDownload, onOptionsActionDescription: added ? L.skEditFiles : L.skChooseFiles, onSecondaryActionDescription: L.skPreviewAction, style: {
            ...cardStyle(accent),
            padding: "10px",
            gap: "6px",
            background: focused ? COLORS.cardFocus : COLORS.card,
            boxShadow: focused ? `0 0 0 1px ${accent}88, 0 2px 10px rgba(0,0,0,0.35)` : "none",
            transition: "background 0.15s ease-out, box-shadow 0.15s ease-out",
        }, children: [SP_JSX.jsx("div", { style: {
                    fontSize: "12px",
                    lineHeight: "15px",
                    fontWeight: 600,
                    color: COLORS.text,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                }, children: result.name }), SP_JSX.jsxs("div", { style: {
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "8px",
                    fontSize: "11px",
                    lineHeight: "14px",
                    color: COLORS.dim,
                    fontVariantNumeric: "tabular-nums",
                }, children: [SP_JSX.jsx("span", { style: { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: meta }), SP_JSX.jsx("span", { style: { whiteSpace: "nowrap" }, children: L.skSeedsLeeches(result.seeds, result.leeches) })] }), SP_JSX.jsxs("div", { style: {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                    fontSize: "11px",
                }, children: [SP_JSX.jsxs("span", { style: {
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                            color: added ? COLORS.seed : COLORS.down,
                        }, children: [SP_JSX.jsx(FaDownload, { size: 11 }), autoBusy ? L.skDownloading : added ? L.skAdded : L.skAutoDownload] }), SP_JSX.jsxs("span", { style: {
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                            color: previewing ? COLORS.check : COLORS.dim,
                        }, children: [SP_JSX.jsx(FaImage, { size: 11 }), L.skPreviewAction] })] })] }));
}
function SkTorrentView() {
    const [state, setState] = SP_REACT.useState(null);
    const [showAccount, setShowAccount] = SP_REACT.useState(false);
    const [username, setUsername] = SP_REACT.useState("");
    const [password, setPassword] = SP_REACT.useState("");
    const [saving, setSaving] = SP_REACT.useState(false);
    const [saveMsg, setSaveMsg] = SP_REACT.useState(null);
    const [query, setQuery] = SP_REACT.useState(skCache.query);
    const [category, setCategory] = SP_REACT.useState(skCache.category);
    const [searchedQuery, setSearchedQuery] = SP_REACT.useState(skCache.searchedQuery);
    const [searchedCategory, setSearchedCategory] = SP_REACT.useState(skCache.searchedCategory);
    const [results, setResults] = SP_REACT.useState(skCache.results);
    const [page, setPage] = SP_REACT.useState(skCache.page);
    const [hasPrev, setHasPrev] = SP_REACT.useState(skCache.hasPrev);
    const [hasNext, setHasNext] = SP_REACT.useState(skCache.hasNext);
    const [hasSearched, setHasSearched] = SP_REACT.useState(skCache.hasSearched);
    const [loading, setLoading] = SP_REACT.useState(false);
    const [error, setError] = SP_REACT.useState(null);
    const [added, setAdded] = SP_REACT.useState({});
    const [autoBusy, setAutoBusy] = SP_REACT.useState({});
    const [previewingId, setPreviewingId] = SP_REACT.useState(null);
    const requestSeq = SP_REACT.useRef(0);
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
    SP_REACT.useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const st = await getSkState();
                if (!alive)
                    return;
                setState(st);
                setUsername(st.username || "");
                if (st.configured && !st.loggedIn) {
                    const res = await loginSk();
                    if (!alive)
                        return;
                    if (res.loggedIn)
                        setState((prev) => (prev ? { ...prev, loggedIn: true } : prev));
                }
            }
            catch {
                if (alive) {
                    setState({ ok: false, username: "", configured: false, loggedIn: false, categories: [] });
                }
            }
        })();
        return () => {
            alive = false;
        };
    }, []);
    const runSearch = async (q, cat, p) => {
        const seq = ++requestSeq.current;
        setLoading(true);
        setError(null);
        try {
            const res = await searchSk(q, cat, p);
            if (seq !== requestSeq.current)
                return;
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
        }
        catch {
            if (seq === requestSeq.current) {
                setError(L.skErrorNetwork);
                setResults([]);
                setHasPrev(false);
                setHasNext(false);
            }
        }
        finally {
            if (seq === requestSeq.current)
                setLoading(false);
        }
    };
    SP_REACT.useEffect(() => {
        if (!skCache.hasSearched)
            void runSearch("", 0, 0);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const changeQuery = (value) => {
        skCache.query = value;
        setQuery(value);
    };
    const changeCategory = (value) => {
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
            }
            else {
                setSaveMsg({ kind: "err", text: L.skErrorLogin });
            }
        }
        catch {
            setSaveMsg({ kind: "err", text: L.skErrorNetwork });
        }
        finally {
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
        }
        catch {
            setSaveMsg({ kind: "err", text: L.skErrorNetwork });
        }
    };
    const openPreview = async (r) => {
        const cached = skPreviewCache.get(r.id);
        if (cached) {
            showPreviewModal(r.name, cached);
            return;
        }
        if (previewingId)
            return;
        setPreviewingId(r.id);
        let open = true;
        let modal = null;
        const close = () => {
            open = false;
            try {
                modal?.Close();
            }
            catch {
                // okno už může být zavřené
            }
        };
        modal = DFL.showModal(SP_JSX.jsx(PreviewModal, { title: r.name, onClose: close }), undefined, {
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
                    modal.Update(SP_JSX.jsx(PreviewModal, { title: r.name, image: res.dataUrl, onClose: close }));
                }
                catch {
                    // okno mezitím zmizelo
                }
            }
        }
        catch {
            close();
            toaster.toast({ title: L.skErrorTitle, body: L.skErrorNetwork });
        }
        finally {
            setPreviewingId(null);
        }
    };
    const autoDownload = async (r) => {
        if (autoBusy[r.id])
            return;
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
        }
        catch {
            toaster.toast({ title: L.skErrorTitle, body: L.skErrorNetwork });
        }
        finally {
            setAutoBusy((prev) => {
                const next = { ...prev };
                delete next[r.id];
                return next;
            });
        }
    };
    const openFiles = (r) => {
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
    return (SP_JSX.jsxs(DFL.PanelSection, { children: [SP_JSX.jsx(Keyframes, {}), state === null ? (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: L.skAccountTitle, description: L.skSearching, bottomSeparator: "none" }) })) : !configured || showAccount ? (SP_JSX.jsxs(SP_JSX.Fragment, { children: [!configured && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: L.skNotConfiguredTitle, description: L.skNotConfiguredText, bottomSeparator: "none" }) })), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.TextField, { label: L.skUserLabel, value: username, onChange: (e) => setUsername(e.target.value) }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.TextField, { label: L.skPassLabel, bIsPassword: true, value: password, description: configured ? L.skPassKeepDesc : undefined, onChange: (e) => setPassword(e.target.value) }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DialogButton, { disabled: saving, onClick: () => void saveAccount(), style: { padding: "8px", fontSize: "12px" }, children: saving ? L.skSaving : L.skLoginSave }) }), saveMsg && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx("div", { style: {
                                fontSize: "11px",
                                lineHeight: "14px",
                                color: saveMsg.kind === "err" ? COLORS.error : COLORS.seed,
                            }, children: saveMsg.text }) })), configured && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsxs(DFL.Focusable, { style: { display: "flex", gap: "8px" }, children: [SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0, padding: "7px", fontSize: "12px" }, onClick: () => {
                                        setShowAccount(false);
                                        setSaveMsg(null);
                                    }, children: L.skHideAccount }), SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0, padding: "7px", fontSize: "12px" }, onClick: () => void forgetAccount(), children: L.skForget })] }) })), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx("div", { style: { fontSize: "10px", lineHeight: "13px", color: COLORS.faint }, children: L.skCredsNote }) })] })) : (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsxs(DFL.Focusable, { style: {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                    }, children: [SP_JSX.jsxs("div", { style: { minWidth: 0 }, children: [SP_JSX.jsx("div", { style: { fontSize: "12px", fontWeight: 600, color: COLORS.text }, children: L.skAccountTitle }), SP_JSX.jsx("div", { style: {
                                        fontSize: "11px",
                                        color: state.loggedIn ? COLORS.seed : COLORS.dim,
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                    }, children: state.loggedIn
                                        ? L.skLoggedInAs(state.username)
                                        : L.skAccountSaved(state.username) })] }), SP_JSX.jsx(DFL.DialogButton, { style: { width: "auto", padding: "6px 10px", fontSize: "12px" }, onClick: () => setShowAccount(true), children: L.skAccountBtn })] }) })), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.TextField, { label: L.skSearchLabel, value: query, onChange: (e) => changeQuery(e.target.value), onKeyDown: (e) => {
                        if (e.key === "Enter")
                            submitSearch();
                    } }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Dropdown, { menuLabel: L.skCategoryLabel, rgOptions: categoryOptions, selectedOption: category, onChange: (opt) => changeCategory(Number(opt.data)) }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DialogButton, { disabled: loading, onClick: submitSearch, style: { padding: "8px", fontSize: "12px" }, children: loading ? L.skSearching : L.skSearchBtn }) }), error && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx("div", { style: { fontSize: "11px", lineHeight: "14px", color: COLORS.error }, children: error }) })), loading && results.length === 0 && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(Card, { children: SP_JSX.jsx("div", { style: { fontSize: "12px", color: COLORS.dim }, children: L.skSearching }) }) })), !loading && hasSearched && results.length === 0 && !error && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: L.skNoResults, bottomSeparator: "none" }) })), results.map((r) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(ResultCard, { result: r, previewing: previewingId === r.id, autoBusy: !!autoBusy[r.id], added: added[r.id], onAutoDownload: () => void autoDownload(r), onChoose: () => openFiles(r), onPreview: () => void openPreview(r) }) }, r.id))), results.length > 0 && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsxs(DFL.Focusable, { style: {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                    }, children: [SP_JSX.jsx(DFL.DialogButton, { disabled: !hasPrev || loading, onClick: () => void runSearch(searchedQuery, searchedCategory, Math.max(page - 1, 0)), style: { flex: 1, minWidth: 0, padding: "7px", fontSize: "12px" }, children: L.skPrev }), SP_JSX.jsx("span", { style: { fontSize: "11px", color: COLORS.dim, whiteSpace: "nowrap" }, children: L.skPage(page + 1) }), SP_JSX.jsx(DFL.DialogButton, { disabled: !hasNext || loading, onClick: () => void runSearch(searchedQuery, searchedCategory, page + 1), style: { flex: 1, minWidth: 0, padding: "7px", fontSize: "12px" }, children: L.skNext })] }) }))] }));
}

/** Všechny komponenty panelu čtou stejný snímek ze společného storu. */
function useSnapshot() {
    const [, force] = SP_REACT.useState(0);
    SP_REACT.useEffect(() => store.subscribe(() => force((n) => n + 1)), []);
    return store.snap;
}
function Skeleton() {
    return (SP_JSX.jsx(Card, { children: [70, 100, 45].map((w, i) => (SP_JSX.jsx("div", { style: {
                height: i === 0 ? "14px" : "8px",
                width: `${w}%`,
                borderRadius: "4px",
                background: COLORS.track,
                animation: "dtPulse 1.4s ease-in-out infinite",
            } }, i))) }));
}
function Notice({ title, text }) {
    return (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: title, description: text, bottomSeparator: "none" }) }));
}
/** Varování před nedostatkem místa: pokračovat, nebo stahování zrušit. */
function showDiskWarning(warning, done) {
    const description = (SP_JSX.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "8px" }, children: [SP_JSX.jsx("span", { children: L.diskText(warning.name, humanSize(warning.remaining), humanSize(Math.max(warning.after, 0)), humanSize(warning.minFree)) }), warning.have > 0 && SP_JSX.jsx("span", { children: L.diskCancelNote(humanSize(warning.have)) })] }));
    DFL.showModal(SP_JSX.jsx(DFL.ConfirmModal, { bDestructiveWarning: true, strTitle: L.diskTitle, strDescription: description, strOKButtonText: L.diskContinue, strCancelButtonText: L.diskCancel, onOK: async () => {
            try {
                await resolveDiskWarning(warning.id, true);
            }
            finally {
                done();
            }
        }, onCancel: async () => {
            try {
                await resolveDiskWarning(warning.id, false);
            }
            finally {
                done();
            }
        } }));
}
/* Panel se při některých akcích (např. výběru z Dropdownu) remountuje –
   zvolenou záložku si proto pamatujeme mimo komponentu. */
let savedView = "downloads";
let savedSkOpened = false;
function ViewSwitch({ view, setView }) {
    const style = (active) => ({
        flex: 1,
        minWidth: 0,
        padding: "7px",
        fontSize: "12px",
        fontWeight: active ? 700 : 500,
        color: active ? COLORS.text : COLORS.dim,
        background: active ? "rgba(26,159,255,0.28)" : "rgba(0,0,0,0.22)",
        border: active ? `1px solid ${COLORS.down}` : "1px solid rgba(255,255,255,0.12)",
    });
    return (SP_JSX.jsxs(DFL.Focusable, { style: { display: "flex", gap: "6px" }, children: [SP_JSX.jsx(DFL.DialogButton, { style: style(view === "downloads"), onClick: () => setView("downloads"), children: L.tabDownloads }), SP_JSX.jsx(DFL.DialogButton, { style: style(view === "sktorrent"), onClick: () => setView("sktorrent"), children: L.tabSk })] }));
}
function Downloads({ snap }) {
    if (!snap) {
        return (SP_JSX.jsxs(DFL.PanelSection, { children: [SP_JSX.jsx(Keyframes, {}), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(Skeleton, {}) })] }));
    }
    if (!snap.ok) {
        const noDaemon = snap.error === "no_daemon";
        return (SP_JSX.jsxs(DFL.PanelSection, { children: [SP_JSX.jsx(Keyframes, {}), SP_JSX.jsx(Notice, { title: noDaemon ? L.noDaemonTitle : L.rpcFailTitle, text: noDaemon ? L.noDaemonText : L.rpcFailText }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.DialogButton, { onClick: () => store.refresh(), children: L.retry }) })] }));
    }
    const torrents = snap.torrents ?? [];
    if (torrents.length === 0) {
        return (SP_JSX.jsxs(DFL.PanelSection, { children: [SP_JSX.jsx(Keyframes, {}), SP_JSX.jsx(Notice, { title: L.emptyTitle, text: L.emptyText })] }));
    }
    const anyRunning = torrents.some(isRunning);
    return (SP_JSX.jsxs(DFL.PanelSection, { children: [SP_JSX.jsx(Keyframes, {}), torrents.map((t) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(TorrentCard, { torrent: t }) }, t.id))), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsxs(DFL.Focusable, { style: { display: "flex", gap: "8px", marginTop: "2px" }, children: [SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0, padding: "9px", fontSize: "13px" }, onClick: async () => {
                                await setAll(anyRunning ? "stop" : "start");
                                store.refresh();
                            }, children: SP_JSX.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: "7px" }, children: [anyRunning ? SP_JSX.jsx(FaPause, { size: 12 }) : SP_JSX.jsx(FaPlay, { size: 12 }), anyRunning ? L.pauseAll : L.startAll] }) }), SP_JSX.jsx(DFL.DialogButton, { style: { flex: 1, minWidth: 0, padding: "9px", fontSize: "13px" }, onClick: () => store.refresh(), children: SP_JSX.jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: "7px" }, children: [SP_JSX.jsx(FaSyncAlt, { size: 12 }), L.refresh] }) })] }) })] }));
}
function Content() {
    const snap = useSnapshot();
    const [view, setView] = SP_REACT.useState(savedView);
    const [skOpened, setSkOpened] = SP_REACT.useState(savedSkOpened);
    const activeWarning = SP_REACT.useRef(null);
    // Panel se mohl otevřít až po události – varování přicházejí i ve snímku.
    SP_REACT.useEffect(() => {
        if (activeWarning.current !== null)
            return;
        const warning = snap?.diskWarnings?.[0];
        if (!warning)
            return;
        activeWarning.current = warning.id;
        showDiskWarning(warning, () => {
            activeWarning.current = null;
            store.refresh();
        });
    }, [snap]);
    const changeView = (next) => {
        savedView = next;
        if (next === "sktorrent") {
            savedSkOpened = true;
            setSkOpened(true);
        }
        setView(next);
    };
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsx(DFL.PanelSection, { children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(ViewSwitch, { view: view, setView: changeView }) }) }), SP_JSX.jsx("div", { style: { display: view === "downloads" ? undefined : "none" }, children: SP_JSX.jsx(Downloads, { snap: snap }) }), skOpened && (SP_JSX.jsx("div", { style: { display: view === "sktorrent" ? undefined : "none" }, children: SP_JSX.jsx(SkTorrentView, {}) }))] }));
}
/** Rychlost přímo v hlavičce panelu – vidět bez rozbalení seznamu.
 *  Kliknutím (nebo A na nadpisu) se přepíná rychlý / pomalý rychlostní režim;
 *  pomalý režim je zvýrazněný červeným písmem. */
function TitleView() {
    const snap = useSnapshot();
    const down = snap?.ok ? snap.downTotal ?? 0 : 0;
    const slow = snap?.ok === true && snap.speedMode === "slow";
    const busy = SP_REACT.useRef(false);
    const [, force] = SP_REACT.useState(0);
    const toggleSpeed = async () => {
        if (busy.current)
            return;
        busy.current = true;
        force((n) => n + 1);
        try {
            const res = await toggleSpeedMode();
            if (!res.ok) {
                toaster.toast({ title: L.speedModeTitle, body: L.speedError });
            }
            else if (res.speedMode) {
                store.setSpeedMode(res.speedMode);
                toaster.toast({
                    title: res.speedMode === "slow" ? L.speedSlow : L.speedFast,
                    body: res.speedMode === "slow" ? L.speedSlowDesc : L.speedFastDesc,
                });
            }
            void store.refresh();
        }
        catch {
            toaster.toast({ title: L.speedModeTitle, body: L.speedError });
        }
        finally {
            busy.current = false;
            force((n) => n + 1);
        }
    };
    const hint = slow ? L.speedSwitchToFast : L.speedSwitchToSlow;
    return (SP_JSX.jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }, children: [SP_JSX.jsx(DFL.Focusable, { onActivate: (e) => {
                    e.preventDefault();
                    void toggleSpeed();
                }, onClick: () => void toggleSpeed(), onOKActionDescription: hint, style: {
                    display: "inline-flex",
                    alignItems: "center",
                    minWidth: 0,
                    padding: "2px 4px",
                    margin: "-2px -4px",
                    borderRadius: "4px",
                    cursor: busy.current ? "default" : "pointer",
                }, children: SP_JSX.jsx("div", { className: DFL.staticClasses.Title, title: hint, style: {
                        color: slow ? COLORS.error : undefined,
                        transition: "color 0.15s ease-out",
                    }, children: "DeckTorrent" }) }), down > 0 && (SP_JSX.jsxs("div", { style: {
                    fontSize: "12px",
                    fontWeight: 600,
                    color: COLORS.down,
                    fontVariantNumeric: "tabular-nums",
                    paddingRight: "4px",
                }, children: ["\u2193 ", humanSpeed(down)] }))] }));
}
var index = definePlugin(() => {
    const onDone = (name) => {
        toaster.toast({ title: L.doneToast, body: name });
    };
    const onDiskWarning = (_warning) => {
        store.refresh();
    };
    addEventListener("transmission_done", onDone);
    addEventListener("disk_space_warning", onDiskWarning);
    return {
        name: "DeckTorrent",
        titleView: SP_JSX.jsx(TitleView, {}),
        content: SP_JSX.jsx(Content, {}),
        icon: SP_JSX.jsx(FaDownload, {}),
        onDismount() {
            removeEventListener("transmission_done", onDone);
            removeEventListener("disk_space_warning", onDiskWarning);
        },
    };
});

export { index as default };
//# sourceMappingURL=index.js.map
