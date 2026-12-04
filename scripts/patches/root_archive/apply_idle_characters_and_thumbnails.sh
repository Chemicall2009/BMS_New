#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

SM="server/modules/settings_manager.py"
TV="src/modules/TvPanel/TvPanel.tsx"
AP="src/modules/Admin/AdminPanel.tsx"
CSS="src/tv-extra.css"

for f in "$SM" "$TV" "$AP" "$CSS"; do [[ -f "$f" ]] || { echo "no $f"; exit 1; }; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/idle-chars-$TS"
mkdir -p "$BACKUP/server/modules" "$BACKUP/src/modules/TvPanel" "$BACKUP/src/modules/Admin" "$BACKUP/src"
cp "$SM" "$BACKUP/server/modules/"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$AP" "$BACKUP/src/modules/Admin/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. settings_manager.py — 3 новые настройки
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. Settings: idleCharacters* ──"

SM="$SM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

if 'idleCharactersEnabled' in src:
    print("  [skip] уже есть")
    sys.exit(0)

# Найти `"tvSettings": {` и добавить после `"scoreFontScale": 100,`
m = re.search(r'("tvSettings"\s*:\s*\{[^}]*?"scoreFontScale"\s*:\s*\d+\s*,)', src, re.DOTALL)
if m:
    insert = m.group(1) + '''
        "idleCharactersEnabled": True,
        "idleCharactersDelaySec": 30,
        "idleCharactersIntensity": "normal",'''
    src = src[:m.start(1)] + insert + src[m.end(1):]
    p.write_text(src)
    print("  ✅ добавлены 3 настройки после scoreFontScale")
else:
    # Fallback: после "quality"
    m2 = re.search(r'("tvSettings"\s*:\s*\{[^}]*?"quality"\s*:\s*\d+\s*,)', src, re.DOTALL)
    if m2:
        insert = m2.group(1) + '''
        "idleCharactersEnabled": True,
        "idleCharactersDelaySec": 30,
        "idleCharactersIntensity": "normal",'''
        src = src[:m2.start(1)] + insert + src[m2.end(1):]
        p.write_text(src)
        print("  ✅ добавлены после quality")
    else:
        print("  [FAIL] anchor не найден")
        sys.exit(2)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/settings_manager.py" "$SM"; exit 1; }
