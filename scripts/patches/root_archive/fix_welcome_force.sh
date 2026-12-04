#!/usr/bin/env bash
set -uo pipefail
ROOT=/home/rog/BoWSys
TVPANEL=src/modules/TvPanel/TvPanel.tsx
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in --deploy) DEPLOY=1;; -h|--help) echo "Usage: $0 [--deploy]"; exit 0;; esac
done
cd "$ROOT"
[ -f "$TVPANEL" ] || { echo "❌"; exit 1; }

echo "═══ 0. Текущее состояние ═══"
echo "  render status check: $(grep -c 'welcomeData && lane?.status' "$TVPANEL")"
echo "  force clear effect: $(grep -c 'WELCOME_FORCE_CLEAR_V1' "$TVPANEL")"
echo ""

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/welcome-force-$TS"
mkdir -p "$BK"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()
orig = src
changes = []

# ═══════════════════════════════════════════════════════════════
# 1. Force-clear effect: welcomeData = null при любом non-busy
# ═══════════════════════════════════════════════════════════════
if 'WELCOME_FORCE_CLEAR_V1' not in src:
    anchor = 'const [welcomeData, setWelcomeData] = React.useState<any | null>(null);'
    if anchor not in src:
        print("  ❌ не нашёл welcomeData state")
        sys.exit(1)

    effect = anchor + '''

  // WELCOME_FORCE_CLEAR_V1: жёсткий сброс welcomeData при любом non-busy
  React.useEffect(() => {
    if (!welcomeData) return;
    const _st = String(lane?.status || "");
    if (_st !== "busy" && _st !== "time_expired") {
      console.log("[WELCOME] force-clear (status=", _st, ")");
      setWelcomeData(null);
    }
  }, [lane?.status, welcomeData]);'''

    src = src.replace(anchor, effect, 1)
    changes.append("Force-clear effect (non-busy)")

# ═══════════════════════════════════════════════════════════════
# 2. Render check: если его нет — добавить
# ═══════════════════════════════════════════════════════════════
# Ищем все вхождения рендера
render_patterns = [
    ('{welcomeData && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && (',
     '{welcomeData && lane?.status === "busy" && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && ('),
]
for old, new in render_patterns:
    cnt = src.count(old)
    if cnt > 0:
        src = src.replace(old, new)
        changes.append(f"Render check: +status==='busy' ({cnt} мест)")

# ═══════════════════════════════════════════════════════════════
# 3. Если render уже со status, но без force-clear — ок
# ═══════════════════════════════════════════════════════════════
if src == orig:
    print("  ℹ️  Изменений нет")
    sys.exit(0)

p.write_text(src)
print(f"  ✅ Применено ({len(src.splitlines())} строк):")
for c in changes:
    print(f"    • {c}")
PY

if [ $? -ne 0 ]; then
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo ""

echo "═══ vite build ═══"
if ! npx vite build; then
  echo "  ❌ build failed — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo "  ✅ Build OK"

JS=$(ls -t dist/assets/index-*.js | head -1)
echo "  bundle: $(basename $JS)"
for m in 'WELCOME_FORCE_CLEAR' 'force-clear' 'status=== "busy"'; do
    if grep -q "$m" "$JS" 2>/dev/null; then
        echo "  ✅ '$m' в bundle"
    fi
done
echo ""

if [ "$DEPLOY" = "1" ]; then
  echo "═══ Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "  ❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"
  ssh bowling@$HOST 'sudo systemctl restart bowsys' 2>&1 || true
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ФИКС WELCOME_FORCE_CLEAR_V1:
════════════════════════════════════════════════════════════════════
1. useEffect: welcomeData = null при lane.status != "busy" && != "time_expired"
   → Как только нажал СТОП (status = "free"), overlay ИСЧЕЗАЕТ мгновенно
2. Render: показывать только при lane?.status === "busy"
   → Даже если welcomeData не успел сброситься — невидим на non-busy

ДВОЙНАЯ ЗАЩИТА:
  • Effect → сбрасывает state
  • Render → блокирует показ

ПРОВЕРКА:
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка → ПУСК → welcome показывается ✓
5. /admin → карточка → СТОП → welcome ИСЧЕЗАЕТ мгновенно ✓

Если overlay мелькает при START но не уходит при STOP:
  F12 → Console TV. Должно быть:
    [WELCOME] force-clear (status= free )

Если этого нет — пришли вывод Console TV.
EOF
