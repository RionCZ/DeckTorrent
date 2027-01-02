#!/bin/bash
# Samokontrola DeckTorrent. Spuštění:  ~/Documents/DeckTorrent/scripts/selftest.sh
# Nic nemění, jen se dívá. sudo není potřeba.

G='\033[32m'; R='\033[31m'; Y='\033[33m'; N='\033[0m'
ok(){ echo -e "  ${G}OK${N}   $1"; }
bad(){ echo -e "  ${R}FAIL${N} $1"; FAILED=$((FAILED+1)); }
warn(){ echo -e "  ${Y}--${N}   $1"; }
FAILED=0
RC=/home/deck/.local/bin/transmission-remote

echo
echo "=== 1. Démon Transmission ==="
if systemctl --user -q is-active transmission-daemon; then
    ok "služba transmission-daemon běží"
else
    bad "služba neběží → systemctl --user start transmission-daemon"
fi

UNIT=/home/deck/.config/systemd/user/transmission-daemon.service
WAITBIN=/home/deck/.local/bin/decktorrent-wait-online
if grep -q 'decktorrent-wait-online' "$UNIT" 2>/dev/null && [ -x "$WAITBIN" ]; then
    ok "startovní pojistka sítě je v unitu a čeká na trasu + DNS"
else
    warn "chybí startovní pojistka sítě – spusťte znovu install.sh"
fi

if "$RC" -l >/dev/null 2>&1; then
    ok "RPC odpovídá na localhost:9091"
    LINES=$("$RC" -l 2>/dev/null | wc -l)
    echo "       torrentů teď: $(( LINES > 2 ? LINES - 2 : 0 ))"
else
    bad "RPC neodpovídá"
fi

WEBUI=/home/deck/.local/opt/transmission/share/transmission/public_html
if [ -f "$WEBUI/index.html" ] && grep -q 'lang="cs"' "$WEBUI/index.html" \
    && grep -q 'speed-down-input' "$WEBUI/transmission-app.js" \
    && grep -q 'alt-speed-down-input' "$WEBUI/transmission-app.js" \
    && grep -q 'cdn.sktorrent.eu/obrazky/' "$WEBUI/transmission-app.js" \
    && grep -q 'torrent-preview' "$WEBUI/transmission-app.css"; then
    ok "české webové rozhraní s vlastními limity, pomalým profilem a náhledy SkTorrentu je nainstalované"
else
    warn "české webové rozhraní chybí nebo je staré – spusťte znovu install.sh"
fi

echo
echo "=== 2. Neseeduje po stažení ==="
CFG=/home/deck/.config/transmission-daemon/settings.json
RL=$(grep -o '"ratio-limit": *[0-9.]*' "$CFG" 2>/dev/null | grep -o '[0-9.]*$')
RE=$(grep -o '"ratio-limit-enabled": *[a-z]*' "$CFG" 2>/dev/null | grep -o '[a-z]*$')
if [ "$RE" = "true" ] && [ "${RL%.*}" = "0" ]; then
    ok "limit seedování 0 a zapnutý – soubory se hned uvolní"
else
    bad "ratio-limit=$RL enabled=$RE (očekáváno 0 / true)"
fi

echo
echo "=== 3. Torrenty a magnety jdou do démona ==="
for MIME in application/x-bittorrent x-scheme-handler/magnet; do
    D=$(xdg-mime query default "$MIME" 2>/dev/null)
    if [ "$D" = "decktorrent-add.desktop" ]; then
        ok "$MIME → démon"
    else
        bad "$MIME → $D (očekáváno decktorrent-add.desktop)"
    fi
done

H=/home/deck/Documents/DeckTorrent/scripts/torrent-add.sh
[ -x "$H" ] && ok "obsluha je na místě a spustitelná" || bad "chybí obsluha: $H"
EXEC=$(grep -m1 '^Exec=' /home/deck/.local/share/applications/decktorrent-add.desktop 2>/dev/null | cut -d= -f2-)
case "$EXEC" in
    "$H"*) ok "zástupce má aktuální cestu" ;;
    *)     bad "zástupce vede jinam: $EXEC" ;;
esac

echo
echo "=== 4. Plugin Decky ==="
P=/home/deck/homebrew/plugins/DeckTorrent
if [ -d "$P" ]; then
    ok "nainstalován, verze $(grep -o '"version"[^,]*' $P/package.json 2>/dev/null | grep -o '[0-9.]*')"
    [ -f "$P/dist/index.js" ] && ok "frontend sestaven" || bad "chybí dist/index.js – je potřeba npm run build"
    [ -f "$P/main.py" ] && ok "backend na místě" || bad "chybí main.py"
else
    bad "plugin není nainstalovaný v ~/homebrew/plugins/"
fi

if journalctl -u plugin_loader --no-pager 2>/dev/null | grep -q "Loaded DeckTorrent"; then
    ok "zavaděč plugin načetl (je tam 'Loaded DeckTorrent')"
else
    warn "v logu není 'Loaded DeckTorrent' – restartujte plugin_loader"
fi

echo
echo "=== 5. Prostředí Decky ==="
echo "       verze zavaděče: $(cat /home/deck/homebrew/services/.loader.version 2>/dev/null)"
systemctl -q is-active plugin_loader && ok "plugin_loader běží" || bad "plugin_loader neběží"
ss -tln 2>/dev/null | grep -q ":1337" && ok "Decky poslouchá 1337" || bad "port 1337 se neposlouchá"
ss -tln 2>/dev/null | grep -q ":8080" && ok "ladicí port CEF 8080 je dostupný" || warn "port 8080 mlčí (Steam neběží?)"
[ -f /home/deck/.steam/steam/.cef-enable-remote-debugging ] && ok "příznak ladění CEF je na místě" || warn "chybí příznak .cef-enable-remote-debugging"

CSS=$(journalctl -u plugin_loader --no-pager --since "-10 min" 2>/dev/null | grep -c "Failed to connect to tab")
if [ "$CSS" -gt 5 ]; then
    bad "CSS_Loader se zacyklil na mrtvé kartě ($CSS za 10 min) → sudo systemctl restart plugin_loader"
else
    ok "žádný cyklus opakovaného připojování ke kartám"
fi

echo
echo "=== 6. Ochrana proti zaplnění disku ==="
# Rezerva volného místa je v backendu pluginu; kontrolujeme, že tam je.
if [ -f "$P/main.py" ]; then
    if grep -q 'DISK_MARGIN_BYTES = 10 \* 1024 \*\* 3' "$P/main.py"; then
        ok "rezerva volného místa 10 GB je nastavená"
    else
        warn "nenašel jsem konstantu rezervy 10 GB v main.py – možná stará verze pluginu"
    fi
else
    warn "main.py není nainstalovaný – ochranu nelze zkontrolovat"
fi

echo
echo "=== 7. Režim ==="
if pgrep -x gamescope >/dev/null 2>&1; then
    ok "herní režim – plugin by měl být vidět v menu „⋯“"
else
    warn "Desktop Mode: panel Decky tady neexistuje, plugin zkontrolujte v herním režimu"
fi

echo
if [ "$FAILED" -eq 0 ]; then
    echo -e "${G}Vše v pořádku.${N}"
else
    echo -e "${R}Problémy: $FAILED${N} – viz řádky FAIL výše."
fi
echo
