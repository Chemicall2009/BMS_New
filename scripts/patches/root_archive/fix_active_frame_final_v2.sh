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
    -h|--help) echo "Usage: fix_active_frame_final_v2.sh [--deploy]"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$CSS" ] || { echo "❌ $CSS"; exit 1; }
[ -f "$TVPANEL" ] || { echo "❌ $TVPANEL"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/active-frame-v2-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

# ── 1. CSS: базовые правила + new-year specific ─────────────────────
echo "═══ 1. CSS: базовые правила активного фрейма ═══"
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
CSS_EOF
  echo "  ✅ базовые правила добавлены"
else
  echo "  ℹ️  базовые правила уже есть"
fi
echo ""

# ── 2. CSS: новые тематические стили (включая new-year v2) ──────────
echo "═══ 2. CSS: тематические рамки для всех тем ═══"
if ! grep -q 'ACTIVE_FRAME_THEMES_V2' "$CSS"; then
  cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   ACTIVE_FRAME_THEMES_V2 — Цветные рамки для всех тем
   ═══════════════════════════════════════════════════════════════════ */

/* Modern Dark / Cyber Neon — неоновый голубой */
.tv-theme-modern-dark td[data-active-frame="true"]::after,
.tv-theme-cyber-neon td[data-active-frame="true"]::after {
  border: 2px solid #38bdf8;
  box-shadow: 0 0 15px rgba(56,189,248,0.6), inset 0 0 10px rgba(56,189,248,0.2);
}

/* Classic Wood — золотой пунктир */
.tv-theme-classic-wood td[data-active-frame="true"]::after {
  border: 2px dashed #fbbf24;
  background: rgba(251, 191, 36, 0.1);
}

/* Kuban — золото + зелёный */
.tv-theme-kuban td[data-active-frame="true"]::after {
  border: 2px solid #ffd700;
  box-shadow: 0 0 15px rgba(255,215,0,0.7), inset 0 0 10px rgba(13,61,31,0.5);
}

/* Football — ярко-зелёный */
.tv-theme-football td[data-active-frame="true"]::after {
  border: 2px solid #00e676;
  box-shadow: 0 0 20px rgba(0,230,118,0.7), inset 0 0 10px rgba(0,230,118,0.3);
}

/* Avatar — биолюминесцентный циан */
.tv-theme-avatar td[data-active-frame="true"]::after {
  border: 2px solid #22d3ee;
  box-shadow: 0 0 20px rgba(34,211,238,0.8), inset 0 0 15px rgba(34,211,238,0.4);
}

/* Paper — чернильный пунктир */
.tv-theme-paper td[data-active-frame="true"]::after {
  border: 2px dashed #1c1917;
  background: rgba(28, 25, 23, 0.08);
}

/* Circuit — изумруд */
.tv-theme-circuit td[data-active-frame="true"]::after {
  border: 2px solid #10b981;
  box-shadow: 0 0 20px rgba(16,185,129,0.7), inset 0 0 10px rgba(16,185,129,0.3);
}

/* Mechanism — латунь */
.tv-theme-mechanism td[data-active-frame="true"]::after {
  border: 2px solid #f59e0b;
  box-shadow: 0 0 15px rgba(245,158,11,0.6), inset 0 0 12px rgba(245,158,11,0.2);
}

/* Neon Night — маджента */
.tv-theme-neon-night td[data-active-frame="true"]::after {
  border: 2px solid #ff00ff;
  box-shadow: 0 0 20px rgba(255,0,255,0.8);
}

/* Ocean — циан */
.tv-theme-ocean td[data-active-frame="true"]::after {
  border: 2px solid #22d3ee;
  box-shadow: 0 0 15px rgba(34,211,238,0.6);
}

/* Matrix Green — зелёный терминал */
.tv-theme-matrix-green td[data-active-frame="true"]::after {
  border: 2px solid #22c55e;
  box-shadow: 0 0 15px rgba(34,197,94,0.8);
}

/* Russia — синий */
.tv-theme-russia td[data-active-frame="true"]::after {
  border: 2px solid #0039a6;
  box-shadow: 0 0 10px rgba(0,57,166,0.8);
}

/* Kids Pop / Kids Cartoon — розовый пунктир */
.tv-theme-kids-pop td[data-active-frame="true"]::after,
.tv-theme-kids-cartoon td[data-active-frame="true"]::after {
  border: 3px dashed #f43f5e;
  background: rgba(244,63,94,0.1);
}

/* Royal Gold — золото */
.tv-theme-royal-gold td[data-active-frame="true"]::after {
  border: 2px solid #fbbf24;
  box-shadow: 0 0 20px rgba(251,191,36,0.8);
}

/* Minecraft — зелёный лайм */
.tv-theme-minecraft td[data-active-frame="true"]::after {
  border: 2px solid #aeea00;
  box-shadow: 0 0 10px rgba(174,234,0,0.8);
}

/* Pro League — синий */
.tv-theme-pro-league td[data-active-frame="true"]::after {
  border: 2px solid #3b82f6;
  box-shadow: 0 0 15px rgba(59,130,246,0.7);
}

/* Minimal Light — чёрный тонкий */
.tv-theme-minimal-light td[data-active-frame="true"]::after {
  border: 2px solid #0f172a;
  box-shadow: 0 0 8px rgba(15,23,42,0.3);
}

/* Cosmic — фиолетовый */
.tv-theme-cosmic td[data-active-frame="true"]::after {
  border: 2px solid #a78bfa;
  box-shadow: 0 0 20px rgba(167,139,250,0.8);
}

/* Retro 8bit — оранжевый */
.tv-theme-retro-8bit td[data-active-frame="true"]::after {
  border: 2px solid #f97316;
  box-shadow: 0 0 12px rgba(249,115,22,0.7);
}

/* Handoff — полевой зелёный */
.tv-theme-handoff td[data-active-frame="true"]::after {
  border: 2px solid #fbbf24;
  box-shadow: 0 0 15px rgba(251,191,36,0.7);
}

/* Labubu — розовый */
.tv-theme-labubu td[data-active-frame="true"]::after {
  border: 3px dotted #ec4899;
  background: rgba(236,72,153,0.1);
}

/* Popit — фиолетовый/голубой */
.tv-theme-popit td[data-active-frame="true"]::after {
  border: 2px dashed #a78bfa;
  background: rgba(167,139,250,0.1);
}

/* Cartoon Modern — оранжевый */
.tv-theme-cartoon-modern td[data-active-frame="true"]::after {
  border: 3px dashed #fb923c;
  box-shadow: 0 0 12px rgba(251,146,60,0.6);
}

/* Fixies — оранжевый пунктир */
.tv-theme-fixies td[data-active-frame="true"]::after {
  border: 3px dashed #f97316;
  background: rgba(249,115,22,0.1);
}

/* Military — хаки */
.tv-theme-military td[data-active-frame="true"]::after {
  border: 2px solid #84cc16;
  box-shadow: 0 0 12px rgba(132,204,22,0.7);
}

/* Kolobok — янтарный */
.tv-theme-kolobok td[data-active-frame="true"]::after {
  border: 3px solid #d97706;
  box-shadow: 0 0 15px rgba(217,119,6,0.7);
}

/* ═══════════════════════════════════════════════════════════════════
   NEW YEAR v2 — Активный фрейм: ёлочная звезда + золотое свечение
   ═══════════════════════════════════════════════════════════════════ */
.tv-theme-new-year td[data-active-frame="true"]::after {
  border: 3px solid #fbbf24;
  background: radial-gradient(circle, rgba(251,191,36,0.15) 0%, transparent 70%);
  box-shadow:
    0 0 24px rgba(251,191,36,0.9),
    0 0 48px rgba(220,38,38,0.5),
    inset 0 0 16px rgba(251,191,36,0.3);
  animation: ny-frame-active 1.2s ease-in-out infinite !important;
}

@keyframes ny-frame-active {
  0%, 100% {
    box-shadow:
      0 0 24px rgba(251,191,36,0.9),
      0 0 48px rgba(220,38,38,0.5),
      inset 0 0 16px rgba(251,191,36,0.3);
    transform: scale(1);
  }
  50% {
    box-shadow:
      0 0 40px rgba(251,191,36,1),
      0 0 72px rgba(220,38,38,0.8),
      0 0 100px rgba(34,197,94,0.4),
      inset 0 0 24px rgba(251,191,36,0.5);
    transform: scale(1.02);
  }
}

/* Red старый Leather — на случай если где-то остался */
.tv-theme-leather td[data-active-frame="true"]::after {
  border: 2px solid #dc2626;
  box-shadow: 0 0 20px rgba(220,38,38,0.6), inset 0 0 10px rgba(220,38,38,0.2);
}
CSS_EOF
  echo "  ✅ тематические рамки добавлены (включая new-year)"
else
  echo "  ℹ️  тематические рамки уже есть"
fi
echo ""

# ── 3. JSX: патч под fIdx + isCurrent ───────────────────────────────
echo "═══ 3. JSX: патч TvPanel.tsx ═══"
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

if 'data-active-frame' in src:
    print("  ℹ️  data-active-frame уже в TSX — пропускаю")
    sys.exit(0)

# Ищем `<td key={fIdx} className="border-l border-white/5 text-center">`
old_td = '<td key={fIdx} className="border-l border-white/5 text-center">'

if old_td in src:
    new_td = (
        '<td\n'
        '                          key={fIdx}\n'
        '                          data-active-frame={\n'
        '                            isCurrent &&\n'
        '                            fIdx === ((lane.currentFrame ?? (lane as any).current_frame ?? 1) - 1)\n'
        '                              ? "true"\n'
        '                              : "false"\n'
        '                          }\n'
        '                          className="border-l border-white/5 text-center"\n'
        '                        >'
    )
    src = src.replace(old_td, new_td, 1)
    p.write_text(src)
    print("  ✅ data-active-frame добавлен в <td> фреймов")
    sys.exit(0)

# Fallback: ищем любой <td key={fIdx}
match = re.search(r'<td\s+key=\{fIdx\}', src)
if match:
    # Просто добавляем атрибут после key={fIdx}
    src = src[:match.end()] + (
        '\n                          data-active-frame={'
        'isCurrent && fIdx === ((lane.currentFrame ?? (lane as any).current_frame ?? 1) - 1) ? "true" : "false"}'
    ) + src[match.end():]
    p.write_text(src)
    print("  ✅ data-active-frame добавлен (fallback)")
    sys.exit(0)

print("  ❌ Не нашёл `<td key={fIdx}` в TvPanel.tsx")
print("  Пришли: grep -n '<td key={fIdx}' src/modules/TvPanel/TvPanel.tsx")
sys.exit(1)
PY

if [ $? -ne 0 ]; then
  echo "  ❌ JSX patch failed — откат"
  cp "$BK/tv-extra.css.bak" "$CSS"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo ""

# ── 4. Проверка JSX ──────────────────────────────────────────────────
echo "═══ 4. Проверка JSX ═══"
if grep -q 'data-active-frame' "$TVPANEL"; then
  echo "  ✅ data-active-frame присутствует"
  grep -n 'data-active-frame' "$TVPANEL" | head -3 | sed 's/^/    /'
else
  echo "  ❌ data-active-frame отсутствует"
  exit 1
fi
echo ""

# ── 5. Build ─────────────────────────────────────────────────────────
echo "═══ 5. vite build ═══"
if ! npx vite build; then
  echo "  ❌ Build failed — откат"
  cp "$BK/tv-extra.css.bak" "$CSS"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo "  ✅ Build OK"

JS=$(ls -t dist/assets/index-*.js 2>/dev/null | head -1)
CSS_BUNDLE=$(ls -t dist/assets/index-*.css 2>/dev/null | head -1)

if [ -n "$JS" ] && grep -q 'data-active-frame' "$JS"; then
  echo "  ✅ data-active-frame в JS bundle"
fi
if [ -n "$CSS_BUNDLE" ] && grep -q 'ny-frame-active' "$CSS_BUNDLE"; then
  echo "  ✅ ny-frame-active (new-year) в CSS bundle"
fi
echo ""

# ── 6. Deploy ────────────────────────────────────────────────────────
if [ "$DEPLOY" = "1" ]; then
  echo "═══ 6. Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "  ❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО СДЕЛАНО:
════════════════════════════════════════════════════════════════════
✅ CSS: базовая рамка + 25 тематических цветов
✅ CSS: new-year специальный — золотая тройная пульсация
✅ JSX: data-active-frame на <td> текущего фрейма
   Логика: isCurrent (текущий игрок) AND fIdx == currentFrame-1

Для каждой темы — своя рамка:
• modern-dark, cyber-neon — неоновый голубой
• new-year — ЗОЛОТАЯ тройная пульсация ⭐
• kuban — золото + зелёный
• football — ярко-зелёный
• avatar — биолюминесцентный циан
• circuit — изумруд
• paper — чернильный пунктир
• leather — красный (на случай остатков)
• kids-pop, kids-cartoon — розовый пунктир
• matrix-green — терминальный зелёный
• и т.д.

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Application → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка → Тема → new-year (или другая)
5. /tv/1 → старт игры
6. Смотри: ячейка с ТЕКУЩИМ фреймом активного игрока
   должна пульсировать цветной рамкой

Если рамки нет — пришли:
   grep -n 'data-active-frame' src/modules/TvPanel/TvPanel.tsx | head -3
   grep -n 'isCurrent' src/modules/TvPanel/TvPanel.tsx | head -3
   grep -n 'currentFrame' src/modules/TvPanel/TvPanel.tsx | head -3
EOF
