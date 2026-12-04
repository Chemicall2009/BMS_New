#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
AP="src/modules/Admin/AdminPanel.tsx"
CSS="src/tv-extra.css"

for f in "$TV" "$AP" "$CSS"; do [[ -f "$f" ]] || { echo "no $f"; exit 1; }; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/idle-chars-v2-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src/modules/Admin" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$AP" "$BACKUP/src/modules/Admin/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. TvPanel — IDLE_CHARACTERS + IdleCharacters + render
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. TvPanel ──"

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src

# ─── 1a. IDLE_CHARACTERS — вставить ПЕРЕД `function IdleShow` ───
if 'IDLE_CHARACTERS' not in src:
    m = re.search(r'(// ── Idle show: анимированная заставка|\nfunction IdleShow\()', src)
    if not m:
        print("  [FAIL] IdleShow marker не найден")
        sys.exit(2)
    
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
    src = src[:m.start()] + chars_const + src[m.start():]
    print("  [1a] IDLE_CHARACTERS добавлен перед IdleShow")
else:
    print("  [1a] skip IDLE_CHARACTERS")

# ─── 1b. IdleCharacters — после `function IdleShow` (создать новый блок в конце функции) ───
if 'function IdleCharacters' not in src:
    # Найти `function IdleShow(`, потом его закрывающий `}` через балансировку, но JSX игнорируем
    # Проще: найти `\nfunction IdleShow(` → оттуда `\nfunction ` — то есть следующий `\nfunction` или `\nexport const`
    idle_show_start = src.find('function IdleShow(')
    if idle_show_start < 0:
        print("  [FAIL] function IdleShow не найден")
        sys.exit(3)
    
    # Найти следующий `function` или `const` на уровне модуля (с начала строки без пробелов)
    next_fn = re.search(r'\n(?:function |export const |const |function\s)\s*\w+', src[idle_show_start+20:])
    if next_fn:
        insert_pos = idle_show_start + 20 + next_fn.start() + 1  # после \n
    else:
        insert_pos = len(src)  # в конец
    
    component = '''
// ─── IdleCharacters: персонажи при простое (createPortal → fixed overlay) ───
function IdleCharacters({ lane, activeThemeId, settings }: { lane?: any; activeThemeId?: string; settings?: any }) {
  const [now, setNow] = React.useState(() => Date.now() / 1000);
  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now() / 1000), 1000);
    return () => clearInterval(t);
  }, []);

  const enabled = settings?.tvSettings?.idleCharactersEnabled !== false;
  const delaySec = Number(settings?.tvSettings?.idleCharactersDelaySec ?? 30);
  const intensity = settings?.tvSettings?.idleCharactersIntensity || "normal";

  const lastAction = Number(lane?.last_event_time || lane?.last_activity_at || 0);
  const idleSec = lastAction > 0 ? Math.floor(now - lastAction) : 0;

  const chars = IDLE_CHARACTERS[activeThemeId || "modern-dark"] || IDLE_CHARACTERS["modern-dark"];

  const shouldShow = enabled && idleSec >= delaySec && chars && chars.length > 0 && lane && lane.status === "free";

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
      <div className="tv-idle-char-hint">Нет действий {idleSec}с · ждём игроков</div>
    </div>
  );

  if (typeof document !== "undefined" && document.body) {
    return createPortal(card, document.body);
  }
  return card;
}

'''
    src = src[:insert_pos] + component + src[insert_pos:]
    print("  [1b] IdleCharacters добавлен после IdleShow")
else:
    print("  [1b] skip IdleCharacters")

# ─── 1c. Проверить импорт createPortal ───
if 'createPortal' in src and 'from "react-dom"' not in src and 'from \'react-dom\'' not in src:
    # Добавить импорт
    react_import_match = re.search(r'(import\s+React[^;]*from\s+["\']react["\'];?)', src)
    if react_import_match:
        src = src[:react_import_match.end()] + '\nimport { createPortal } from "react-dom";' + src[react_import_match.end():]
        print("  [1c] import createPortal добавлен")

# ─── 1d. Render в TvPanel main return ───
# Используем тот же подход: найти `<main` и вставить `<IdleCharacters>` как sibling ПОСЛЕ `</main>`,
# но лучше — найти в основном return TvPanel. Поскольку TvPanel — большой компонент,
# найдём его по маркеру `export const TvPanel = (` или `function TvPanel(`.
# Найти ВСЕ `</main>` и взять последний (это в main return).
# Пропускаем, если уже есть.
if '<IdleCharacters' not in src:
    last_main = src.rfind('</main>')
    if last_main > 0:
        insert_pos = last_main + len('</main>')
        # Вставить в конце return (перед закрывающим `)` и `;`)
        # Но проще — после </main> как sibling
        insert = '''

      {/* Idle characters overlay */}
      <IdleCharacters lane={lane} activeThemeId={activeThemeId} settings={settings} />
'''
        src = src[:insert_pos] + insert + src[insert_pos:]
        print("  [1d] <IdleCharacters> вставлен после последнего </main>")
    else:
        print("  [1d] WARN: не нашёл </main> — компонент не рендерится (только функция)")
