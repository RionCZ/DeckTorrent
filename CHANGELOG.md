# Seznam změn

Formát: [Keep a Changelog](https://keepachangelog.com/cs/1.1.0/) ·
Verze: [SemVer](https://semver.org/lang/cs/)

## [Nevydáno]

### Přidáno
- Pojistka proti startu Transmissionu před sítí: uživatelský unit před spuštěním
  démona počká až 45 s na výchozí trasu a funkční DNS (`decktorrent-wait-online`).
  Bez toho mohl démon po bootu naběhnout před Wi-Fi a držet si rozbitý resolver,
  takže všechny trackery hlásily „Could not connect to tracker“ až do ručního
  restartu. Spánkový hook navíc démona po probuzení restartuje a pak obnoví torrenty.
- Instalátor důrazně upozorní, že bez Decky Loaderu je využitých jen ~15 %
  potenciálu aplikace, ověří skutečnou přítomnost `plugin_loaderu` a nabídne
  instalaci oficiálního Decky Loaderu (přepínač `--install-decky`).
- Instalátor vytvoří na ploše odkaz **DeckTorrent Web** pro otevření webového
  rozhraní; odinstalace ho uklidí.
- České webové rozhraní Transmission 4.0.6 (`webui/public_html`, instalátor ho
  nakopíruje do `~/.local/opt/transmission/share/transmission/public_html`) –
  přeložená lišta, filtry, dialogy, inspektor, předvolby, statistiky i stavové
  hlášky a české formátování čísel, dat a množného čísla.
- V nabídce **⋮ → Rychlostní limity** webového rozhraní lze zadat vlastní
  hodnotu limitu stahování i odesílání v kB/s (prázdné pole nebo 0 = bez limitu,
  našeptávač předvoleb zůstal) a přímo tam nastavit i limity **pomalého
  profilu** (alternativní/želví) včetně jeho přepínače. Stejné limity jsou
  dostupné i v **Předvolby → Rychlost**. Opraveno tlačítko „Použít“ v dialogu
  přesunu torrentu.
- Miniatura plakátu v seznamu torrentů českého webového rozhraní: u filmů a
  seriálů ze SkTorrentu (podle trackeru `sktorrent.eu`) nahradí obecnou ikonu
  náhled z `cdn.sktorrent.eu/obrazky/<hash>.jpg` (klíčem je info-hash torrentu,
  stejný jako ID na SkTorrentu), který vyplňuje celou výšku řádku. Při
  nedostupném obrázku nebo u ostatních torrentů zůstane původní ikona podle
  typu souboru; funguje i v kompaktním seznamu.
- Barevné varování na kartě torrentu, který seeduje více než 24 hodin skutečného
  času bez toho, aby z něj někdo stahoval. Počítá se jen doba aktivního seedování
  (status 6) bez uploadu; vypnutí/spánek, pauza ani stahování z torrentu se do
  limitu nepočítají a při stahování se počítadlo vynuluje. Stav se ukládá do
  `~/homebrew/settings/DeckTorrent/seed_watch.json` (práva `600`).
- Přepínání rychlého a pomalého rychlostního režimu kliknutím na nadpis
  **DeckTorrent** v hlavičce panelu (na gamepadu **A** na fokusovaném nadpisu).
  Rychlý režim používá běžné limity Transmissionu, pomalý alternativní limity;
  pomalý režim je zvýrazněný červeným nadpisem.
- Záložka **SkTorrent** v panelu: procházení nejnovějších torrentů, hledání podle názvu,
  výběr kategorie, stránkování a stažení `.torrentu` jedním tlačítkem přímo do Transmissionu.
- Tlačítko **A** na výsledku ve SkTorrentu torrent rovnou stáhne automaticky – se
  všemi soubory a do cílové složky podle kategorie a typu souborů, bez otevírání
  výběru souborů (`sktorrent_add_auto(detail, category)`).
- Výběr souborů před stažením ze SkTorrentu: stisknutí **Y** otevře seznam souborů
  torrentu s možností vybrat jen některé (např. konkrétní díly seriálu), zobrazí
  velikost vybraných souborů a nabídne cílovou složku.
- Automatické ukládání filmů a seriálů do `/home/deck/Videos/` (hudba do
  `/home/deck/Music/`, ostatní do výchozí složky stahování); složka se vytvoří sama
  a vlastní ji uživatel `deck`.
- Opakovatelná úprava výběru: u už přidaného torrentu stačí na výsledku nebo na
  kartě v záložce **Stahování** znovu stisknout **Y** a přidat další soubory;
  Transmission dostane jen změnu `files-wanted` / `files-unwanted` a už stažená data
  zůstanou. V záložce **Stahování** tlačítko **A** dál pozastavuje/spouští torrent
  a **X** otevře menu.
- Náhledový obrázek výsledku ze SkTorrentu: stisknutím **X** na vybraném výsledku
  se otevře okno s plakátem staženým přes backend (bez problému s CORS/hotlinkem).
- Přihlášení ke SkTorrentu v UI (uživatelské jméno a heslo) s uložením do lokálního
  souboru `~/homebrew/settings/DeckTorrent/settings.json` (práva `600`); heslo se
  frontendu nikdy nevrací. Relace se při vypršení automaticky obnoví.
- Ochrana proti zaplnění disku: každý torrent si rezervuje zbytek své velikosti,
  a pokud by po všech stahováních zbylo méně než 10 GB, pozastaví se s varováním
  „pokračovat / zrušit stahování“. Zrušení odstraní torrent i jeho částečně stažené
  soubory; varování přežije i zavřený panel.
- Česká lokalizace rozhraní (čeština je výchozí), vedle ruštiny a angličtiny.

### Změněno
- U karty torrentu se zobrazuje počet seedů hlášený trackerem a počet připojených
  seedů (`peersSendingToUs`).
- Odstraněna souhrnná hlavička s celkovou rychlostí nad seznamem při stahování
  více torrentů najednou – šetří místo na obrazovce.
- Hlídka na pozadí v pluginu prodlužuje interval dotazování z 15 s na 60 s, když
  není co stahovat: seznam je prázdný, vše je stažené nebo pozastavené, případně
  démon neodpovídá – tím spíš.

### Odstraněno
- Z úložiště byla odstraněna historie rychlostí (`downHistory`/`upHistory`): sbírala
  se každé 2 s, ale graf se nikdy neobjevil – žádná komponenta ji nečetla.
- Odinstalátor uklidí i adresáře logů Decky, včetně pozůstatku starého názvu
  `TransmissionMonitor`.

## [2.1.0] — 19. 8. 2026

### Přidáno
- `install.sh` – instalace a odinstalace jedním příkazem: binárky, nastavení démona,
  služba s `linger`, zástupci, obsluha `magnet:`, plugin Decky, spánkový hook, kontrola RPC.
- Akce nad torrentem na tlačítku **Y**: zkontrolovat soubory, najít zdroje,
  odebrat ze seznamu, smazat včetně souborů (s potvrzením).
- Lokalizace rozhraní: čeština, ruština a angličtina podle jazyka systému.
- Ikona aplikace a náhled panelu pro README.

### Změněno
- Plugin byl přejmenován na **DeckTorrent** (dřív `TransmissionMonitor`); instalátor
  odstraňuje starou kopii, aby v menu nebyly dva pluginy.
- Panel byl přeuspořádán pro čtení na jeden pohled: velké procento, „Zbývá …“
  pod pruhem, „Staženo X z Y“ drobným písmem. Peery, poměr a stavové kódy jsou v menu.
- Pruh průběhu poctivě ukazuje, co se děje: stahování, kontrolu hashů nebo načítání
  metadat magnetu – dřív ve všech případech ukazoval podíl staženého.
- Velikosti se počítají ze `sizeWhenDone`, ne z `totalSize` – torrenty s vyloučenými
  soubory už nelžou o svém objemu.
- Jeden dotaz RPC pro celý panel místo dotazování z každé komponenty.

### Opraveno
- Dlouhý název repacku se rozjížděl do šesti řádků a utápěl pruh průběhu.
- Procento nebylo vůbec vidět.

## [2.0.0] — 18. 8. 2026

- Plugin přepsán pod aktuální API (`@decky/api` + `@decky/ui`), build přes rollup.
- Stahování pokračuje při přechodu do herního režimu: stahuje jen démon na pozadí.
- Transmission se přesunul do `~/.local/opt` – přežije aktualizace SteamOS.
