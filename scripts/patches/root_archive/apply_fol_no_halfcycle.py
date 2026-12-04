#!/usr/bin/env python3
"""Fix: убрать HALF_CYCLE из _handle_fol (FOL не должен дёргать реле)."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t): (ROOT / rel).write_text(t, encoding="utf-8")


def fix(dry):
    rel = "server/modules/shot_controller.py"
    if not (ROOT / rel).is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = _r(rel)

    # Найдём _handle_fol
    m = re.search(r'(    async def _handle_fol\([^)]*\):[\s\S]*?)(?=\n    async def |\n    def |\Z)', text)
    if not m:
        print(f"  x _handle_fol not found"); return 0, 0, 1
    fn_body = m.group(1)

    # Ищем вызовы реле внутри _handle_fol
    calls = []
    for pat, name in [
        (r'self\._send_half_cycle\(', '_send_half_cycle'),
        (r'self\._send_cycle\(', '_send_cycle'),
        (r'self\._send_mod_12\(', '_send_mod_12'),
        (r'self\._send_strike\(', '_send_strike'),
        (r'self\.udp_sender\.half_cycle\(', 'udp.half_cycle'),
        (r'self\.udp_sender\.cycle\(', 'udp.cycle'),
        (r'self\.udp_sender\.mod_1_2\(', 'udp.mod_1_2'),
        (r'self\.udp_sender\.strike_pulse\(', 'udp.strike_pulse'),
    ]:
        for mm in re.finditer(pat, fn_body):
            line_start = fn_body.rfind('\n', 0, mm.start()) + 1
            line_end = fn_body.find('\n', mm.start())
            line = fn_body[line_start:line_end].strip()
            calls.append((name, line))

    if not calls:
        print(f"  = в _handle_fol нет вызовов реле — проблема не здесь")
        return 0, 1, 0

    print(f"  ! Найдено {len(calls)} вызовов реле в _handle_fol:")
    for name, line in calls:
        print(f"      {name}: {line}")

    # Закомментируем все эти вызовы
    new_fn = fn_body
    for pat in [
        r'self\._send_half_cycle\(',
        r'self\._send_cycle\(',
        r'self\._send_mod_12\(',
        r'self\._send_strike\(',
        r'self\.udp_sender\.half_cycle\(',
        r'self\.udp_sender\.cycle\(',
        r'self\.udp_sender\.mod_1_2\(',
        r'self\.udp_sender\.strike_pulse\(',
    ]:
        # Заменяем строку "self._send_xxx(...)" на "# [v5.6.0-fix] FOL не дёргает реле\n    # self._send_xxx(...)"
        # Проще: находим все строки с этими вызовами и комментируем их целиком
        new_fn = re.sub(rf'^(\s*)(.*{pat}.*)$',
                        r'\1# [v5.6.0-fix] FOL не должен дёргать реле: \2',
                        new_fn, flags=re.MULTILINE)

    text = text[:m.start()] + new_fn + text[m.end():]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1

    if not dry:
        _backup(rel); _w(rel, text)
    print(f"  v закомментированы все вызовы реле в _handle_fol")
    return 1, 0, 0


def cmd_apply(dry):
    print("Fix: FOL не дёргает HALF_CYCLE")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  sudo systemctl restart bowsys")
        print("  sleep 3")
        print("  # Подать + на FOL → смотреть реле 14 (не должно дёргаться)")
    return 1 if e else 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
