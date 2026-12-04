#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/idle-v3-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src

# ═══════════════════════════════════════════════════════════
# 1. Проверка что уже есть
# ═══════════════════════════════════════════════════════════
has_chars = 'IDLE_CHARACTERS' in src
has_fn = 'function IdleCharacters' in src
has_render = '<IdleCharacters' in src
has_portal = 'createPortal' in src

print(f"  до: chars={has_chars}, fn={has_fn}, render={has_render}, portal={has_portal}")

# ═══════════════════════════════════════════════════════════
# 2. createPortal import
# ═══════════════════════════════════════════════════════════
if not has_portal:
    # Найти `import React` и добавить после
    m = re.search(r'(import\s+React[^;]*from\s+["\']react["\'];?)', src)
    if m:
        src = src[:m.end()] + '\nimport { createPortal } from "react-dom";' + src[m.end():]
        print("  [1] import createPortal добавлен")

# ═══════════════════════════════════════════════════════════
# 3. IDLE_CHARACTERS константа
# ═══════════════════════════════════════════════════════════
if not has_chars:
    chars_const = '''
// ─── Idle characters: персонажи при простое (30 тем) ───
const IDLE_CHARACTERS: Record<string, { emoji: string; anim: string; text: string }[]> = {
  "modern-dark":   [{ emoji: "🎳", anim: "roll", text: "Ждём игрока" }, { emoji: "👤", anim: "wave", text: "" }],
  "classic-wood":  [{ emoji: "🍺", anim: "sway", text: "По пиву?" }, { emoji: "🎳", anim: "roll", text: "" }],
  "neon-night":    [{ emoji: "⚡", anim: "pulse", text: "ZOOM" }, { emoji: "🎸", anim: "shake", text: "" }],
  "minimal-light": [{ emoji: "⚪", anim: "pulse", text: "" }],
  "lego-classic":  [{ emoji: "🧱", anim: "bounce", text: "BUILD!" }, { emoji: "🧑", anim: "wave", text: "" }],
  "new-year":      [{ emoji: "🎅", anim: "walk", text: "Хо-хо!" }, { emoji: "🦌", anim: "walk", text: "" }],
  "pro-league":    [{ emoji: "🏆", anim: "pulse", text: "PRO" }],
  "cosmic":        [{ emoji: "🚀", anim: "float", text: "..." }, { emoji: "👽", anim: "bob", text: "Привет" }],
  "ocean":         [{ emoji: "🐠", anim: "swim", text: "" }, { emoji: "🐙", anim: "wave", text: "" }],
  "cyber-neon":    [{ emoji: "🤖", anim: "pulse", text: "SYSTEM" }, { emoji: "⚡", anim: "flash", text: "" }],
  "royal-gold":    [{ emoji: "👑", anim: "pulse", text: "Ждём-с" }, { emoji: "💰", anim: "fall", text: "" }],
  "kids-pop":      [{ emoji: "🦄", anim: "bounce", text: "Ура!" }, { emoji: "🌈", anim: "pulse", text: "" }],
  "matrix-green":  [{ emoji: "💊", anim: "pulse", text: "Wake up" }, { emoji: "🟢", anim: "fall", text: "" }],
  "cartoon-modern":[{ emoji: "🎭", anim: "wobble", text: "Хм" }, { emoji: "😎", anim: "wave", text: "Hey" }],
  "kids-cartoon":  [{ emoji: "🐻", anim: "walk", text: "Мишка" }, { emoji: "🦁", anim: "roar", text: "" }],
  "minecraft":     [{ emoji: "⛏️", anim: "mine", text: "Dig" }, { emoji: "💎", anim: "pulse", text: "" }],
  "handoff":       [{ emoji: "⚽", anim: "roll", text: "Goal!" }, { emoji: "🏃", anim: "run", text: "" }],
  "russia":        [{ emoji: "🪆", anim: "wobble", text: "Ждём" }, { emoji: "❄️", anim: "fall", text: "" }],
  "labubu":        [{ emoji: "🧸", anim: "bounce", text: "Come on" }, { emoji: "💖", anim: "pulse", text: "" }],
  "popit":         [{ emoji: "🫧", anim: "float", text: "Pop!" }, { emoji: "🎈", anim: "float", text: "" }],
  "leather":       [{ emoji: "🥃", anim: "sway", text: "Relax" }, { emoji: "🚬", anim: "smoke", text: "" }],
  "paper":         [{ emoji: "📜", anim: "pulse", text: "..." }, { emoji: "✒️", anim: "write", text: "" }],
  "circuit":       [{ emoji: "🔌", anim: "flash", text: "OK" }, { emoji: "⚡", anim: "pulse", text: "" }],
  "mechanism":     [{ emoji: "⚙️", anim: "spin", text: "" }, { emoji: "🔩", anim: "spin", text: "" }],
  "fixies":        [{ emoji: "🔧", anim: "wobble", text: "Починим" }, { emoji: "🛠️", anim: "shake", text: "" }],
  "military":      [{ emoji: "🎖️", anim: "pulse", text: "Ждём" }, { emoji: "🪖", anim: "pulse", text: "" }],
  "kolobok":       [{ emoji: "🥯", anim: "roll", text: "Катится" }],
  "avatar":        [{ emoji: "🌿", anim: "glow", text: "..." }, { emoji: "💫", anim: "pulse", text: "" }],
  "football":      [{ emoji: "⚽", anim: "roll", text: "Гол?" }, { emoji: "🥅", anim: "pulse", text: "" }],
  "kuban":         [{ emoji: "🌾", anim: "sway", text: "Кубань" }, { emoji: "☀️", anim: "pulse", text: "" }],
};

'''
    # Вставить перед `// ── Idle show:` или перед `function IdleShow(`
    marker = re.search(r'(// ── Idle show: анимированная|function IdleShow\()', src)
    if marker:
        src = src[:marker.start()] + chars_const + src[marker.start():]
        print("  [2] IDLE_CHARACTERS вставлен перед IdleShow")
    else:
        print("  [FAIL] marker IdleShow не найден")
        sys.exit(2)

