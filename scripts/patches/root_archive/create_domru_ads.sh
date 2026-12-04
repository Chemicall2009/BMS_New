#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

HOST="${HOST:-192.168.2.62:3000}"
BASE="http://${HOST}"

echo "════════ Создание 4 CSS-объявлений ДомRu на ${BASE} ════════"

create_ad() {
  local name="$1"
  local template="$2"
  local duration="$3"
  local target="$4"
  local params_json="$5"

  echo ""
  echo "── $name ──"
  local payload=$(cat <<EOF
{"name": $(python3 -c "import json,sys; print(json.dumps('$name'))"),
 "template": "$template",
 "duration_sec": $duration,
 "target": "$target",
 "params": $params_json}
EOF
)

  local result=$(curl -s -X POST "${BASE}/api/ads/create" \
    -H 'Content-Type: application/json' \
    -d "$payload")

  local ok=$(echo "$result" | python3 -c "import sys,json; print(json.load(sys.stdin).get('ok'))" 2>/dev/null)
  local ad_id=$(echo "$result" | python3 -c "import sys,json; print(json.load(sys.stdin).get('ad',{}).get('id','?'))" 2>/dev/null)

  if [ "$ok" = "True" ]; then
    echo "  ✅ Создано: $ad_id"
  else
    echo "  ❌ Ошибка: $result"
  fi
}

# 1. Главный оффер
create_ad \
  "ДомRu — главный оффер" \
  "text_fade" \
  8 \
  "both" \
  '{"text":"ДомRu","subtext":"Интернет до 1 Гбит/с · Подключение бесплатно · +7 918 940-40-09","bg":"#F26C00","fg":"#FFFFFF"}'

# 2. Телефон
create_ad \
  "ДомRu — телефон" \
  "text_fade" \
  6 \
  "both" \
  '{"text":"Звони: +7 918 940-40-09","subtext":"ДомRu — быстрый интернет для дома","bg":"#2C2C2C","fg":"#F26C00"}'

# 3. Пакет ТВ+Интернет
create_ad \
  "ДомRu — пакет ТВ+Интернет" \
  "text_slide" \
  8 \
  "both" \
  '{"text":"Интернет + ТВ в одном пакете · +7 918 940-40-09","bg":"#F26C00","fg":"#FFFFFF","direction":"left"}'

# 4. Акция (countdown)
create_ad \
  "ДомRu — акция" \
  "countdown" \
  10 \
  "both" \
  '{"title":"До конца акции · +7 918 940-40-09","from_sec":10,"bg":"#FF4D00","fg":"#FFFFFF"}'

echo ""
echo "════════ Проверка ════════"
curl -s "${BASE}/api/ads" | python3 -c "
import sys, json
data = json.load(sys.stdin)
ads = data.get('ads', [])
print(f'  Всего объявлений: {len(ads)}')
for a in ads:
    print(f\"    [{a.get('priority')}] {a.get('name')} — {a.get('ad_type')} — {a.get('duration_sec')}с — target={a.get('target')}\")
"
