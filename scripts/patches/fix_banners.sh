#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"
for f in "$TV" "$CSS"; do [[ -f "$f" ]] || { echo "no $f"; exit 1; }; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/banners-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

# ══════════════════════════════════════════════════════════════
# 1. ДИАГНОСТИКА (до правки)
# ══════════════════════════════════════════════════════════════
echo ""
echo "════════ ДИАГНОСТИКА: .tv-banner для 6 тем ════════"
for theme in football kuban leather circuit paper; do
  echo ""
  echo "── tv-theme-$theme ──"
  grep -nE "tv-theme-${theme}[^{]*\.tv-banner" "$CSS" | head -20
done

echo ""
echo "── THEME_BANNER_STYLE: football/kuban ──"
awk '/THEME_BANNER_STYLE/,/^};/' "$TV" | grep -A 5 -E '^\s*(football|kuban)\s*:' | head -20

# ══════════════════════════════════════════════════════════════
# 2. ФИКС football/kuban: светлый текст + обводка
# ══════════════════════════════════════════════════════════════
echo ""
echo "════════ ФИКС football/kuban: светлый текст + обводка ════════"

TV="$TV" CSS="$CSS" python3 <<'PY'
import os, pathlib, re, sys

tv = pathlib.Path(os.environ["TV"]); tsrc = tv.read_text()
css = pathlib.Path(os.environ["CSS"]); csrc = css.read_text()
t_orig = tsrc; c_orig = csrc

# ─── 2a. THEME_BANNER_STYLE: добавить color + -webkit-text-stroke ───
def update_banner_style(tsrc, theme):
    # Найти `football: {` или `kuban: {` в THEME_BANNER_STYLE
    # Проверим, есть ли уже -webkit-text-stroke
    pat = re.compile(rf'(THEME_BANNER_STYLE[^{{]*\{{.*?\b{re.escape(theme)}\s*:\s*\{{)([^}}]*)(\}})',
                     re.DOTALL)
    m = pat.search(tsrc)
    if not m:
        return tsrc, f"THEME_BANNER_STYLE.{theme} not found"
    body = m.group(2)
    if '-webkit-text-stroke' in body:
        return tsrc, f"THEME_BANNER_STYLE.{theme} already has stroke"
    # Добавим поля
    new_fields = '''
    color: "#ffffff",
    WebkitTextStroke: "2px rgba(0,0,0,0.9)",
    textShadow: "0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.7), 0 0 48px rgba(0,0,0,0.5)",'''
    # Заменим существующий textShadow или добавим перед }
    if 'textShadow:' in body:
        # Уже есть — заменяем
        body_new = re.sub(r'textShadow:\s*[^,\n]+,?', 'textShadow: "0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.7), 0 0 48px rgba(0,0,0,0.5)",', body, count=1)
        # Добавим color и stroke если нет
        if 'color:' not in body_new:
            body_new = '\n    color: "#ffffff",' + body_new
        if '-webkit-text-stroke' not in body_new and 'WebkitTextStroke' not in body_new:
            body_new = '\n    WebkitTextStroke: "2px rgba(0,0,0,0.9)",' + body_new
    else:
        body_new = body + new_fields
    return tsrc[:m.start(2)] + body_new + tsrc[m.end(2):], f"updated {theme}"

tsrc, msg = update_banner_style(tsrc, "football")
print(f"  {msg}")
tsrc, msg = update_banner_style(tsrc, "kuban")
print(f"  {msg}")

# ─── 2b. CSS: переопределить color баннеров на светлый ───
# Найти `.tv-theme-football .tv-banner-STRIKE, ... { ... color: #0a2810 ... }`
# Заменить на светлый + обводку

def fix_banner_color(csrc, theme):
    # Найти блок с баннерами этой темы
    # .tv-theme-football .tv-banner-STRIKE,\n.tv-theme-football .tv-banner-TURKEY, ... { color: #0a2810; ... }
    pat = re.compile(
        rf'(\.tv-theme-{re.escape(theme)}\s+\.tv-banner-(?:STRIKE|TURKEY|DOUBLE|QUAD|FIVE_PLUS|PERFECT_GAME)[^{{]*\{{[^}}]*?)color:\s*[^;]+;',
        re.DOTALL
    )
    m = pat.search(csrc)
    if not m:
        return csrc, f"no color for {theme} banners"
    replacement = (
        m.group(1) +
        "color: #ffffff !important; "
        "-webkit-text-stroke: 2.5px rgba(0,0,0,0.92); "
        "paint-order: stroke fill; "
        "text-shadow: 0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8), 0 0 48px rgba(0,0,0,0.6);"
    )
    return csrc[:m.start()] + replacement + csrc[m.end():], f"fixed {theme} banner color"

csrc, msg = fix_banner_color(csrc, "football")
print(f"  {msg}")
csrc, msg = fix_banner_color(csrc, "kuban")
print(f"  {msg}")

# Если не нашли — добавим override-правило в конец CSS
if 'tv-theme-football .tv-banner-STRIKE,\n.tv-theme-football .tv-banner-TURKEY' not in csrc and 'tv-theme-football .tv-banner-STRIKE' in csrc:
    pass  # уже есть
else:
    # Добавим универсальное override-правило для обоих тем
    pass

