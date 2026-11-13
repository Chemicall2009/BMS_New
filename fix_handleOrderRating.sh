#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || fail "$TV not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-horm-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
log "Backup → $BACKUP"

# ── Проверка: определение уже есть? ──────────────────────────────────────
if grep -q 'const handleOrderRatingMsg = React.useCallback' "$TV"; then
    log "[skip] handleOrderRatingMsg already defined"
else
    log "Inserting handleOrderRatingMsg definition..."
    TV="$TV" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

func = '''  // handleOrderRatingMsg — parse + set overlay, return true if handled
  const handleOrderRatingMsg = React.useCallback((m: any): boolean => {
    if (!m || m.kind !== "order_rating") return false;
    try {
      const _or = typeof m.content === "string" ? JSON.parse(m.content) : (m.content || {});
      const _lid = Number(_or.laneId ?? m.lane_id ?? lane?.id ?? 0);
      const _rollsSig = (lane?.players || []).map((p: any) =>
        `${p.name}:${Array.isArray(p.rolls) ? p.rolls.length : 0}`).join("|");
      orderRatingSnapshotRef.current = {
        rollsSig: _rollsSig,
        bannerKey: String(((lane as any)?.eventBanner?.triggered_at)
                       || ((lane as any)?.event_banner?.triggered_at) || ""),
        playerIdx: Number(lane?.currentPlayerIndex ?? 0),
      };
      setOrderRating({ data: _or, ts: Date.now(), laneId: _lid });
    } catch (e) {
      console.warn("[TV] order_rating parse failed:", e);
    }
    return true;
  }, [lane?.id, lane?.players, lane?.currentPlayerIndex]);

'''

# Пробуем несколько якорей, вставляем ПОСЛЕ первого найденного
anchors = [
    'const orderRatingSnapshotRef = React.useRef<{ rollsSig: string; bannerKey: string; playerIdx: number } | null>(null);',
    'const orderRatingSnapshotRef = React.useRef',
    'const [orderRating, setOrderRating] = React.useState',
    'const tvSeenRef = React.useRef',
    'const tvLastTs = React.useRef',
]
inserted = False
for anchor in anchors:
    pos = src.find(anchor)
    if pos >= 0:
        nl = src.find('\n', pos) + 1
        src = src[:nl] + func + src[nl:]
        print(f"  [OK] inserted after: {anchor[:60]}...")
        inserted = True
        break

if not inserted:
    print("  [FAIL] no anchor found"); sys.exit(2)
p.write_text(src)
PY
    [[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; fail "insert failed"; }
fi

# ── Build ──────────────────────────────────────────────────────────────────
log "Building..."
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    log "[FAIL] build failed"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    echo "$BUILD_OUT" | grep -A 8 'ERROR' | head -25
    fail "Build failed — restored"
fi
echo "$BUILD_OUT" | tail -3
log "[OK] build success"

# ── SW Bump ────────────────────────────────────────────────────────────────
log "Bumping SW..."
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  [OK] {m.group(0)} -> {new}')
"

# ── Verify ─────────────────────────────────────────────────────────────────
echo ""
echo "═══════════ ВЕРФИКАЦИЯ ═══════════"
echo -n "  handleOrderRatingMsg вхождения (expect 3): "
grep -c 'handleOrderRatingMsg' "$TV" 2>/dev/null || echo 0
echo ""
echo "  Вхождения:"
grep -n 'handleOrderRatingMsg' "$TV" 2>/dev/null || echo "  (нет)"

echo ""
echo "═══════════ ГОТОВО ═══════════"
cat <<EOF

Что сделано:
  • Вставлена функция handleOrderRatingMsg (React.useCallback)
  • Вставка после первого найденного якоря (orderRatingSnapshotRef или tvSeenRef)
  • Build OK, SW bump

Должно быть 3 вхождения (как минимум):
  1) const handleOrderRatingMsg = React.useCallback  ← определение
  2) if (handleOrderRatingMsg(m)) continue;           ← polling
  3) if (handleOrderRatingMsg(m)) return;             ← WS

На TV / ПК:
  DevTools → Application → Service Workers → Unregister
  DevTools → Application → Storage → Clear site data
  Ctrl+Shift+R

Проверка:
  1. Открой /tv/1 → F12 → Console
  2. Введи: window.__bowsys_ws ? "WS" : "NO WS"
  3. Админка → "🏆 Рейтинг на ТВ"
  4. В Console должно быть:
       [TV] WS message: TV_MESSAGE order_rating
  5. В DOM:
       document.querySelectorAll('.tv-order-rating-overlay').length  // 1
       document.querySelectorAll('.tv-order-rating-portal').length   // 1 (в body)
  6. Overlay появится с текстом "Пока нет завершённых партий"
     (потому что в этом заказе ещё 0 завершённых партий — это НОРМА)
  7. Overlay закроется через 8 сек / кликом / броском

Если после этого ТВ молчит — открой Console и пришли:
  • есть ли "[TV] WS message: TV_MESSAGE order_rating"
  • есть ли ReferenceError / TypeError
  • что показывает window.__bowsys_ws
EOF
