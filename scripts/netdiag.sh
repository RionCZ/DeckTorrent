#!/bin/bash
# Snímek stavu aktuální Wi-Fi sítě. Síť NEPŘEPÍNÁ – měří, co je zrovna připojené.
#
# Jak používat:
#   1. když síť funguje   → ./netdiag.sh   (referenční hodnoty)
#   2. když se síť rozbila → ./netdiag.sh   (porovnat s referencí)
#
# Každé spuštění připíše zprávu do /home/deck/netdiag.txt

OUT=/home/deck/netdiag.txt
exec >> "$OUT" 2>&1

echo
echo "════════════════════════════════════════════════════════"
echo "SNÍMEK $(date '+%d.%m.%Y %H:%M:%S')"
echo "════════════════════════════════════════════════════════"

CON=$(nmcli -t -f NAME,TYPE con show --active 2>/dev/null | awk -F: '$2=="802-11-wireless"{print $1; exit}')
echo "síť: ${CON:-ŽÁDNÉ PŘIPOJENÍ}"

echo
echo "--- 1. Ke kterému přístupovému bodu jsme připojeni"
# Pokud je bodů se stejným SSID víc, je důležité vědět, na kterém sedíme
iw dev wlan0 link 2>/dev/null | grep -E "Connected to|SSID|freq|signal|tx bitrate"
echo "viditelné body s tímto SSID:"
nmcli -f SSID,BSSID,CHAN,SIGNAL dev wifi list --rescan no 2>/dev/null | grep -F "${CON:-@@@}" | head -5

echo
echo "--- 2. Co přidělil DHCP"
ip -4 addr show wlan0 2>/dev/null | grep inet
GW=$(ip route 2>/dev/null | awk '/default/ {print $3; exit}')
echo "brána: ${GW:-NEPŘIJATA}"
echo "DNS: $(grep -h nameserver /etc/resolv.conf 2>/dev/null | awk '{print $2}' | tr '\n' ' ')"
echo "trasy:"; ip route 2>/dev/null | head -4
echo "POZNÁMKA: brána 192.168.0.1 = router se odpojil od nadřazené sítě a funguje sám sobě"

echo
echo "--- 3. Router odpovídá?"
if [ -n "$GW" ]; then
    ping -c 4 -W 2 "$GW" 2>&1 | tail -2
    echo "ARP:"; ip neigh show "$GW" 2>/dev/null
else
    echo "brána není"
fi

echo
echo "--- 4. Co je to za zařízení (stránka správy)"
if [ -n "$GW" ]; then
    for proto in http https; do
        R=$(timeout 8 curl -sk -o /tmp/rt.html -w "%{http_code}" --max-time 6 "$proto://$GW/" 2>/dev/null)
        if [ "$R" != "000" ] && [ -n "$R" ]; then
            echo "$proto://$GW → kód $R"
            grep -oiE "<title>[^<]*</title>" /tmp/rt.html 2>/dev/null | head -1
            grep -oiE "(TL-[A-Z0-9-]+|Archer [A-Z0-9-]+|TP-LINK|firmware[^<\"]{0,30})" /tmp/rt.html 2>/dev/null | sort -u | head -5
            break
        fi
    done
    rm -f /tmp/rt.html
fi

echo
echo "--- 5. Výstup ven po holém IP (bez DNS)"
for ip in 1.1.1.1 8.8.8.8 77.88.8.8; do
    printf "  %-12s " "$ip"
    R=$(ping -c 3 -W 2 "$ip" 2>/dev/null | tail -2 | head -1)
    [ -n "$R" ] && echo "$R" || echo "mlčí"
done

echo
echo "--- 6. Kde se cesta přeruší"
echo "(pokud to dál než za bránu nejde – router nemá spojení s poskytovatelem)"
timeout 35 tracepath -4 -m 8 1.1.1.1 2>&1 | head -10

echo
echo "--- 7. Překládají se jména?"
for n in cloudflare.com google.com; do
    printf "  %-16s " "$n"
    S=$(date +%s%N)
    if getent hosts "$n" >/dev/null 2>&1; then
        echo "OK za $(( ($(date +%s%N)-S)/1000000 )) ms"
    else
        echo "NEPŘEKLÁDÁ SE ($(( ($(date +%s%N)-S)/1000000 )) ms)"
    fi
done

echo
echo "--- 8. HTTP a kontrola portálové stránky"
printf "  http://1.1.1.1     → "
timeout 12 curl -s -o /dev/null -w "kód %{http_code} za %{time_total} s\n" --max-time 10 http://1.1.1.1/ 2>/dev/null || echo "žádná odpověď"
printf "  generate_204       → "
timeout 12 curl -s -o /dev/null -w "kód %{http_code}, přesměrování: '%{redirect_url}'\n" --max-time 10 http://connectivitycheck.gstatic.com/generate_204 2>/dev/null || echo "žádná odpověď"
echo "  (kód 204 = čisto; 200/302 s přesměrováním = síť drží podvrženou stránku)"

echo
echo "--- 9. Verdikt NetworkManageru"
nmcli networking connectivity check 2>/dev/null

echo
echo "--- 10. Co psaly logy za posledních 10 minut"
journalctl -u NetworkManager --no-pager --since "-10 min" 2>/dev/null | grep -iE "reason '|dhcp4.*(lease|fail|no lease)|failed" | grep -vi inotify | tail -8 | cut -c1-130
journalctl -k --no-pager --since "-10 min" 2>/dev/null | grep -iE "wlan0|ath11k" | tail -6 | cut -c1-130

echo
echo "=== konec snímku ==="