# ═══════════════════════════════════════════════════════════
# 4. function IdleCharacters — в КОНЕЦ файла
# ═══════════════════════════════════════════════════════════
if not has_fn:
    component = '''

// ─── IdleCharacters: персонажи при простое (createPortal) ───
function IdleCharacters({ lane, activeThemeId, settings }: { lane?: any; activeThemeId?: string; settings?: any }) {
  const [now, setNow] = React.useState(() => Date.now() / 1000);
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

  if (!shouldShow) return null;

  const intensityCls = intensity === "subtle" ? "opacity-40 scale-75" :
                       intensity === "active" ? "opacity-100 scale-110" : "opacity-75 scale-95";

  const card = (
    <div className={`tv-idle-characters ${intensityCls}`} aria-hidden="true">
      {chars.map((c, i) => (
        <div key={i} className={`tv-idle-char tv-idle-char--anim-${c.anim}`} style={{ animationDelay: `${i * 0.4}s` }}>
          <span className="tv-idle-char-emoji">{c.emoji}</span>
          {c.text && <span className="tv-idle-char-text">{c.text}</span>}
        </div>
      ))}
      <div className="tv-idle-char-hint">Нет действий {idleSec}с · {lane?.status === "free" ? "ждём игроков" : "ждём бросок"}</div>
    </div>
  );

  if (typeof document !== "undefined" && document.body) {
    return createPortal(card, document.body);
  }
  return card;
}
'''
    # В конец файла
    src = src.rstrip() + '\n' + component + '\n'
    print("  [3] function IdleCharacters вставлен в конец файла")

