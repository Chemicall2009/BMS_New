#!/usr/bin/env bash
set -uo pipefail

ROOT=/home/rog/BoWSys
ADMIN=src/modules/Admin/AdminPanel.tsx
TVPANEL=src/modules/TvPanel/TvPanel.tsx
CSS=src/tv-extra.css
HOST=192.168.2.61
DEPLOY=0
BUILD=1
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    -h|--help)   sed -n '2,8p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$ADMIN" ] || { echo "❌ $ADMIN"; exit 1; }
[ -f "$TVPANEL" ] || { echo "❌ $TVPANEL"; exit 1; }
[ -f "$CSS" ] || { echo "❌ $CSS"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/scale-settings-$TS"
mkdir -p "$BK"
cp "$ADMIN" "$BK/AdminPanel.tsx.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
cp "$CSS" "$BK/tv-extra.css.bak"
echo "📦 Backup → $BK/"

# ── 1. Очистка AdminPanel.tsx ────────────────────────────────────────
echo "═══ 1. AdminPanel: удаление лишнего ═══"
python3 <<'PY'
import pathlib, re

p = pathlib.Path("src/modules/Admin/AdminPanel.tsx")
src = p.read_text()
orig = src

# 1a. Удалить плашку про PWR
pwr_text = '''          <div className="rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-2">
            <p className="text-[11px] font-bold text-blue-700">Таймеры PWR, фолов и гарда перенесены в «Оборудование → Таймеры», чтобы не дублировать настройки.</p>
          </div>'''
if pwr_text in src:
    src = src.replace(pwr_text, "")
    print("  ✅ Плашка про PWR удалена")

# 1b. Удалить ввод числа "Масштаб (%)" (дубль к ползунку)
# Регекс ищет input type=number с value=settings.tvSettings?.scale
scale_input_re = re.compile(
    r'<input\s+type="number"\s+className="[^"]*"\s+value=\{settings\.tvSettings\?\.scale \?\? 100\}\s+onChange=\{\(e\)\s*=>\s*onUpdateSettings\(\{\s+\.\.\.settings,\s+tvSettings:\s*\{\s*\.\.\.settings\.tvSettings,\s*scale:\s*parseInt\(e\.target\.value\)\s*\|\|\s*100\s*\}\s*\}\)\}\s*/>',
    re.DOTALL,
)
src, n1 = scale_input_re.subn('', src)
if n1:
    print(f"  ✅ Удалён input числа 'scale' ({n1} шт)")

# 1c. Удалить пустую label "Масштаб (%)"
label_re = re.compile(r'<label className="text-\[10px\] font-bold text-slate-500 uppercase tracking-widest">Масштаб \(%\)</label>')
src, n2 = label_re.subn('', src)
if n2:
    print(f"  ✅ Удалён заголовок 'Масштаб (%)'")

# 1d. Убедиться, что заголовок ползунка гласит "Размер шрифта таблицы счёта"
src = src.replace(
    'Размер шрифта таблицы счёта: {settings.tvSettings?.scoreFontScale ?? 100}%',
    'Размер шрифта таблицы счёта: {settings.tvSettings?.scoreFontScale ?? 100}%'
)

if src != orig:
    p.write_text(src)
    print("  ✅ AdminPanel обновлён")
else:
    print("  ℹ️  AdminPanel без изменений")
PY

# ── 2. Внедрение CSS-переменной в TvPanel.tsx ────────────────────────
echo ""
echo "═══ 2. TvPanel: применение CSS-переменной ═══"
python3 <<'PY'
import pathlib, re

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()
orig = src

# Ищем корневой div рендера (там где className="tv-root ...")
# Добавляем style с CSS-переменной scale
# Пример: <div className="tv-root tv-theme-...">
if '--tv-score-font-scale' not in src:
    # Ищем первый <div className="tv-root
    match = re.search(r'(<div\s+className=\{?["\'`]tv-root)', src)
    if match:
        # Вставляем style после className
        # Нужно аккуратно: может быть многострочный className
        # Проще найти `className="tv-root` и добавить style
        src = src.replace(
            '<div className="tv-root',
            '<div style={{ "--tv-score-font-scale": `${settings?.tvSettings?.scoreFontScale ?? 100}%` } as React.CSSProperties} className="tv-root',
            1,
        )
        if 'style={{ "--tv-score-font-scale"' in src:
            print("  ✅ CSS-переменная добавлена в TvPanel")
        else:
            print("  ❌ Не удалось внедрить CSS-переменную")
            sys.exit(1)
    else:
        print("  ⚠️  tv-root не найден, пробуем другой паттерн")
        # Fallback: ищем <div className="tv-root
        src = src.replace(
            'className="tv-root',
            'style={{ "--tv-score-font-scale": `${settings?.tvSettings?.scoreFontScale ?? 100}%` } as React.CSSProperties} className="tv-root',
            1,
        )
else:
    print("  ℹ️  CSS-переменная уже есть")

if src != orig:
    p.write_text(src)
    print("  ✅ TvPanel обновлён")
else:
    print("  ℹ️  TvPanel без изменений")
PY

# ── 3. Добавление CSS-правила в tv-extra.css ─────────────────────────
echo ""
echo "═══ 3. CSS: применение переменной к таблице ═══"
if ! grep -q 'tv-score-font-scale' "$CSS"; then
    cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   SCORE_FONT_SCALE_FIX
   Переменная --tv-score-font-scale задается в TvPanel.tsx
   и управляется ползунком "Размер шрифта таблицы счёта"
   ═══════════════════════════════════════════════════════════════════ */

.tv-score-table {
  font-size: var(--tv-score-font-scale, 100%) !important;
  transition: font-size 0.2s ease;
}
CSS_EOF
    echo "  ✅ CSS-правило добавлено"
else
    echo "  ℹ️  CSS-правило уже есть"
fi

# ── 4. Проверка синтаксиса ───────────────────────────────────────────
echo ""
echo "═══ 4. Проверка синтаксиса ═══"
if ! npx esbuild "$ADMIN" "$TVPANEL" --loader=tsx --outdir=/tmp/_tsbuild >/dev/null 2>&1; then
  echo "  ❌ Синтаксическая ошибка — откат"
  cp "$BK/AdminPanel.tsx.bak" "$ADMIN"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  cp "$BK/tv-extra.css.bak" "$CSS"
  exit 1
fi
echo "  ✅ Синтаксис OK"

# ── 5. Build ─────────────────────────────────────────────────────────
if [ "$BUILD" = "1" ]; then
  echo ""
  echo "═══ 5. vite build ═══"
  if ! npx vite build; then
    echo "❌ Build failed — откат"
    cp "$BK/AdminPanel.tsx.bak" "$ADMIN"
    cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
    cp "$BK/tv-extra.css.bak" "$CSS"
    exit 1
  fi
  echo "  ✅ Build OK"
fi

# ── 6. Deploy ────────────────────────────────────────────────────────
if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ 6. Deploy → $HOST ═══"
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
1. Удалена плашка "Таймеры PWR, фолов и гарда..."
2. Удалён дублирующий ввод числа "Масштаб (%)"
3. CSS-переменная --tv-score-font-scale внедрена в TvPanel.tsx
4. Ползунок "Размер шрифта таблицы счёта" теперь управляет реальным
   размером шрифта таблицы через CSS-переменную
5. В CSS добавлено правило для .tv-score-table

ПРОВЕРКА:
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → Настройки → вкладка TV
5. Подвигать ползунок "Размер шрифта таблицы счёта" от 50% до 150%
6. /tv/1 → шрифт в таблице должен менять размер
EOF
