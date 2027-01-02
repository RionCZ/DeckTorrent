# Transmission na Steam Decku

Všechno je **jen tady**. V `/home/deck` už žádné skripty nejsou.

## Jak stahovat

| Co | Akce |
|-----|------|
| **Pozadí** (herní režim je v pořádku) | Zástupce „DeckTorrent (na pozadí)“ nebo `./transmission-daemon.sh` |
| **Web na ploše** | Zástupce „DeckTorrent“ v menu nebo odkaz „DeckTorrent Web“ přímo na ploše |
| **Web** | http://localhost:9091 (když démon běží) |
| **Přetažení .torrent** | do `~/Torrents/` – chytí ho sám |
| **Stahování** | `~/Downloads/` |

Automatické spuštění démona zapíná instalátor (`systemctl --user enable --now transmission-daemon`
plus `loginctl enable-linger` – bez toho služba umírá spolu s relací při
přepínání plocha ⇄ herní režim).

## Instalace

Vše se nainstaluje jedním příkazem – `~/Documents/DeckTorrent/install.sh`. Níže je
popsáno, co přesně dělá a jak to ručně opravit, když se něco rozjede. Instalátor
zkontroluje i Decky Loader; bez něj je využitých jen ~15 % potenciálu aplikace,
proto nabídne instalaci oficiálního loaderu (nebo spusťte s `--install-decky`).

## Po aktualizaci SteamOS

**Už není potřeba nic dělat.** Dřív se binárka instalovala přes pacman do `/usr/bin`,
který SteamOS při každé aktualizaci přepíše obrazem – služba zůstala s neexistujícím
`ExecStart` a upadala do nekonečného cyklu restartů.

Teď je transmission 4.0.6 rozbalený v `~/.local/opt/transmission/` (5,4 MB):

```
~/.local/opt/transmission/bin/     transmission-daemon, -remote, -create, -show, -edit, -cli
~/.local/opt/transmission/lib/     libb64.so.0, libminiupnpc.so.21, libnatpmp.so.1
~/.local/opt/transmission/share/   webové rozhraní (public_html – české UI z webui/)
```

`$HOME` aktualizace nechává být, takže tohle přežije updaty. Tři knihovny leží
vedle, protože v základním SteamOS nejsou; unit nastavuje `LD_LIBRARY_PATH`
a `TRANSMISSION_WEB_HOME`. Ostatní závislosti (curl, openssl, libevent, libdeflate,
libpsl) v systému jsou.

`transmission-remote` je dostupné z PATH přes obal `~/.local/bin/transmission-remote`.

### Pokud bude potřeba přeinstalovat

Balíčky se berou ze zrcadla SteamOS (větev odpovídá systému, `extra-3.8`):

```bash
BASE=https://steamdeck-packages.steamos.cloud/archlinux-mirror/extra-3.8/os/x86_64
PFX=~/.local/opt/transmission
mkdir -p /tmp/tr && cd /tmp/tr
for f in transmission-cli-4.0.6-10 libnatpmp-20230423-3 miniupnpc-2.3.3-1 libb64-1.2.1-5; do
  curl -sLO "$BASE/$f-x86_64.pkg.tar.zst" && bsdtar -xf "$f-x86_64.pkg.tar.zst"
done
mkdir -p $PFX/bin $PFX/lib $PFX/share
cp usr/bin/transmission-* $PFX/bin/
cp -P usr/lib/libb64.so.0 usr/lib/libminiupnpc.so.21 usr/lib/libnatpmp.so.1 $PFX/lib/
cp -r usr/share/transmission $PFX/share/
systemctl --user restart transmission-daemon
```

## Spánek Decku

Dokud démon běží, spánek může zlobit. Volitelně nainstalujte hook (po probuzení
démona restartuje, aby se obnovily trackery a resolver; torrenty před spánkem
pozastaví a po probuzení zase spustí):

```bash
sudo install -m 755 ~/Documents/DeckTorrent/scripts/transmission-sleep-hook.sh \
    /etc/systemd/system-sleep/transmission.sh
```

## Služby

- **Potřebná:** `systemctl --user status transmission-daemon`
- **Nepotřebná:** starý systémový `transmission.service` (měl by být odstraněný)

