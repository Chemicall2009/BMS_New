#!/usr/bin/env python3
"""Fix deploy.sh: убрать --delete-delay (опасно) + P-filter для prod-only."""
from __future__ import annotations
import re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def fix(dry):
    rel = "scripts/deploy.sh"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    if "SAFE-DEPLOY-v3" in text:
        print("  = v3 уже применён")
        return 0, 1, 0

    # Заменяем весь RSYNC_ARGS блок
    old_block = re.search(
        r'RSYNC_ARGS=\(\n([\s\S]*?)\n\)',
        text
    )
    if not old_block:
        print("  ! не нашли RSYNC_ARGS block")
        return 0, 0, 1

    new_block = '''RSYNC_ARGS=(
  # SAFE-DEPLOY-v3: никакой delete, только add/update
  -az
  -e "$RSYNC_RSH"

  # ★ PROD-ONLY — Protect от любых действий
  --filter='P /updates/'
  --filter='P /backups/'
  --filter='P /runtime/'
  --filter='P /_patch_backups/'
  --filter='P /data/backups/'
  --filter='P /.venv/'

  # ★ Системное — не sync
  --exclude='.venv/'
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
)'''

    text = text[:old_block.start()] + new_block + text[old_block.end():]

    # Добавить сообщение после dry-run о safety
    text = text.replace(
        'echo "Полный список — убери --dry-run"',
        '''echo ""
      echo "⚠️  SAFE-DEPLOY-v3: --delete ОТКЛЮЧЁН, prod-данные защищены"
      echo "    updates/ backups/ runtime/ data/backups/ — сохраняются"
      echo "    Если нужно синхронизировать --delete — делай вручную после проверки"
      echo ""'''
    )

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v deploy.sh: SAFE-DEPLOY-v3 (no --delete, P-filter)")
    return 1, 0, 0

def main(dry):
    print("Fix deploy.sh — SAFE-DEPLOY-v3")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a > 0:
        print("\nДальше:")
        print("  # 1. Повторный dry-run — проверь что НЕТ *deleting")
        print("  DRY_RUN=1 ./scripts/deploy.sh 2>&1 | grep -E 'deleting|updates|backups|runtime'")
        print("")
        print("  # 2. Если чисто — реальный deploy")
        print("  ./scripts/deploy.sh")
    return 0 if e == 0 else 1

if __name__ == "__main__":
    sys.exit(main("--dry-run" in sys.argv))
