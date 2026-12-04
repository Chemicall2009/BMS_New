#!/usr/bin/env bash
set -uo pipefail
HOST=192.168.2.61
DEV=/home/rog/BoWSys
PROD=/home/bowling/BoWSys

echo "═══════════════════════════════════════════════════════════════"
echo "  1. Git: коммиты (это истина)"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "── DEV (local) ──"
cd "$DEV"
git log --oneline -5 2>/dev/null | sed 's/^/  /' || echo "  (нет git?)"
echo ""
echo "  dirty files (uncommitted):"
git status --short 2>/dev/null | head -20 | sed 's/^/    /' || echo "    —"
echo ""
echo "  HEAD: $(git rev-parse --short HEAD 2>/dev/null || echo none)"
echo ""

echo "── PROD (.61) ──"
ssh bowling@$HOST "cd $PROD && git log --oneline -5 2>/dev/null" | sed 's/^/  /' || echo "  (нет git на проде?)"
echo ""
echo "  dirty files:"
ssh bowling@$HOST "cd $PROD && git status --short 2>/dev/null | head -20" | sed 's/^/    /' || echo "    —"
echo ""
echo "  HEAD: $(ssh bowling@$HOST "cd $PROD && git rev-parse --short HEAD 2>/dev/null" || echo none)"
echo ""

echo "═══════════════════════════════════════════════════════════════"
echo "  2. Version files"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "── src/version.ts ──"
echo "  DEV:  $(grep -E 'APP_VERSION|FBOX_MIN_VERSION' $DEV/src/version.ts 2>/dev/null | tr '\n' ' ')"
echo "  PROD: $(ssh bowling@$HOST "grep -E 'APP_VERSION|FBOX_MIN_VERSION' $PROD/src/version.ts 2>/dev/null" | tr '\n' ' ')"
echo ""

echo "═══════════════════════════════════════════════════════════════"
echo "  3. Build asset hash (какой bundle на проде vs локальный dist)"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "── local dist assets ──"
ls -la "$DEV"/dist/assets/*.js 2>/dev/null | awk '{print "  ", $9, $6, $7, $8}' | tail -3
echo ""
echo "── prod dist assets ──"
ssh bowling@$HOST "ls -la $PROD/dist/assets/*.js 2>/dev/null" | awk '{print "  ", $9, $6, $7, $8}' | tail -3
echo ""
echo "── public (что отдаёт сервер) ──"
JS=$(curl -s "http://$HOST:3000/tv/1" | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
echo "  server:  $JS"
echo ""

echo "═══════════════════════════════════════════════════════════════"
echo "  4. Ключевые файлы: mtime + hash"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "  File                                 DEV mtime             PROD mtime           Match?"
for f in \
  server/api/fastapi_app.py \
  server/modules/shot_controller.py \
  server/modules/state_manager.py \
  server/modules/settings_manager.py \
  server/modules/tv_message_bus.py \
  src/modules/TvPanel/TvPanel.tsx \
  src/modules/Admin/AdminPanel.tsx \
  src/tv-extra.css \
  fbox32/Fbox7/Fbox7.ino \
  fbox32/Fbox7/config.h \
; do
  [ -f "$DEV/$f" ] || continue
  DEV_MT=$(stat -c '%y' "$DEV/$f" | cut -d. -f1)
  PROD_MT=$(ssh bowling@$HOST "stat -c '%y' $PROD/$f 2>/dev/null | cut -d. -f1")
  DEV_H=$(sha256sum "$DEV/$f" 2>/dev/null | cut -c1-8)
  PROD_H=$(ssh bowling@$HOST "sha256sum $PROD/$f 2>/dev/null | cut -c1-8")
  if [ "$DEV_H" = "$PROD_H" ]; then MATCH="✅"; else MATCH="⚠️ ($DEV_H vs $PROD_H)"; fi
  printf "  %-38s %-22s %-22s %s\n" "$f" "$DEV_MT" "${PROD_MT:-(missing)}" "$MATCH"
done
echo ""

echo "═══════════════════════════════════════════════════════════════"
echo "  5. Live endpoint: что реально отдаёт backend"
echo "═══════════════════════════════════════════════════════════════"
echo ""
curl -s "http://$HOST:3000/api/health" | python3 -c "
import sys,json
d = json.load(sys.stdin)
print(f\"  version: {d.get('version')}\")
print(f\"  status:  {d.get('status')}\")
print(f\"  uptime:  {d.get('uptime_sec', '?')}s\")
" 2>/dev/null || echo "  (не отвечает)"
echo ""

echo "── Маркеры фиксов в проде (Python) ──"
for f in \
  server/api/fastapi_app.py \
  server/modules/shot_controller.py \
  server/modules/state_manager.py \
; do
  echo "  $f:"
  ssh bowling@$HOST "grep -oE 'WELCOME_POLLING_FALLBACK_V1|WELCOME_EVENT_CLEAR_V[12]|POWER_ON_LOG_V1|PREFLIGHT_G_SKIP_V1|PREFLIGHT_B_SKIP_V1|FIX-SIM-CLAMP-V2|STANDING_AFTER_INLINE_V3|_STANDING_AFTER_FIX_V1' $PROD/$f 2>/dev/null | sort -u" | sed 's/^/    /'
done
echo ""

echo "── Маркеры фиксов в проде (Frontend) ──"
JS=$(curl -s "http://$HOST:3000/tv/1" | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
if [ -n "$JS" ]; then
  echo "  bundle: $JS"
  for m in \
    'WELCOME_POLLING_FALLBACK_V1' \
    'welcomeData' \
    'NEW_GAME_START' \
    'WELCOME-POLL' \
    'ACTIVE_FRAME_MARKER' \
    'data-active-frame' \
    'welcome-overlay' \
    'tv-score-font-scale' \
  ; do
    cnt=$(curl -s "http://$HOST:3000$JS" | grep -c "$m" 2>/dev/null || echo 0)
    if [ "$cnt" -gt 0 ]; then
      echo "    ✅ $m ($cnt)"
    else
      echo "    ❌ $m"
    fi
  done
fi
echo ""

echo "═══════════════════════════════════════════════════════════════"
echo "  6. Файлы, изменённые за последние 24 часа (DEV)"
echo "═══════════════════════════════════════════════════════════════"
find "$DEV" -type f \( -name '*.py' -o -name '*.tsx' -o -name '*.ts' -o -name '*.css' -o -name '*.ino' \) \
  -mtime -1 -not -path '*/node_modules/*' -not -path '*/__pycache__/*' -not -path '*/dist/*' \
  -printf '  %TY-%Tm-%Td %TH:%TM  %p\n' 2>/dev/null | sort -r | head -30
echo ""

echo "═══════════════════════════════════════════════════════════════"
echo "  7. Файлы, изменённые за последние 24 часа (PROD)"
echo "═══════════════════════════════════════════════════════════════"
ssh bowling@$HOST "find $PROD -type f \( -name '*.py' -o -name '*.tsx' -o -name '*.ts' -o -name '*.css' -o -name '*.ino' \) -mtime -1 -not -path '*/node_modules/*' -not -path '*/__pycache__/*' -not -path '*/dist/*' -printf '  %TY-%Tm-%Td %TH:%TM  %p\n' 2>/dev/null | sort -r | head -30"
echo ""

echo "═══════════════════════════════════════════════════════════════"
