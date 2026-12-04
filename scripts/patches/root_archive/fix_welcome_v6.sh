#!/usr/bin/env bash
set -uo pipefail
ROOT=/home/rog/BoWSys
TVPANEL=src/modules/TvPanel/TvPanel.tsx
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in --deploy) DEPLOY=1;; -h|--help) echo "Usage: $0 [--deploy]"; exit 0;; esac
done
cd "$ROOT"
[ -f "$TVPANEL" ] || { echo "❌"; exit 1; }

echo "═══ 0. Текущее состояние ═══"
echo "  polling markers: $(grep -c 'WELCOME_POLLING_FALLBACK_V1\|WELCOME_STATUS_CHECK_V1' "$TVPANEL" || true)"
echo "  welcomeShownRef: $(grep -c 'welcomeShownRef' "$TVPANEL" || true)"
echo "  welcomeShownForOrderRef: $(grep -c 'welcomeShownForOrderRef' "$TVPANEL" || true)"
echo "  render status check: $(grep -c 'welcomeData && lane?.status' "$TVPANEL" || true)"
echo ""

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/welcome-v6-$TS"
mkdir -p "$BK"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()
orig = src
changes = []

# ═══════════════════════════════════════════════════════════════
# 1. Render: добавляем lane?.status === "busy" ДЛЯ ВСЕХ вхождений
# ═══════════════════════════════════════════════════════════════
old_render = '{welcomeData && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && ('
new_render = '{welcomeData && lane?.status === "busy" && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && ('

count = src.count(old_render)
if count > 0:
    src = src.replace(old_render, new_render)
    changes.append(f"Render: added status==='busy' ({count} мест)")
elif new_render in src:
    print("  ℹ️  Render status check уже есть")
else:
    print("  ⚠️  Render не найден — проверь формат")

# ═══════════════════════════════════════════════════════════════
# 2. Очистка welcomeData при смене order_id
# ═══════════════════════════════════════════════════════════════
if 'WELCOME_ORDER_CHANGE_CLEAR_V1' not in src:
    anchor = 'const [welcomeData, setWelcomeData] = React.useState<any | null>(null);'
    if anchor in src:
        effect = anchor + '''

  // WELCOME_ORDER_CHANGE_CLEAR_V1
  const _prevOrderIdRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    const _oid = String((lane as any)?.orderId || (lane as any)?.order_id || "");
    if (_prevOrderIdRef.current !== _oid) {
      _prevOrderIdRef.current = _oid;
      setWelcomeData(null);
    }
  }, [(lane as any)?.orderId, (lane as any)?.order_id]);'''
        src = src.replace(anchor, effect, 1)
        changes.append("Clear welcomeData on order change")
else:
    print("  ℹ️  Order change clear уже есть")

# ═══════════════════════════════════════════════════════════════
# 3. Cache-busting: обходим SW cache
# ═══════════════════════════════════════════════════════════════
if '?_t=${Date.now()}' not in src and '?_t=' not in src:
    patterns = [
        ('fetch(`/api/lanes/${_lid}`)',
         'fetch(`/api/lanes/${_lid}?_t=${Date.now()}`, { cache: "no-store" })'),
    ]
    for old, new in patterns:
        if old in src:
            src = src.replace(old, new)
            changes.append("Cache-busting added to polling fetch")

# ═══════════════════════════════════════════════════════════════
# 4. Debug logs в polling (чтобы видеть что реально происходит)
# ═══════════════════════════════════════════════════════════════
if '[WELCOME-POLL] tick' not in src:
    # Найти function definition (любое: checkWelcome / fetchWelcome / fetchPolling)
    for fn in ['checkWelcome', 'fetchWelcome']:
        pattern = f'const {fn} = async () => {{'
        if pattern in src:
            replacement = f'const {fn} = async () => {{\n      console.log("[WELCOME-POLL] tick");'
            src = src.replace(pattern, replacement, 1)
            changes.append(f"Debug log in {fn}")
            break