else:
    print("  [1d] skip render")

if src != orig:
    p.write_text(src)
    print("  [OK] TvPanel.tsx written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 2. AdminPanel — миниатюрки + idle controls
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. AdminPanel ──"

AP="$AP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()
orig = src

# ─── 2a. THEME_PREVIEWS после LANE_THEMES ───
if 'THEME_PREVIEWS' not in src:
    lane_themes_end = re.search(r'const LANE_THEMES\s*=\s*\[[\s\S]*?\]\s*as\s*const;', src)
    if not lane_themes_end:
        print("  [FAIL] LANE_THEMES не найден")
        sys.exit(2)
    
    previews = '''

// ─── Превью для миниатюрок тем (CSS-градиенты + эмодзи) ───
const THEME_PREVIEWS: Record<string, { bg: string; emoji: string }> = {
  "modern-dark":    { bg: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", emoji: "🎳" },
  "classic-wood":   { bg: "linear-gradient(135deg, #2a1b0a 0%, #5a3a1a 100%)", emoji: "🍺" },
  "neon-night":     { bg: "linear-gradient(135deg, #000 0%, #6b21a8 100%)", emoji: "⚡" },
  "minimal-light":  { bg: "linear-gradient(135deg, #f8fafc 0%, #cbd5e1 100%)", emoji: "⚪" },
  "lego-classic":   { bg: "linear-gradient(135deg, #fef08a 0%, #dc2626 100%)", emoji: "🧱" },
  "new-year":       { bg: "linear-gradient(135deg, #0a0e1a 0%, #7dd3fc 100%)", emoji: "🎅" },
  "pro-league":     { bg: "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)", emoji: "🏆" },
  "cosmic":         { bg: "linear-gradient(135deg, #020617 0%, #4c1d95 100%)", emoji: "🚀" },
  "ocean":          { bg: "linear-gradient(135deg, #083344 0%, #22d3ee 100%)", emoji: "🌊" },
  "cyber-neon":     { bg: "linear-gradient(135deg, #050818 0%, #22d3ee 100%)", emoji: "🤖" },
  "royal-gold":     { bg: "linear-gradient(135deg, #0b0805 0%, #fbbf24 100%)", emoji: "👑" },
  "kids-pop":       { bg: "linear-gradient(135deg, #f9a8d4 0%, #fde047 100%)", emoji: "🦄" },
  "matrix-green":   { bg: "linear-gradient(135deg, #000 0%, #16a34a 100%)", emoji: "💊" },
  "cartoon-modern": { bg: "linear-gradient(135deg, #fb923c 0%, #f43f5e 100%)", emoji: "🎭" },
  "kids-cartoon":   { bg: "linear-gradient(135deg, #7dd3fc 0%, #fde047 100%)", emoji: "🐻" },
  "minecraft":      { bg: "linear-gradient(135deg, #4d7c0f 0%, #713f12 100%)", emoji: "⛏️" },
  "handoff":        { bg: "linear-gradient(135deg, #0c7c3f 0%, #fbbf24 100%)", emoji: "⚽" },
  "russia":         { bg: "linear-gradient(135deg, #fff 0%, #0039a6 50%, #d52b1e 100%)", emoji: "🪆" },
  "labubu":         { bg: "linear-gradient(135deg, #fce7f3 0%, #f9a8d4 100%)", emoji: "🧸" },
  "popit":          { bg: "linear-gradient(135deg, #a78bfa 0%, #38bdf8 100%)", emoji: "🫧" },
  "leather":        { bg: "linear-gradient(135deg, #1a120b 0%, #8b5a2b 100%)", emoji: "🥃" },
  "paper":          { bg: "linear-gradient(135deg, #fafaf9 0%, #a8a29e 100%)", emoji: "📜" },
  "circuit":        { bg: "linear-gradient(135deg, #020617 0%, #16a34a 100%)", emoji: "🔌" },
  "mechanism":      { bg: "linear-gradient(135deg, #0b0f14 0%, #a16207 100%)", emoji: "⚙️" },
  "fixies":         { bg: "linear-gradient(135deg, #fffbeb 0%, #f97316 100%)", emoji: "🔧" },
  "military":       { bg: "linear-gradient(135deg, #1c1917 0%, #4d7c0f 100%)", emoji: "🎖️" },
  "kolobok":        { bg: "linear-gradient(135deg, #fef08a 0%, #d97706 100%)", emoji: "🥯" },
  "avatar":         { bg: "linear-gradient(135deg, #0c4a6e 0%, #22d3ee 100%)", emoji: "🌿" },
  "football":       { bg: "linear-gradient(135deg, #0a2810 0%, #00e676 100%)", emoji: "⚽" },
  "kuban":          { bg: "linear-gradient(135deg, #0d3d1f 0%, #ffd700 100%)", emoji: "🌾" },
};
'''
    src = src[:lane_themes_end.end()] + previews + src[lane_themes_end.end():]
    print("  [2a] THEME_PREVIEWS добавлен")
else:
    print("  [2a] skip THEME_PREVIEWS")

# ─── 2b. Заменить старый блок "Тема оформления (19 вариантов)" ───
old_re = re.search(
    r'<div className="space-y-2">\s*'
    r'<label[^>]*>Тема оформления\s*\([^)]*\)</label>\s*'
    r'<div className="grid grid-cols-4 gap-2">\s*'
    r'\{\[[\s\S]*?\]\.map\(\(theme\)\s*=>[\s\S]*?\}\)\}\s*'
    r'</div>\s*</div>',
    src
)

if not old_re:
    print("  [2b] WARN: старый блок тем не найден — пропускаю")
else:
    new_block = '''<div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Тема оформления ({LANE_THEMES.length} вариантов)</label>
              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2">
                {LANE_THEMES.map((theme) => {
                  const p = THEME_PREVIEWS[theme] || { bg: "linear-gradient(135deg, #475569, #1e293b)", emoji: "🎳" };
                  const isActive = settings.tvSettings?.themeId === theme;
                  return (
                    <button
                      key={theme}
                      onClick={() => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, themeId: theme } })}
                      className={cn(
                        "relative aspect-square rounded-lg border-2 overflow-hidden transition-all",
                        isActive ? "border-blue-600 ring-2 ring-blue-200 shadow-md" : "border-slate-200 hover:border-slate-400"
                      )}
                      style={{ background: p.bg }}
                      title={theme.replace(/-/g, " ")}
                    >
                      <span className="absolute inset-0 flex items-center justify-center text-2xl drop-shadow-lg">{p.emoji}</span>
                      <span className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-[7px] font-bold py-0.5 px-1 truncate text-center">
                        {theme.replace(/-/g, " ")}
                      </span>
                      {isActive && (
                        <span className="absolute top-0.5 right-0.5 size-4 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center">✓</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Idle characters — контролы */}
            <div className="border-t border-slate-200 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  🎭 Персонажи при простое
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.tvSettings?.idleCharactersEnabled !== false}
                    onChange={(e) => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, idleCharactersEnabled: e.target.checked } })}
                    className="accent-blue-600 w-4 h-4"
                  />
                  <span className="text-xs font-bold text-slate-700">Вкл</span>
                </label>
              </div>
              <p className="text-[10px] text-slate-500">Появляются, если нет действий N секунд. Каждая тема — свой персонаж.</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Задержка (сек)</label>
                  <input
                    type="number" min={10} max={300} step={5}
                    value={Number(settings.tvSettings?.idleCharactersDelaySec ?? 30)}
                    onChange={(e) => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, idleCharactersDelaySec: Math.max(10, Math.min(300, parseInt(e.target.value) || 30)) } })}
                    className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Интенсивность</label>
                  <select
                    value={settings.tvSettings?.idleCharactersIntensity || "normal"}
                    onChange={(e) => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, idleCharactersIntensity: e.target.value } })}
                    className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm font-bold"
                  >
                    <option value="subtle">Спокойно (40%)</option>
                    <option value="normal">Обычно (75%)</option>
                    <option value="active">Активно (100%)</option>
                  </select>
                </div>
              </div>
            </div>'''
    src = src[:old_re.start()] + new_block + src[old_re.end():]
    print("  [2b] блок тем заменён на миниатюры + idle controls")

if src != orig:
    p.write_text(src)
    print("  [OK] AdminPanel.tsx written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 3. CSS — анимации
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 3. CSS ──"

CSS="$CSS" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["CSS"]); src = p.read_text()

if 'tv-idle-characters' in src:
    print("  [skip] уже есть")
else:
    css = '''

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
'''
    p.write_text(src + css)
    print("  ✅ CSS добавлен")

PY

# ═══════════════════════════════════════════════════════════
# 4. Verification
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  TvPanel IDLE_CHARACTERS:   "; grep -c 'IDLE_CHARACTERS' "$TV" || true
echo -n "  TvPanel IdleCharacters fn: "; grep -c 'function IdleCharacters' "$TV" || true
echo -n "  TvPanel <IdleCharacters>:  "; grep -c '<IdleCharacters' "$TV" || true
echo -n "  TvPanel createPortal:      "; grep -c 'createPortal' "$TV" || true
echo -n "  Admin THEME_PREVIEWS:      "; grep -c 'THEME_PREVIEWS' "$AP" || true
echo -n "  Admin idleCharacters:      "; grep -c 'idleCharactersEnabled' "$AP" || true
echo -n "  CSS tv-idle-characters:    "; grep -c 'tv-idle-characters' "$CSS" || true

# ═══════════════════════════════════════════════════════════
# 5. Build
# ═══════════════════════════════════════════════════════════
echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    echo "  ✓ New hash: $NEW_HASH"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -50 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"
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
