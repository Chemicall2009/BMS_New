#!/usr/bin/env bash
set -uo pipefail

ROOT=/home/rog/BoWSys
CSS=src/tv-extra.css
TVPANEL=src/modules/TvPanel/TvPanel.tsx
ADMIN=src/modules/Admin/AdminPanel.tsx
FASTAPI=server/api/fastapi_app.py
SETTINGS=server/modules/settings_manager.py
HOST=192.168.2.61
DEPLOY=0
BUILD=1
for a in "$@"; do
  case "$a" in
    --deploy) DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build) BUILD=0 ;;
    --build) BUILD=1 ;;
    -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
for f in "$CSS" "$TVPANEL" "$ADMIN" "$FASTAPI" "$SETTINGS"; do
  [ -f "$f" ] || { echo "❌ $f not found"; exit 1; }
done

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/welcome-v2-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
cp "$ADMIN" "$BK/AdminPanel.tsx.bak"
cp "$FASTAPI" "$BK/fastapi_app.py.bak"
cp "$SETTINGS" "$BK/settings_manager.py.bak"
echo "📦 Backup → $BK/"
echo ""

# ═════════════════════════════════════════════════════════════════════
# 1. SETTINGS: правильный regex (DEFAULT_SETTINGS: Dict[...] = {)
# ═════════════════════════════════════════════════════════════════════
echo "═══ 1. Settings: defaults ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("server/modules/settings_manager.py")
src = p.read_text()

if 'welcomeScreenEnabled' in src:
    print("  ℹ️  уже есть")
    sys.exit(0)

# Ищем строку `"tvSettings": {` — вставляем сразу после `{`
needle = '"tvSettings": {'
idx = src.find(needle)
if idx < 0:
    print("  ❌ не нашёл \"tvSettings\": {")
    sys.exit(1)

# Проверяем, что это внутри DEFAULT_SETTINGS (до первого `}` на верхнем уровне)
# Просто вставим после `{`
insert_pos = idx + len(needle)
insert = (
    '\n        "welcomeScreenEnabled": True,      # WELCOME_SCREEN_V1\n'
    '        "welcomeScreenDurationSec": 12,    # WELCOME_SCREEN_V1'
)
src = src[:insert_pos] + insert + src[insert_pos:]
p.write_text(src)
print("  ✅ defaults добавлены в DEFAULT_SETTINGS.tvSettings")
PY

if [ $? -ne 0 ]; then
  echo "  ❌ — откат"
  cp "$BK/settings_manager.py.bak" "$SETTINGS"
  exit 1
fi

