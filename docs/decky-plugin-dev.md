# Vývoj pluginů Decky Loader – pracovní tahák

Sestaveno 18. 8. 2026. Označeno, co bylo ověřeno na tomto stroji a co je převzato
z oficiálních zdrojů.

---

## 1. Kde co leží

| Cesta | Co to je | Vlastník |
|---|---|---|
| `~/homebrew/plugins/<Název>/` | nainstalované pluginy | **root** |
| `~/homebrew/logs/<Název>/` | logy konkrétního pluginu | deck |
| `~/homebrew/data/<Název>/` | data pluginu | deck |
| `~/homebrew/settings/<Název>/` | nastavení pluginu | deck |
| `~/homebrew/services/PluginLoader` | binárka zavaděče | root |
| `/etc/systemd/system/plugin_loader.service` | unit zavaděče | root |

Ověřeno lokálně. Adresář `plugins/` vlastní root – kopírovat tam jen přes
`sudo`, jinak zavaděč plugin nenajde.

---

## 2. Anatomie pluginu

Minimální sada souborů (ověřeno na funkčních pluginech tohoto stroje):

```
NazevPluginu/
├── plugin.json      povinné – manifest pro zavaděč
├── package.json     povinné – název, verze, build
├── main.py          potřeba, pokud existuje Python backend
├── dist/index.js    povinné – sestavený frontend
├── LICENSE          povinné pro publikaci ve storu
└── README.md        doporučené
```

Zdrojáky (`src/index.tsx`, `rollup.config.js`, `tsconfig.json`, `node_modules/`)
se do nainstalovaného pluginu **nekopírují** – jen výsledek sestavení.

### plugin.json

```json
{
  "name": "DeckTorrent",
  "author": "RionCZ",
  "flags": [],
  "api_version": 1,
  "publish": {
    "tags": ["Utility", "Downloads"],
    "description": "Krátký popis",
    "image": ""
  }
}
```

**Pozor na verze – tady se dá snadno splést.** V `plugin.json` je
`"api_version": 1`, kdežto v sestaveném `dist/index.js` bude `API_VERSION = 2`.
To **není chyba**: jsou to dvě různé škály. První je verze manifestu pro zavaděč,
druhá je verze vnitřního mostu frontend↔zavaděč z `@decky/api`.
Ověřeno srovnáním s funkčními `SDH-PlayTime` a `decky-steamgriddb` – mají
přesně stejnou dvojici hodnot.

---

## 3. Frontend: `@decky/api` a `@decky/ui`

Takhle vypadá funkční import (převzato z `plugin/src/index.tsx` tohoto projektu):

```tsx
import { addEventListener, callable, definePlugin,
         removeEventListener, toaster } from "@decky/api";
import { ButtonItem, Field, PanelSection, PanelSectionRow,
         ProgressBarWithInfo, staticClasses } from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { FaDownload } from "react-icons/fa";
```

### Volání Python backendu

`callable` typuje volání metody z `main.py`:

```tsx
const getSnapshot = callable<[], Snapshot>("get_snapshot");
const setTorrent  = callable<[torrent_id: number, action: string], { ok: boolean }>("set_torrent");
```

Vlevo jsou typy argumentů, vpravo typ výsledku. Řetězec s názvem se musí shodovat
s názvem metody třídy `Plugin` v `main.py`.

### Události z backendu

Backend pošle událost, frontend se přihlásí k odběru:

```python
# main.py
await decky.emit("transmission_done", torrent_name)
```

```tsx
// index.tsx
useEffect(() => {
  const h = (name: string) => toaster.toast({ title: "Hotovo", body: name });
  addEventListener("transmission_done", h);
  return () => removeEventListener("transmission_done", h);
}, []);
```

**Podvodní kámen:** když je QAM panel zavřený, frontend není připojený a událost
se ztratí. V logu to vidíte jako
`[wsrouter][WARNING]: Dropping message as there is no connected socket`.
Není to chyba pluginu – tak to funguje. Všechno, co musí přežít zavřený panel, drž
ve stavu backendu a vydávej při dalším dotazu.

### Komponenty rozhraní

Berte z `@decky/ui`, ne vlastní HTML: jen nativní komponenty se správně ovládají
pákami a D-padem. `PanelSection` / `PanelSectionRow` – kostra panelu,
`ButtonItem` – tlačítko, `Field` – řádek s popiskem, `ProgressBarWithInfo` –
průběh. `staticClasses` dává třídy Steamu pro nadpisy.

---

## 4. Backend: `main.py`

Třída `Plugin`, jejíž metody se zpřístupní přes `callable`:

