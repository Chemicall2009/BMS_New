#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

echo "═══════════ ПРОВЕРКА TV (вручную) ═══════════"
cat <<'EOF'

ШАГ 1. Открой /tv/1 в браузере
       (если открыт — обнови)

ШАГ 2. F12 → Console

ШАГ 3. Проверь что оверлей есть в DOM:
       document.querySelectorAll('.tv-order-rating-overlay').length
       → должно быть 0 (пока не открыт)

ШАГ 4. Открой админку в другом окне
       → карточка дорожки 1
       → "🏆 Рейтинг на ТВ"

ШАГ 5. На TV в Console должно появиться:
       [TV] WS message: TV_MESSAGE order_rating
       [TV] handleOrderRatingMsg received: {kind: "order_rating", ...}

ШАГ 6. Проверь DOM:
       document.querySelectorAll('.tv-order-rating-overlay').length
       → должно стать 1

ШАГ 7. Проверь Portal (overlay должен быть в body):
       document.querySelectorAll('.tv-order-rating-portal').length
       → должно быть 1
       
       document.querySelector('.tv-order-rating-portal').parentElement.tagName
       → должно быть "BODY"

ШАГ 8. Проверь что данные пришли:
       document.querySelector('.tv-order-rating-table tbody').innerText
       → должно содержать "Игрок 2" и "153"

ШАГ 9. Скриншот для проверки темы:
       Оверлей должен быть в стиле matrix-green
       (зелёный border, зелёный текст)

═══════════════════════════════════════════════════════════════

ЕСЛИ НА ШАГЕ 5 нет сообщения [TV] WS message:
  → WS не подключён
  → проверь: window.__bowsys_ws
  → если null/undefined — переподключись (F5)

ЕСЛИ НА ШАГЕ 5 есть сообщение, но на шаге 6 оверлей = 0:
  → handleOrderRatingMsg падает
  → проверь в Console: [TV] order_rating parse failed
  → пришли текст ошибки

ЕСЛИ НА ШАГЕ 6 оверлей = 1, но его не видно:
  → CSS проблема (z-index / display / positioning)
  → Inspect overlay → какие computed styles

ЕСЛИ ВИДНО но без темы (синий вместо зелёного):
  → класс tv-theme-matrix-green не применился
  → inspect → class родителя overlay

═══════════════════════════════════════════════════════════════

Быстрая проверка без админки (curl-эмуляция клика):
  curl -s -X POST http://127.0.0.1:3000/api/lanes/1/show_rating

Затем на TV F12 → Console → проверь те же шаги 5-8.

EOF
