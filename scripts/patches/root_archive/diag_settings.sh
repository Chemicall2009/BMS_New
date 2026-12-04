#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

echo "═══ 1. Файл: размер и структура ═══"
wc -l server/modules/settings_manager.py
echo ""

echo "═══ 2. Все DEFAULT_SETTINGS / tvSettings ═══"
grep -n 'DEFAULT_SETTINGS\|tvSettings\|"tv"\s*:' server/modules/settings_manager.py | head -20
echo ""

echo "═══ 3. Первые 80 строк файла ═══"
head -80 server/modules/settings_manager.py | nl -ba
echo ""

echo "═══ 4. Live settings API — есть ли уже welcomeScreen*? ═══"
curl -s http://192.168.2.61:3000/api/settings | python3 -c "
import sys, json
d = json.load(sys.stdin)
print('tvSettings keys:', list(d.get('tvSettings', {}).keys()))
print('welcomeScreenEnabled:', d.get('tvSettings', {}).get('welcomeScreenEnabled'))
print('welcomeScreenDurationSec:', d.get('tvSettings', {}).get('welcomeScreenDurationSec'))
"
echo ""

echo "═══ 5. data/settings.json на проде ═══"
ssh bowling@192.168.2.61 'python3 -c "import json; d=json.load(open(\"/home/bowling/BoWSys/data/settings.json\")); t=d.get(\"tvSettings\",{}); print(\"tvSettings keys:\", list(t.keys())); print(\"welcomeScreen*:\", {k:v for k,v in t.items() if \"welcome\" in k.lower()})"'
