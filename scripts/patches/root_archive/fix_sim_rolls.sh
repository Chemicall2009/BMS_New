#!/usr/bin/env bash
# fix_sim_rolls.sh
#   Симулятор генерирует R2 = random(0, 10) без clamp к standing_pins,
#   что даёт фреймы 2+10=12, 8+10=18, 2+9=11 (невалидно в боулинге).
#
#   Скрипт находит эндпоинт (manual_shot / _manual_shot_impl / simulate),
#   вставляет clamp перед state_mgr.record_roll(...), проверяет, билдит.
#
#   Идемпотентен. Бэкап в _patch_backups/sim-clamp-<ts>/
set -euo pipefail

ROOT=/home/rog/BoWSys
DEPLOY=0
BUILD=1
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    -h|--help)   sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"

# ── 1. Найти эндпоинт симуляции ───────────────────────────────────────
echo "🔎 Ищу эндпоинт симуляции …"
CANDIDATES=$(grep -rln --include='*.py' \
    -E '_manual_shot_impl|def manual_shot|def simulate_shot|pins_hit.*random|random.*pins_hit|def _simulate' \
    server/ 2>/dev/null || true)

if [[ -z "$CANDIDATES" ]]; then
    echo "❌ Не нашёл ни manual_shot, ни simulate в server/"
    echo "   Проверь вручную:"
    echo "     grep -rn 'manual_shot\\|simulate' server/"
    echo "     grep -rn 'pins_hit' server/"
    exit 1
fi
echo "$CANDIDATES" | sed 's/^/   /'

# ── 2. Показать текущий код ───────────────────────────────────────────
echo ""
echo "🔎 Текущий код симуляции:"
for f in $CANDIDATES; do
    echo ""
    echo "═══ $f ═══"
    grep -n -E 'pins_hit|standing_pins|random\.|def.*manual_shot|def.*simulate|record_roll' "$f" \
        | head -30 | sed 's/^/   /'
done

# ── 3. Патч ───────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/sim-clamp-$TS"
mkdir -p "$BK"

PATCHED=0
for f in $CANDIDATES; do
    cp "$f" "$BK/$(basename "$f").bak"

    python3 - "$f" <<'PY'
import pathlib, re, sys
path = pathlib.Path(sys.argv[1])
src = path.read_text()
orig = src

# Уже пропатчено?
if "standing_count = len(standing)" in src or "standing_count = len(standing_pins)" in src:
    print(f"   ℹ️  {path.name}: уже clamp")
    sys.exit(0)

# Паттерн 1: `pins_hit = payload.get("pins_hit", <X>)` — обернуть
# Паттерн 2: `pins_hit = random.randint(0, 10)` — обернуть
# Паттерн 3: `await state_mgr.record_roll(lane_id, pins_hit` — вставить clamp перед
patterns = [
    # Вариант A: есть `lane = state_mgr.get_lane(...)` — используем его
    (
        r'(\n(\s*)await\s+(?:state_mgr|self\.state_mgr|sm)\.record_roll\(\s*lane_id\s*,\s*pins_hit)',
        r'''
\2# CLAMP: ограничить pins_hit оставшимися кеглями (фикс симуляции)
\2try:
\2    _lane_clamp = state_mgr.get_lane(lane_id) if 'state_mgr' in dir() else None
\2except Exception:
\2    _lane_clamp = None
\2if _lane_clamp is None and 'lane' in dir():
\2    _lane_clamp = lane  # noqa
\2if _lane_clamp is not None:
\2    _standing = _lane_clamp.get("standing_pins") or list(range(1, 11))
\2    _sc = len(_standing) or 10
\2    pins_hit = max(0, min(int(pins_hit), _sc))\1''',
    ),
    # Вариант B: `pins_hit = payload.get(...)` перед `record_roll`
    (
        r'(\n(\s*)pins_hit\s*=\s*(?:payload|body|req)\.get\(\s*["\']pins_hit["\'][^\)]*\))',
        r'\1',
    ),
]

