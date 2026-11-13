#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

echo "════════ 1. Создать/дополнить .gitignore ════════"

# Добавить секцию, если её нет
if ! grep -q '# ─── BoWSys runtime data' .gitignore 2>/dev/null; then
    cat >> .gitignore <<'EOF'

# ─── BoWSys runtime data (не коммитить) ───
data/backups/
data/debug_camera/
data/test/
data/*.bak
data/*.bak-*
data/lanes_snapshot.json
data/lanes_snapshot.json.bak*
data/firmware/*.bin
data/firmware/*.tmp
registry/registry.json
registry/registry.json.bak*
runtime/
_patch_backups/
*.tgz

# ─── Patch scripts (temp, в корне) ───
/*.sh
/*.py
!/scripts/*.sh
!/scripts/*.py

# ─── Python ───
__pycache__/
*.pyc
*.pyo
.venv/
venv/

# ─── Node ───
node_modules/
.vite/
dist/

# ─── OS ───
.DS_Store
*.swp
*~
EOF
    echo "  ✅ .gitignore создан/дополнен"
else
    echo "  [skip] .gitignore уже настроен"
fi

echo ""
echo "════════ 2. Убрать из git-индекса runtime data ════════"

# data/backups/ — удалить из индекса, оставить на диске
if git ls-files data/backups/ | head -1 | grep -q .; then
    git rm -r --cached --quiet data/backups/ 2>/dev/null
    echo "  ✅ data/backups/ убрано из индекса"
else
    echo "  [skip] data/backups/ уже не в индексе"
fi

# registry/registry.json — runtime
if git ls-files registry/registry.json | grep -q .; then
    git rm --cached --quiet registry/registry.json 2>/dev/null
    echo "  ✅ registry/registry.json убрано из индекса"
fi

# data/lanes_snapshot.json — runtime
if git ls-files data/lanes_snapshot.json | grep -q .; then
    git rm --cached --quiet data/lanes_snapshot.json 2>/dev/null
    echo "  ✅ data/lanes_snapshot.json убрано из индекса"
fi

# _patch_backups/ — временные
if git ls-files _patch_backups/ | head -1 | grep -q .; then
    git rm -r --cached --quiet _patch_backups/ 2>/dev/null
    echo "  ✅ _patch_backups/ убрано из индекса"
fi

echo ""
echo "════════ 3. Статус после очистки ════════"
echo "── Файлы для коммита (без data/, backups/, patch-скриптов) ──"
git status --short | grep -vE '(data/|registry/|_patch_backups/|\.sh$|\.py$|\.tgz$)' | head -30

echo ""
echo "── Сколько осталось мусора в статусе ──"
git status --short | wc -l

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  1. Проверить, что settings_mgr + datetime работают:"
echo "     ssh bowling@192.168.2.61 \"journalctl -u bowsys -n 50 | grep -iE 'NameError|sync loop'\""
echo "  2. Коммит изменений:"
echo "     git add scripts/deploy.sh"
echo "     git commit -m 'fix(deploy): cleanup old bundles on prod'"
echo ""
echo "Если хочешь закоммитить все patch-скрипты отдельно:"
echo "  git add '*.sh' && git commit -m 'scripts: patch scripts from session'"
