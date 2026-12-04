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
    -h|--help) echo "Usage: fix_active_frame_final.sh [--deploy]"; exit 0 ;;
    *) echo "Unknown: $a"; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$CSS" ] || { echo "❌ $CSS"; exit 1; }
[ -f "$TVPANEL" ] || { echo "❌ $TVPANEL"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/active-frame-final-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"

# ── 1. Проверяем и добавляем CSS ─────────────────────────────────────
if ! grep -q 'ACTIVE_FRAME_MARKER_V1' "$CSS"; then
  cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   ACTIVE_FRAME_MARKER_V1 — Тематическое выделение текущего фрейма
   ═══════════════════════════════════════════════════════════════════ */
td[data-active-frame="true"] {
  position: relative !important;
  z-index: 10 !important;
}
td[data-active-frame="true"]::after {
  content: '' !important;
  position: absolute !important;
  inset: 2px !important;
  border-radius: 6px !important;
  pointer-events: none !important;
  animation: tv-frame-pulse 1.5s infinite ease-in-out !important;
  box-sizing: border-box !important;
}
@keyframes tv-frame-pulse {
  0%, 100% { opacity: 0.7; transform: scale(0.98); }
  50% { opacity: 1; transform: scale(1); }
}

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
  echo "  ✅ CSS добавлен"
else
  echo "  ℹ️  CSS уже есть"
fi

# ── 2. Патч JSX под точную переменную fIdx ───────────────────────────
echo ""
echo "═══ Патч JSX (TvPanel.tsx) ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

if 'data-active-frame' in src:
    print("  ℹ️  data-active-frame уже добавлен в TSX")
    sys.exit(0)

old_td = '<td key={fIdx} className="border-l border-white/5 text-center">'
new_td = '<td \n                          key={fIdx} \n                          data-active-frame={isCurrent && fIdx === ((lane.currentFrame ?? (lane as any).current_frame ?? 1) - 1) ? "true" : "false"} \n                          className="border-l border-white/5 text-center"\n                        >'

if old_td in src:
    src = src.replace(old_td, new_td, 1)
    p.write_text(src)
    print("  ✅ Успешно добавлен data-active-frame в <td> для фреймов")
else:
    print("  ❌ Не нашел точный тег <td key={fIdx} className=\"border-l border-white/5 text-center\">")
    print("  Возможно, пробелы отличаются. Ищу по ключевым словам...")
    import re
    match = re.search(r'<td\s+key=\{fIdx\}\s+className="[^"]*"', src)
    if match:
        print(f"  Нашел похожий тег: {match.group(0)}")
        print("  Замените его вручную на:")
        print('  <td key={fIdx} data-active-frame={isCurrent && fIdx === ((lane.currentFrame ?? 1) - 1) ? "true" : "false"} className="...">')
    sys.exit(1)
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
