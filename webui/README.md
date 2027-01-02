# Webové rozhraní DeckTorrent

Česká úprava webového rozhraní **Transmission 4.0.6** (GPLv2/GPLv3, viz
`COPYING` a `licenses/`). Hotový build v `public_html/` instaluje `install.sh`
do `~/.local/opt/transmission/share/transmission/public_html`.

## Co je jinak oproti upstreamu

- kompletní české UI: lišta, filtry, dialogy, inspektor, předvolby, statistiky,
  klávesové zkratky, stavové hlášky a české formátování čísel, dat a plurálů;
- v nabídce **⋮ → Rychlostní limity** lze místo pevného výběru napsat vlastní
  limit stahování i odesílání v kB/s (prázdné pole nebo 0 = bez limitu,
  našeptávač zachovává původní předvolby);
- přímo v téže nabídce je **Pomalý profil** (alternativní/želví limity):
  přepínač `alt-speed-enabled` a editovatelné limity stahování i odesílání;
- u torrentů ze SkTorrentu (tracker `sktorrent.eu`) se v seznamu místo obecné
  ikony zobrazí miniatura plakátu z `cdn.sktorrent.eu/obrazky/<hash>.jpg`
  vyplňující celou výšku řádku; dokud se obrázek nenačte nebo když není
  dostupný, zůstane původní ikona;
- opraveno tlačítko „Použít“ v dialogu přesunu torrentu (upstream měl překlep
  `confirm.textContent` místo `elements.confirm.textContent`).

## Zdroj a sestavení

Zdrojové změny proti upstream tagu `4.0.6` jsou v
`patches/transmission-4.0.6-cs-speed.patch`. Aplikují se na kořen rozbaleného
zdrojového stromu Transmission 4.0.6:

```bash
tar -xzf transmission-4.0.6.tar.gz
cd transmission-4.0.6
patch -p1 < /cesta/DeckTorrent/webui/patches/transmission-4.0.6-cs-speed.patch
cd web
npm ci
npm run build
```

Výsledkem jsou soubory v `web/public_html/` (`index.html`,
`transmission-app.js`, `transmission-app.css`, `images/`), které se zkopírují
sem do `webui/public_html/` (bez `.map` souborů).
