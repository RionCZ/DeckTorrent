<div align="center">

<img src="assets/decktorrent.svg" width="96" alt="DeckTorrent">

# DeckTorrent

**Torrenty na Steam Decku, jak se sluší a patří.**
Démon Transmission na pozadí místo desktopového okna, ovládání přímo z herního režimu,
velká čísla místo drobného písma.

![SteamOS](https://img.shields.io/badge/SteamOS-holo-1a9fff?style=flat-square)
![Decky](https://img.shields.io/badge/Decky-plugin-5ba32b?style=flat-square)
![Instalace](https://img.shields.io/badge/instalace-jeden_příkaz-e5a50a?style=flat-square)
![Licence](https://img.shields.io/badge/licence-MIT-7a8894?style=flat-square)
[![GitHub](https://img.shields.io/badge/GitHub-RionCZ%2FDeckTorrent-181717?style=flat-square&logo=github)](https://github.com/RionCZ/DeckTorrent)

<img src="assets/preview-cs.svg" width="380" alt="Panel DeckTorrent v herním režimu">

</div>

---

## Instalace – jedním příkazem

```bash
git clone https://github.com/RionCZ/DeckTorrent ~/Documents/DeckTorrent
~/Documents/DeckTorrent/install.sh
```

Heslo sudo se zeptá jednou – jen kvůli umístění pluginu do adresáře Decky
(vlastní ho root) a spánkového hooku do `/etc`. Vše ostatní žije v domovském adresáři.
Instalátor je idempotentní: opětovné spuštění opraví, co se rozjelo, a nic nerozbije.

Instalátor také zkontroluje **Decky Loader**. Pokud chybí, důrazně upozorní, že bez
něj je využitých jen **~15 % potenciálu aplikace** (chybí panel v herním režimu,
průběh, ovládání A/Y/X i SkTorrent), a nabídne instalaci oficiálního Decky Loaderu
(případně lze předat `--install-decky`). Bez Decky Loaderu se Transmission a zbytek
nainstalují dál a plugin se jen přeskočí.

<details>
<summary>Co přesně dělá</summary>

1. rozbalí Transmission 4.0.6 do `~/.local/opt/transmission` – mimo `/usr`, který SteamOS při každé aktualizaci přepíše;
2. nainstaluje české webové rozhraní z `webui/public_html` (vlastní limity rychlosti, pomalý profil a náhledy plakátů SkTorrentu);
3. nastaví `settings.json`: RPC jen na localhost, sledovaný adresář, žádné seedování po stažení;
4. spustí uživatelskou službu a zapne `linger`, aby stahování přežila přepínání režimů; služba před startem počká až 45 s na výchozí trasu a DNS, aby Transmission nezačal před Wi-Fi s rozbitým resolverem;
5. nainstaluje zástupce s ikonou, vytvoří odkaz **DeckTorrent Web** na ploše a zaregistruje se pro soubory `.torrent` a odkazy `magnet:`;
6. ověří Decky Loader (a nabídne jeho instalaci) a sestaví a nainstaluje plugin Decky;
7. nainstaluje spánkový hook: pozastavení před spánkem, restart démona a pokračování po probuzení;
8. ověří, že RPC odpovídá.

Přepínače: `--uninstall`, `--no-plugin`, `--no-sleep-hook`, `--force-binaries`, `--install-decky`.
Adresáře lze změnit proměnnými: `DECKTORRENT_DOWNLOADS=/run/media/mmcblk0p1/games ./install.sh`.

</details>

---

## Použití

| Kde | Co |
|---|---|
| **Herní režim** | „⋯“ → Decky → **DeckTorrent**. **A** – pozastavit/pokračovat, **Y** – vybrat / změnit soubory, **X** – menu: zkontrolovat soubory, najít zdroje, smazat |
| **Rychlostní režim** | kliknutím na nadpis **DeckTorrent** (nebo **A** na fokusovaném nadpisu) přepnete mezi rychlými a pomalými limity; v pomalém režimu je nadpis červený |
| **Plocha** | zástupce **DeckTorrent** v menu a odkaz **DeckTorrent Web** přímo na ploše – české webové rozhraní démona na `localhost:9091`; v nabídce **⋮ → Rychlostní limity** nastavíte vlastní rychlost i pomalý profil; filmy a seriály ze SkTorrentu mají v seznamu místo obecné ikony miniaturu plakátu |
| **Odkaz magnet** | po otevření jde rovnou do démona, neobjeví se žádné okno |
| **Soubor .torrent** | dvojklik, nebo ho vložte do `~/Torrents` |
| **Stahování** | `~/Downloads` |
| **SkTorrent** | v panelu přepněte na záložku **SkTorrent** – hledání, kategorie a stránkování; **A** na výsledku stáhne torrent automaticky (všechny soubory do složky podle kategorie), **Y** otevře výběr souborů |

Plugin se automaticky přepíná mezi češtinou, ruštinou a angličtinou podle jazyka systému;
čeština je výchozí.

### Rychlostní režim (rychlý / pomalý)

Webové rozhraní má dvě sady limitů: běžné limity stahování/odesílání (rychlý
režim) a alternativní limity (pomalý režim, v Transmission označované jako
želva). V českém webovém rozhraní otevřete **⋮ → Rychlostní limity**: do pole
**Stahování (kB/s)** nebo **Odesílání (kB/s)** napište libovolnou vlastní hodnotu
(našeptávač nabídne i předvolby, prázdné pole nebo 0 = bez limitu) a hned pod tím
je **Pomalý profil** – zaškrtnutím přepnete na pomalý profil a vedle nastavíte
jeho limity stahování a odesílání. Stejné hodnoty najdete i v **Předvolby →
Rychlost**. V panelu DeckTorrentu mezi rychlým a pomalým profilem přepínáte
kliknutím na nadpis **DeckTorrent** v hlavičce (na gamepadu **A** na fokusovaném
nadpisu). Bílý nadpis = rychlý režim, červený nadpis = pomalý režim. Volba se
ukládá přímo v Transmissionu, takže vydrží i zavření panelu nebo restart démona
a projeví se i ve webovém rozhraní.

### SkTorrent přímo v panelu

V záložce **SkTorrent** se načtou nejnovější torrenty; pole pro hledání a výběr kategorie
umožňují procházet web `sktorrent.eu/torrent` bez otevírání prohlížeče. Na výsledku lze
stisknout **A** a torrent se rovnou stáhne automaticky – se všemi soubory a do cílové
složky podle kategorie a typu souborů (filmy/seriály → `/home/deck/Videos/`, hudba →
`/home/deck/Music/`, ostatní do výchozí složky stahování). Stisknutím **X** zobrazíte
náhledový obrázek (plakát) torrentu, **Y** otevře výběr souborů.
V něm je seznam všech souborů torrentu (např. jednotlivé díly seriálu) s možností
zaškrtnout jen vybrané, zvolit cílovou složku (**Stahování**, **Videa**, **Hudba**) a
stahování potvrdit. Filmy a seriály mají předvolenou složku `/home/deck/Videos/`.
Stejný výběr lze kdykoli později znovu otevřít stiskem **Y** na výsledku nebo v záložce
**Stahování** na kartě už přidaného torrentu a přidat další soubory (např. dokoupení
zbylých dílů seriálu); už stažené soubory zůstanou. Stahování torrentů
vyžaduje přihlášení – v části **Účet** zadejte uživatelské jméno a heslo. Údaje se uloží
pouze lokálně do `~/homebrew/settings/DeckTorrent/settings.json` (práva `600`) a používají
se výhradně pro přihlášení na SkTorrent. Vyhledávání funguje i bez přihlášení, stažení
`.torrentu` ne. Přidané torrenty projdou stejnou kontrolou volného místa jako všechny
ostatní.

---

## Co uvidíte

Panel odpovídá na dvě otázky, které lidi skutečně zajímají: **kolik už je staženo**
a **kdy to bude hotové**.

- **42,7 %** velkým číslem, obarveným podle stavu;
- **„Zbývá 1 h 38 min“** přímo pod pruhem; při pozastavení „Pozastaveno“, na konci „Staženo“;
- **„Staženo 19,2 GB z 45,0 GB · zbývá 25,8 GB“** drobným šedým písmem;
- **„Seedy: 12 · připojené: 3“** – celkový počet seedů hlášený trackerem a počet
  připojených seedů;
- oranžové upozornění **„Nikdo nestahuje už 24h“** u torrentu, který seeduje víc
  než 24 hodin skutečného času bez stahování (počítá se jen aktivní seedování,
  ne čas vypnutého Decku ani pauza; při stažení se počítadlo vynuluje);
- název torrentu je popisek nahoře, ne hlavní hvězda.

Peery, poměr sdílení a stavové kódy jsou mimo dohled – jsou v menu pod tlačítkem **X**.
Pruh sleduje to, co se skutečně děje: stahování, kontrolu hashů nebo načítání
metadat magnetu.

---

## Proč DeckTorrent a ne běžný qBittorrent z Flatpaku?

| Vlastnost | Běžný qBittorrent / KTorrent (Flatpak) | DeckTorrent |
|---|---|---|
| **Přepínání Desktop ⇄ herní režim** | ❌ Stahování se při restartu relace pozastaví nebo spadne | ✅ **Nepřetržitě:** uživatelská služba systemd s `linger` běží na pozadí bez ohledu na režim |
| **Ovládání v herním režimu** | ❌ Neohrabané desktopové okno přidané jako non-Steam hra; drobné UI | ✅ **Nativní panel Decky:** čisté handheld UI, ovládání gamepadem (tlačítka A / Y) |
| **Spánek / probuzení** | ❌ Riziko poškození nedostahovaných souborů při uspání | ✅ **Spánkové hooky:** automatické pozastavení před spánkem a bezpečné pokračování po obnovení sítě |
| **Spotřeba RAM** | ❌ Plnohodnotná GUI aplikace běžící při hraní (~200 MB+) | ✅ **Headless démon:** odlehčený Transmission 4.0.6 spotřebuje ~30 MB RAM |
| **Práce s magnetem a .torrent** | ❌ Ruční import souborů | ✅ **Systémové asociace:** kliknutí v prohlížeči jde rovnou do démona na pozadí |

---

## Rozumné výchozí hodnoty, už nastavené

**Žádné seedování po dokončení** (`ratio-limit: 0`). Hotový torrent přejde do „Staženo“,
upload se zastaví a **soubory se uvolní**: dokud démon drží deskriptory, smazání souborů
místo na disku nevrátí.

**Stahování přežijí přepnutí Desktop ⇄ herní režim.** Stahuje jen démon na pozadí,
nikdy okno aplikace; `linger` brání systemd v tom, aby ho zabil spolu s relací.

**RPC poslouchá jen na localhostu** – nic není vystavené ven, heslo není potřeba.

**Ochrana proti zaplnění disku.** Každé stahování si před startem rezervuje svou zbývající
velikost. Pokud by po dokončení všech zařazených stahování zbylo méně než 10 GB volného
místa, torrent se pozastaví a DeckTorrent se zeptá, zda **přesto pokračovat**, nebo
**stahování zrušit** (což torrent a jeho částečně stažené soubory odstraní). Varování
čeká v backendu, takže se ukáže při otevření panelu, i když se objevilo, když byl panel
zavřený.

---

## Struktura

| Část | Co dělá |
|---|---|
| `install.sh` | instalace a odinstalace jedním příkazem |
| `plugin/` | plugin Decky: `@decky/api` + `@decky/ui`, build přes rollup, lokalizace cs/en/ru, SkTorrent klient |
| `webui/` | české webové rozhraní Transmission 4.0.6: hotový build v `public_html/`, zdrojový patch v `patches/` |
| `scripts/torrent-add.sh` | obsluha `.torrent` a `magnet:` – přidává přímo do démona |
| `scripts/transmission-daemon.sh` | spuštění démona na pozadí |
| `scripts/transmission-gui.sh` | otevření webového rozhraní démona |
| `scripts/transmission-sleep-hook.sh` | pozastavení před spánkem, pokračování po probuzení |
| `scripts/selftest.sh` | diagnostika: démon, RPC, asociace, plugin, porty Decky |
| `scripts/deploy.sh` | přeinstalace jen pluginu při vývoji |
| `docs/` | jak je démon nastavený a jak vyvíjet plugin |

---

## Diagnostika

```bash
~/Documents/DeckTorrent/scripts/selftest.sh   # nic nemění, sudo není potřeba
```

<details>
<summary>Plugin nikde není vidět</summary>

Existuje **jen v herním režimu**: tlačítko „⋯“ → panel Decky. V režimu plochy žádný
takový panel není.

```bash
tail ~/homebrew/logs/DeckTorrent/*.log     # „DeckTorrent spuštěn“ = backend žije
sudo journalctl -u plugin_loader -n 50     # co řekl zavaděč
```

</details>

<details>
<summary>Stahování se zastaví při přechodu do herního režimu</summary>

To znamená, že démon umírá spolu s relací:

```bash
sudo loginctl enable-linger $USER
systemctl --user restart transmission-daemon
```

</details>

Historii změn najdete v [CHANGELOG.md](CHANGELOG.md).

---

## Vývoj

```bash
cd plugin && npm ci && npm run build
sudo ../scripts/deploy.sh          # nainstaluje jen plugin
```

Více podrobností v [`docs/decky-plugin-dev.md`](docs/decky-plugin-dev.md) a
[`docs/transmission-setup.md`](docs/transmission-setup.md).

---

## Plány

- [x] Jeden instalátor místo ručních kroků
- [x] Odinstalátor
- [x] České, ruské a anglické rozhraní
- [ ] Zástupce webového UI v knihovně Steamu
- [ ] Obaly pro zbývající binárky (`transmission-create`, `-show`, `-cli`, `-edit`)
- [x] Ochrana proti zaplnění disku
- [x] Vyhledávání a stahování ze SkTorrentu přímo v panelu (s uloženým přihlášením)
- [x] Výběr souborů před stažením, cílové složky podle typu obsahu a opakovaná úprava výběru

---

<div align="center">

MIT · [RionCZ](https://github.com/RionCZ) · Sestaveno a otestováno na Steam Decku se SteamOS (holo)

</div>
