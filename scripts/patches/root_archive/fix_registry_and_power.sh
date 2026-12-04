#!/usr/bin/env bash
set -uo pipefail
ROOT=/home/rog/BoWSys
FASTAPI=server/api/fastapi_app.py
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in
    --deploy) DEPLOY=1 ;;
    -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
  esac
done
cd "$ROOT"

# ── 1. Cleanup registry на проде ──────────────────────────────────
echo "═══ 1. Registry: чистка дубля fbox_lane4 ═══"
ssh bowling@$HOST 'python3 - <<PY
import json, pathlib
p = pathlib.Path("/home/bowling/BoWSys/registry/registry.json")
d = json.loads(p.read_text())
devs = d.get("devices", {})
print(f"   before: {list(devs.keys())}")
# Удаляем fbox_lane4 (дубль MAC .51)
removed = []
for k in list(devs.keys()):
    if k == "fbox_lane4":
        removed.append(k)
        del devs[k]
if removed:
    p.write_text(json.dumps(d, indent=2))
    print(f"   ✅ удалено: {removed}")
else:
    print(f"   ℹ️  нечего удалять")
print(f"   after: {list(devs.keys())}")
PY'

# ── 2. Фикс POWER_ON_LOG: uppercase PWR ──────────────────────────
echo ""
echo "═══ 2. Патч POWER_ON_LOG: uppercase PWR ═══"
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/pwr-log-fix-$TS"
mkdir -p "$BK"
cp "$FASTAPI" "$BK/fastapi_app.py.bak"
echo "   📦 Backup → $BK/"

python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

old = '_pwr_on = bool((_dev.get("relays") or {}).get("pwr"))'
new = ('_r = _dev.get("relays") or {}\n'
       '                _pwr_on = bool(_r.get("PWR") or _r.get("pwr"))')

if old in src:
    src = src.replace(old, new, 1)
    p.write_text(src)
    print("   ✅ PWR: читаем и uppercase, и lowercase")
elif '_r.get("PWR") or _r.get("pwr")' in src:
    print("   ℹ️  уже пропатчен")
    sys.exit(0)
else:
    print("   ❌ pattern not found")
    sys.exit(1)
PY

echo ""
echo "═══ 3. py_compile ═══"
if ! python3 -m py_compile "$FASTAPI"; then
    echo "   ❌ syntax error — откат"
    cp "$BK/fastapi_app.py.bak" "$FASTAPI"
    exit 1
fi
echo "   ✅ OK"

echo ""
echo "═══ 4. Diff ═══"
diff -u "$BK/fastapi_app.py.bak" "$FASTAPI" | sed 's/^/   /' || true

if [[ "$DEPLOY" == "1" ]]; then
    echo ""
    echo "═══ 5. Deploy ═══"
    if ! npx vite build; then
        echo "   ❌ build failed — откат"
        cp "$BK/fastapi_app.py.bak" "$FASTAPI"
        exit 1
    fi
    if ! PROD_HOST=192.168.2.61 ./scripts/deploy.sh; then
        echo "   ❌ deploy failed"
        exit 1
    fi
    echo "   ✅ Deployed"

    echo ""
    echo "═══ 6. Restart ═══"
    ssh bowling@$HOST 'sudo systemctl restart bowsys' 2>&1 || echo "   ⚠️ вручную"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ФИЗИЧЕСКАЯ ПРОВЕРКА FBox (без этого не заработает):
════════════════════════════════════════════════════════════════════
MAC FBox: 8440E3D8CBB0

1. Питание: LED на FBox горит?
2. WiFi: FBox в сети 192.168.2.x?
   - Открой роутер → DHCP leases → найди MAC 8440E3D8CBB0
   - Или подключись к FBox по USB (serial 115200):
     minicom -D /dev/ttyUSB0 -b 115200
     → там будет "WiFi: connecting to ..." или "WiFi: FAILED"

3. Если FBox в сети с другим IP:
   - Найди его (nmap / DHCP), обнови registry:
     ssh bowling@192.168.2.61 \
       'python3 -c "import json; p=\"/home/bowling/BoWSys/registry/registry.json\"; d=json.load(open(p)); d[\"devices\"][\"fbox_lane1\"][\"ip\"]=\"192.168.2.NEW\"; open(p,\"w\").write(json.dumps(d,indent=2))"'
   - Или через админку: /equipment → Автопоиск → Привязать

4. Если FBox вообще не поднимается:
   - Проверить питание 12V/5V
   - Serial console → возможно, kernel panic / boot loop
   - Заменить/перепрошить

════════════════════════════════════════════════════════════════════
ПОСЛЕ ВОЗВРАЩЕНИЯ FBox ПРОВЕРИТЬ:
════════════════════════════════════════════════════════════════════
1. HB приходит:
   ssh bowling@192.168.2.61 'journalctl -u bowsys -n 30 | grep "HB:"'
   Ожидаемо: HB:lane1:up=...:2nd=0 (или 1)

2. Registry online:
   ssh bowling@192.168.2.61 'python3 -c "import json; d=json.load(open(\"/home/bowling/BoWSys/registry/registry.json\")); print(d[\"devices\"][\"fbox_lane1\"][\"status\"])"'
   Ожидаемо: online

3. Тогда проверить POWER_ON / 2ND:
   - Стоп → ПУСК игры
   - Смотреть: hardware крутит?
   - Если да + 2nd toggle → нужен HALF_CYCLE после POWER_ON (серверный фикс)

════════════════════════════════════════════════════════════════════
Про версию FBox: registry показывает 6.5.1 (не 6.3.0!)
Если hardware cycle — возможно, это 6.5.1 firmware behavior.
После возврата FBox пришли: ssh bowling@192.168.2.61 'grep -n "POWER_ON" /home/bowling/BoWSys/fbox32/Fbox7/Fbox7.ino | head'
════════════════════════════════════════════════════════════════════
EOF
