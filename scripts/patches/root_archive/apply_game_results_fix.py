#!/usr/bin/env python3
"""BoWSys — fix: game_results не устанавливается из-за early game_over=True.

Проблема:
  record_roll ставит game_over=True СРАЗУ при all_done.
  _manual_shot_impl/_handle_shot_now проверяют `if _completed and not game_over:`
  → условие False → game_results не устанавливается → "Итоги партии" пусто.

Fix:
  1. state_manager.record_roll — НЕ ставить game_over=True (пусть это делает caller)
  2. fastapi_app._manual_shot_impl — `if _completed:` (не зависит от game_over)
  3. shot_controller._handle_shot_now — `if _completed:` (аналогично)
"""
from __future__ import annotations
import argparse, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS


def _backup(rel: str) -> None:
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def _patch_file(rel: str, edits, dry: bool) -> tuple[int, int, int]:
    fp = ROOT / rel
    if not fp.is_file():
        print(f"  ✗ {rel}: не найден")
        return 0, 0, len(edits)
    text = fp.read_text(encoding="utf-8")
    a = s = e = 0
    for name, old, new in edits:
        if new in text:
            print(f"  = {name} (уже есть)")
            s += 1
            continue
        if old not in text:
            print(f"  ✗ {name}: подстрока не найдена")
            e += 1
            continue
        text = text.replace(old, new, 1)
        print(f"  {'~' if dry else '✓'} {name}")
        a += 1
    if a and not dry:
        _backup(rel)
        fp.write_text(text, encoding="utf-8")
    return a, s, e


# ── state_manager.py — убрать game_over=True / intermission_started_at ─
SM_EDITS = [
    ("record_roll: не ставить game_over=True",
     'else:\n'
     '    # BoWSys: НЕ сбрасываем rolls/frames здесь — они нужны для\n'
     '    # отображения результатов (TV post-game, админка, GAME_OVER).\n'
     '    # Сброс произойдёт при следующем броске:\n'
     '    #   - shot_controller._start_new_game (при lane.game_over=True)\n'
     '    #   - fastapi_app._manual_shot_impl (при lane.game_over=True)\n'
     '    # или при новом /api/lanes/{id}/start.\n'
     '    lane["game_over"] = True\n'
     '    lane["intermission_started_at"] = time.time()\n'
     '    logger.info(\n'
     '        "Lane %d: Game complete (mode=%s, time_left=%s) — "\n'
     '        "rolls preserved until next throw",\n'
     '        lane_id, lane.get("mode"), lane.get("time_left_min"))',

     'else:\n'
     '    # BoWSys: rolls/frames/total_score сохранены для отображения.\n'
     '    # game_over=True и game_results устанавливает CALLER\n'
     '    # (fastapi_app._manual_shot_impl / shot_controller._handle_shot_now)\n'
     '    # ПОСЛЕ публикации GAME_OVER. Иначе "Итоги партии" на TV пусты.\n'
     '    logger.info(\n'
     '        "Lane %d: Game complete (mode=%s) — rolls preserved",\n'
     '        lane_id, lane.get("mode"))'),
]


# ── fastapi_app.py — if _completed: вместо if _completed and not game_over: ─
FA_EDITS = [
    ("_manual_shot_impl: if _completed:",
     '        _completed = lane.pop("game_completed_results", None)\n'
     '        if _completed and not lane.get("game_over"):',
     '        _completed = lane.pop("game_completed_results", None)\n'
     '        if _completed:'),
]


# ── shot_controller.py — тот же фикс ──────────────────────────────────
SC_EDITS = [
    ("_handle_shot_now: if _completed:",
     '        _completed = lane.pop("game_completed_results", None)\n'
     '        if _completed:\n'
     '            await self._finalize_game(lane, lane_id, _completed)',
     '        _completed = lane.pop("game_completed_results", None)\n'
     '        if _completed:\n'
     '            await self._finalize_game(lane, lane_id, _completed)'),
]


def cmd_apply(dry: bool) -> int:
    print("BoWSys — fix: game_results не устанавливается")
    print(f"Корень: {ROOT}")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)

    ta = ts = te = 0
    for title, rel, edits in [
        ("state_manager.py", "server/modules/state_manager.py", SM_EDITS),
        ("fastapi_app.py", "server/api/fastapi_app.py", FA_EDITS),
        ("shot_controller.py", "server/modules/shot_controller.py", SC_EDITS),
    ]:
        print(f"\n▶ {title}")
        a, s, e = _patch_file(rel, edits, dry)
        ta += a; ts += s; te += e

    print("\n" + "═" * 72)
    print(f"Итого: ✓ {ta} применено · = {ts} уже было · ✗ {te} ошибок")
    if te:
        print("\n⚠ Проверь ✗ — возможно, файл уже в другом состоянии.")
    if not dry and ta:
        print(f"\nБэкап: {BACKUP_DIR}")
        print(f"Откат:  python3 {Path(__file__).name} --revert")
        print("\nДальше:")
        print("  1. systemctl restart bowsys")
        print("  2. /tmp/test_10th_frame.sh xxx")
        print("  3. TV: 'Итоги партии' должна показать 'T — 30'")
    return 1 if te else 0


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
