#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"
[[ -f "$TV" ]] && [[ -f "$CSS" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/footer-1line-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

# ════════════════════════════════════════════════════════
# 1. ПОКАЗАТЬ ПОЛНЫЙ БЛОК FOOTER (для отладки)
# ════════════════════════════════════════════════════════
echo ""
echo "════════ ПОЛНЫЙ БЛОК FOOTER (3740-3900) ════════"
awk 'NR>=3740 && NR<=3900' "$TV" | head -170

# ════════════════════════════════════════════════════════
# 2. Заменить className footer → flex-row
# ════════════════════════════════════════════════════════
echo ""
echo "════════ ПАТЧ FOOTER ════════"

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src

# Найти `className="tv-footer ..."` (внутри <footer)
pat = re.compile(r'(<footer\s+className="tv-footer)\s+grid\s+grid-cols-2\s+xl:grid-cols-4\s+gap-3(")', re.DOTALL)
new_str = r'\1 tv-footer-oneline\2'
src2, n = pat.subn(new_str, src)
if n == 1:
    src = src2
    print(f"  [1] footer className → tv-footer-oneline (grid → flex через CSS)")
else:
    # Попробуем альтернативный regex
    pat2 = re.compile(r'(<footer[^>]*className=")([^"]*tv-footer[^"]*)(")', re.DOTALL)
    def repl(m):
        cls = m.group(2)
        cls = cls.replace('grid ', '').replace('grid-cols-2 ', '').replace('xl:grid-cols-4 ', '')
        if 'tv-footer-oneline' not in cls:
            cls = cls.strip() + ' tv-footer-oneline'
        return m.group(1) + cls.strip() + m.group(3)
    src2, n = pat2.subn(repl, src)
    if n >= 1:
        src = src2
        print(f"  [1] footer className — fallback (удалён grid*)")
    else:
        print(f"  [FAIL] <footer className='tv-footer ...' не найден")
        sys.exit(2)

if src != orig:
    p.write_text(src)
    print("  [OK] TvPanel.tsx")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

# ════════════════════════════════════════════════════════
# 3. CSS: .tv-footer-oneline → flex-row + скрыть «следующий»
# ════════════════════════════════════════════════════════
echo ""
echo "════════ CSS OVERRIDE ════════"

CSS="$CSS" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["CSS"]); src = p.read_text()

if '.tv-footer-oneline' in src:
    print("  [skip] already present")
else:
    css = '''
/* ══════ OVERRIDE: TV footer in one row (пирамида / сейчас / скорость) ══════ */
.tv-footer-oneline {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  gap: 0.75rem !important;
  align-items: stretch !important;
  justify-content: space-between !important;
  grid-template-columns: none !important;
}
.tv-footer-oneline > * {
  flex: 1 1 0 !important;
  min-width: 0 !important;
  max-width: none !important;
  overflow: hidden !important;
}
/* Скрыть 4-й виджет «Следующий» — пользователь просит только 3 */
.tv-footer-oneline > *:nth-child(4) {
  display: none !important;
}
/* На узких экранах (< 900px) — оставляем в одной строке, но меньше */
@media (max-width: 900px) {
  .tv-footer-oneline {
    gap: 0.5rem !important;
  }
}
'''
    p.write_text(src + css)
    print("  [OK] tv-extra.css")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/tv-extra.css" "$CSS"; exit 1; }

# ════════════════════════════════════════════════════════
# 4. Проверка + build
# ════════════════════════════════════════════════════════
echo ""
echo "════════ ПРОВЕРКА ════════"
echo -n "  tv-footer-oneline в TSX:  "; grep -c 'tv-footer-oneline' "$TV" || true
echo -n "  tv-footer-oneline в CSS:  "; grep -c 'tv-footer-oneline' "$CSS" || true

echo ""
echo "════════ BUILD ════════"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
    python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"
else
    echo "[FAIL]"; tail -30 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    exit 1
fi