```python
import decky

class Plugin:
    async def _main(self):          # start
        decky.logger.info("spuštěn")

    async def _unload(self):        # zastavení
        pass

    async def get_snapshot(self):   # frontend ho vidí jako "get_snapshot"
        return {"ok": True}
```

Logy přes `decky.logger` jdou jak do `journalctl -u plugin_loader`, tak do
`~/homebrew/logs/<Název>/`.

---

## 5. Sestavení a instalace

Šablona Decky oficiálně doporučuje **pnpm 9** a Node.js 16.14+:

```bash
sudo npm i -g pnpm@9
pnpm i
pnpm run build          # → dist/index.js
```

V tomto projektu se historicky používá npm – funguje stejně:

```bash
cd ~/Documents/DeckTorrent/plugin
npm install
npm run build
npx tsc --noEmit        # striktní kontrola typů, chyby buildu jinak nechytíte
```

Instalace do zařízení (adresář vlastní root):

```bash
sudo rm -rf ~/homebrew/plugins/DeckTorrent
sudo cp -r ~/Documents/DeckTorrent/plugin ~/homebrew/plugins/DeckTorrent
sudo systemctl restart plugin_loader
```

Kopírovat `node_modules/`, `src/`, `__pycache__/` není potřeba.

---

## 6. Ladění

### Plugin je vidět jen v herním režimu

Menu Decky je tlačítko „⋯“ herního režimu. **V Desktop Mode plugin není a být
nemůže.** Znak, že se díváte jinam: `gamescope` neběží (`pgrep gamescope` je
prázdné) a v logu zavaděče je `Dropping message as there is no connected socket`.

### Logy

```bash
journalctl -u plugin_loader -f                 # živý proud zavaděče
journalctl -u plugin_loader | grep -i NazevPluginu
ls ~/homebrew/logs/NazevPluginu/               # logy samotného pluginu
```

### Ladění frontendu přes CEF

Steam spustí ladicí protokol Chrome DevTools na **portu 8080**, pokud existuje
příznakový soubor (ověřeno, na tomto stroji zapnuto):

```bash
ls ~/.steam/steam/.cef-enable-remote-debugging   # když není – vytvořte a restartujte Steam
curl -s http://localhost:8080/json/list          # seznam karet
```

Pluginy žijí v kartě **`SharedJSContext`**. Otevřením
`http://localhost:8080` v prohlížeči na PC ve stejné síti (nebo lokálně) lze
připojit plnohodnotné DevTools: konzoli, chyby JS, React strom.

Tohle je zároveň zdroj diagnózy, když „Decky zlobí“: pokud se v logu cyklicky
opakuje `Failed to connect to tab with id …` a
`Request for Runtime.evaluate took more than 5s`, zavaděč dobíjí mrtvou kartu.
Pomůže `sudo systemctl restart plugin_loader`.

### Port samotného Decky

Zavaděč poslouchá na **1337** (ověřeno: `ss -tlnp | grep 1337`).

**Kolize portů** jsou známý problém: Syncthing ve výchozím nastavení zabírá 8080,
kvůli čemuž se rozbije ladění a část funkcí Decky. Oficiální doporučení je
přesunout Syncthing na 8384.

---

## 7. Instalace a aktualizace samotného Decky

Oficiální způsoby (z README zavaděče):

```bash
# stabilní verze
curl -L https://github.com/SteamDeckHomebrew/decky-installer/releases/latest/download/install_release.sh | sh

# prerelease (pro vývoj pluginů)
curl -L https://github.com/SteamDeckHomebrew/decky-installer/releases/latest/download/install_prerelease.sh | sh
```

Nebo graficky – stáhněte `decky_installer.desktop` z releasů a spusťte.
Aktualizace = znovu spustit instalátor a vybrat verzi.

Dobré vědět: **Decky po aktualizaci SteamOS občas zmizí** – to je standardní
chování, řeší se opětovným spuštěním instalátoru.

---

## Zdroje

- [decky-loader](https://github.com/SteamDeckHomebrew/decky-loader) – README, instalace a troubleshooting
- [decky-plugin-template](https://github.com/SteamDeckHomebrew/decky-plugin-template) – struktura pluginu, pnpm, build
- [decky-frontend-lib](https://github.com/SteamDeckHomebrew/decky-frontend-lib) – komponenty `@decky/ui`
- [Deckbrew Wiki](https://wiki.deckbrew.xyz/plugin-dev/getting-started) – oficiální wiki (vydává se jen přes JS, staticky se nečte)

Vše označené jako „ověřeno“ bylo sejmuto z tohoto stroje 18. 8. 2026.
