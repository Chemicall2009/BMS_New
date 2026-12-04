#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

echo "═══════════════ REACTION DIAGNOSTIC ═══════════════"
echo ""

# 1. Найти файлы
echo "─── Файлы с reaction/emoji/banner ───"
FILES=$(grep -rln --include='*.tsx' --include='*.ts' \
  -E 'ReactionModal|EmojiModal|BannerModal|reactionModal|emojiModal|sendReaction|showReaction|sendEmoji|sendBanner|эмодзи.*баннер|баннер.*эмодзи' \
  src/ 2>/dev/null || true)

if [ -z "$FILES" ]; then
  echo "  (по узкому паттерну пусто — расширяю)"
  FILES=$(grep -rln --include='*.tsx' \
    -E 'реакц|Reaction|reaction|emoji|эмодзи|banner|баннер' \
    src/modules/Admin/ 2>/dev/null || true)
fi
echo "$FILES" | sed 's/^/  /'
echo ""

# 2. Кнопка
echo "─── Кнопка / обработчики ───"
for f in $FILES; do
  echo "  [$f]"
  grep -n -E 'реакц|Reaction|reaction|sendEmoji|sendBanner|onClick.*emoji|onClick.*banner' "$f" 2>/dev/null \
    | head -20 | sed 's/^/    /'
done
echo ""

# 3. Модалка — состояние и структура
echo "─── Состояние модалки ───"
for f in $FILES; do
  echo "  [$f]"
  grep -n -E 'useState.*[Mm]odal|useState.*[Rr]eaction|useState.*[Ee]moji|useState.*[Bb]anner|useState.*show' "$f" 2>/dev/null \
    | head -15 | sed 's/^/    /'
done
echo ""

# 4. Portal
echo "─── createPortal ───"
grep -rn 'createPortal' src/modules/Admin/ 2>/dev/null | head -10 | sed 's/^/  /'
echo "  (если пусто — модалка рендерится inline → её может обрезать overflow/transform)"
echo ""

# 5. z-index
echo "─── z-index в AdminPanel ───"
grep -n -E 'z-\[[0-9]+\]|z-[0-9]+' src/modules/Admin/AdminPanel.tsx 2>/dev/null \
  | grep -iE 'modal|reaction|emoji|banner|overlay|backdrop' \
  | head -15 | sed 's/^/  /'
echo ""

# 6. stopPropagation
echo "─── stopPropagation ───"
grep -rn 'stopPropagation' src/modules/Admin/ 2>/dev/null | head -10 | sed 's/^/  /'
echo "  (если пусто — клик внутри модалки может её закрывать)"
echo ""

# 7. API endpoint
echo "─── API для TV-сообщений ───"
grep -rn -E 'tv/messages|tvMessage|TV_MESSAGE|system/tv' \
  src/modules/Admin/ src/modules/TvPanel/ 2>/dev/null \
  | head -15 | sed 's/^/  /'
echo ""

# 8. Backend endpoint
echo "─── Backend handler ───"
grep -rn -E '@app\.(post|get).*tv/message|tv_bus\.send' server/api/ 2>/dev/null \
  | head -10 | sed 's/^/  /'
echo ""

# 9. Loading / error state
echo "─── Loading/error в модалке ───"
for f in $FILES; do
  grep -n -E 'setLoading|isSubmitting|setError|try \{|catch' "$f" 2>/dev/null \
    | head -10 | sed "s|^|  [$f] |"
done
echo ""

# 10. Дамп модалки
echo "─── Полный компонент модалки ───"
for f in $FILES; do
  if grep -q -E 'function.*(Modal|Reaction|Emoji|Banner)|const.*(Modal|Reaction|Emoji|Banner)' "$f"; then
    echo ""
    echo "═══ $f ═══"
    grep -n -E '(function|const).*(Modal|Reaction|Emoji|Banner)' "$f" \
      | while IFS=: read -r ln _; do
          echo "  ─── начиная со строки $ln ───"
          sed -n "${ln},$((ln+120))p" "$f" | sed 's/^/    /'
          echo ""
        done
  fi
done

echo "═══════════════ END ═══════════════"
