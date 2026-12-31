#!/bin/bash
# Instalace pluginu do Decky. Vyžaduje sudo – adresář ~/homebrew/plugins patří rootovi.
# Spuštění:  sudo ~/Documents/DeckTorrent/scripts/deploy.sh
#
# Kopíruje JEN to, co zavaděč potřebuje. Ani node_modules, ani src, ani __pycache__:
# bez toho má plugin desítky kilobajtů místo stovek megabajtů.

set -e
SRC=/home/deck/Documents/DeckTorrent/plugin
DST=/home/deck/homebrew/plugins/DeckTorrent

[ "$(id -u)" -eq 0 ] || { echo "Je potřeba sudo: sudo $0"; exit 1; }
[ -f "$SRC/dist/index.js" ] || { echo "Chybí $SRC/dist/index.js – nejdřív npm run build"; exit 1; }

echo "Instaluji z $SRC"
# Plugin se dřív jmenoval TransmissionMonitor – jinak by v menu zůstaly dvě kopie.
rm -rf /home/deck/homebrew/plugins/TransmissionMonitor
rm -rf "$DST"
mkdir -p "$DST"

for f in plugin.json package.json main.py LICENSE README.md; do
    [ -f "$SRC/$f" ] && cp "$SRC/$f" "$DST/$f"
done
mkdir -p "$DST/dist"
cp "$SRC/dist/index.js" "$DST/dist/index.js"

echo "Velikost: $(du -sh "$DST" | cut -f1)"
echo "Restartuji zavaděč..."
systemctl restart plugin_loader
sleep 2

if journalctl -u plugin_loader --no-pager --since "-1 min" | grep -q "Loaded DeckTorrent"; then
    echo "Hotovo: plugin načten. Vyzkoušejte v herním režimu, tlačítko „⋯“."
else
    echo "Plugin se nenačetl – podívejte se: journalctl -u plugin_loader -n 50"
    exit 1
fi
