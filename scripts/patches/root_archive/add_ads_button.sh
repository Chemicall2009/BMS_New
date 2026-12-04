#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

AP="src/modules/Admin/AdminPanel.tsx"
[[ -f "$AP" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/ads-button-$TS"
mkdir -p "$BACKUP/src/modules/Admin"
cp "$AP" "$BACKUP/src/modules/Admin/"
echo "Backup → $BACKUP"

AP="$AP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()

# Уже есть?
if 'setAdsModalOpen(true)' in src:
    print("  [skip] кнопка уже есть")
    sys.exit(0)

# Ищем anchor: label "Тема оформления" (блок тем) — вставляем после закрытия этого блока
# Или ищем "Настройки ТВ-панелей" h3 — вставляем сразу после
m = re.search(r'(<h3[^>]*>\s*<MaterialIcon[^>]*/>\s*Настройки ТВ-панелей\s*</h3>)', src)
if m:
    # Найти `</div>` закрывающий space-y-4 или следующую секцию — вставляем сразу после h3
    # Проще: вставить сразу после h3
    block = '''

            {/* Кнопка управления рекламой */}
            <div className="mt-3">
              <button
                onClick={() => setAdsModalOpen(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition"
              >
                📺 Управление рекламой
              </button>
              <p className="text-[10px] text-slate-400 text-center mt-1">
                Вставить HTML-скрипт · список объявлений · интервалы
              </p>
            </div>
'''
    src = src[:m.end()] + block + src[m.end():]
    print("  ✅ кнопка после h3 «Настройки ТВ-панелей»")
else:
    # Fallback: искать "Настройки ТВ-панелей" как текст в любом теге
    m2 = re.search(r'(Настройки ТВ-панелей[^<]*</h[23]>)', src)
    if m2:
        block = '''

            <div className="mt-3">
              <button
                onClick={() => setAdsModalOpen(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition"
              >
                📺 Управление рекламой
              </button>
            </div>
'''
        src = src[:m2.end()] + block + src[m2.end():]
        print("  ✅ кнопка после h2/h3 (fallback)")
    else:
        print("  ❌ не нашёл якорь")
        sys.exit(1)

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"; exit 1; }

# Verification
echo ""
echo "── Verification ──"
echo -n "  button:  "; grep -c 'setAdsModalOpen(true)' "$AP"
echo -n "  render:  "; grep -c '<AdsPasteModal' "$AP"

# Build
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
echo "  PROD_HOST=192.168.2.62 ./scripts/deploy.sh"
