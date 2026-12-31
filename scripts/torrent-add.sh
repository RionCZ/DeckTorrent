#!/bin/bash
# Přidá .torrent nebo magnet odkaz přímo do transmission-daemon.
# Používá se jako výchozí obsluha pro application/x-bittorrent a magnet:
RC=/home/deck/.local/bin/transmission-remote
if [ ! -x "$RC" ]; then
    # záložní cesta: samotná binárka nenajde své knihovny
    PFX="$HOME/.local/opt/transmission"
    export LD_LIBRARY_PATH="$PFX/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
    RC="$PFX/bin/transmission-remote"
fi

# démon může spát – probudíme ho
if ! systemctl --user -q is-active transmission-daemon; then
    systemctl --user start transmission-daemon
    for i in $(seq 1 20); do
        systemctl --user -q is-active transmission-daemon && break
        sleep 0.25
    done
fi

ok=0; fail=0
for arg in "$@"; do
    # KDE může předat file:// – převedeme na běžnou cestu
    case "$arg" in
        file://*) arg=$(printf '%b' "$(echo "${arg#file://}" | sed 's/%\([0-9A-Fa-f]\{2\}\)/\\x\1/g')") ;;
    esac
    if "$RC" -a "$arg" >/dev/null 2>&1; then ok=$((ok+1)); else fail=$((fail+1)); fi
done

if [ "$fail" -eq 0 ]; then
    notify-send -i com.transmissionbt.Transmission "Transmission" "Přidáno ke stahování: $ok" 2>/dev/null \
      || zenity --info --text="Přidáno ke stahování: $ok" --timeout=3 2>/dev/null
else
    notify-send -u critical -i dialog-error "Transmission" "Nepřidáno: $fail" 2>/dev/null \
      || zenity --error --text="Nepodařilo se přidat: $fail" 2>/dev/null
fi
