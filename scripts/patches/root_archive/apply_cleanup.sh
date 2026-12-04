#!/usr/bin/env bash
# apply_cleanup.sh — финальный, без esbuild-чека
set -uo pipefail

ROOT=/home/rog/BoWSys
ADMIN=src/modules/Admin/AdminPanel.tsx
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in
    --deploy) DEPLOY=1 ;;
    -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$ADMIN" ] || { echo "❌ $ADMIN"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/cleanup-admin-$TS"
mkdir -p "$BK"
cp "$ADMIN" "$BK/AdminPanel.tsx.bak"
echo "📦 $BK/"

echo ""
echo "═══ 1. Очистка AdminPanel.tsx ═══"
python3 <<'PY'
import pathlib

p = pathlib.Path("src/modules/Admin/AdminPanel.tsx")
src = p.read_text()
orig = src

# 1. PWR плашка
pwr = '''          <div className="rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-2">
            <p className="text-[11px] font-bold text-blue-700">Таймеры PWR, фолов и гарда перенесены в «Оборудование → Таймеры», чтобы не дублировать настройки.</p>
          </div>'''
if pwr in src:
    src = src.replace(pwr, "")
    print("  ✅ PWR плашка удалена")

# 2. label "Масштаб (%)" (только для старого scale-слайдера)
label = '<label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Масштаб (%)</label>'
if label in src:
    src = src.replace(label, "")
    print("  ✅ label 'Масштаб (%)' удалён")

# 3. input type="number" для scale (старый дублирующий)
old_input_block = '''                <input 
                  type="number" 
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                  value={settings.tvSettings?.scale ?? 100}
                  onChange={(e) => onUpdateSettings({ 
                    ...settings, 
                    tvSettings: { ...settings.tvSettings, scale: parseInt(e.target.value) || 100 } 
                  })}
                />'''
if old_input_block in src:
    src = src.replace(old_input_block, "")
    print("  ✅ input number 'scale' удалён")

if src != orig:
    p.write_text(src)
    print(f"  ✓ записано, {len(src.splitlines())} строк")
else:
    print("  ℹ️  без изменений (уже чисто)")
PY

echo ""
echo "═══ 2. vite build ═══"
if ! npx vite build; then
  echo "❌ Build failed — откат"
  cp "$BK/AdminPanel.tsx.bak" "$ADMIN"
  exit 1
fi
echo "  ✅ Build OK"

echo ""
echo "═══ 3. Проверка бандла ═══"
JS=$(ls -t dist/assets/index-*.js 2>/dev/null | head -1)
if [ -n "$JS" ]; then
  echo "  $JS"
  if grep -q 'Размер шрифта таблицы счёта' "$JS"; then
    echo "  ✅ Новый код в бандле"
  fi
  if grep -q 'Масштаб (%)' "$JS"; then
    echo "  ⚠️  'Масштаб (%)' ещё в бандле"
  else
    echo "  ✅ 'Масштаб (%)' отсутствует"
  fi
  if grep -q 'Таймеры PWR, фолов' "$JS"; then
    echo "  ⚠️  PWR-плашка ещё в бандле"
  else
    echo "  ✅ PWR-плашка отсутствует"
  fi
fi

if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ 4. Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО СДЕЛАНО:
════════════════════════════════════════════════════════════════════
• Удалена плашка "Таймеры PWR, фолов и гарда перенесены..."
• Удалён дублирующий label "Масштаб (%)"
• Удалён дублирующий input number для старого "scale"
• Ползунок "Размер шрифта таблицы счёта" остался — он теперь
  управляет реальным размером шрифта через scoreFontScale

ПРОВЕРКА:
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → Настройки → TV → прокрутить до "Размер шрифта таблицы счёта"
5. Должен быть ОДИН ползунок (без label "Масштаб (%)" сверху,
   без input number под ним)
6. Подвигать 50% → 150% → /tv/1 → шрифт таблицы меняется

ОТКАТ:
   cp _patch_backups/cleanup-admin-*/AdminPanel.tsx.bak src/modules/Admin/AdminPanel.tsx
   npx vite build && PROD_HOST=192.168.2.61 ./scripts/deploy.sh
EOF
