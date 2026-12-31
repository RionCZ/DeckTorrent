#!/bin/bash
# Správa stahování na ploše – přes webové rozhraní démona.
#
# DŮLEŽITÉ, proč ne okenní Transmission:
# dřív tento skript zastavoval démona a vypínal RPC, aby spustil okno
# flatpak verze. Kvůli tomu se stahování spuštěné na ploše NEPOKRAČOVALO
# v herním režimu: stahovalo okno aplikace, které se zavře s plochou, a démon
# byl už zastavený. Plugin v herním režimu viděl „Démon neběží“ – a měl pravdu.
#
# Teď je jediný, kdo stahuje, démon na pozadí. Nikdy se nezastavuje,
# takže stahování přežijí přechod mezi režimy.

CFG="$HOME/.config/transmission-daemon/settings.json"
URL="http://localhost:9091"

# RPC musí být zapnuté – bez něj nefunguje web ani plugin
if grep -q '"rpc-enabled": false' "$CFG" 2>/dev/null; then
    sed -i 's/"rpc-enabled": false/"rpc-enabled": true/' "$CFG"
    systemctl --user restart transmission-daemon
    sleep 2
fi

if ! systemctl --user -q is-active transmission-daemon; then
    systemctl --user start transmission-daemon
    for i in $(seq 1 20); do
        systemctl --user -q is-active transmission-daemon && break
        sleep 0.25
    done
fi

if systemctl --user -q is-active transmission-daemon; then
    xdg-open "$URL" >/dev/null 2>&1 &
else
    zenity --error --text="Démon se nespustil.\nPodívejte se: systemctl --user status transmission-daemon" 2>/dev/null \
      || echo "Démon se nespustil"
    exit 1
fi
