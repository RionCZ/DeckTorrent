# DeckTorrent

Plugin Decky: torrenty Transmission v herním režimu Steam Decku – průběh,
rychlosti, ETA, peery a tlačítka pozastavit/pokračovat, bez odchodu na plochu.

## Jak funguje

Plugin Transmission nespouští a nezná cestu k jeho binárce. Komunikuje
s už běžícím démonem přes RPC na `http://127.0.0.1:9091/transmission/rpc`.
Démon tedy musí běžet: `systemctl --user start transmission-daemon`.

Dva nezávislé cykly dotazování:

| Cyklus | Perioda | K čemu |
|---|---|---|
| Frontend → `get_snapshot` | 2 s | živé rychlosti, dokud je QAM panel otevřený |
| Backend `_watch` | 15 s | zachytí dokončení stahování a kontroluje místo na disku |

Řídký cyklus na pozadí je záměrný: když je panel zavřený, není důvod ždímat
baterii kvůli číslům, která nikdo nevidí.

## Rychlostní režim

Nadpis **DeckTorrent** v hlavičce panelu je interaktivní (`Focusable`): kliknutím
nebo tlačítkem **A** na fokusovaném nadpisu přepíná rychlý a pomalý režim.
Backend volá `toggle_speed_mode()`, který přes `session-get` zjistí
`alt-speed-enabled`, překlopí ho přes `session-set` a vrátí nový `speedMode`.
Rychlý režim používá běžné limity (`speed-limit-down`/`up`), pomalý alternativní
limity (`alt-speed-down`/`up`) nastavené ve webovém UI Transmissionu. `get_snapshot`
vrací aktuální `speedMode` (`fast`/`slow`), frontend podle něj barví nadpis –
pomalý režim je červený.

## Sledování seedování bez stahování

Hlídka `_watch` u každého torrentu počítá skutečnou dobu seedování bez
stahování (`_update_seed_watch`). Čas se přičítá jen při `status == 6` (aktivní
seedování) a jen když `peersGettingFromUs == 0` ani nevzrostl `uploadedEver`.
Delší mezera mezi dvěma pohledy hlídky (spánek/vypnutí Decku) se nezapočítá,
pauza se nepočítá vůbec a jakmile někdo začne z torrentu stahovat, počítadlo se
vynuluje. Stav se ukládá do `seed_watch.json` vedle `settings.json` (práva
`600`), takže přežije restart; `get_snapshot` ho vrací jako `seedIdleSeconds`.
Frontend zobrazí oranžové varování, když je torrent aktivně seedován a
`seedIdleSeconds >= 24 * 3600`.

## Ochrana proti zaplnění disku

Před startem každého stahování backend rezervuje jeho zbytek (`sizeWhenDone − už
staženo`) a počítá celkovou rezervu všech povolených torrentů. Pokud by po dokončení
všech stahování zbylo volného místa nejvýše 10 GB, torrent se pozastaví a v panelu
se objeví dialog „přesto pokračovat / zrušit stahování“. Varování se drží v
`_disk_pending` a dostávají se do `get_snapshot` jako `diskWarnings`, takže se
neztratí, pokud byl panel zavřený. Odpověď se posílá přes
`resolve_disk_warning(torrent_id, allow)`; zrušení odstraní torrent i s částí
stažených souborů.

## SkTorrent

Plugin umí přímo v panelu procházet a hledat na `sktorrent.eu/torrent` a stahovat
`.torrent` soubory do Transmissionu.

- **Vyhledávání** – `sktorrent_search(query, category, page)` načte stránku
  `torrents_v2.php`, rozparsuje výsledky (název, kategorie, velikost, datum, seedři,
  leechři) a vrátí `hasPrev`/`hasNext` pro stránkování. Vyhledávání funguje i bez
  přihlášení.
- **Účet** – `sktorrent_save_credentials(username, password)` ověří přihlášení na
  `login.php` (formulářová pole `uid`/`pwd`), údaje uloží do
  `~/homebrew/settings/DeckTorrent/settings.json` s právy `600` a drží cookie relaci
  v paměti. `sktorrent_login()` relaci obnoví ze uložených údajů,
  `sktorrent_forget()` údaje smaže, `sktorrent_get_state()` vrací jen stav bez hesla.
- **Náhled** – `sktorrent_get_preview(detail)` načte stránku detailu, vytáhne
  `og:image` (plakát), stáhne obrázek s refererem a vrátí ho jako data URL. Frontend
  ho zobrazí v modálním okně po stisku tlačítka X na výsledku; náhledy se kešují.
