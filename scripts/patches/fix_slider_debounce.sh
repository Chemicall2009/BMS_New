#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

AP="src/modules/Admin/AdminPanel.tsx"
[[ -f "$AP" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/slider-debounce-$TS"
mkdir -p "$BACKUP/src/modules/Admin"
cp "$AP" "$BACKUP/src/modules/Admin/"
echo "Backup → $BACKUP"

AP="$AP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()

if 'debouncedUpdateSettings' in src and 'scoreFontScaleDebounced' in src:
    print("  [skip] debounce уже есть")
    sys.exit(0)

# ── 1. Добавить debounce-компонент (InlineScoreFontSlider) ──
# Найти AdminPanel компонент (для вставки useCallback/useRef или отдельного компонента)

# Проще: вставить отдельный компонент в конец файла
if 'function DebouncedRange' not in src:
    debounce_component = '''

// ─── Debounced range slider ────────────────────────────────────────
// Показывает значение мгновенно, но вызывает onChange только после 400 мс бездействия.
// Устраняет флуд SETTINGS_UPDATE при перетаскивании.
function DebouncedRange({
  value, min = 0, max = 200, step = 5, onCommit, label, suffix = "%",
}: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onCommit: (v: number) => void;
  label: string;
  suffix?: string;
}) {
  const [local, setLocal] = React.useState<number>(value);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDragging = React.useRef(false);

  // Sync с внешним value, если не тянем
  React.useEffect(() => {
    if (!isDragging.current) setLocal(value);
  }, [value]);

  const commit = (v: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { onCommit(v); }, 400);
  };

  const onInput = (v: number) => {
    setLocal(v);
    commit(v);
  };

  const onRelease = () => {
    isDragging.current = false;
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (local !== value) onCommit(local);
  };

  return (
    <div className="mb-4">
      <label className="block text-xs font-bold text-slate-700 mb-1">
        {label}: <span className="text-blue-600 font-black">{local}{suffix}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={local}
        onMouseDown={() => { isDragging.current = true; }}
        onTouchStart={() => { isDragging.current = true; }}
        onChange={(e) => onInput(parseInt(e.target.value) || value)}
        onMouseUp={onRelease}
        onTouchEnd={onRelease}
        onBlur={onRelease}
        className="w-full accent-blue-600"
      />
      <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
        <span>{min}{suffix}</span><span>{max}{suffix}</span>
      </div>
    </div>
  );
}
'''
    # Вставить перед последним `export` или в конец
    if 'export const AdminPanel' in src:
        # Вставить в конец файла
        src = src.rstrip() + '\n' + debounce_component + '\n'
    else:
        src = src + debounce_component
    print("  [1] DebouncedRange добавлен")

# ── 2. Заменить slider scoreFontScale на DebouncedRange ──
old_block = re.search(
    r'(\s*\{/\*\s*Размер шрифта таблицы счёта[^}]*\*/\}[\s\S]*?scoreFontScale[^}]*?\}\s*\}\}[\s\S]*?</div>\s*</div>\s*)',
    src
)
if not old_block:
    # Fallback: искать input с scoreFontScale
    old_block = re.search(
        r'(\s*<div className="mb-4">\s*<label[^>]*>[\s\S]*?scoreFontScale[\s\S]*?</label>\s*<input[\s\S]*?scoreFontScale[\s\S]*?/>[\s\S]*?</div>\s*</div>\s*)',
        src
    )

if old_block:
    # Найти indent
    start = old_block.start()
    line_start = src.rfind('\n', 0, start) + 1
    indent = src[line_start:start]
    if not indent.strip():
        indent = '                  '

    new_block = (
        f'\n{indent}{{/* Размер шрифта таблицы счёта — debounced, без флуда */}}\n'
        f'{indent}<DebouncedRange\n'
        f'{indent}  value={{Number(settings.tvSettings?.scoreFontScale ?? 100)}}\n'
        f'{indent}  min={{50}} max={{150}} step={{5}}\n'
        f'{indent}  label="Размер шрифта таблицы счёта"\n'
        f'{indent}  onCommit={{(v) => onUpdateSettings({{ ...settings, tvSettings: {{ ...settings.tvSettings, scoreFontScale: v }} }})}}\n'
        f'{indent}/>\n'
    )
    src = src[:old_block.start()] + new_block + src[old_block.end():]
    print("  [2] slider заменён на DebouncedRange")
else:
    print("  [WARN] блок slider scoreFontScale не найден — оставляю как есть")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"; exit 1; }

# ── 3. Проверка ──
echo ""
echo "── Verification ──"
grep -nE 'DebouncedRange|scoreFontScale' "$AP" | head -10

# ── 4. Build ──
echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -50 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"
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

if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
fi

echo ""
echo "════════ ГОТОВО ════════"
