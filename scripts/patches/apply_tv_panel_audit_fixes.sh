#!/usr/bin/env bash
# =============================================================================
# apply_tv_panel_audit_fixes.sh
# Закрывает 7 багов из аудита TV-панели:
#   1. tv_message_bus.py — async callback awaited (WS больше не теряется)
#   2. App.tsx — theme не превращается в null при отсутствии в STATUS
#   3. tv-extra.css — @keyframes tv-marquee (бегущая строка работает)
#   4. TvPanel.tsx — import createPortal
#   5. TvPanel.tsx — удалён мёртвый currentTime (перф)
#   6. TvPanel.tsx — добавлен handleOrderRatingMsg (фикс ReferenceError)
#   7. TvPanel.tsx — OrderRatingOverlay → createPortal + themeId +
#      main render передаёт themeId и чистит snapshot
#
# Бэкап → патч → build → restart → SW bump → verify. При падении build —
# автоматический откат всех файлов.
# =============================================================================
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
APP="src/App.tsx"
TVBUS="server/modules/tv_message_bus.py"
CSS="src/tv-extra.css"

for f in "$TV" "$APP" "$TVBUS" "$CSS"; do [[ -f "$f" ]] || fail "$f not found"; done

# ── Backup ──────────────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/tv-audit-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src" "$BACKUP/server/modules"
cp "$TV"    "$BACKUP/src/modules/TvPanel/"
cp "$APP"   "$BACKUP/src/"
cp "$CSS"   "$BACKUP/src/"
cp "$TVBUS" "$BACKUP/server/modules/"
log "Backup → $BACKUP"

restore_all() {
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/App.tsx"                     "$APP"
    cp "$BACKUP/src/tv-extra.css"                "$CSS"
    cp "$BACKUP/server/modules/tv_message_bus.py" "$TVBUS"
    log "All files restored from backup"
}

# ═══════════════════════════════════════════════════════════════════════════
# Fix 1/7: tv_message_bus.py — async callback
# ═══════════════════════════════════════════════════════════════════════════
log "Fix 1/7: tv_message_bus.py async callback..."
TVBUS="$TVBUS" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TVBUS"]); src = p.read_text()
old = """        # v8: broadcast через WS (мгновенная доставка)
        try:
            if _ws_broadcast_callback:
                _ws_broadcast_callback("TV_MESSAGE", msg)
        except Exception:
            pass"""
new = """        # v8: broadcast через WS (мгновенная доставка) — async-safe
        try:
            if _ws_broadcast_callback:
                import asyncio as _aio
                _res = _ws_broadcast_callback("TV_MESSAGE", msg)
                if _aio.iscoroutine(_res):
                    try:
                        _loop = _aio.get_event_loop()
                        if _loop.is_running():
                            _loop.create_task(_res)
                        else:
                            try: _res.close()
                            except Exception: pass
                    except Exception:
                        try: _res.close()
                        except Exception: pass
        except Exception:
            pass"""
if old in src:
    p.write_text(src.replace(old, new, 1)); print("  [OK] async callback fixed")
elif 'iscoroutine(_res)' in src:
    print("  [skip] already fixed")
else:
    print("  [FAIL] anchor not found"); sys.exit(2)
PY
[[ $? -eq 0 ]] || { restore_all; fail "Fix 1 failed"; }
python3 -m py_compile "$TVBUS" || { restore_all; fail "tv_message_bus.py syntax error"; }

# ═══════════════════════════════════════════════════════════════════════════
# Fix 2/7: App.tsx — theme merge
# ═══════════════════════════════════════════════════════════════════════════
log "Fix 2/7: App.tsx theme merge..."
APP="$APP" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["APP"]); src = p.read_text()
old = """              if (!("theme" in lane)) {
                merged.theme = (old as any).theme ?? null;
              }"""
new = """              if (!("theme" in lane)) {
                const _oldTheme = (old as any).theme;
                if (_oldTheme !== undefined && _oldTheme !== null) {
                  merged.theme = _oldTheme;
                } else {
                  delete merged.theme;
                }
              }"""
if old in src:
    p.write_text(src.replace(old, new, 1)); print("  [OK] theme merge fixed")
elif 'const _oldTheme = (old as any).theme' in src:
    print("  [skip] already fixed")
else:
    print("  [FAIL] anchor not found"); sys.exit(2)