- **Ovládání v UI** – na výsledku SkTorrentu tlačítko **A** spustí automatické
  stažení (`sktorrent_add_auto(detail, category)`): všechny soubory do složky podle
  kategorie a typu souborů, bez výběru souborů. Tlačítko **Y** na výsledku i na kartě
  torrentu v záložce **Stahování** otevře výběr souborů (ve SkTorrentu **X** zobrazí
  náhled, ve Stahování **X** otevře menu); ve **Stahování** tlačítko **A** dál
  pozastavuje/spouští torrent. Frontend volá `torrent_prepare_files(torrent_id)`
  a `torrent_set_files(torrent_id, files)`; první vrací soubory, aktuální výběr
  (`wanted`) a cílovou složku existujícího torrentu, druhá přes `torrent-set`
  upraví `files-wanted` / `files-unwanted` a torrent spustí.
- **Příprava výběru** – `sktorrent_prepare(detail, category)` stáhne `.torrent`
  (s cookie relací a `Referer`), rozparsuje bencode a vrátí seznam souborů s velikostmi,
  info hash, výchozí cílovou složku podle kategorie (filmy/seriály → `/home/deck/Videos/`,
  hudba → `/home/deck/Music/`, ostatní do výchozí složky Transmissionu) a případný
  existující torrent ve Transmissionu včetně aktuálně vybraných (`wanted`) souborů.
  Stažený `.torrent` se na 30 minut kešuje, aby se při potvrzení nestahoval znovu.
- **Stažení / úprava výběru** – `sktorrent_add_selected(detail, files, dest)` ověří
  výběr, složku vytvoří (a na Decku ji převede na uživatele `deck`) a přidá torrent
  přes `torrent-add` s `paused: true`, `download-dir` a `files-wanted` /
  `files-unwanted`, potom ho spustí přes `torrent-start`. Pokud torrent už v Transmissionu je
  (podle info hashe), `torrent-add` se nevolá – jen se přes `torrent-set` upraví
  vybrané soubory a torrent se spustí, takže stažená data zůstanou. Změna výběru
  zároveň znovu aktivuje kontrolu volného místa.
- **Automatické stažení** – `sktorrent_add_auto(detail, category)` zjistí cílovou
  složku stejně jako příprava výběru (kategorie/typ souborů), přidá všechny soubory
  a torrent spustí; u už existujícího torrentu aktualizuje výběr a spustí ho.
- **Původní rozhraní** – `sktorrent_add(torrent_id, detail)` zůstává jako obal, který
  stáhne všechny soubory do výchozí složky stahování.

Chybové kódy vracející se do frontendu: `not_configured`, `login_failed`,
`login_required`, `network_error`, `download_failed`, `bad_request`, `no_daemon`,
`rpc_failed`, `no_preview`, `preview_failed`, `no_files`, `bad_destination`.
Přihlašovací údaje se nikdy nelogují ani neposílají do frontendu.

## Sestavení

```bash
npm install
npm run build      # → dist/index.js
npx tsc --noEmit   # striktní kontrola typů
```

Stack: `@decky/api` (definePlugin, callable, toaster) + `@decky/ui` (nativní
komponenty Steamu, aby se panel ovládal páčkami) + rollup přes `@decky/rollup`.
`dist/index.js` se **sestavuje**, ručně se neupravuje.

## Instalace

Adresář `~/homebrew/plugins/` vlastní root, proto:

```bash
sudo cp -r ~/Documents/DeckTorrent/plugin ~/homebrew/plugins/DeckTorrent
sudo systemctl restart plugin_loader
```

Název adresáře musí odpovídat `name` z `plugin.json` – `DeckTorrent`.

Logy pluginu: `~/homebrew/logs/DeckTorrent/`.

## Stavy, které panel ukazuje

- **Démon neběží** – RPC je nedostupné. Buď je služba zastavená, nebo je otevřená
  okenní verze Transmission: `transmission-gui.sh` záměrně nastavuje
  `rpc-enabled: false`, a to je očekávané, ne porucha.
- **Žádné torrenty** – démon žije, seznam je prázdný. Vložte `.torrent` do `~/Torrents`.
- **Chyba** – torrent má neprázdný `errorString`, text se zobrazí tak, jak je.

## Struktura

```
plugin.json      manifest Decky (název, autor, api_version)
package.json     závislosti a skript sestavení
main.py          backend: RPC k Transmission, hlídka na pozadí, klient SkTorrentu
src/index.tsx    frontend na @decky/ui (přepínání Stahování / SkTorrent)
src/sktorrent.tsx  UI pro vyhledávání, účet a stahování ze SkTorrentu
dist/index.js    výsledek sestavení – ručně se neupravuje
LICENSE          povinné podle specifikace Decky
```
