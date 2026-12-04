#!/usr/bin/env python3
"""BoWSys — state_manager.record_roll: убрать game_over=True и intermission_started_at.

Предыдущий патч (apply_state_manager_game_over.py) добавил в record_roll:
    lane["game_over"] = True
    lane["intermission_started_at"] = time.time()
Это ломает публикацию GAME_OVER в fastapi_app._manual_shot_impl
(там проверка if _completed: теперь срабатывает, но game_over уже True,
поэтому fastapi_app ставит game_over=True повторно — не страшно, но
game_results до этого НЕ ставится).

Правильно: state_manager.record_roll оставляет только logger.info,
game_over=True и game_results ставит CALLER (fastapi_app / shot_controller).
"""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

# Гибкий regex: от маркера "# BoWSys: НЕ сбрасываем rolls" до конца logger.info
# в record_roll — заменяем на один комментарий.
OLD_RE = re.compile(
    r'(?P<indent>^[ \t]*)# BoWSys: НЕ сбрасываем rolls[^\n]*\n'
    r'(?:[ \t]*#[^\n]*\n)*'           # продолжение комментариев
    r'[ \t]*lane\["game_over"\] = True\n'
    r'[ \t]*lane\["intermission_started_at"\] = time\.time\(\)\n',
    re.MULTILINE,
)

NEW_TPL = (
    "# BoWSys: game_over=True и game_results ставит CALLER\n"
    "# (fastapi_app._manual_shot_impl / shot_controller._handle_shot_now)\n"
    "# ПОСЛЕ публикации GAME_OVER — иначе \"Итоги партии\" на TV пусты."
)


def _backup(rel: str) -> None:
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def patch_state_manager(dry: bool) -> tuple[int, int, int]:
    fp = ROOT / "server/modules/state_manager.py"
    if not fp.is_file():
        print("  ✗ state_manager.py не найден")
        return 0, 0, 1
    text = fp.read_text(encoding="utf-8")

    if "game_over=True и game_results ставит CALLER" in text:
        print("  = уже пропатчено")
        return 0, 1, 0

    m = OLD_RE.search(text)
    if not m:
        print("  ✗ блок '# BoWSys: НЕ сбрасываем rolls' + game_over=True не найден")
        # диагностика — что сейчас в record_roll
        idx = text.find('def record_roll')
        if idx == -1:
            print("    'def record_roll' не найден вообще")
        else:
            print(f"    record_roll на строке {text[:idx].count(chr(10))+1}")
            print("    фрагмент (первые 60 строк после def record_roll):")
            frag = text[idx:].split('\n')[:60]
            for ln in frag:
                print(f"    {ln}")
        return 0, 0, 1

    indent = m.group('indent')
    new_block = '\n'.join(indent + line for line in NEW_TPL.split('\n'))
    new_text = text[:m.start()] + new_block + '\n' + text[m.end():]

    if not dry:
        _backup("server/modules/state_manager.py")
        fp.write_text(new_text, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} убраны game_over=True и intermission_started_at")
    return 1, 0, 0


def _syntax_check() -> bool:
    import subprocess
    r = subprocess.run(
        [sys.executable, "-c", "import server.modules.state_manager"],
        cwd=str(ROOT), capture_output=True, text=True)
    if r.returncode != 0:
        print(f"\n  ✗ SYNTAX/IMPORT FAIL:\n{r.stderr[-2000:]}")
        return False
    print("\n  ✔ state_manager.py импортируется без ошибок")
    return True


def cmd_apply(dry: bool) -> int:
    print("BoWSys — state_manager: убрать game_over=True из record_roll")
    print(f"Корень: {ROOT}")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)
    print("\n▶ state_manager.py")
    a, s, e = patch_state_manager(dry)
    print("\n" + "═" * 72)
    print(f"Итого: ✓ {a} применено · = {s} уже было · ✗ {e} ошибок")
    if a and not dry:
        if not _syntax_check():
            print("\n⚠ Патч сломал импорт — откат: python3 apply_state_manager_fix2.py --revert")
            return 1
        print(f"\nБэкап: {BACKUP_DIR}")
        print(f"Откат:  python3 {Path(__file__).name} --revert")
        print("\nДальше:")
        print("  1. systemctl restart bowsys")
        print("  2. /tmp/test_10th_frame.sh xxx")
        print("  3. TV: 'Итоги партии' → 'T — 30'")
    return 1 if e else 0


def cmd_revert() -> int:
    if not BACKUP_DIR.parent.is_dir():
        print("✗ Нет бэкапов")
        return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands:
        print("✗ Нет бэкапов")
        return 1
    latest = cands[-1]
    print(f"Откат из: {latest}")
    n = 0
    for fp in latest.rglob("*"):
        if not fp.is_file():
            continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  ↺ {rel}")
        n += 1
    print(f"\nОткачено: {n}")
    return 0


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