# ─── 2c. Override для football/kuban — светлый текст + обводка ───
override_football_kuban = '''
/* ══════ OVERRIDE: Football/Kuban — светлый текст с обводкой ══════ */
.tv-theme-football .tv-banner-STRIKE,
.tv-theme-football .tv-banner-SPARE,
.tv-theme-football .tv-banner-TURKEY,
.tv-theme-football .tv-banner-DOUBLE,
.tv-theme-football .tv-banner-QUAD,
.tv-theme-football .tv-banner-FIVE_PLUS,
.tv-theme-football .tv-banner-PERFECT_GAME,
.tv-theme-kuban .tv-banner-STRIKE,
.tv-theme-kuban .tv-banner-SPARE,
.tv-theme-kuban .tv-banner-TURKEY,
.tv-theme-kuban .tv-banner-DOUBLE,
.tv-theme-kuban .tv-banner-QUAD,
.tv-theme-kuban .tv-banner-FIVE_PLUS,
.tv-theme-kuban .tv-banner-PERFECT_GAME {
  color: #ffffff !important;
  -webkit-text-stroke: 2.5px rgba(0, 0, 0, 0.92);
  paint-order: stroke fill;
  text-shadow:
    0 2px 6px rgba(0, 0, 0, 0.9),
    0 0 24px rgba(0, 0, 0, 0.8),
    0 0 48px rgba(0, 0, 0, 0.6) !important;
  font-weight: 900 !important;
}
'''

if 'OVERRIDE: Football/Kuban' not in csrc:
    csrc += override_football_kuban
    print("  added OVERRIDE for football/kuban banners")

# ─── 2d. Для leather/circuit/paper — overlay-баннеры ───
overlay_3themes = '''
/* ══════ OVERRIDE: Leather/Circuit/Paper — баннер = overlay ══════ */
/* Баннеры позиционируются как центрированный overlay (как в остальных темах),
   чтобы не ломать шаблон таблицы счёта. */

.tv-theme-leather .tv-banner-STRIKE,
.tv-theme-leather .tv-banner-SPARE,
.tv-theme-leather .tv-banner-TURKEY,
.tv-theme-leather .tv-banner-DOUBLE,
.tv-theme-leather .tv-banner-QUAD,
.tv-theme-leather .tv-banner-FIVE_PLUS,
.tv-theme-leather .tv-banner-PERFECT_GAME,
.tv-theme-leather .tv-banner-GUTTER,
.tv-theme-leather .tv-banner-FOUL,
.tv-theme-leather .tv-banner-MISS,
.tv-theme-leather .tv-banner-SPLIT,
.tv-theme-leather .tv-banner-SPLIT_PICKUP,
.tv-theme-circuit .tv-banner-STRIKE,
.tv-theme-circuit .tv-banner-SPARE,
.tv-theme-circuit .tv-banner-TURKEY,
.tv-theme-circuit .tv-banner-DOUBLE,
.tv-theme-circuit .tv-banner-QUAD,
.tv-theme-circuit .tv-banner-FIVE_PLUS,
.tv-theme-circuit .tv-banner-PERFECT_GAME,
.tv-theme-circuit .tv-banner-GUTTER,
.tv-theme-circuit .tv-banner-FOUL,
.tv-theme-circuit .tv-banner-MISS,
.tv-theme-circuit .tv-banner-SPLIT,
.tv-theme-circuit .tv-banner-SPLIT_PICKUP,
.tv-theme-paper .tv-banner-STRIKE,
.tv-theme-paper .tv-banner-SPARE,
.tv-theme-paper .tv-banner-TURKEY,
.tv-theme-paper .tv-banner-DOUBLE,
.tv-theme-paper .tv-banner-QUAD,
.tv-theme-paper .tv-banner-FIVE_PLUS,
.tv-theme-paper .tv-banner-PERFECT_GAME,
.tv-theme-paper .tv-banner-GUTTER,
.tv-theme-paper .tv-banner-FOUL,
.tv-theme-paper .tv-banner-MISS,
.tv-theme-paper .tv-banner-SPLIT,
.tv-theme-paper .tv-banner-SPLIT_PICKUP {
  position: fixed !important;
  top: 50% !important;
  left: 50% !important;
  right: auto !important;
  bottom: auto !important;
  transform: translate(-50%, -50%) !important;
  z-index: 200 !important;
  margin: 0 !important;
  max-width: 80vw;
  pointer-events: none;
}
'''

if 'OVERRIDE: Leather/Circuit/Paper' not in csrc:
    csrc += overlay_3themes
    print("  added OVERRIDE for leather/circuit/paper banners (overlay)")

# ─── Apply ───
if tsrc != t_orig:
    tv.write_text(tsrc)
    print("  [OK] TvPanel.tsx written")
if csrc != c_orig:
    css.write_text(csrc)
    print("  [OK] tv-extra.css written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; cp "$BACKUP/src/tv-extra.css" "$CSS"; echo "FAIL"; exit 1; }

# ══════════════════════════════════════════════════════════════
# 3. ПРОВЕРКА
# ══════════════════════════════════════════════════════════════
echo ""
echo "════════ ПРОВЕРКА ════════"
echo -n "  THEME_BANNER_STYLE football:  "; grep -A 6 'THEME_BANNER_STYLE' "$TV" | grep -c 'football' || true
echo -n "  WebkitTextStroke (в файле):   "; grep -c 'WebkitTextStroke' "$TV" || true
echo -n "  OVERRIDE football/kuban:      "; grep -c 'OVERRIDE: Football/Kuban' "$CSS" || true
echo -n "  OVERRIDE leather/circuit/paper: "; grep -c 'OVERRIDE: Leather/Circuit/Paper' "$CSS" || true

# ─── Build ───
echo ""
echo "════════ BUILD ════════"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL] build output:"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    echo "[FAIL] rolled back"; exit 1
fi

# ─── SW bump ───
echo ""
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"
