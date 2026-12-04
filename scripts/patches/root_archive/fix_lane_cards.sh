#!/usr/bin/env bash
# fix_lane_cards.sh
#   1. Убирает перекрытие LaneEmojiButton ↔ шестерёнка
#   2. Удаляет мёртвую шестерёнку (клик по карточке + «Статус и рейтинг» её дублируют)
#   3. Делает LaneEmojiButton inline + иконка-only (встаёт в угол где была шестерёнка)
#   4. Фиксит опечатку `[,` в equipmentFaults
#
#   Идемпотентен. Backup в _patch_backups/lane-cards-<ts>/
set -uo pipefail

ROOT=/home/rog/BoWSys
PANEL=src/modules/Admin/AdminPanel.tsx
EMOJI=src/modules/Admin/LaneEmojiButton.tsx
DEPLOY=0
BUILD=1
DRY=0
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    --dry-run)   DRY=1 ;;
    -h|--help)   sed -n '2,12p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[[ -f "$PANEL" ]] || { echo "❌ $PANEL not found" >&2; exit 1; }
[[ -f "$EMOJI" ]] || { echo "❌ $EMOJI not found" >&2; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/lane-cards-$TS"
mkdir -p "$BK"
cp "$PANEL" "$BK/AdminPanel.tsx.bak"
cp "$EMOJI" "$BK/LaneEmojiButton.tsx.bak"
echo "📦 Backup → $BK/"

python3 <<'PY'
import pathlib, sys

report = []
errors = []

# ═══════════════════════════════════════════════════════════════════
# FILE 1: LaneEmojiButton.tsx — inline + icon-only
# ═══════════════════════════════════════════════════════════════════
emoji_path = pathlib.Path("src/modules/Admin/LaneEmojiButton.tsx")
e = emoji_path.read_text()

old_class = (
    'className="absolute top-3 right-3 z-30 h-8 pl-2.5 pr-3 rounded-full '
    'bg-slate-900 hover:bg-slate-800 text-white shadow-md flex items-center '
    'gap-1.5 text-[10px] font-black uppercase tracking-wider transition-all '
    'hover:scale-105 active:scale-95"'
)
new_class = (
    'className="size-8 rounded-full bg-slate-900 hover:bg-slate-800 '
    'text-white shadow-md flex items-center justify-center transition-all '
    'hover:scale-105 active:scale-95 shrink-0"'
)

if old_class in e:
    e = e.replace(old_class, new_class, 1)
    report.append("LaneEmojiButton: класс → inline + size-8 (иконка)")
elif new_class in e:
    report.append("LaneEmojiButton: уже пропатчен")
else:
    errors.append("LaneEmojiButton: не нашёл класс кнопки — нужна ручная проверка")

# Убрать текст "Реакции" (оставить только иконку)
old_text = (
    '<span className="material-symbols-outlined text-base">mood</span>\n'
    '            Реакции'
)
new_text = '<span className="material-symbols-outlined text-base">mood</span>'

if old_text in e:
    e = e.replace(old_text, new_text, 1)
    report.append("LaneEmojiButton: убран текст «Реакции» (только иконка)")
elif 'Реакции' not in e.split('title=')[0]:
    report.append("LaneEmojiButton: текст уже убран")

# Обновить title для icon-only (важно для UX)
old_title = 'title="Эмодзи, стикеры и текст на ТВ этой дорожки"'
new_title = 'title="Реакции — эмодзи, стикеры и текст на ТВ"'
if old_title in e:
    e = e.replace(old_title, new_title, 1)
    report.append("LaneEmojiButton: обновлён title")

emoji_path.write_text(e)

# ═══════════════════════════════════════════════════════════════════
# FILE 2: AdminPanel.tsx
# ═══════════════════════════════════════════════════════════════════
panel_path = pathlib.Path("src/modules/Admin/AdminPanel.tsx")
p = panel_path.read_text()

# 2a. Убрать <LaneEmojiButton> из начала карточки
old_top = '''                    <LaneEmojiButton laneId={lane.id} />
                    {/* Status Badge & Actions */}'''
new_top = '''                    {/* Status Badge & Actions */}'''
if old_top in p:
    p = p.replace(old_top, new_top, 1)
    report.append("AdminPanel: <LaneEmojiButton> убран из шапки карточки")
elif old_top.split('\n')[1] in p and '<LaneEmojiButton' not in p.split('{/* Status Badge')[0][-200:]:
    report.append("AdminPanel: <LaneEmojiButton> уже убран из шапки")

# 2b. Заменить шестерёнку на <LaneEmojiButton> (в топ-правом углу)
old_gear = '''                      <div className="flex items-center gap-1">
                        <button onClick={() => setDetailLaneId(lane.id)} title="Настройки и статусы игры"
                                className="p-2 text-slate-300 hover:text-blue-600 transition-colors">
                          <MaterialIcon name="settings" className="text-xl" />
                        </button>
                      </div>'''
new_gear = '''                      <LaneEmojiButton laneId={lane.id} />'''
if old_gear in p:
    p = p.replace(old_gear, new_gear, 1)
    report.append("AdminPanel: шестерёнка заменена на <LaneEmojiButton>")
elif 'title="Настройки и статусы игры"' not in p:
    report.append("AdminPanel: шестерёнка уже убрана")

# 2c. Фикс опечатки `[,`
old_typo = 'const out: { key: string; title: string; detail: string; lane?: number }[] = [,'
new_typo = 'const out: { key: string; title: string; detail: string; lane?: number }[] = [];'
if old_typo in p:
    p = p.replace(old_typo, new_typo, 1)
    report.append("AdminPanel: фикс опечатки `= [` → `= []` в equipmentFaults")
elif '] = [];' in p and 'key: string; title: string; detail: string; lane?: number' in p:
    report.append("AdminPanel: опечатка `= [` уже исправлена")

panel_path.write_text(p)

# ═══════════════════════════════════════════════════════════════════
# Отчёт
# ═══════════════════════════════════════════════════════════════════
print()
print("✅ Изменения:")
for r in report:
    print(f"   • {r}")

if errors:
    print()
    print("❌ Ошибки (нужна ручная правка):")
    for err in errors:
        print(f"   • {err}")
    sys.exit(1)
PY

echo ""
echo "🔎 Diff:"
echo ""
echo "─── LaneEmojiButton.tsx ───"
diff -u "$BK/LaneEmojiButton.tsx.bak" "$EMOJI" | sed 's/^/   /' || true
echo ""
echo "─── AdminPanel.tsx ───"
diff -u "$BK/AdminPanel.tsx.bak" "$PANEL" | sed 's/^/   /' || true

if [[ "$DRY" == "1" ]]; then
    echo ""
    echo "🔍 --dry-run: откатываю изменения"
    cp "$BK/AdminPanel.tsx.bak" "$PANEL"
    cp "$BK/LaneEmojiButton.tsx.bak" "$EMOJI"
    echo "   Готово. Для применения: ./fix_lane_cards.sh --deploy"
    exit 0
fi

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
ПРОВЕРКА (браузер):
════════════════════════════════════════════════════════════════════
1. /admin → Панель дорожек
2. В топ-правом углу каждой карточки — иконка 😀 (без текста), не перекрывается
3. Клик по 😀 → открывается модалка «Эмодзи на TV»
4. Клик по любой части карточки (не кнопка) → detail-модалка
5. Кнопка «Статус и рейтинг игры» в busy-карточке → та же detail-модалка
6. Шестерёнки больше нет — и это норм, у неё было 0 пользы (была перекрыта)

════════════════════════════════════════════════════════════════════
СЛЕДУЮЩИЕ ШАГИ (опционально, phase 2):
════════════════════════════════════════════════════════════════════
1. Перенести Тема/Tone в detail-модалку (убрать 2 дропдауна с карточки)
2. Сгруппировать Симуляция / Sync 2ND / +10/30/60 / Статус
   в collapsible «Дополнительно» или ⋮ меню
3. Унифицировать высоту карточек (min-h-[480px] или items-start на grid)
4. Убрать дублирующую строку «Отыграно... освободится...» 
   (оставить только таймер крупно + «освободится в HH:MM» мелко)

Скажи — сделаю phase 2 отдельным скриптом.
EOF
