#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"

[[ -f "$TV" ]]  || fail "TvPanel.tsx not found"
[[ -f "$CSS" ]] || fail "tv-extra.css not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/table-cols-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/TvPanel.tsx"
cp "$CSS" "$BACKUP/src/tv-extra.css"
log "Backup → $BACKUP"

log "Patching TvPanel.tsx..."
TV="$TV" python3 <<'PY'
import os, re, pathlib
p = pathlib.Path(os.environ["TV"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# 1. Меняем ширину колонок в <colgroup>
# Было: <col style={{ width: "24%" }} /> ... <col style={{ width: "16%" }} />
# Стало: 32% для игрока и 8% для итогов
if '<col style={{ width: "24%" }} />' in src and '<col style={{ width: "16%" }} />' in src:
    src = src.replace('<col style={{ width: "24%" }} />', '<col style={{ width: "32%" }} />', 1)
    src = src.replace('<col style={{ width: "16%" }} />', '<col style={{ width: "8%" }} />', 1)
    log("[OK] Ширина колонок изменена (Игрок: 32%, Итоги: 8%)")
else:
    log("[WARN] Стандартные 24%/16% не найдены. Проверьте colgroup вручную.")

# 2. Уменьшаем padding у ячейки с именем игрока, чтобы дать больше места
old_td = '<td className="py-8 px-10 tv-player-cell">'
new_td = '<td className="py-4 px-6 tv-player-cell">'
if old_td in src:
    src = src.replace(old_td, new_td, 1)
    log("[OK] Отступы ячейки игрока уменьшены")
else:
    # Пробуем regex на случай, если классы поменялись
    src = re.sub(r'<td className="py-8 px-10 tv-player-cell">', new_td, src, count=1)

# 3. Добавляем min-w-0 и flex-1 к контейнеру имени, чтобы оно не выпирало
old_div = '<div className="flex flex-col">'
new_div = '<div className="flex flex-col min-w-0 flex-1">'
# Ищем только внутри tv-player-cell (первое вхождение после td)
pos = src.find(new_td)
if pos >= 0:
    div_pos = src.find(old_div, pos)
    if div_pos >= 0:
        src = src[:div_pos] + new_div + src[div_pos+len(old_div):]
        log("[OK] Контейнер имени сжат (flex-1, min-w-0)")

# 4. Уменьшаем отступы и шрифт у ячейки с итогами
old_total = '<td className={cn("px-10 text-right border-l border-white/5 text-6xl italic tabular-nums tv-total"'
new_total = '<td className={cn("px-4 text-right border-l border-white/5 text-5xl italic tabular-nums tv-total"'
if old_total in src:
    src = src.replace(old_total, new_total, 1)
    log("[OK] Ячейка итогов сжата (px-4, text-5xl)")

p.write_text(src)
PY

log "Patching tv-extra.css..."
if ! grep -q "TABLE_COLS_FIX_V2" "$CSS"; then
    cat >> "$CSS" <<'CSS'

/* === TABLE_COLS_FIX_V2 === */
/* Настройка отображения имени игрока (перенос на 2 строки и уменьшение шрифта при необходимости) */
.tv-score-table .tv-player-name {
  font-size: clamp(1.2rem, 1.8vw, 2.2rem) !important;
  line-height: 1.1 !important;
  word-break: break-word !important;
  overflow-wrap: anywhere !important;
  display: -webkit-box !important;
  -webkit-line-clamp: 2 !important; /* Максимум 2 строки */
  -webkit-box-orient: vertical !important;
  overflow: hidden !important;
  white-space: normal !important;
}

/* Убираем лишние отступы внутри ячеек с именем, чтобы дать тексту больше места */
.tv-score-table .tv-player-cell {
  padding-top: 0.5rem !important;
  padding-bottom: 0.5rem !important;
}
/* === /TABLE_COLS_FIX_V2 === */
CSS
    log "[OK] CSS правила для переноса имени добавлены"
else
    log "[skip] CSS уже содержит TABLE_COLS_FIX_V2"
fi

log "Building..."
if npx vite build 2>&1 | tail -5; then
    log "[OK] build success"
else
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    fail "Build failed"
fi

log "Bumping SW..."
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  [OK] {m.group(0)} -> {new}')
"

log "DONE. На TV: Unregister SW → Clear site data → Ctrl+Shift+R"
