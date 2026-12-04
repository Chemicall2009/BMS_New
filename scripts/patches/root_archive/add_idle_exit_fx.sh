#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/idle-exit-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

# ─── 1. Заменить IdleCharacters с exit-анимацией ───
TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

# Найти function IdleCharacters и заменить целиком
pattern = re.compile(
    r'// ─── IdleCharacters: персонажи при простое[^{]*\nfunction IdleCharacters\([^)]*\)\s*\{[\s\S]*?\n\}\n',
    re.DOTALL
)
m = pattern.search(src)
if not m:
    print("  [FAIL] function IdleCharacters не найден")
    sys.exit(2)

new_fn = '''// ─── IdleCharacters: персонажи при простое (createPortal, exit-FX) ───
function IdleCharacters({ lane, activeThemeId, settings }: { lane?: any; activeThemeId?: string; settings?: any }) {
  const [now, setNow] = React.useState(() => Date.now() / 1000);
  const [dismissing, setDismissing] = React.useState(false);
  const [mountKey, setMountKey] = React.useState(0);
  const prevShouldShow = React.useRef(false);

  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now() / 1000), 1000);
    return () => clearInterval(t);
  }, []);

  const enabled = settings?.tvSettings?.idleCharactersEnabled !== false;
  const delaySec = Number(settings?.tvSettings?.idleCharactersDelaySec ?? 30);
  const intensity = settings?.tvSettings?.idleCharactersIntensity || "normal";

  const _lastRaw = Number(lane?.last_event_time || lane?.last_activity_at || 0);
  const lastAction = _lastRaw > 0 ? _lastRaw : (now - delaySec - 1);
  const idleSec = Math.max(0, Math.floor(now - lastAction));

  const chars = IDLE_CHARACTERS[activeThemeId || "modern-dark"] || IDLE_CHARACTERS["modern-dark"];
  const statusOk = lane && (lane.status === "free" || lane.status === "busy" || lane.status === "time_expired");
  const noActiveShot = !lane?._shot_processing && !lane?._shot_now_processing;
  const shouldShow = enabled && idleSec >= delaySec && chars && chars.length > 0 && statusOk && noActiveShot;

  // ─── Exit-FX: при переходе true → false играем «взрыв» 600 мс ───
  React.useEffect(() => {
    if (prevShouldShow.current && !shouldShow) {
      setDismissing(true);
      const t = setTimeout(() => {
        setDismissing(false);
        setMountKey(k => k + 1);  // при следующем показе — новая анимация появления
      }, 600);
      return () => clearTimeout(t);
    }
    prevShouldShow.current = shouldShow;
  }, [shouldShow]);

  if (!shouldShow && !dismissing) return null;

  const intensityCls = intensity === "subtle" ? "opacity-40 scale-75" :
                       intensity === "active" ? "opacity-100 scale-110" : "opacity-75 scale-95";

  const card = (
    <div key={mountKey} className={`tv-idle-characters ${intensityCls} ${dismissing ? "tv-idle-characters--dismissing" : "tv-idle-characters--appearing"}`} aria-hidden="true">
      {/* Flash взрыв */}
      <div className="tv-idle-char-flash" />
      {/* Волна */}
      <div className="tv-idle-char-wave-ring" />
      {/* Частицы при dismiss */}
      {dismissing && Array.from({ length: 8 }).map((_, i) => (
        <span key={`p-${i}`} className="tv-idle-char-particle" style={{
          left: `${50 + Math.cos(i * Math.PI / 4) * 30}%`,
          top: `${50 + Math.sin(i * Math.PI / 4) * 30}%`,
          animationDelay: `${i * 0.04}s`,
        }}>✨</span>
      ))}
      {chars.map((c, i) => (
        <div key={i} className={`tv-idle-char tv-idle-char--anim-${c.anim}`} style={{ animationDelay: `${i * 0.4}s` }}>
          <span className="tv-idle-char-emoji">{c.emoji}</span>
          {c.text && <span className="tv-idle-char-text">{c.text}</span>}
        </div>
      ))}
      <div className="tv-idle-char-hint">
        {dismissing ? "🎳 Бросок!" : `Нет действий ${idleSec}с · ${lane?.status === "free" ? "ждём игроков" : "ждём бросок"}`}
      </div>
    </div>
  );

  if (typeof document !== "undefined" && document.body) {
    return createPortal(card, document.body);
  }
  return card;
}
'''

