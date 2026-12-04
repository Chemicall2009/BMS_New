#!/usr/bin/env bash
set -uo pipefail

ROOT=/home/rog/BoWSys
CSS=src/tv-extra.css
TVPANEL=src/modules/TvPanel/TvPanel.tsx
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in
    --deploy) DEPLOY=1 ;;
    -h|--help) echo "add_active_frame.sh [--deploy]"; exit 0 ;;
    *) echo "Unknown: $a"; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$CSS" ] || { echo "❌ $CSS"; exit 1; }
[ -f "$TVPANEL" ] || { echo "❌ $TVPANEL"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/active-frame-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"

# ── 1. Добавление CSS для всех тем ───────────────────────────────────
if ! grep -q 'ACTIVE_FRAME_MARKER_V1' "$CSS"; then
  cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   ACTIVE_FRAME_MARKER_V1
   Тематическое выделение текущего фрейма активного игрока
   ═══════════════════════════════════════════════════════════════════ */
.tv-active-frame,
td[data-active-frame="true"] {
  position: relative !important;
  z-index: 10 !important;
}
.tv-active-frame::after,
td[data-active-frame="true"]::after {
  content: '' !important;
  position: absolute !important;
  inset: 2px !important;
  border-radius: 6px !important;
  pointer-events: none !important;
  animation: tv-frame-pulse 1.5s infinite ease-in-out !important;
}
@keyframes tv-frame-pulse {
  0%, 100% { opacity: 0.7; transform: scale(0.98); }
  50% { opacity: 1; transform: scale(1); }
}

/* Тематические стили */
/* Modern Dark / Cyber Neon */
.tv-theme-modern-dark td[data-active-frame="true"]::after,
.tv-theme-cyber-neon td[data-active-frame="true"]::after {
  border: 2px solid #38bdf8;
  box-shadow: 0 0 15px rgba(56,189,248,0.6), inset 0 0 10px rgba(56,189,248,0.2);
}
/* Classic Wood */
.tv-theme-classic-wood td[data-active-frame="true"]::after {
  border: 2px dashed #fbbf24;
  background: rgba(251, 191, 36, 0.1);
}
/* Kuban */
.tv-theme-kuban td[data-active-frame="true"]::after {
  border: 2px solid #ffd700;
  box-shadow: 0 0 15px rgba(255,215,0,0.6), inset 0 0 10px rgba(13,61,31,0.5);
}
/* Football */
.tv-theme-football td[data-active-frame="true"]::after {
  border: 2px solid #00e676;
  box-shadow: 0 0 20px rgba(0,230,118,0.7), inset 0 0 10px rgba(0,230,118,0.3);
}
/* Avatar */
.tv-theme-avatar td[data-active-frame="true"]::after {
  border: 2px solid #22d3ee;
  box-shadow: 0 0 20px rgba(34,211,238,0.8), inset 0 0 15px rgba(34,211,238,0.4);
}
/* Paper */
.tv-theme-paper td[data-active-frame="true"]::after {
  border: 2px dashed #1c1917;
  background: rgba(28, 25, 23, 0.08);
}
/* Circuit */
.tv-theme-circuit td[data-active-frame="true"]::after {
  border: 2px solid #10b981;
  box-shadow: 0 0 20px rgba(16,185,129,0.7), inset 0 0 10px rgba(16,185,129,0.3);
}
/* Mechanism */
.tv-theme-mechanism td[data-active-frame="true"]::after {
  border: 2px solid #f59e0b;
  box-shadow: 0 0 15px rgba(245,158,11,0.6), inset 0 0 12px rgba(245,158,11,0.2);
}
/* Leather */
.tv-theme-leather td[data-active-frame="true"]::after {
  border: 2px solid #dc2626;
  box-shadow: 0 0 20px rgba(220,38,38,0.6), inset 0 0 10px rgba(220,38,38,0.2);
}
/* Neon Night */
.tv-theme-neon-night td[data-active-frame="true"]::after {
  border: 2px solid #ff00ff;
  box-shadow: 0 0 20px rgba(255,0,255,0.8);
}
/* Ocean */
.tv-theme-ocean td[data-active-frame="true"]::after {
  border: 2px solid #22d3ee;
  box-shadow: 0 0 15px rgba(34,211,238,0.6);
}
/* Matrix Green */
.tv-theme-matrix-green td[data-active-frame="true"]::after {
  border: 2px solid #22c55e;
  box-shadow: 0 0 15px rgba(34,197,94,0.8);
}
/* Russia */
.tv-theme-russia td[data-active-frame="true"]::after {
  border: 2px solid #0039a6;
  box-shadow: 0 0 10px rgba(0,57,166,0.8);
}
/* Kids Pop / Cartoon */
.tv-theme-kids-pop td[data-active-frame="true"]::after,
.tv-theme-kids-cartoon td[data-active-frame="true"]::after {
  border: 3px dashed #f43f5e;
  background: rgba(244,63,94,0.1);
}
/* Royal Gold */
.tv-theme-royal-gold td[data-active-frame="true"]::after {
  border: 2px solid #fbbf24;
  box-shadow: 0 0 20px rgba(251,191,36,0.8);
}
/* Minecraft */
.tv-theme-minecraft td[data-active-frame="true"]::after {
  border: 2px solid #aeea00;
  box-shadow: 0 0 10px rgba(174,234,0,0.8);
}
CSS_EOF
  echo "  ✅ CSS добавлен для всех тем"
else
  echo "  ℹ️  CSS уже есть"
fi

# ── 2. Патч JSX в TvPanel.tsx ────────────────────────────────────────
echo ""
echo "═══ Патч JSX (TvPanel.tsx) ═══"
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

if 'data-active-frame' in src:
    print("  ℹ️  data-active-frame уже добавлен в TSX")
    sys.exit(0)

# Ищем паттерн `<td key={...}`
patched = False

# Вариант 1: <td key={i}
if '<td key={i}' in src:
    src = src.replace(
        '<td key={i}',
        '<td data-active-frame={i === (lane.currentFrame || 1) - 1 && pIdx === lane.currentPlayerIndex ? "true" : "false"} key={i}'
    )
    patched = True

# Вариант 2: <td key={idx}
elif '<td key={idx}' in src:
    src = src.replace(
        '<td key={idx}',
        '<td data-active-frame={idx === (lane.currentFrame || 1) - 1 && playerIdx === lane.currentPlayerIndex ? "true" : "false"} key={idx}'
    )
    patched = True

if patched:
    p.write_text(src)
    print("  ✅ Автоматически добавлен data-active-frame")
else:
    print("  ⚠️  Автоматический поиск <td> не удался.")
    print("  Пожалуйста, добавьте вручную в TvPanel.tsx:")
    print("  1. Найдите <td> для фреймов (1-10).")
    print("  2. Добавьте: data-active-frame={i === (lane.currentFrame || 1) - 1 && pIdx === lane.currentPlayerIndex ? 'true' : 'false'}")
    print("     (замените i и pIdx на ваши переменные)")
PY

# ── 3. Сборка ────────────────────────────────────────────────────────
echo ""
echo "═══ vite build ═══"
if ! npx vite build; then
  echo "❌ Build failed — откат"
  cp "$BK/tv-extra.css.bak" "$CSS"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo "  ✅ Build OK"

if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ Deploy → $HOST ═══"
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
• В CSS добавлено 15+ тематических стилей для пульсирующей
  рамки текущего фрейма.
• Каждая тема имеет свой цвет и стиль (неоновое свечение,
  золотой пунктир, зелёная трава, биолюминесценция и т.д.).
• JSX-патч попытался автоматически добавить атрибут `data-active-frame`.

ПРОВЕРКА:
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. Запустите игру на /tv/1
5. Таблица счёта — текущий фрейм активного игрока
   должен пульсировать тематической рамкой.

Если рамка не появилась — пришлите вывод:
   grep -n 'currentFrame' src/modules/TvPanel/TvPanel.tsx
   grep -n '<td' src/modules/TvPanel/TvPanel.tsx
EOF