patched_here = False
for pat, repl in patterns:
    m = re.search(pat, src)
    if m:
        if pat == patterns[1][0]:  # паттерн 1b — уже нашли в 1a (или не нашли)
            continue
        src = re.sub(pat, repl, src, count=1)
        patched_here = True
        break

# Fallback: искать `pins_hit` в контексте manual_shot функции
if not patched_here:
    lines = src.split('\n')
    for i, line in enumerate(lines):
        if 'pins_hit' in line and '=' in line and 'standing' not in line and 'clamp' not in line.lower():
            # Найти ближайший record_roll ниже
            for j in range(i, min(i+30, len(lines))):
                if 'record_roll' in lines[j]:
                    indent = ' ' * (len(lines[j]) - len(lines[j].lstrip()))
                    clamp = (
                        f'\n{indent}# CLAMP: ограничить pins_hit оставшимися кеглями (фикс симуляции)\n'
                        f'{indent}try:\n'
                        f'{indent}    _lane_clamp = state_mgr.get_lane(lane_id)\n'
                        f'{indent}    _standing = _lane_clamp.get("standing_pins") or list(range(1, 11))\n'
                        f'{indent}    pins_hit = max(0, min(int(pins_hit), len(_standing) or 10))\n'
                        f'{indent}except Exception as _e:\n'
                        f'{indent}    logger.warning(f"clamp failed: {{_e}}")\n'
                    )
                    lines.insert(j, clamp)
                    patched_here = True
                    break
            if patched_here:
                break
    if patched_here:
        src = '\n'.join(lines)

if not patched_here:
    print(f"   ❌ {path.name}: не нашёл точку для вставки clamp — нужна ручная проверка")
    sys.exit(1)

if src == orig:
    print(f"   ℹ️  {path.name}: без изменений")
    sys.exit(0)

path.write_text(src)
print(f"   ✅ {path.name}: clamp вставлен")
PY

    if ! diff -q "$BK/$(basename "$f").bak" "$f" >/dev/null 2>&1; then
        PATCHED=1
    fi
done

if [[ "$PATCHED" == "0" ]]; then
    echo ""
    echo "ℹ️  Ничего не изменено (уже clamp, или паттерн не подошёл)."
    echo "   Проверь лог выше — если 'не нашёл точку', пришли содержимое функции:"
    echo "   awk '/_manual_shot_impl|def manual_shot/,/^@|^def [a-z_]+\\(/' server/api/fastapi_app.py | head -80"
    exit 1
fi

# ── 4. Diff ───────────────────────────────────────────────────────────
echo ""
echo "🔎 Diff:"
for f in $CANDIDATES; do
    diff -u "$BK/$(basename "$f").bak" "$f" 2>/dev/null | sed 's/^/   /' || true
done

# ── 5. Sanity ─────────────────────────────────────────────────────────
echo ""
echo "🔎 Проверка синтаксиса:"
python3 -m py_compile $CANDIDATES 2>&1 | sed 's/^/   /' && echo "   ✓ syntax OK"

# ── 6. Build / Deploy ─────────────────────────────────────────────────
if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "🏗️  vite build ..."
    npx vite build
    echo "✅ Build OK"
fi

if [[ "$DEPLOY" == "1" ]]; then
    echo ""
    echo "🚀 Deploy → 192.168.2.62 ..."
    PROD_HOST=192.168.2.62 ./scripts/deploy.sh
    echo "✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. /admin → дорожка → «Стоп» (сбросить текущую игру)
2. «ПУСК» → симуляция 30-50 бросков
3. Проверь фреймы:
   - Если в фрейме есть X (страйк) — только в ПЕРВОЙ ячейке, вторая пустая
   - Или R1 + R2 ≤ 10, никогда 11+
   - Если R2 = "/" (спэр), значит R1 + R2 = 10
4. Финальный счёт ≤ 300

Если после патча всё ещё видишь X во второй ячейке — пришли:
   awk '/_manual_shot_impl|def manual_shot/,/^@|^def [a-z_]+\\(/' server/api/fastapi_app.py | head -80
   grep -n 'def record_roll' -A 20 server/modules/state_manager.py
════════════════════════════════════════════════════════════════════
EOF
