#!/bin/bash
# Spuštění démona na pozadí (uživatelská služba + web http://localhost:9091)
CFG="$HOME/.config/transmission-daemon/settings.json"
sed -i 's/"rpc-enabled": false/"rpc-enabled": true/' "$CFG" 2>/dev/null

if pgrep -f "com.transmissionbt.Transmission|transmission-gtk" >/dev/null; then
  zenity --error --text="Nejdřív zavřete okno Transmission!"
  exit 1
fi

if systemctl --user -q is-active transmission-daemon; then
  zenity --info --text="Démon už běží\nhttp://localhost:9091" --timeout=3
  exit 0
fi

systemctl --user start transmission-daemon
sleep 1

if systemctl --user -q is-active transmission-daemon; then
  zenity --info --text="Démon spuštěn\nWeb: http://localhost:9091" --timeout=5
else
  zenity --error --text="Nepodařilo se spustit démona"
  exit 1
fi