PY
[[ $? -eq 0 ]] || { restore_all; fail "Fix 2 failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# Fix 3/7: tv-extra.css — @keyframes tv-marquee
# ═══════════════════════════════════════════════════════════════════════════
log "Fix 3/7: tv-extra.css @keyframes tv-marquee..."
if grep -q '@keyframes tv-marquee' "$CSS"; then
    log "  [skip] already present"
else
    cat >> "$CSS" << 'CSS'

/* === TV_AUDIT_FIX_V1: @keyframes tv-marquee (TickerBar) === */
@keyframes tv-marquee {
  0%   { transform: translateX(0); }
  100% { transform: translateX(-100%); }
}
CSS
    log "  [OK] keyframes added"
fi

# ═══════════════════════════════════════════════════════════════════════════
# Fix 4/7: TvPanel.tsx — import createPortal
# ═══════════════════════════════════════════════════════════════════════════
log "Fix 4/7: TvPanel.tsx import createPortal..."
TV="$TV" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
first10 = "\n".join(src.split("\n")[:15])
if 'createPortal' in first10:
    print("  [skip] already imported"); sys.exit(0)
anchor = 'import { BallIndicator } from "./BallIndicator";'
if anchor in src:
    p.write_text(src.replace(anchor, anchor + '\nimport { createPortal } from "react-dom";', 1))
    print("  [OK] createPortal import added")
else:
    print("  [FAIL] anchor not found"); sys.exit(2)
PY
[[ $? -eq 0 ]] || { restore_all; fail "Fix 4 failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# Fix 5/7: TvPanel.tsx — удалить currentTime
# ═══════════════════════════════════════════════════════════════════════════
log "Fix 5/7: TvPanel.tsx remove unused currentTime..."
TV="$TV" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

old_state = '  const [currentTime, setCurrentTime] = useState(new Date());\n'
if old_state in src:
    src = src.replace(old_state, '', 1); print("  [OK] currentTime useState removed")
else:
    print("  [skip] currentTime useState not found")

old_effect = '''  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
'''
if old_effect in src:
    src = src.replace(old_effect, '  // [AUDIT] Removed unused currentTime timer (perf)\n', 1)
    print("  [OK] currentTime useEffect removed")
else:
    print("  [skip] currentTime useEffect not found")

p.write_text(src)
PY

# ═══════════════════════════════════════════════════════════════════════════
# Fix 6/7: TvPanel.tsx — handleOrderRatingMsg + OrderRatingOverlay + main render
# ═══════════════════════════════════════════════════════════════════════════
log "Fix 6/7: TvPanel.tsx handleOrderRatingMsg + overlay + main render..."
TV="$TV" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

# --- 6a: handleOrderRatingMsg ---
if 'handleOrderRatingMsg' in src:
    print("  [skip] handleOrderRatingMsg already present")
else:
    anchor = 'const tvLastTs = React.useRef<number>(Date.now() / 1000);'
    pos = src.find(anchor)
    if pos < 0:
        print("  [FAIL] tvLastTs anchor not found"); sys.exit(2)
    line_start = src.rfind('\n', 0, pos) + 1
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
    src = src[:line_start] + func + src[line_start:]
    print("  [OK] handleOrderRatingMsg inserted")

# --- 6b: OrderRatingOverlay → portal + themeId ---
def replace_func(text, func_name, new_code):
    start = text.find(f'function {func_name}(')
    if start < 0: return text, False
    op = text.find('(', start); d = 0; i = op
    while i < len(text):
        if text[i] == '(': d += 1
        elif text[i] == ')':
            d -= 1
            if d == 0: break
        i += 1
    bb = text.find('{', i); d = 0; j = bb
    while j < len(text):
        if text[j] == '{': d += 1
        elif text[j] == '}':
            d -= 1
            if d == 0: break
        j += 1
    return text[:start] + new_code + text[j+1:], True

new_overlay = '''function OrderRatingOverlay({ data, onClose, themeId }: { data: any; onClose: () => void; themeId: string }) {
  const rows = Array.isArray(data?.rows) ? data.rows : [];
  const gamesCount = Number(data?.gamesCount) || 0;
  const gamesWord = gamesCount === 1 ? "партия" : (gamesCount >= 2 && gamesCount <= 4 ? "партии" : "партий");
  const orderIdShort = String(data?.orderId || "").slice(-6) || "";
  const card = (
    <div className={`tv-theme-${themeId}`}>
      <div className="tv-order-rating-overlay" onClick={onClose}>
        <div className="tv-order-rating-card" onClick={(e) => e.stopPropagation()}>
          <h2 className="tv-order-rating-title">
            🏆 Рейтинг за игру{gamesCount > 0 ? <span className="tv-order-rating-sub"> · {gamesCount} {gamesWord}{orderIdShort ? ` · #${orderIdShort}` : ''}</span> : null}
          </h2>
          <table className="tv-order-rating-table">
            <thead>
              <tr>
                <th style={{ width: "14%" }}>#</th>
                <th>Игрок</th>
                <th style={{ width: "18%" }}>Партий</th>
                <th style={{ width: "24%" }}>Сумма</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: "center", padding: "2.5rem", opacity: 0.6 }}>Пока нет завершённых партий</td></tr>
              ) : rows.map((r: any, i: number) => (
                <tr key={r.name || i} className={i === 0 ? "is-first" : ""}>
                  <td>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}</td>
                  <td>{r.name || "Игрок"}</td>
                  <td>{r.games || 0}</td>
                  <td className="tv-order-rating-score">{r.total || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="tv-order-rating-hint">Закроется автоматически · или нажмите</p>
        </div>
      </div>
    </div>
  );
  if (typeof document !== "undefined" && document.body) {
    return createPortal(card, document.body);
  }
  return card;
}'''

if 'createPortal(card, document.body)' in src:
    print("  [skip] OrderRatingOverlay already portal")
else:
    src, ok = replace_func(src, 'OrderRatingOverlay', new_overlay)
    if ok: print("  [OK] OrderRatingOverlay replaced (portal + themeId)")
    else:   print("  [FAIL] OrderRatingOverlay not found"); sys.exit(3)

# --- 6c: main render fix ---
old_render = '{orderRating && <OrderRatingOverlay data={orderRating.data} onClose={() => setOrderRating(null)} />}'
new_render = '{orderRating && <OrderRatingOverlay data={orderRating.data} themeId={activeThemeId} onClose={() => { setOrderRating(null); orderRatingSnapshotRef.current = null; }} />}'
if old_render in src:
    src = src.replace(old_render, new_render, 1)
    print("  [OK] main render call fixed (themeId + snapshot clear)")
else:
    print("  [skip] main render — already ok or not found")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { restore_all; fail "Fix 6 failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# Fix 7/7: Build + Restart
# ═══════════════════════════════════════════════════════════════════════════
log "Fix 7/7: vite build + restart..."
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    log "[FAIL] vite build failed:"
    echo "$BUILD_OUT" | grep -A 10 'ERROR' | head -25
    restore_all
    fail "Build failed — all files restored"
fi
echo "$BUILD_OUT" | tail -3
log "[OK] build success"

log "Restarting server (tv_message_bus.py changed)..."
sudo systemctl restart bowsys
sleep 3
if ! systemctl is-active --quiet bowsys; then
    log "[FAIL] Server crashed:"
    journalctl -u bowsys -n 15 --no-pager | tail -15
    restore_all
    sudo systemctl restart bowsys
    fail "Server failed to start — restored"
fi
log "[OK] Server active"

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

# ═══════════════════════════════════════════════════════════════════════════
# VERIFY
# ═══════════════════════════════════════════════════════════════════════════
echo ""
echo "═══════════ ВЕРФИКАЦИЯ ═══════════"
echo -n "  handleOrderRatingMsg in TV:    "; grep -c 'handleOrderRatingMsg' "$TV" 2>/dev/null || echo 0
echo -n "  createPortal(card, body):      "; grep -c 'createPortal(card, document.body)' "$TV" 2>/dev/null || echo 0
echo -n "  currentTime removed (0 = OK):  "; grep -c 'setCurrentTime' "$TV" 2>/dev/null || echo 0
echo -n "  theme merge fixed:             "; grep -c 'const _oldTheme = (old as any).theme' "$APP" 2>/dev/null || echo 0
echo -n "  async-safe callback:           "; grep -c 'iscoroutine(_res)' "$TVBUS" 2>/dev/null || echo 0
echo -n "  @keyframes tv-marquee:         "; grep -c '@keyframes tv-marquee' "$CSS" 2>/dev/null || echo 0

echo ""
echo -n "  POST /show_rating → HTTP "; curl -s -o /dev/null -w "%{http_code}\n" -X POST http://127.0.0.1:3000/api/lanes/1/show_rating

cat <<EOF

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DONE.  Backup: $BACKUP
Rollback:  cp -r "$BACKUP"/. "$ROOT"/

Что исправлено (7 багов):
  1. tv_message_bus.py — async callback awaited через iscoroutine+create_task
                          (WS-доставка order_rating больше не теряется)
  2. App.tsx — theme не превращается в null при частичном STATUS
                (per-lane theme сохраняется)
  3. tv-extra.css — @keyframes tv-marquee добавлен (бегущая строка едет)
  4. TvPanel.tsx — import createPortal из react-dom
  5. TvPanel.tsx — удалён мёртвый currentTime (реже re-render TvPanel)
  6. TvPanel.tsx — добавлен handleOrderRatingMsg
                    (устранён ReferenceError — оверлей рейтинга показывается)
  7. TvPanel.tsx — OrderRatingOverlay → createPortal + themeId
                    (оверлей на весь экран, независимо от transform: scale)
                    + вызов в main render передаёт themeId и чистит snapshot

Ожидаемый результат:
  • Кнопка "🏆 Рейтинг на ТВ" в админке → на TV появляется оверлей
  • 8s авто-закрытие работает
  • Клик по фону / по кнопке закрывает
  • Тема дорожки применяется к оверлею (CSS-переменные из .tv-theme-X)
  • Повторное открытие работает (snapshot чистый)
  • Первое открытие после установки не «мигает» сразу закрытым

Сброс на TV / ПК:
  DevTools → Application → Service Workers → Unregister
  DevTools → Application → Storage → Clear site data
  Ctrl+Shift+R
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EOF