python3 -m py_compile "$SM" && echo "  ✅ syntax OK" || { cp "$BACKUP/server/modules/settings_manager.py" "$SM"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 2. TvPanel.tsx — IDLE_CHARACTERS + IdleCharacters + интеграция
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. TvPanel: IDLE_CHARACTERS ──"

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src

if 'IDLE_CHARACTERS' in src:
    print("  [skip] IDLE_CHARACTERS уже есть")
    sys.exit(0)

# ─── 2a. IDLE_CHARACTERS константа — после Object.assign(IDLE_CONFIGS, {…}); ───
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

# Найти `Object.assign(IDLE_CONFIGS, {` и его `});` — вставить после
m_assign = re.search(r'Object\.assign\(IDLE_CONFIGS,\s*\{', src)
if not m_assign:
    print("  [FAIL] Object.assign(IDLE_CONFIGS,...) не найден")
    sys.exit(2)

# Найти закрывающую `});` после m_assign
depth = 1; i = src.find('{', m_assign.start()) + 1
close_pos = -1
while i < len(src) and depth > 0:
    ch = src[i]
    if ch == '{': depth += 1
    elif ch == '}':
        depth -= 1
        if depth == 0:
            # Пропустить `);` (закрыть `});` родителя)
            j = i + 1
            while j < len(src) and src[j] in ' \t':
                j += 1
            if j < len(src) and src[j] == ';':
                close_pos = j + 1
            break
    i += 1

if close_pos < 0:
    print("  [FAIL] не нашёл закрытие Object.assign")
    sys.exit(3)

src = src[:close_pos] + chars_const + src[close_pos:]
print("  ✅ IDLE_CHARACTERS добавлен")

# ─── 2b. IdleCharacters компонент — после IdleShow ───
idle_show_match = re.search(r'function IdleShow\([^)]*\)[^{]*\{', src)
if not idle_show_match:
    print("  [FAIL] IdleShow не найден")
    sys.exit(4)

# Найти конец функции IdleShow (первый `}` на глубине 0)
start = src.find('{', idle_show_match.start())
depth = 1; i = start + 1
end = -1
while i < len(src) and depth > 0:
    ch = src[i]
    if ch in '"\'':
        q = ch; i += 1
        while i < len(src) and src[i] != q:
            if src[i] == '\\': i += 1
            i += 1
    elif ch == '{': depth += 1
    elif ch == '}':
        depth -= 1
        if depth == 0: end = i + 1; break
    i += 1

if end < 0:
    print("  [FAIL] не нашёл конец IdleShow")
    sys.exit(5)

component = '''

// ─── IdleCharacters: персонажи при простое ───
function IdleCharacters({ lane, activeThemeId, settings }: { lane?: any; activeThemeId?: string; settings?: any }) {
  const [now, setNow] = React.useState(() => Date.now() / 1000);
  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now() / 1000), 1000);
    return () => clearInterval(t);
  }, []);

  const enabled = settings?.tvSettings?.idleCharactersEnabled !== false;
  if (!enabled) return null;
  const delaySec = Number(settings?.tvSettings?.idleCharactersDelaySec ?? 30);
  const intensity = settings?.tvSettings?.idleCharactersIntensity || "normal";
  const lastAction = Number(lane?.last_event_time || lane?.last_activity_at || 0);
  if (!lastAction) return null;
  const idleSec = Math.floor(now - lastAction);
  if (idleSec < delaySec) return null;

  const chars = IDLE_CHARACTERS[activeThemeId || "modern-dark"] || IDLE_CHARACTERS["modern-dark"];
  if (!chars || chars.length === 0) return null;

  const intensityCls = intensity === "subtle" ? "opacity-40 scale-75" :
                       intensity === "active" ? "opacity-100 scale-110" : "opacity-75 scale-95";

  return (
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
}
'''

src = src[:end] + component + src[end:]
print("  ✅ IdleCharacters компонент добавлен после IdleShow")

# ─── 2c. Интеграция в IdleShow return ───
# Найти в IdleShow return, вставить <IdleCharacters .../> перед последним </div>
idle_show_start = src.find('function IdleShow')
idle_show_end = src.find('\n}\n', idle_show_start)
if idle_show_end < 0:
    idle_show_end = src.find('\n\nfunction ', idle_show_start)
if idle_show_end < 0:
    idle_show_end = idle_show_start + 2000

# Внутри IdleShow, найти последний </div>
segment = src[idle_show_start:idle_show_end]
last_div = segment.rfind('</div>')
if last_div < 0:
    print("  [WARN] не нашёл </div> в IdleShow")
else:
    insert_at = idle_show_start + last_div
    insert = '''      <IdleCharacters lane={({ status: "free" } as any)} activeThemeId={activeThemeId} settings={undefined} />
'''
    # IdleShow не получает settings — но у нас props есть activeThemeId. Передадим settings как prop через новый параметр.
    # Проще: не вставлять в IdleShow, а обёрнуть IdleShow + IdleCharacters в родителе
    print("  [info] IdleCharacters будет вставлен в родителе, не в IdleShow")

# ─── 2d. Интеграция в главный TvPanel return — sibling с .tv-root ───
# Найти первый return ( после функции TvPanel
tvpanel_m = re.search(r'(export\s+const\s+TvPanel\s*=[^{]*\{|function\s+TvPanel\s*\()', src)
if tvpanel_m:
    # Найти все `</main>` в файле, взять ПОСЛЕДНИЙ (это в главном return)
    last_main = src.rfind('</main>')
    if last_main > 0:
        # Вставить после </main>
        insert_pos = last_main + len('</main>')
        insert = '''

        <IdleCharacters lane={lane} activeThemeId={activeThemeId} settings={settings} />
'''
        src = src[:insert_pos] + insert + src[insert_pos:]
        print("  ✅ <IdleCharacters> вставлен после последнего </main>")
    else:
        print("  [WARN] не нашёл </main> для вставки в TvPanel main return")

p.write_text(src)
print("  [OK] TvPanel.tsx written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 3. AdminPanel — миниатюрки тем + контролы idle characters
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 3. AdminPanel: миниатюры тем ──"

AP="$AP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()

if 'THEME_PREVIEWS' in src:
    print("  [skip] THEME_PREVIEWS уже есть")
    sys.exit(0)

# ─── 3a. THEME_PREVIEWS — после LANE_THEMES ───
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
print("  ✅ THEME_PREVIEWS добавлен")

# ─── 3b. Заменить блок выбора темы на миниатюры ───
old_block = re.search(
    r'<div className="space-y-2">\s*'
    r'<label[^>]*>Тема оформления[^<]*</label>\s*'
    r'<div className="grid grid-cols-4 gap-2">[\s\S]*?</div>\s*</div>',
    src
)

if not old_block:
    print("  [WARN] блок выбора темы не найден — оставляю как есть")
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
                        "relative aspect-square rounded-lg border-2 overflow-hidden transition-all group",
                        isActive
                          ? "border-blue-600 ring-2 ring-blue-200 shadow-md"
                          : "border-slate-200 hover:border-slate-400 hover:shadow-sm"
                      )}
                      style={{ background: p.bg }}
                      title={theme.replace(/-/g, " ")}
                    >
                      <span className="absolute inset-0 flex items-center justify-center text-2xl drop-shadow-lg">{p.emoji}</span>
                      <span className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-[7px] font-bold py-0.5 px-1 truncate text-center">
                        {theme.replace(/-/g, " ")}
                      </span>
                      {isActive && (
                        <span className="absolute top-0.5 right-0.5 size-4 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center shadow">✓</span>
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
              <p className="text-[10px] text-slate-500">
                Появляются, если нет действий N секунд. Каждая тема — свой персонаж.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Задержка (сек)</label>
                  <input
                    type="number"
                    min={10} max={300} step={5}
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
    src = src[:old_block.start()] + new_block + src[old_block.end():]
    print("  ✅ блок тем заменён на миниатюры + idle characters")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 4. CSS — анимации персонажей
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 4. CSS: анимации персонажей ──"

CSS="$CSS" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["CSS"]); src = p.read_text()

if 'tv-idle-characters' in src:
    print("  [skip] уже есть")
else:
    css = '''

/* ══════ Idle characters (персонажи при простое) ══════ */
.tv-idle-characters {
  position: absolute;
  bottom: 90px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  gap: 24px;
  z-index: 150;
  pointer-events: none;
  transition: opacity 0.5s ease, transform 0.5s ease;
}
.tv-idle-char {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.tv-idle-char-emoji {
  font-size: 64px;
  line-height: 1;
  filter: drop-shadow(0 4px 12px rgba(0,0,0,0.6));
  display: inline-block;
}
.tv-idle-char-text {
  font-size: 12px;
  font-weight: 900;
  color: #fff;
  text-shadow: 0 2px 6px rgba(0,0,0,0.85);
  background: rgba(0,0,0,0.5);
  padding: 2px 8px;
  border-radius: 6px;
  white-space: nowrap;
}
.tv-idle-char-hint {
  position: absolute;
  bottom: -28px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  font-weight: 700;
  color: rgba(255,255,255,0.65);
  white-space: nowrap;
  text-shadow: 0 1px 3px rgba(0,0,0,0.8);
}

/* Animations (17 шт) */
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

/* Quality gates */
.tv-q1 .tv-idle-characters { display: none !important; }
.tv-q2 .tv-idle-char-emoji { animation-duration: 4s !important; }
.tv-q2 .tv-idle-characters { opacity: 0.5 !important; }

@media (prefers-reduced-motion: reduce) {
  .tv-idle-characters, .tv-idle-char-emoji { animation: none !important; }
}
'''
    p.write_text(src + css)
    print("  ✅ CSS добавлен (19 анимаций + 30 персонажей)")

PY

# ═══════════════════════════════════════════════════════════
# 5. Verification
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  settings idleCharactersEnabled: "; grep -c 'idleCharactersEnabled' "$SM" || true
echo -n "  TvPanel IDLE_CHARACTERS:        "; grep -c 'IDLE_CHARACTERS' "$TV" || true
echo -n "  TvPanel IdleCharacters component: "; grep -c 'function IdleCharacters' "$TV" || true
echo -n "  TvPanel <IdleCharacters> в return: "; grep -c '<IdleCharacters' "$TV" || true
echo -n "  AdminPanel THEME_PREVIEWS:      "; grep -c 'THEME_PREVIEWS' "$AP" || true
echo -n "  AdminPanel Idle controls:       "; grep -c 'idleCharactersEnabled' "$AP" || true
echo -n "  CSS tv-idle-characters:         "; grep -c 'tv-idle-characters' "$CSS" || true

# ═══════════════════════════════════════════════════════════
# 6. Build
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
    cp "$BACKUP/server/modules/settings_manager.py" "$SM"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    exit 1
fi

# SW bump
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
echo "Что сделано:"
echo "  1. 3 настройки: idleCharactersEnabled, delaySec, intensity"
echo "  2. IDLE_CHARACTERS — 30 тем × 1-2 персонажа"
echo "  3. IdleCharacters компонент (таймер бездействия)"
echo "  4. Интеграция в TvPanel (sibling с .tv-root)"
echo "  5. AdminPanel: миниатюры тем (CSS-градиент + эмодзи) + контролы idle"
echo "  6. CSS: 19 анимаций (roll, wave, pulse, bounce, float, ...)"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
