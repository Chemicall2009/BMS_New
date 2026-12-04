#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

# Backup
cp src/modules/Admin/AdminPanel.tsx /tmp/AdminPanel.bak.tsx

echo "═══ 1. Применяем удаление ═══"
python3 <<'PY'
import pathlib, re
p = pathlib.Path("src/modules/Admin/AdminPanel.tsx")
src = p.read_text()
orig = src

pwr_text = '''          <div className="rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-2">
            <p className="text-[11px] font-bold text-blue-700">Таймеры PWR, фолов и гарда перенесены в «Оборудование → Таймеры», чтобы не дублировать настройки.</p>
          </div>'''
if pwr_text in src:
    src = src.replace(pwr_text, "")
    print("  ✅ PWR плашка удалена")

scale_input_re = re.compile(
    r'<input\s+type="number"\s+className="[^"]*"\s+value=\{settings\.tvSettings\?\.scale \?\? 100\}\s+onChange=\{\(e\)\s*=>\s*onUpdateSettings\(\{\s+\.\.\.settings,\s+tvSettings:\s*\{\s*\.\.\.settings\.tvSettings,\s*scale:\s*parseInt\(e\.target\.value\)\s*\|\|\s*100\s*\}\s*\}\)\}\s*/>',
    re.DOTALL,
)
src, n1 = scale_input_re.subn('', src)
print(f"  ✅ input number удалён ({n1} шт)")

label_re = re.compile(r'<label className="text-\[10px\] font-bold text-slate-500 uppercase tracking-widest">Масштаб \(%\)</label>')
src, n2 = label_re.subn('', src)
print(f"  ✅ label 'Масштаб (%)' удалён ({n2} шт)")

if src != orig:
    p.write_text(src)
    print("  ✓ записано")
PY

echo ""
echo "═══ 2. Ошибка esbuild ═══"
npx esbuild src/modules/Admin/AdminPanel.tsx --loader=tsx --outfile=/tmp/_out.js 2>&1 | head -30

echo ""
echo "═══ 3. Контекст вокруг 'Размер шрифта таблицы счёта' ═══"
LINE=$(grep -n "Размер шрифта таблицы счёта" src/modules/Admin/AdminPanel.tsx | head -1 | cut -d: -f1)
echo "  строка: $LINE"
if [ -n "$LINE" ]; then
  START=$((LINE - 25))
  END=$((LINE + 35))
  sed -n "${START},${END}p" src/modules/Admin/AdminPanel.tsx | nl -ba -v $START
fi

echo ""
echo "═══ 4. Diff ═══"
diff -u /tmp/AdminPanel.bak.tsx src/modules/Admin/AdminPanel.tsx | head -80

echo ""
echo "═══ 5. Откат ═══"
cp /tmp/AdminPanel.bak.tsx src/modules/Admin/AdminPanel.tsx
echo "  ✅ восстановлено"