Unit: `~/.config/systemd/user/transmission-daemon.service`. Před spuštěním démona
čeká `ExecStartPre` (skript `~/.local/bin/decktorrent-wait-online`) až 45 s na
výchozí trasu a funkční DNS – uživatelský `network-online.target` totiž nečeká
na Wi-Fi a Transmission spuštěný před sítí si pak drží rozbitý resolver (trackery
hlásí „Could not connect to tracker“ až do restartu). Je v něm také
`StartLimitBurst=3` / `StartLimitIntervalSec=300` – pokud démon přesto nenaběhne,
systemd to po 3 pokusech vzdá místo nekonečného cyklu. Ověření, že nezamrzl:

```bash
systemctl --user status transmission-daemon
journalctl -b | grep -c 'transmission-daemon.service: Scheduled restart'
```

## Plugin Decky

Složka `plugin/` – torrenty v QAM herního režimu: průběh, rychlosti, ETA, peery,
pozastavit/pokračovat. Přepsáno pod aktuální API (`@decky/api` + `@decky/ui`),
sestavuje se přes rollup. Podrobnosti v `plugin/README.md`.

Instaluje ho instalátor; přeinstalovat jen plugin po úpravách:

```bash
cd ~/Documents/DeckTorrent/plugin && npm run build
sudo ~/Documents/DeckTorrent/scripts/deploy.sh
```

Plugin potřebuje běžícího démona – čte ho přes RPC na portu 9091.

### SkTorrent v panelu

Panel má dvě záložky: **Stahování** (stav Transmissionu) a **SkTorrent** (procházení
a hledání na `sktorrent.eu/torrent`). V záložce SkTorrent lze vybírat kategorii,
stránkovat výsledky, tlačítkem **X** otevřít náhledový obrázek (plakát), tlačítkem
**A** torrent rovnou stáhnout automaticky (všechny soubory do složky podle kategorie
a typu souborů) a tlačítkem **Y** otevřít výběr souborů. V něm lze zaškrtnout jen
některé soubory (např. díly seriálu), zvolit cílovou složku a stáhnout vybrané. Filmy
a seriály mají předvoleně `/home/deck/Videos/`, hudba `/home/deck/Music/`, ostatní
výchozí složku Transmissionu.
Výběr lze u už přidaného torrentu znovu otevřít tlačítkem **Y** – buď na výsledku
ve SkTorrentu, nebo na kartě torrentu v záložce **Stahování** – a doplnit další
soubory; Transmission dostane jen změnu `files-wanted` / `files-unwanted`.
V záložce **Stahování** tlačítko **A** pozastaví/spustí torrent a **X** otevře menu.
Pro stahování je potřeba přihlášení – v části **Účet** se zadává uživatelské jméno
a heslo. Ukládají se pouze lokálně do `~/homebrew/settings/DeckTorrent/settings.json`
(práva `600`); relace se drží v paměti backendu a při vypršení se automaticky obnoví.
Vyhledávání funguje i anonymně, stahování bez přihlášení vrátí chybu.

### Rychlostní režim (rychlý / pomalý)

V českém webovém rozhraní otevřete **⋮ → Rychlostní limity**. Do polí
**Stahování (kB/s)** a **Odesílání (kB/s)** napište vlastní hodnotu (našeptávač
nabízí i předvolby; prázdné pole nebo 0 znamená bez limitu). Hned pod nimi je
**Pomalý profil**: zaškrtnutím přepnete `alt-speed-enabled` a vedlejšími poli
nastavíte jeho limity stahování a odesílání. Stejné hodnoty lze změnit i v
**Předvolby → Rychlost**. V panelu DeckTorrentu pak stačí kliknout na nadpis
**DeckTorrent** v hlavičce (na gamepadu stisknout **A**, když je nadpis
fokusovaný) – přepne se `alt-speed-enabled`, takže se použijí buď běžné, nebo
alternativní limity. Pomalý režim poznáte podle červeného nadpisu, rychlý má
nadpis bílý. Stav drží Transmission, takže zůstane zachovaný i po zavření panelu
a projeví se i ve webovém rozhraní.

### Ochrana proti zaplnění disku

Backend pluginu sleduje volné místo na oddílu se stahováním. Každý nedokončený
torrent rezervuje svůj zbytek; pokud by po dokončení všech stahování zbylo méně
než 10 GB, torrent se pozastaví a v panelu Decky se objeví varování s volbou
„pokračovat“ nebo „zrušit stahování“. Zrušení odstraní torrent i jeho částečně
stažené soubory. Varování se ukládá v backendu, takže se ukáže při dalším
otevření panelu, i když zaznělo, když byl panel zavřený.
