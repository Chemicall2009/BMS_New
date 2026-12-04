#!/usr/bin/env python3
"""BoWSys — state_manager.record_roll: не сбрасывать rolls при завершении игры.

Баг: после последнего броска 10-го фрейма (любой режим, если status остаётся busy)
record_roll сбрасывает rolls/frames/total_score прямо в момент завершения.
Следствие: game_results считаются правильно (30), но TV и UI видят пустую
таблицу фреймов, показывая post-game overlay с результатом и пустыми ячейками.

Правильно: оставить rolls/frames как есть. Сброс выполнится при следующем
броске — _start_new_game (shot_controller.py) или _manual_shot_impl
(fastapi_app.py), которые проверяют lane.game_over=True.
"""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS


def _backup(rel: str) -> None:
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


# Ищем блок else с сбросом rolls (regex с любым отступом)
OLD_RE = re.compile(
    r'(?P<indent>^[ \t]*)else:\n'
    r'[ \t]*# Reset for next game if more left or time based\n'
    r'[ \t]*lane\["current_frame"\] = 1\n'
    r'[ \t]*for p in lane\["players"\]:\n'
    r'[ \t]*p\["rolls"\] = \[\]\n'
    r'[ \t]*p\["frames"\] = \[\]\n'
    r'[ \t]*p\["total_score"\] = 0\n'
    r'[ \t]*logger\.info\("Lane %d: Resetting for next game", lane_id\)\n',
    re.MULTILINE,
)

NEW_TPL = """else:
    # BoWSys: НЕ сбрасываем rolls/frames здесь — они нужны для
    # отображения результатов (TV post-game, админка, GAME_OVER).
    # Сброс произойдёт при следующем броске:
    #   - shot_controller._start_new_game (при lane.game_over=True)
    #   - fastapi_app._manual_shot_impl (при lane.game_over=True)
    # или при новом /api/lanes/{id}/start.
    lane["game_over"] = True
    lane["intermission_started_at"] = time.time()
    logger.info(
        "Lane %d: Game complete (mode=%s, time_left=%s) — "
        "rolls preserved until next throw",
        lane_id, lane.get("mode"), lane.get("time_left_min"))
"""


def patch_state_manager(dry: bool) -> tuple[int, int, int]:
    fp = ROOT / "server/modules/state_manager.py"
    if not fp.is_file():
        print("  ✗ state_manager.py не найден")
        return 0, 0, 1
    text = fp.read_text(encoding="utf-8")

    if "BoWSys: НЕ сбрасываем rolls/frames здесь" in text:
        print("  = уже пропатчено")
        return 0, 1, 0

    m = OLD_RE.search(text)
    if not m:
        print("  ✗ блок 'Reset for next game' не найден")
        print("    ищи: '# Reset for next game if more left or time based'")
        return 0, 0, 1

    indent = m.group('indent')
    new_text = '\n'.join(indent + line if line else '' for line in NEW_TPL.rstrip('\n').split('\n'))
    text = text[:m.start()] + new_text + '\n' + text[m.end():]

    if not dry:
        _backup("server/modules/state_manager.py")
        fp.write_text(text, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} state_manager.record_roll: rolls сохраняются до след. броска")
    return 1, 0, 0


def cmd_apply(dry: bool) -> int:
    print("BoWSys — state_manager: не сбрасывать rolls при game_over")
    print(f"Корень: {ROOT}")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)
    print("\n▶ state_manager.py")
    a, s, e = patch_state_manager(dry)
    print("\n" + "═" * 72)
    print(f"Итого: ✓ {a} применено · = {s} уже было · ✗ {e} ошибок")
    if not dry and a:
        print(f"\nБэкап: {BACKUP_DIR}")
        print(f"Откат:  python3 {Path(__file__).name} --revert")
        print("\nДальше:")
        print("  1. systemctl restart bowsys")
        print("  2. /tmp/test_10th_frame.sh xxx  — проверить XXX")
        print("  3. TV: post-game overlay должен показать X X X в 10-м фрейме, total 30")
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