if '[WELCOME-POLL] result' not in src:
    # После fetch: логируем status, order, has_event
    patterns = [
        ('const j = await r.json();\n        const l = j?.lane;',
         'const j = await r.json();\n        const l = j?.lane;\n        console.log("[WELCOME-POLL] status=", l?.status, "order=", l?.orderId || l?.order_id, "has_event=", !!(l?.welcomeEvent || l?.welcome_event));'),
        ('const j = await r.json();\n        const l = j && j.lane;',
         'const j = await r.json();\n        const l = j && j.lane;\n        console.log("[WELCOME-POLL] status=", l?.status, "order=", l?.orderId || l?.order_id, "has_event=", !!(l?.welcomeEvent || l?.welcome_event));'),
    ]
    for old, new in patterns:
        if old in src:
            src = src.replace(old, new, 1)
            changes.append("Debug log after fetch")
            break

if src == orig:
    print("  ℹ️  Изменений нет")
    sys.exit(0)

p.write_text(src)
print(f"  ✅ Применено ({len(src.splitlines())} строк):")
for c in changes:
    print(f"    • {c}")
PY

if [ $? -ne 0 ]; then
  echo "  ❌ — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo ""

# Build
echo "═══ vite build ═══"
if ! npx vite build; then
  echo "  ❌ Build failed — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo "  ✅ Build OK"

JS=$(ls -t dist/assets/index-*.js | head -1)
echo "  bundle: $(basename $JS)"
for marker in 'WELCOME-POLL' 'status=== "busy"' 'no-store'; do
    if grep -q "$marker" "$JS" 2>/dev/null; then
        echo "  ✅ '$marker' в bundle"
    fi
done
echo ""

if [ "$DEPLOY" = "1" ]; then
  echo "═══ Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "  ❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"

  echo ""
  echo "═══ Restart ═══"
  ssh bowling@$HOST 'sudo systemctl restart bowsys' 2>&1 || echo "  ⚠️"
  sleep 2
  ssh bowling@$HOST 'systemctl is-active bowsys' 2>&1 | sed 's/^/  /'
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
WELCOME v6 — ФИКС:
════════════════════════════════════════════════════════════════════
1. Render: добавлено lane?.status === "busy"
   → На STOP (status="free") welcome НЕ рендерится
2. welcomeData очищается при смене order_id
   → Старый welcome не всплывает на новой игре
3. Cache-busting (?_t=timestamp, cache:no-store)
   → SW не отдаёт закэшированный ответ
4. Console логи [WELCOME-POLL]
   → Видно каждый tick и результат

ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 на TV → Application → Service Workers → Unregister
2. F12 → Application → Storage → Clear site data
3. Ctrl+Shift+R

4. Свежий START:
   curl -s -X POST http://192.168.2.61:3000/api/lanes/1/stop
   sleep 1
   curl -s -X POST http://192.168.2.61:3000/api/lanes/1/start -H 'Content-Type: application/json' -d '{"players":["A","B"],"duration":30,"tariff_id":"1","payment_type":"prepaid"}'

5. Console TV должно показать (в течение 1-2 сек):
   [WELCOME-POLL] tick
   [WELCOME-POLL] status= busy order= lane1-... has_event= true
   [TV] WELCOME shown for order ... OR [TV] WELCOME shown (WS path)
   → overlay появляется

6. STOP:
   curl -s -X POST http://192.168.2.61:3000/api/lanes/1/stop

7. Console TV:
   [WELCOME-POLL] status= free ...
   → overlay НЕ появляется (render check блокирует)

════════════════════════════════════════════════════════════════════
ЕСЛИ ПОСЛЕ ЭТОГО ВСЁ ЕЩЁ НЕ ТАК:
════════════════════════════════════════════════════════════════════
Пришли Console TV после START (шаг 4):

  A) Есть [WELCOME-POLL] status= busy has_event= true
     но overlay не появился → CSS/portal issue

  B) [WELCOME-POLL] status= busy has_event= false
     → backend не сохраняет welcome_event (проверь API)

  C) Нет ни одного [WELCOME-POLL] → polling не запускается:
     - check useEffect deps
     - или bundle устарел (deploy не залил)

  D) Ошибка fetch → CORS/сеть проблема
EOF