# ═══════════════════════════════════════════════════════════
# 5. <IdleCharacters> — перед </main>
# ═══════════════════════════════════════════════════════════
if not has_render:
    # Найти единственный </main>
    main_close = src.find('</main>')
    if main_close < 0:
        print("  [FAIL] </main> не найден")
        sys.exit(3)
    
    render = '''
        {/* Idle characters overlay */}
        <IdleCharacters lane={lane} activeThemeId={activeThemeId} settings={settings} />
'''
    src = src[:main_close] + render + src[main_close:]
    print(f"  [4] <IdleCharacters> вставлен перед </main> (позиция {main_close})")
else:
    print("  [4] skip — <IdleCharacters> уже есть")

p.write_text(src)
print(f"  [OK] TvPanel.tsx written ({len(orig)} → {len(src)} bytes)")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 6. CSS — если нет
# ═══════════════════════════════════════════════════════════
if ! grep -q 'tv-idle-characters' "$CSS"; then
    cat >> "$CSS" <<'CSSEOF'

/* ══════ Idle characters ══════ */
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
}
.tv-idle-char { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.tv-idle-char-emoji { font-size: 72px; line-height: 1; filter: drop-shadow(0 4px 14px rgba(0,0,0,0.6)); display: inline-block; }
.tv-idle-char-text {
  font-size: 13px; font-weight: 900; color: #fff;
  text-shadow: 0 2px 6px rgba(0,0,0,0.85);
  background: rgba(0,0,0,0.55); padding: 2px 10px; border-radius: 6px; white-space: nowrap;
}
.tv-idle-char-hint {
  position: absolute; bottom: -32px; left: 50%; transform: translateX(-50%);
  font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.7);
  white-space: nowrap; text-shadow: 0 1px 3px rgba(0,0,0,0.8);
}

