#!/bin/bash
cd /home/rog/BoWSys
NET="tools/control_panel/network.yaml"
source .venv/bin/activate 2>/dev/null

echo "=== NETWORK PLAN (current) ==="
echo ""
python3 - <<'PY'
import yaml
try:
    c = yaml.safe_load(open('tools/control_panel/network.yaml')) or {}
except Exception as e:
    print(f"  ❌ Ошибка чтения: {e}")
    exit(1)

w = c.get('wifi', {})
o = c.get('openwrt', {})
s = c.get('server', {})

print(f"WiFi:      SSID={w.get('ssid')}, pass={'*'*len(w.get('password',''))}")
print(f"OpenWRT:   {o.get('host')} (user={o.get('user')})")
print(f"Server:    {s.get('ip')}  GW {s.get('gateway')}  SN {s.get('subnet')}")
print()
print("Lane IP Plan:")
for lane_id in ['1','2','3','4']:
    l = c.get('lanes', {}).get(lane_id, {})
    if l:
        print(f"  Lane {lane_id} [{l.get('range','?')}]")
        print(f"    FBox:    {l.get('fbox_ip')}")
        print(f"    Camera:  {l.get('camera_ip')}")
        print(f"    Display: {l.get('display_ip')}")
print()
print("Devices (MAC):")
for k, d in c.get('devices', {}).items():
    mac = d.get('mac') or '(empty — scan LAN)'
    print(f"  {k:20s} {d.get('type'):8s} {mac}")
PY

echo ""
echo "=== Открываю редактор ==="
echo ""

# GUI editor first
if command -v kate &>/dev/null; then
    kate "$NET" &
    echo "  ✅ Открыто в kate."
    echo "  → Сохрани и закрой kate, потом нажми «📡 Apply OpenWRT» или «🌍 Apply to Configs»"
    exit 0
fi

# TTY editor
if [ -t 0 ]; then
    nano "$NET"
    echo ""
    echo "  ✅ Сохранено. Не забудь применить: Apply OpenWRT → Apply to Configs"
    exit 0
fi

# Terminal emulators
for term in konsole gnome-terminal alacritty kitty xterm; do
    if command -v "$term" &>/dev/null; then
        case "$term" in
            konsole) konsole -e nano "$NET" ;;
            gnome-terminal) gnome-terminal -- nano "$NET" ;;
            *) "$term" -e nano "$NET" ;;
        esac
        echo "  ✅ Открыто в $term"
        exit 0
    fi
done

echo "  ⚠️ Нет редактора в PATH"
echo "  → Открой вручную: nano $NET"
