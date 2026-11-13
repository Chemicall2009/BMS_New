#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/tv-pd-v2-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src

if 'displayedPlayerIdx' not in src:
    print("  [FAIL] displayedPlayerIdx не найден — v4 не применён")
    sys.exit(2)

# 1. Заменить timeout значения
all_m = list(re.finditer(r'setTimeout\(doSwitch,\s*(\d+)\)', src))
print(f"  найдено setTimeout(doSwitch, N): {[int(x.group(1)) for x in all_m]}")

for m in reversed(all_m):
    val = int(m.group(1))
    if val == 3500:
        src = src[:m.start(1)] + '5500' + src[m.end(1):]
        print(f"  [1a] fallback: 3500 → 5500")
    elif val == 6000:
        src = src[:m.start(1)] + '8000' + src[m.end(1):]
        print(f"  [1b] pinsetter2nd=true: 6000 → 8000")

# 2. Мгновенное переключение при _ps2nd === false → 2.5с
pattern = r'(if \(_ps2nd === false\) \{)\s*\n(\s*)doSwitch\(\);'
if re.search(pattern, src):
    src = re.sub(
        pattern,
        r'\1\n\2_switchTimerRef.current = setTimeout(doSwitch, 2500);',
        src
    )
    print("  [1c] pinsetter2nd=false: instant → 2.5s (показать результаты)")

if src != orig:
    p.write_text(src)
    print("  [OK] player delay extended")
else:
    print("  [skip] no changes")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

echo ""
echo "══════ ПРОВЕРКА: setTimeout(doSwitch) ══"
grep -n 'setTimeout(doSwitch' "$TV"

# ══════════════════════════════════════════════════════════════
# FOOTER: диагностика (для следующего патча)
# ══════════════════════════════════════════════════════════════
echo ""
echo "══════════ FOOTER: диагностика ══════════"

echo "── где 'Сейчас играет' / current player ──"
grep -n 'Сейчас играет\|Следующий' "$TV"

echo ""
echo "── где 'СТОИТ' (pin counter) ──"
grep -nE 'СТОИТ|Стоит|пирамид|pin.deck|pinsLeft' "$TV" | head -8

echo ""
echo "── где 'Скорость' / speed ──"
grep -nE 'Скорость|км/ч|speedMeter|speedKmh|speed' "$TV" | head -8

echo ""
echo "── структура футера (контекст) ──"
echo "ищу <footer, <div.*grid-cols, <div.*flex"
grep -nE '<footer|grid-cols-[123]|flex-\[|pin-deck|footer-grid' "$TV" | head -15

echo ""
echo "── сырые строки footer (примерно 3690-3800) ──"
awk 'NR>=3690 && NR<=3800 && /<(footer|div|span|svg|p)[\s>]/ {print NR": "$0}' "$TV" | head -30

# ══════════════════════════════════════════════════════════════
# BUILD
# ══════════════════════════════════════════════════════════════
echo ""
echo "══════════ BUILD ══════════"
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
    exit 1
fi