@keyframes tv-char-roll { 0% { transform: translateX(-120px) rotate(0); } 100% { transform: translateX(120px) rotate(720deg); } }
@keyframes tv-char-run { 0%,100% { transform: translateX(-15px); } 50% { transform: translateX(15px); } }
@keyframes tv-char-wave { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-15deg); } 75% { transform: rotate(15deg); } }
@keyframes tv-char-pulse { 0%,100% { transform: scale(1); opacity: 0.7; } 50% { transform: scale(1.15); opacity: 1; } }
@keyframes tv-char-bounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-24px); } }
@keyframes tv-char-float { 0%,100% { transform: translateY(0) rotate(-5deg); } 50% { transform: translateY(-18px) rotate(5deg); } }
@keyframes tv-char-walk { 0%,100% { transform: translateX(-18px) rotate(-3deg); } 50% { transform: translateX(18px) rotate(3deg); } }
@keyframes tv-char-sway { 0%,100% { transform: rotate(-10deg); } 50% { transform: rotate(10deg); } }
@keyframes tv-char-wobble { 0%,100% { transform: rotate(-6deg) scale(1); } 50% { transform: rotate(6deg) scale(1.08); } }
@keyframes tv-char-fall { 0% { transform: translateY(-60px) rotate(0); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(30px) rotate(360deg); opacity: 0.5; } }
@keyframes tv-char-spin { from { transform: rotate(0); } to { transform: rotate(360deg); } }
@keyframes tv-char-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
@keyframes tv-char-flash { 0%,100% { opacity: 1; filter: brightness(1); } 50% { opacity: 0.4; filter: brightness(2); } }
@keyframes tv-char-swim { 0%,100% { transform: translateX(-40px) scaleX(1); } 50% { transform: translateX(40px) scaleX(-1); } }
@keyframes tv-char-glow { 0%,100% { filter: drop-shadow(0 0 8px #22d3ee); } 50% { filter: drop-shadow(0 0 24px #22d3ee); } }
@keyframes tv-char-mine { 0%,100% { transform: rotate(-25deg); } 50% { transform: rotate(25deg); } }
@keyframes tv-char-write { 0%,100% { transform: translate(-6px, -6px) rotate(-12deg); } 50% { transform: translate(6px, 6px) rotate(12deg); } }
@keyframes tv-char-smoke { 0% { opacity: 0.6; transform: translateY(0) scale(1); } 100% { opacity: 0; transform: translateY(-40px) scale(1.6); } }
@keyframes tv-char-roar { 0%,100% { transform: scale(1); } 50% { transform: scale(1.35); } }

.tv-idle-char--anim-roll .tv-idle-char-emoji { animation: tv-char-roll 3s ease-in-out infinite; }
.tv-idle-char--anim-run .tv-idle-char-emoji { animation: tv-char-run 0.6s ease-in-out infinite; }
.tv-idle-char--anim-wave .tv-idle-char-emoji { animation: tv-char-wave 1.5s ease-in-out infinite; }
.tv-idle-char--anim-pulse .tv-idle-char-emoji { animation: tv-char-pulse 2s ease-in-out infinite; }
.tv-idle-char--anim-bounce .tv-idle-char-emoji { animation: tv-char-bounce 1.2s ease-in-out infinite; }
.tv-idle-char--anim-float .tv-idle-char-emoji { animation: tv-char-float 3s ease-in-out infinite; }
.tv-idle-char--anim-walk .tv-idle-char-emoji { animation: tv-char-walk 2s ease-in-out infinite; }
.tv-idle-char--anim-sway .tv-idle-char-emoji { animation: tv-char-sway 2s ease-in-out infinite; }
.tv-idle-char--anim-wobble .tv-idle-char-emoji { animation: tv-char-wobble 1.8s ease-in-out infinite; }
.tv-idle-char--anim-fall .tv-idle-char-emoji { animation: tv-char-fall 3s ease-in infinite; }
.tv-idle-char--anim-spin .tv-idle-char-emoji { animation: tv-char-spin 4s linear infinite; }
.tv-idle-char--anim-shake .tv-idle-char-emoji { animation: tv-char-shake 0.4s ease-in-out infinite; }
.tv-idle-char--anim-flash .tv-idle-char-emoji { animation: tv-char-flash 1s ease-in-out infinite; }
.tv-idle-char--anim-swim .tv-idle-char-emoji { animation: tv-char-swim 3s ease-in-out infinite; }
.tv-idle-char--anim-glow .tv-idle-char-emoji { animation: tv-char-glow 2s ease-in-out infinite; }
.tv-idle-char--anim-mine .tv-idle-char-emoji { animation: tv-char-mine 1s ease-in-out infinite; }
.tv-idle-char--anim-write .tv-idle-char-emoji { animation: tv-char-write 1.5s ease-in-out infinite; }
.tv-idle-char--anim-smoke .tv-idle-char-emoji { animation: tv-char-smoke 3s ease-out infinite; }
.tv-idle-char--anim-roar .tv-idle-char-emoji { animation: tv-char-roar 1.5s ease-in-out infinite; }
.tv-idle-char--anim-bob .tv-idle-char-emoji { animation: tv-char-float 2s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .tv-idle-characters, .tv-idle-char-emoji { animation: none !important; }
}
CSSEOF
    echo "  [5] CSS добавлен"
else
    echo "  [5] skip — CSS уже есть"
fi

# ═══════════════════════════════════════════════════════════
# 7. Verification + Build
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  IDLE_CHARACTERS:      "; grep -c 'IDLE_CHARACTERS' "$TV" || true
echo -n "  function IdleChars:   "; grep -c 'function IdleCharacters' "$TV" || true
echo -n "  <IdleCharacters>:     "; grep -c '<IdleCharacters' "$TV" || true
echo -n "  createPortal:         "; grep -c 'createPortal' "$TV" || true
echo -n "  CSS tv-idle-char:     "; grep -c 'tv-idle-characters' "$CSS" || true
echo -n "  Строк TvPanel:        "; wc -l < "$TV"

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