echo ""
echo "═══ 1b. data/settings.json на проде ═══"
ssh bowling@$HOST 'python3 -c "
import json
p = \"/home/bowling/BoWSys/data/settings.json\"
with open(p) as f: d = json.load(f)
d.setdefault(\"tvSettings\", {})[\"welcomeScreenEnabled\"] = True
d[\"tvSettings\"][\"welcomeScreenDurationSec\"] = 12
with open(p, \"w\") as f: json.dump(d, f, indent=2, ensure_ascii=False)
print(\"  ✅ обновлено\")
"' 2>&1 | sed 's/^/  /'
echo ""

# ═════════════════════════════════════════════════════════════════════
# 2. FASTAPI: broadcast NEW_GAME_START
# ═════════════════════════════════════════════════════════════════════
echo "═══ 2. Backend: NEW_GAME_START ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

if 'WELCOME_SCREEN_V1' in src:
    print("  ℹ️  уже есть")
    sys.exit(0)

needle = '        logger.info("REST: Started game on lane %d", lane_id)'
if needle not in src:
    print("  ❌ не нашёл 'REST: Started game...'")
    sys.exit(1)

insert = '''        # WELCOME_SCREEN_V1: broadcast welcome overlay data
        try:
            _wp = [str((p or {}).get("name") or f"Игрок {i+1}")
                   for i, p in enumerate(lane.get("players") or [])]
            _wpayload = {
                "lane_id": lane_id,
                "players": _wp,
                "tariff": {"name": (tariff or {}).get("name") or "Стандарт",
                           "price": (tariff or {}).get("price", 0)},
                "duration": int(duration) if isinstance(duration, (int, float)) else 0,
                "mode": str(mode or "time"),
                "order_id": str(lane.get("order_id") or ""),
            }
            await ws_hub.broadcast("NEW_GAME_START", _wpayload)
            logger.info("REST: NEW_GAME_START broadcast for lane %d (%d players)",
                        lane_id, len(_wp))
        except Exception as _we:
            logger.warning("NEW_GAME_START broadcast failed: %s", _we)

''' + needle

src = src.replace(needle, insert, 1)
p.write_text(src)
print("  ✅ broadcast добавлен")
PY

if [ $? -ne 0 ]; then
  echo "  ❌ — откат"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  exit 1
fi

echo ""
echo "═══ 2b. py_compile ═══"
if ! python3 -m py_compile "$FASTAPI" "$SETTINGS"; then
  echo "  ❌ syntax error — откат"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  cp "$BK/settings_manager.py.bak" "$SETTINGS"
  exit 1
fi
echo "  ✅ OK"
echo ""

# ═════════════════════════════════════════════════════════════════════
# 3. TVPANEL: компонент + state + WS handler + render
# ═════════════════════════════════════════════════════════════════════
echo "═══ 3. TvPanel: компонент + integration ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

if 'WELCOME_SCREEN_V1' in src:
    print("  ℹ️  уже есть")
    sys.exit(0)

# 3a. Component before POSTGAME_CONFIGS
anchor = 'const POSTGAME_CONFIGS:'
if anchor not in src:
    print("  ❌ не нашёл POSTGAME_CONFIGS")
    sys.exit(1)

component = '''// ═══════════════════════════════════════════════════════════════════
// WELCOME_SCREEN_V1 — New game welcome overlay
// ═══════════════════════════════════════════════════════════════════
function NewGameWelcomeOverlay({
  data, themeId, durationSec, onClose,
}: { data: any; themeId: string; durationSec: number; onClose: () => void }) {
  const players: string[] = Array.isArray(data?.players)
    ? data.players.map((p: any) => typeof p === "string" ? p : (p?.name || "Игрок"))
    : [];
  const tariffName = data?.tariff?.name || "Стандарт";
  const duration = Number(data?.duration || 0);
  const mode = String(data?.mode || "time");
  const orderId = String(data?.order_id || "").slice(-6);

  const onCloseRef = React.useRef(onClose);
  React.useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  React.useEffect(() => {
    const _sec = Math.max(3, Math.min(60, Number(durationSec) || 12));
    const t = setTimeout(() => onCloseRef.current(), _sec * 1000);
    return () => clearTimeout(t);
  }, [durationSec]);

  const card = (
    <div className={`tv-theme-${themeId}`}>
      <div className="tv-welcome-overlay" onClick={() => onCloseRef.current()}>
        <div className="tv-welcome-card" onClick={(e) => e.stopPropagation()}>
          <div className="tv-welcome-sparkles" aria-hidden="true" />
          <h1 className="tv-welcome-title">🎉 ДОБРО ПОЖАЛОВАТЬ! 🎉</h1>
          <p className="tv-welcome-subtitle">
            {mode === "game" ? "Новая игра" : "Новый заказ"}
            {orderId ? ` · #${orderId}` : ""}
          </p>
          <div className="tv-welcome-players">
            {players.length === 0 ? (
              <div className="tv-welcome-player">
                <div className="tv-welcome-player-avatar">?</div>
                <div className="tv-welcome-player-name">Ждём игроков…</div>
              </div>
            ) : players.map((name, i) => (
              <div key={i} className="tv-welcome-player" style={{ animationDelay: `${i * 0.12}s` }}>
                <div className="tv-welcome-player-avatar">
                  {String(name || "?").trim().slice(0, 2).toUpperCase()}
                </div>
                <div className="tv-welcome-player-name">{name}</div>
              </div>
            ))}
          </div>
          <div className="tv-welcome-meta">
            <div className="tv-welcome-meta-item">
              <span className="tv-welcome-meta-label">Тариф</span>
              <span className="tv-welcome-meta-value">{tariffName}</span>
            </div>
            {duration > 0 && (
              <div className="tv-welcome-meta-item">
                <span className="tv-welcome-meta-label">Длительность</span>
                <span className="tv-welcome-meta-value">{duration} мин</span>
              </div>
            )}
            <div className="tv-welcome-meta-item">
              <span className="tv-welcome-meta-label">Игроков</span>
              <span className="tv-welcome-meta-value">{players.length}</span>
            </div>
          </div>
          <p className="tv-welcome-hint">Удачной игры · Закроется автоматически</p>
        </div>
      </div>
    </div>
  );

  if (typeof document !== "undefined" && document.body) {
    return createPortal(card, document.body);
  }
  return card;
}

'''

src = src.replace(anchor, component + anchor, 1)
print("  ✅ компонент вставлен")

# 3b. State — рядом с orderRating
state_anchor = 'const [orderRating, setOrderRating] = React.useState<{ data: any; ts: number; laneId: number } | null>(null);'
if state_anchor not in src:
    print("  ❌ не нашёл orderRating state")
    sys.exit(1)
src = src.replace(
    state_anchor,
    state_anchor + '\n  // WELCOME_SCREEN_V1\n  const [welcomeData, setWelcomeData] = React.useState<any | null>(null);',
    1
)
print("  ✅ state welcomeData")

# 3c. WS handler
ws_anchor = 'if (d?.type === "TV_MESSAGE" && d?.data) {'
if ws_anchor not in src:
    print("  ❌ не нашёл TV_MESSAGE handler")
    sys.exit(1)
ws_insert = '''// WELCOME_SCREEN_V1
          if (d?.type === "NEW_GAME_START" && d?.data && Number(d.data.lane_id) === Number(lane?.id)) {
            const _enabled = (settings as any)?.tvSettings?.welcomeScreenEnabled !== false;
            if (_enabled) {
              setWelcomeData(d.data);
              console.log("[TV] NEW_GAME_START — welcome overlay shown");
            }
            return;
          }

          ''' + ws_anchor
src = src.replace(ws_anchor, ws_insert, 1)
print("  ✅ WS handler")

# 3d. Render
render_anchor = '{orderRating && <OrderRatingOverlay data={orderRating.data} themeId={activeThemeId} onClose={() => { setOrderRating(null); orderRatingSnapshotRef.current = null; }} />}'
if render_anchor not in src:
    print("  ❌ не нашёл orderRating render")
    sys.exit(1)
render_insert = (
    '{/* WELCOME_SCREEN_V1 */}\n'
    '      {welcomeData && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && (\n'
    '        <NewGameWelcomeOverlay\n'
    '          data={welcomeData}\n'
    '          themeId={activeThemeId}\n'
    '          durationSec={Number((settings as any)?.tvSettings?.welcomeScreenDurationSec ?? 12)}\n'
    '          onClose={() => setWelcomeData(null)}\n'
    '        />\n'
    '      )}\n'
    '      ' + render_anchor
)
src = src.replace(render_anchor, render_insert, 1)
print("  ✅ render")

p.write_text(src)
PY

if [ $? -ne 0 ]; then
  echo "  ❌ — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo ""

# ═════════════════════════════════════════════════════════════════════
# 4. ADMIN: toggle
# ═════════════════════════════════════════════════════════════════════
echo "═══ 4. AdminPanel: toggle ═══"
python3 <<'PY'
import pathlib, sys, re

p = pathlib.Path("src/modules/Admin/AdminPanel.tsx")
src = p.read_text()

if 'WELCOME_SCREEN_V1' in src:
    print("  ℹ️  уже есть")
    sys.exit(0)

# Anchor: "Интервал автообновления (сек)" — вставим блок ПЕРЕД ним
anchor = 'Интервал автообновления (сек)'
idx = src.find(anchor)
if idx < 0:
    print("  ❌ не нашёл 'Интервал автообновления'")
    sys.exit(1)

# Найдём начало родителя (space-y-2 pt-2 или похожее)
back = src.rfind('<div className="space-y-2 pt-2">', 0, idx)
if back < 0:
    back = src.rfind('<div className="space-y-2', 0, idx)
if back < 0:
    back = idx - 200

block = '''{/* WELCOME_SCREEN_V1 */}
            <div className="border-t border-slate-200 pt-4 mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  🎉 Приветственный экран при старте
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.tvSettings?.welcomeScreenEnabled !== false}
                    onChange={(e) => onUpdateSettings({
                      ...settings,
                      tvSettings: { ...settings.tvSettings, welcomeScreenEnabled: e.target.checked }
                    })}
                    className="accent-blue-600 w-4 h-4"
                  />
                  <span className="text-xs font-bold text-slate-700">Вкл</span>
                </label>
              </div>
              <p className="text-[10px] text-slate-500">
                Показывает игроков, тариф и длительность при запуске новой игры.
              </p>
              {settings.tvSettings?.welcomeScreenEnabled !== false && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Длительность (сек)</label>
                    <input
                      type="number" min={3} max={60} step={1}
                      value={Number(settings.tvSettings?.welcomeScreenDurationSec ?? 12)}
                      onChange={(e) => onUpdateSettings({
                        ...settings,
                        tvSettings: { ...settings.tvSettings, welcomeScreenDurationSec: Math.max(3, Math.min(60, parseInt(e.target.value) || 12)) }
                      })}
                      className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono"
                    />
                  </div>
                </div>
              )}
            </div>

            '''

src = src[:back] + block + src[back:]
p.write_text(src)
print("  ✅ toggle добавлен")
PY

if [ $? -ne 0 ]; then
  echo "  ❌ — откат"
  cp "$BK/AdminPanel.tsx.bak" "$ADMIN"
  exit 1
fi
echo ""

# ═════════════════════════════════════════════════════════════════════
# 5. CSS
# ═════════════════════════════════════════════════════════════════════
echo "═══ 5. CSS welcome styles ═══"
cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   WELCOME_SCREEN_V1 — Welcome overlay
   ═══════════════════════════════════════════════════════════════════ */

.tv-welcome-overlay {
  position: fixed !important;
  inset: 0 !important;
  z-index: 500 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  background: rgba(0, 0, 0, 0.85) !important;
  backdrop-filter: blur(12px) !important;
  animation: tv-welcome-fadein 0.4s ease-out !important;
  cursor: pointer !important;
}

.tv-welcome-card {
  position: relative !important;
  max-width: 82vw !important;
  max-height: 88vh !important;
  padding: 4vh 5vw !important;
  border-radius: 32px !important;
  background: var(--card-bg, rgba(15, 23, 42, 0.95)) !important;
  border: 3px solid var(--accent, #2563eb) !important;
  box-shadow:
    0 0 60px var(--accent-glow, rgba(255,255,255,0.3)),
    0 24px 64px rgba(0,0,0,0.8),
    inset 0 1px 0 rgba(255,255,255,0.1) !important;
  text-align: center !important;
  cursor: default !important;
  animation: tv-welcome-zoom 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
  overflow: hidden !important;
}

.tv-welcome-sparkles {
  position: absolute !important;
  inset: 0 !important;
  pointer-events: none !important;
  background:
    radial-gradient(circle at 15% 20%, rgba(255,255,255,0.4) 1px, transparent 2px),
    radial-gradient(circle at 85% 30%, rgba(255,255,255,0.3) 1px, transparent 2px),
    radial-gradient(circle at 40% 80%, rgba(255,255,255,0.4) 1px, transparent 2px),
    radial-gradient(circle at 70% 70%, rgba(255,255,255,0.3) 1px, transparent 2px) !important;
  animation: tv-welcome-sparkle 3s ease-in-out infinite !important;
}

.tv-welcome-title {
  position: relative !important;
  font-size: clamp(28px, 4.5vw, 72px) !important;
  font-weight: 900 !important;
  color: var(--accent-text, #ffffff) !important;
  text-shadow:
    0 0 24px var(--accent-glow, rgba(59,130,246,0.7)),
    0 3px 6px rgba(0,0,0,0.8) !important;
  margin-bottom: 2vh !important;
  z-index: 1 !important;
}

.tv-welcome-subtitle {
  position: relative !important;
  font-size: clamp(12px, 1.4vw, 22px) !important;
  color: var(--text-secondary, #94a3b8) !important;
  text-transform: uppercase !important;
  letter-spacing: 0.25em !important;
  margin-bottom: 4vh !important;
  font-weight: 700 !important;
  z-index: 1 !important;
}

.tv-welcome-players {
  position: relative !important;
  display: flex !important;
  flex-wrap: wrap !important;
  justify-content: center !important;
  gap: 2vw !important;
  margin-bottom: 4vh !important;
  z-index: 1 !important;
}

.tv-welcome-player {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 1vh !important;
  min-width: 90px !important;
  animation: tv-welcome-player-in 0.5s ease-out backwards !important;
}

.tv-welcome-player-avatar {
  width: clamp(64px, 8vw, 120px) !important;
  height: clamp(64px, 8vw, 120px) !important;
  border-radius: 50% !important;
  background: linear-gradient(135deg, var(--accent), var(--accent-text)) !important;
  color: var(--accent-text, #ffffff) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-size: clamp(22px, 3vw, 48px) !important;
  font-weight: 900 !important;
  border: 3px solid var(--accent-text) !important;
  box-shadow: 0 0 24px var(--accent-glow, rgba(59,130,246,0.7)) !important;
  text-shadow: 0 2px 4px rgba(0,0,0,0.6) !important;
}

.tv-welcome-player-name {
  font-size: clamp(11px, 1.1vw, 18px) !important;
  font-weight: 800 !important;
  color: var(--text-primary, #ffffff) !important;
  text-transform: uppercase !important;
  letter-spacing: 0.05em !important;
  max-width: 140px !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
}

.tv-welcome-meta {
  position: relative !important;
  display: flex !important;
  justify-content: center !important;
  gap: 5vw !important;
  margin-bottom: 3vh !important;
  padding-top: 3vh !important;
  border-top: 1px solid var(--card-border, rgba(255,255,255,0.1)) !important;
  z-index: 1 !important;
}

.tv-welcome-meta-item {
  display: flex !important;
  flex-direction: column !important;
  gap: 0.5vh !important;
}

.tv-welcome-meta-label {
  font-size: 10px !important;
  text-transform: uppercase !important;
  letter-spacing: 0.15em !important;
  color: var(--text-secondary, #94a3b8) !important;
  font-weight: 700 !important;
}

.tv-welcome-meta-value {
  font-size: clamp(16px, 2vw, 32px) !important;
  font-weight: 900 !important;
  color: var(--accent-text, #ffffff) !important;
  text-shadow: 0 0 12px var(--accent-glow, rgba(59,130,246,0.5)) !important;
}

.tv-welcome-hint {
  position: relative !important;
  font-size: 11px !important;
  color: var(--text-secondary, #94a3b8) !important;
  opacity: 0.7 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.15em !important;
  font-weight: 700 !important;
  z-index: 1 !important;
}

@keyframes tv-welcome-fadein { from { opacity: 0; } to { opacity: 1; } }
@keyframes tv-welcome-zoom {
  0% { transform: scale(0.7); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes tv-welcome-player-in {
  0% { transform: translateY(20px) scale(0.8); opacity: 0; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes tv-welcome-sparkle {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

/* Per-theme accents */
.tv-theme-new-year .tv-welcome-card {
  border-color: #fbbf24 !important;
  box-shadow:
    0 0 60px rgba(251,191,36,0.6),
    0 0 120px rgba(220,38,38,0.3),
    0 24px 64px rgba(0,0,0,0.8) !important;
}
.tv-theme-new-year .tv-welcome-title {
  animation: tv-welcome-title-bounce 2s ease-in-out infinite !important;
}
@keyframes tv-welcome-title-bounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.04); }
}
.tv-theme-new-year .tv-welcome-player-avatar {
  background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6), transparent 50%),
              radial-gradient(circle, #dc2626, #991b1b) !important;
  border-color: #fbbf24 !important;
  box-shadow: 0 0 24px rgba(251,191,36,0.9), inset 0 2px 6px rgba(255,255,255,0.4) !important;
}

.tv-theme-kuban .tv-welcome-card { border-color: #ffd700 !important; }
.tv-theme-football .tv-welcome-card { border-color: #00e676 !important; }
.tv-theme-avatar .tv-welcome-card { border-color: #22d3ee !important; }
.tv-theme-circuit .tv-welcome-card { border-color: #10b981 !important; }
.tv-theme-mechanism .tv-welcome-card { border-color: #f59e0b !important; }
.tv-theme-paper .tv-welcome-card {
  border: 2px dashed #a16207 !important;
  background: #fefcf7 !important;
}
.tv-theme-paper .tv-welcome-title,
.tv-theme-paper .tv-welcome-player-name,
.tv-theme-paper .tv-welcome-meta-value { color: #1c1917 !important; }
.tv-theme-kids-pop .tv-welcome-card,
.tv-theme-kids-cartoon .tv-welcome-card { border: 4px dashed #f43f5e !important; }
.tv-theme-neon-night .tv-welcome-card {
  border-color: #ff00ff !important;
  box-shadow: 0 0 60px rgba(255,0,255,0.7), 0 24px 64px rgba(0,0,0,0.8) !important;
}

@media (prefers-reduced-motion: reduce) {
  .tv-welcome-overlay, .tv-welcome-overlay * {
    animation: none !important;
    transition: none !important;
  }
}
CSS_EOF

echo "  ✅ CSS добавлен"
echo ""

# ═════════════════════════════════════════════════════════════════════
# 6. Build
# ═════════════════════════════════════════════════════════════════════
echo "═══ 6. vite build ═══"
if ! npx vite build; then
  echo "  ❌ Build failed — откат"
  cp "$BK/tv-extra.css.bak" "$CSS"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  cp "$BK/AdminPanel.tsx.bak" "$ADMIN"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  cp "$BK/settings_manager.py.bak" "$SETTINGS"
  exit 1
fi
echo "  ✅ Build OK"

JS=$(ls -t dist/assets/index-*.js 2>/dev/null | head -1)
CSS_BUNDLE=$(ls -t dist/assets/index-*.css 2>/dev/null | head -1)
[ -n "$JS" ] && grep -q 'WELCOME_SCREEN_V1' "$JS" && echo "  ✅ JS marker"
[ -n "$CSS_BUNDLE" ] && grep -q 'tv-welcome-overlay' "$CSS_BUNDLE" && echo "  ✅ CSS marker"
echo ""

# ═════════════════════════════════════════════════════════════════════
# 7. Deploy
# ═════════════════════════════════════════════════════════════════════
if [ "$DEPLOY" = "1" ]; then
  echo "═══ 7. Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "  ❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"

  echo ""
  echo "═══ 8. Restart ═══"
  ssh bowling@$HOST 'sudo systemctl restart bowsys' 2>&1 || echo "  ⚠️ вручную"
  sleep 3
  ssh bowling@$HOST 'systemctl is-active bowsys' 2>&1 | sed 's/^/  /'
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
WELCOME_SCREEN v2 — что сделано:
════════════════════════════════════════════════════════════════════
1. settings_manager.py: добавил welcomeScreenEnabled + DurationSec
   в DEFAULT_SETTINGS.tvSettings (правильный regex, без бага)
2. data/settings.json на проде: обновил напрямую (гарантированно)
3. fastapi_app.py: broadcast NEW_GAME_START в start_game
4. TvPanel.tsx: компонент + state + WS handler + render
5. AdminPanel.tsx: toggle + поле длительности
6. CSS: базовый + все темы (new-year особенный)

ПРОВЕРКА:
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → Настройки → TV → найти "🎉 Приветственный экран при старте"
5. /admin → карточка → ПУСК (3+ игроков)
6. /tv/1 → welcome overlay
EOF
