#!/bin/bash
# Volitelně: pozastavení torrentů před spánkem, pokračování po probuzení.
# Instalace (jednou):
#   sudo install -m 755 ~/Documents/DeckTorrent/scripts/transmission-sleep-hook.sh /etc/systemd/system-sleep/transmission.sh
#
# Po probuzení démona raději restartujeme: Transmission 4.0.6 si po změně sítě
# umí držet starý/rozbitý resolver a trackery pak až do restartu hlásí
# „Could not connect to tracker“. Restart počká na síť v ExecStartPre unitu.

RPC="http://localhost:9091/transmission/rpc"
SESSION_FILE="/tmp/transmission-session-id"
DECK_USER="${DECK_USER:-deck}"
DECK_UID="$(id -u "$DECK_USER" 2>/dev/null || echo 1000)"
DECK_RUNTIME="/run/user/$DECK_UID"

rpc() {
    local sid=""
    [ -f "$SESSION_FILE" ] && sid=$(cat "$SESSION_FILE")
    local resp
    resp=$(curl -s -w "\n%{http_code}" -X POST "$RPC" \
        -H "Content-Type: application/json" \
        -H "X-Transmission-Session-Id: $sid" \
        -d "$1" 2>/dev/null)
    local code=$(echo "$resp" | tail -1)
    if [ "$code" = "409" ]; then
        sid=$(curl -s -D - -X POST "$RPC" -d "" 2>/dev/null | grep -i "X-Transmission-Session-Id" | tr -d '\r' | awk '{print $2}')
        echo "$sid" > "$SESSION_FILE"
        curl -s -X POST "$RPC" \
            -H "Content-Type: application/json" \
            -H "X-Transmission-Session-Id: $sid" \
            -d "$1" > /dev/null 2>&1
    fi
}

wait_rpc() {
    for _ in $(seq 1 120); do
        if curl -s -o /dev/null --max-time 1 -X POST "$RPC" -d '{}' 2>/dev/null; then
            return 0
        fi
        sleep 0.5
    done
    return 1
}

restart_daemon() {
    su -s /bin/sh "$DECK_USER" -c \
        "XDG_RUNTIME_DIR=$DECK_RUNTIME DBUS_SESSION_BUS_ADDRESS=unix:path=$DECK_RUNTIME/bus systemctl --user restart transmission-daemon" \
        >/dev/null 2>&1
}

case "$1" in
    pre)
        rpc '{"method":"torrent-stop","arguments":{"ids":"all"}}'
        logger "transmission-sleep: pozastaveno před spánkem"
        ;;
    post)
        if restart_daemon && wait_rpc; then
            rpc '{"method":"torrent-start","arguments":{"ids":"all"}}'
            logger "transmission-sleep: démon po probuzení restartován, torrenty pokračují"
        else
            # Když se restart nepovede, zkusíme pokračovat aspoň se stávajícím démonem.
            if wait_rpc; then
                rpc '{"method":"torrent-start","arguments":{"ids":"all"}}'
            fi
            logger "transmission-sleep: restart démona po probuzení se nepovedl"
        fi
        ;;
esac
