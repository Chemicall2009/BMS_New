#!/usr/bin/env bash
# deploy_v2.sh — полная выгрузка BoWSys на боевой сервер.
# Код → перезаписывается. Данные (settings, calibration, config.yaml, .venv) → сохраняются.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$(pwd)"

PROD_HOST="${PROD_HOST:-192.168.2.134}"
PROD_USER="${PROD_USER:-bowling}"
PROD_PASS="${PROD_PASS:-2404}"
PROD_DIR="${PROD_DIR:-/home/bowling/BoWSys}"
BUILD="${BUILD:-1}"
DRY_RUN="${DRY_RUN:-0}"
BACKUP_FIRST="${BACKUP_FIRST:-1}"

# ── 0. Локальные проверки ──────────────────────────────────────────
echo "==> Локальная сборка"
if [ "$BUILD" = "1" ]; then
  npx vite build
fi

if [ ! -f "dist/index.html" ]; then
  echo "!! dist/index.html отсутствует — сборка провалилась"; exit 1
fi

LOCAL_VERSION=$(grep -oE 'APP_VERSION\s*=\s*"[^"]+"' src/version.ts | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' || echo "unknown")
echo "==> Версия: $LOCAL_VERSION"

if [ ! -f "data/camera_presets.json" ]; then
  echo "!! data/camera_presets.json отсутствует — новые пресеты не будут на prod!"
  echo "   Запусти apply_camera_presets_v2.py или создай файл вручную"
fi

# ── 1. SSH setup ───────────────────────────────────────────────────
SSH_OPTS=(-o StrictHostKeyChecking=no -o ConnectTimeout=8)
if command -v sshpass >/dev/null && [ -n "$PROD_PASS" ]; then
  RSYNC_RSH="sshpass -p $PROD_PASS ssh ${SSH_OPTS[*]}"
  SSH=(sshpass -p "$PROD_PASS" ssh "${SSH_OPTS[@]}" "$PROD_USER@$PROD_HOST")
else
  RSYNC_RSH="ssh ${SSH_OPTS[*]}"
  SSH=(ssh "${SSH_OPTS[@]}" "$PROD_USER@$PROD_HOST")
fi

echo "==> Проверка SSH до $PROD_USER@$PROD_HOST"
if ! "${SSH[@]}" "echo ok" >/dev/null 2>&1; then
  echo "!! SSH не работает до $PROD_HOST"; exit 1
fi

# ── 2. Backup prod перед изменениями ───────────────────────────────
if [ "$BACKUP_FIRST" = "1" ] && [ "$DRY_RUN" != "1" ]; then
  TS=$(date +%Y%m%d-%H%M%S)
  echo "==> Backup prod → $PROD_DIR/backups/pre-deploy-$TS"
  "${SSH[@]}" "
    mkdir -p '$PROD_DIR/backups'
    tar czf '$PROD_DIR/backups/pre-deploy-$TS.tgz' \
      -C '$PROD_DIR' data registry/registry.json server/config.yaml 2>/dev/null || true
    ls -la '$PROD_DIR/backups/pre-deploy-$TS.tgz' 2>/dev/null || true
  "
fi

# ── 3. Подготовка prod директорий ──────────────────────────────────
echo "==> Создание директорий на prod"
"${SSH[@]}" "
  mkdir -p '$PROD_DIR' '$PROD_DIR/data/firmware' '$PROD_DIR/runtime/logs' '$PROD_DIR/backups'
"

# ── 3.5. Очистка старых bundle на prod (без --delete) ──────────────
echo "==> Очистка старых bundle на prod"
"${SSH[@]}" "
  rm -rf '$PROD_DIR/dist/assets' 2>/dev/null || true
  mkdir -p '$PROD_DIR/dist/assets'
  echo '   ✓ Старые assets удалены'
"

# ── 4. RSYNC — код перезаписывается, данные сохраняются ────────────
echo "==> Копирование кода на prod (данные сохраняются)"
RSYNC_ARGS=(
  # SAFE-DEPLOY-v3: никакой delete, только add/update
  -az
  -e "$RSYNC_RSH"

  # ★ PROD-ONLY — Protect от любых действий
  --filter='P /updates/'
  --filter='P /backups/'
  --filter='P /runtime/'
  --exclude='_patch_backups/'
  --filter='P /data/backups/'
  --filter='P /.venv/'

  # ★ Системное — не sync
  --exclude='.venv/'
  --exclude='runtime/'
  --exclude='node_modules/'
  --exclude='.git/'
  --exclude='__pycache__/'
  --exclude='*.pyc'
  --exclude='.pytest_cache/'

  # ★ Dev-only патч-скрипты
  --exclude='apply_*.py'
  --exclude='fix_*.py'

  # ★ Source maps — большие
  --exclude='dist/**/*.map'

  # ★ Серверные конфиги — prod имеет свои
  --exclude='server/config.yaml'
  --exclude='server/config.yaml.*'
  --exclude='fbox32/Fbox7/secrets.h'
  --exclude='fbox32/Fbox7/build/*.bin'

  # ★ data/ — только whitelist
  --include='data/'
  --include='data/camera_presets.json'
  --include='data/firmware/'
  --exclude='data/firmware/*.bin'
  --exclude='data/firmware/*.tmp'
  --exclude='data/*'

  # ★ registry/ — только whitelist
  --include='registry/'
  --include='registry/lanes.json'
  --exclude='registry/*'
)

if [ "$DRY_RUN" = "1" ]; then
  echo "==> DRY-RUN: показываю что будет изменено"
  rsync "${RSYNC_ARGS[@]}" --dry-run --itemize-changes \
    ./ "$PROD_USER@$PROD_HOST:$PROD_DIR/" | head -100
  echo "..."
  echo ""
      echo "⚠️  SAFE-DEPLOY-v3: --delete ОТКЛЮЧЁН, prod-данные защищены"
      echo "    updates/ backups/ runtime/ data/backups/ — сохраняются"
      echo "    Если нужно синхронизировать --delete — делай вручную после проверки"
      echo ""
  exit 0
fi

rsync "${RSYNC_ARGS[@]}" \
  ./ "$PROD_USER@$PROD_HOST:$PROD_DIR/"

# ── 5. Python зависимости (только если requirements.txt изменился) ──
echo "==> Python зависимости"
"${SSH[@]}" "
  cd '$PROD_DIR'
  if [ -f .venv/bin/pip ]; then
    .venv/bin/pip install -q -r requirements.txt 2>&1 | tail -3 || true
  else
    echo '!! .venv отсутствует на prod — создай вручную:'
    echo '   cd $PROD_DIR && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt'
  fi
"

# ── 6. Перезапуск сервиса ──────────────────────────────────────────
echo "==> Перезапуск bowsys"
"${SSH[@]}" "echo '$PROD_PASS' | sudo -S systemctl restart bowsys.service"

# ── 7. Health check ────────────────────────────────────────────────
echo "==> Health check"
HEALTH_OK=0
for i in $(seq 1 20); do
  if curl -fsS -m 3 "http://$PROD_HOST:3000/api/health" >/tmp/bowsys-health.json 2>/dev/null; then
    HEALTH_OK=1; break
  fi
  sleep 1
done
if [ "$HEALTH_OK" != "1" ]; then
  echo "!! Сервис не ответил. Смотри: ssh $PROD_USER@$PROD_HOST 'journalctl -u bowsys -n 50'"
  exit 1
fi
echo "   /api/health → OK: $(cat /tmp/bowsys-health.json)"

# ── 8. Проверка версии ─────────────────────────────────────────────
echo "==> Проверка версии"
PROD_VER=$(curl -s "http://$PROD_HOST:3000/api/version" | python3 -c "import sys,json; print(json.load(sys.stdin).get('server','?'))" 2>/dev/null || echo "?")
if [ "$PROD_VER" = "$LOCAL_VERSION" ]; then
  echo "   ✓ Версия совпадает: $PROD_VER"
else
  echo "   !! Версия не совпадает: local=$LOCAL_VERSION, prod=$PROD_VER"
  echo "      Возможные причины: сервис не перезапустился, старый .pyc, read-only fs"
fi

# ── 9. Проверка ключевых endpoints (что код долетел) ──────────────
echo "==> Проверка критичных endpoints"
ENDPOINTS=(
  "/api/health"
  "/api/version"
  "/api/camera/presets"
  "/api/firmware/status"
)
FAIL=0
for ep in "${ENDPOINTS[@]}"; do
  CODE=$(curl -s -o /dev/null -w "%{http_code}" -m 5 "http://$PROD_HOST:3000$ep" 2>/dev/null || echo "000")
  if [ "$CODE" = "200" ]; then
    echo "   ✓ $ep → 200"
  else
    echo "   !! $ep → $CODE"
    FAIL=$((FAIL+1))
  fi
done

if [ "$FAIL" -gt 0 ]; then
  echo "!! $FAIL endpoints упали — возможно, не все файлы долетели"
  echo "   Проверь: ssh $PROD_USER@$PROD_HOST 'ls $PROD_DIR/data/camera_presets.json $PROD_DIR/server/modules/firmware_manager.py'"
  exit 1
fi

echo ""
echo "═══════════════════════════════════════════════════════"
echo "  ✓ Deploy успешен"
echo "  Версия: $LOCAL_VERSION"
echo "  Prod:   http://$PROD_HOST:3000"
echo "  Backup: $PROD_DIR/backups/pre-deploy-*.tgz"
echo "═══════════════════════════════════════════════════════"