src = src[:m.start()] + new_fn + src[m.end():]
p.write_text(src)
print("  ✅ IdleCharacters с exit-FX переписан")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

# ─── 2. CSS: exit-FX + появление ───
echo ""
echo "── 2. CSS exit-FX ──"

CSS="$CSS" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["CSS"]); src = p.read_text()

if 'tv-idle-characters--dismissing' in src:
    print("  [skip] exit-FX уже есть")
else:
    css = '''

/* ══════ Idle characters: exit-FX при броске ══════ */

/* Базовый контейнер: relative для эффектов */
.tv-idle-characters {
  position: fixed;
  bottom: 110px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  gap: 28px;
  z-index: 150;
  pointer-events: none;
  isolation: isolate;
}

/* ─── Появление ─── */
.tv-idle-characters--appearing {
  animation: tv-idle-appear 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
@keyframes tv-idle-appear {
  0% { opacity: 0; transform: translateX(-50%) translateY(30px) scale(0.6); }
  100% { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
}

/* ─── Исчезновение при броске (взрыв) ─── */
.tv-idle-characters--dismissing {
  animation: tv-idle-dismiss 0.6s cubic-bezier(0.55, 0, 1, 0.45) both;
}
@keyframes tv-idle-dismiss {
  0%   { opacity: 1; transform: translateX(-50%) scale(1) rotate(0); }
  30%  { opacity: 1; transform: translateX(-50%) scale(1.15) rotate(-3deg); filter: brightness(1.8); }
  100% { opacity: 0; transform: translateX(-50%) scale(0.3) rotate(15deg); filter: brightness(2.5) blur(8px); }
}

/* Персонажи внутри — разлетаются */
.tv-idle-characters--dismissing .tv-idle-char {
  animation: tv-idle-char-scatter 0.6s ease-out both;
}
.tv-idle-characters--dismissing .tv-idle-char:nth-child(1) { --dx: -80px; --dy: -120px; --rot: -180deg; }
.tv-idle-characters--dismissing .tv-idle-char:nth-child(2) { --dx: 80px;  --dy: -120px; --rot: 180deg; }
.tv-idle-characters--dismissing .tv-idle-char:nth-child(3) { --dx: -60px; --dy: 80px;   --rot: -120deg; }
.tv-idle-characters--dismissing .tv-idle-char:nth-child(4) { --dx: 60px;  --dy: 80px;   --rot: 120deg; }
@keyframes tv-idle-char-scatter {
  0%   { transform: translate(0, 0) rotate(0); opacity: 1; }
  40%  { transform: translate(calc(var(--dx, 0) * 0.4), calc(var(--dy, 0) * 0.4)) rotate(calc(var(--rot, 0) * 0.4)); opacity: 1; filter: brightness(1.5); }
  100% { transform: translate(var(--dx, 0), var(--dy, 0)) rotate(var(--rot, 0)) scale(0.2); opacity: 0; }
}

/* ─── Flash взрыв (белая вспышка) ─── */
.tv-idle-char-flash {
  position: absolute;
  top: 50%; left: 50%;
  width: 10px; height: 10px;
  margin: -5px 0 0 -5px;
  border-radius: 50%;
  background: radial-gradient(circle, #fff 0%, rgba(255,200,0,0.8) 30%, transparent 70%);
  opacity: 0;
  pointer-events: none;
  z-index: 160;
}
.tv-idle-characters--dismissing .tv-idle-char-flash {
  animation: tv-idle-flash 0.5s ease-out both;
}
@keyframes tv-idle-flash {
  0%   { opacity: 0; width: 10px; height: 10px; margin: -5px 0 0 -5px; }
  20%  { opacity: 1; width: 400px; height: 400px; margin: -200px 0 0 -200px; }
  100% { opacity: 0; width: 600px; height: 600px; margin: -300px 0 0 -300px; }
}

/* ─── Wave ring (кольцо-ударная волна) ─── */
.tv-idle-char-wave-ring {
  position: absolute;
  top: 50%; left: 50%;
  width: 20px; height: 20px;
  margin: -10px 0 0 -10px;
  border-radius: 50%;
  border: 3px solid rgba(255, 200, 0, 0.9);
  box-shadow: 0 0 20px rgba(255, 200, 0, 0.8), inset 0 0 20px rgba(255, 200, 0, 0.4);
  opacity: 0;
  pointer-events: none;
  z-index: 159;
}
.tv-idle-characters--dismissing .tv-idle-char-wave-ring {
  animation: tv-idle-wave 0.7s ease-out both;
}
@keyframes tv-idle-wave {
  0%   { opacity: 1; width: 20px; height: 20px; margin: -10px 0 0 -10px; border-width: 4px; }
  100% { opacity: 0; width: 500px; height: 500px; margin: -250px 0 0 -250px; border-width: 1px; }
}

/* ─── Частицы (✨) при dismiss ─── */
.tv-idle-char-particle {
  position: absolute;
  font-size: 28px;
  line-height: 1;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, -50%);
  z-index: 158;
  filter: drop-shadow(0 0 8px rgba(255, 200, 0, 0.9));
}
.tv-idle-characters--dismissing .tv-idle-char-particle {
  animation: tv-idle-particle 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
@keyframes tv-idle-particle {
  0%   { opacity: 0; transform: translate(-50%, -50%) scale(0); }
  20%  { opacity: 1; transform: translate(-50%, -50%) scale(1.4); }
  100% { opacity: 0; transform: translate(-50%, -200%) scale(0.3) rotate(360deg); }
}

/* ─── Вспышка экрана при броске (опционально — через :has) ─── */
body:has(.tv-idle-characters--dismissing)::after {
  content: "";
  position: fixed; inset: 0;
  background: radial-gradient(circle at 50% 70%, rgba(255,200,0,0.15) 0%, transparent 60%);
  pointer-events: none;
  z-index: 140;
  animation: tv-idle-screen-flash 0.4s ease-out both;
}
@keyframes tv-idle-screen-flash {
  0%   { opacity: 0; }
  20%  { opacity: 1; }
  100% { opacity: 0; }
}

/* ─── Quality gates ─── */
.tv-q1 .tv-idle-characters--dismissing { animation: none !important; opacity: 0 !important; }
.tv-q1 .tv-idle-char-flash, .tv-q1 .tv-idle-char-wave-ring, .tv-q1 .tv-idle-char-particle { display: none !important; }

@media (prefers-reduced-motion: reduce) {
  .tv-idle-characters--dismissing,
  .tv-idle-characters--dismissing .tv-idle-char,
  .tv-idle-characters--dismissing .tv-idle-char-flash,
  .tv-idle-characters--dismissing .tv-idle-char-wave-ring,
  .tv-idle-characters--dismissing .tv-idle-char-particle {
    animation: none !important;
    opacity: 0 !important;
  }
}
'''
    p.write_text(src + css)
    print("  ✅ CSS exit-FX добавлен")
PY

# ─── 3. Verification + Build ───
echo ""
echo "── Verification ──"
echo -n "  dismissing state:        "; grep -c 'dismissing' "$TV" || true
echo -n "  mountKey:                "; grep -c 'mountKey' "$TV" || true
echo -n "  prevShouldShow:          "; grep -c 'prevShouldShow' "$TV" || true
echo -n "  CSS --dismissing:        "; grep -c 'tv-idle-characters--dismissing' "$CSS" || true
echo -n "  CSS flash/wave/particle: "; grep -cE 'tv-idle-(char-flash|char-wave-ring|char-particle)' "$CSS" || true

echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    echo "  ✓ New hash: $NEW_HASH"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    exit 1
fi

python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
