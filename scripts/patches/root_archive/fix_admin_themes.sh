#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

AP="src/modules/Admin/AdminPanel.tsx"

# ─── 0. Восстановить AdminPanel из бэкапа v2 ───
LATEST=$(ls -dt _patch_backups/idle-chars-v2-*/ 2>/dev/null | head -1)
if [[ -d "$LATEST" ]]; then
    cp "$LATEST/src/modules/Admin/AdminPanel.tsx" "$AP"
    echo "✓ Restored AdminPanel from $LATEST"
else
    echo "❌ backup не найден — попробуй git checkout -- $AP"
    exit 1
fi

# ─── Проверка чистоты ───
if grep -q 'THEME_PREVIEWS' "$AP"; then
    echo "❌ AdminPanel уже содержит THEME_PREVIEWS"
    exit 1
fi
echo "✓ AdminPanel чистый"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/themes-admin-$TS"
mkdir -p "$BACKUP/src/modules/Admin"
cp "$AP" "$BACKUP/src/modules/Admin/"
echo "Backup → $BACKUP"

# ─── 1. Добавить THEME_PREVIEWS после LANE_THEMES ───
echo ""
echo "── 1. THEME_PREVIEWS ──"

AP="$AP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()

# Найти `const LANE_THEMES = [...] as const;`
m = re.search(r'const LANE_THEMES\s*=\s*\[[\s\S]*?\]\s*as\s*const;', src)
if not m:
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
src = src[:m.end()] + previews + src[m.end():]
p.write_text(src)
print("  ✅ THEME_PREVIEWS добавлен")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"; exit 1; }

# ─── 2. Заменить блок тем через БАЛАНСИРОВКУ <div> ───
echo ""
echo "── 2. Замена блока тем (балансировка) ──"

AP="$AP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()
orig = src

# 1. Найти `<label ...>Тема оформления (...)` — уникальный маркер
m_label = re.search(r'<label[^>]*>\s*Тема оформления[^<]*</label>', src)
if not m_label:
    print("  [FAIL] label 'Тема оформления' не найден")
    sys.exit(2)
print(f"  [1] label найден на позиции {m_label.start()}")

# 2. Найти `<div className="space-y-2">` ПЕРЕД label (родитель)
parent_start = src.rfind('<div className="space-y-2">', 0, m_label.start())
if parent_start < 0:
    # Попробуем более гибкий поиск
    parent_start = src.rfind('<div className="space-y-2">', 0, m_label.start())
    if parent_start < 0:
        print("  [FAIL] родительский <div className='space-y-2'> не найден")
        sys.exit(3)
print(f"  [2] родитель <div className='space-y-2'> на позиции {parent_start}")

# 3. Балансировка <div>/</div> от parent_start
depth = 0
i = parent_start
end = -1
while i < len(src):
    if src[i:i+4] == '<div' and (i+4 >= len(src) or src[i+4] in ' >\n\t'):
        depth += 1
        i += 4
    elif src[i:i+6] == '</div>':
        depth -= 1
        if depth == 0:
            end = i + 6
            break
        i += 6
    else:
        i += 1

if end < 0:
    print("  [FAIL] не нашли закрывающий </div>")
    sys.exit(4)
print(f"  [3] блок: {parent_start}..{end} (длина {end - parent_start})")

old_block = src[parent_start:end]

# 4. Проверить, что старый блок содержит "grid-cols-4" (старые кнопки)
if 'grid-cols-4' not in old_block:
    print(f"  [WARN] в блоке нет grid-cols-4 — блок уже другой?")
    print(f"  [INFO] первые 200 символов: {old_block[:200]}")

# 5. Новый блок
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

src = src[:parent_start] + new_block + src[end:]
print("  [4] блок заменён (балансировка прошла)")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"; exit 1; }

# ─── Проверка ───
echo ""
echo "── Verification ──"
echo -n "  THEME_PREVIEWS:        "; grep -c 'THEME_PREVIEWS' "$AP" || true
echo -n "  idleCharactersEnabled: "; grep -c 'idleCharactersEnabled' "$AP" || true
echo -n "  grid-cols-6:           "; grep -c 'grid-cols-6' "$AP" || true
echo -n "  LANE_THEMES.map:       "; grep -c 'LANE_THEMES.map' "$AP" || true
echo -n "  Строк:                 "; wc -l < "$AP"

# ─── Build ───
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
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"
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
