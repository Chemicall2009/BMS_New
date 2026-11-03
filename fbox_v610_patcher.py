#!/usr/bin/env python3
"""fbox_v610_patcher.py — BoWSys backend patcher for F-Box v6.1.0 (STRIKE_PULSE).

Точные патчи (без эвристик), идемпотентные, с бэкапами и auto-rollback.

  P1  protocol.py       + CMD_STRIKE_PULSE
  P2  udp_sender.py     + import + def strike_pulse()
  P3  shot_controller.py  elif len(standing_pins)==0 → STRIKE_PULSE при ball=1
  P4  udp_listener.py   + ACK-лог на STRIKE_PULSE_SENT

Usage:
  python3 fbox_v610_patcher.py                # dry-run
  python3 fbox_v610_patcher.py --apply        # применить + restart
  python3 fbox_v610_patcher.py --apply --no-restart
  python3 fbox_v610_patcher.py --verify       # проверить патчи
  python3 fbox_v610_patcher.py --rollback     # откатить последний прогон
"""

import argparse
import json
import re
import shutil
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

TAG = "# FBOX_v6.1.0_PATCH"
USE_COLOR = sys.stdout.isatty()


def _c(code, s):
    return f"\033[{code}m{s}\033[0m" if USE_COLOR else s


def ok(s):    return _c("32", s)
def warn(s):  return _c("33", s)
def err(s):   return _c("31", s)
def info(s):  return _c("36", s)
def dim(s):   return _c("2", s)
def bold(s):  return _c("1", s)


def h(title):
    print()
    print(bold("═" * 72))
    print(bold(f"  {title}"))
    print(bold("═" * 72))


def now_ts():
    return datetime.now().strftime("%Y%m%d-%H%M%S")


def read(p):
    return p.read_text(encoding="utf-8")


def write(p, content):
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(content, encoding="utf-8")
    tmp.replace(p)


def backup(p, bdir):
    bdir.mkdir(parents=True, exist_ok=True)
    b = bdir / (p.name + ".bak." + now_ts())
    shutil.copy2(p, b)
    return b


# ============================================================================
# P1: protocol.py — CMD_STRIKE_PULSE
# ============================================================================
def patch_protocol(root, dry, bdir, manifest):
    p = root / "server/modules/protocol.py"
    if not p.exists():
        return False, "file not found"
    content = read(p)
    if "CMD_STRIKE_PULSE" in content:
        return True, "already present"

    m = re.search(r'^(CMD_HALF_CYCLE\s*=\s*["\']HALF_CYCLE["\'])\s*\n',
                  content, re.MULTILINE)
    if not m:
        return False, "anchor CMD_HALF_CYCLE = \"HALF_CYCLE\" not found"

    insert = 'CMD_STRIKE_PULSE = "STRIKE_PULSE"    ' + TAG + '\n'
    new = content[:m.end()] + insert + content[m.end():]

    if dry:
        return True, "dry-run (insert after CMD_HALF_CYCLE)"
    b = backup(p, bdir)
    write(p, new)
    manifest["protocol"] = {"file": str(p.relative_to(root)), "backup": str(b)}
    return True, f"applied (backup: {b.name})"


# ============================================================================
# P2: udp_sender.py — import + def strike_pulse()
# ============================================================================
def patch_udp_sender(root, dry, bdir, manifest):
    p = root / "server/modules/udp_sender.py"
    if not p.exists():
        return False, "file not found"
    content = read(p)
    if "def strike_pulse" in content:
        return True, "already present"

    changed = False

    # 2.1. Импорт
    if "CMD_STRIKE_PULSE" not in content:
        m = re.search(r'^(\s*)CMD_HALF_CYCLE,\s*\n', content, re.MULTILINE)
        if not m:
            return False, "anchor 'CMD_HALF_CYCLE,' in imports not found"
        indent = m.group(1)
        insert = f'{indent}CMD_STRIKE_PULSE,    {TAG}\n'
        content = content[:m.end()] + insert + content[m.end():]
        changed = True

    # 2.2. Метод strike_pulse() после half_cycle()
    m = re.search(
        r'(    def half_cycle\([^\n]*\)[^\n]*:\n'
        r'(?:        [^\n]*\n)+)',
        content
    )
    if not m:
        return False, "anchor 'def half_cycle' not found"
    method = (
        f'\n    def strike_pulse(self, ip: str) -> bool:    {TAG}\n'
        f'        """v6.1.0: STRIKE_PULSE → G15 pinspotter signal."""\n'
        f'        return self.send_raw(ip, CMD_STRIKE_PULSE)\n'
    )
    new = content[:m.end()] + method + content[m.end():]

    if dry:
        return True, "dry-run (import + method)"
    b = backup(p, bdir)
    write(p, new)
    manifest["udp_sender"] = {"file": str(p.relative_to(root)), "backup": str(b)}
    return True, f"applied (backup: {b.name})"


# ============================================================================
# P3: shot_controller.py — STRIKE_PULSE вместо CYCLE при ball=1, standing=0
# ============================================================================
def patch_shot_controller(root, dry, bdir, manifest):
    p = root / "server/modules/shot_controller.py"
    if not p.exists():
        return False, "file not found"
    content = read(p)
    if "STRIKE → STRIKE_PULSE" in content:
        return True, "already present"

    pattern = re.compile(
        r'(?P<indent>[ \t]+)elif len\(standing_pins\) == 0:\s*\n'
        r'(?P=indent)    logger\.info\("Lane %d: strike/all down → CYCLE:500", lane_id\)\s*\n'
        r'(?P=indent)    self\.udp_sender\.cycle\(fbox_ip, 500\)\s*\n'
    )
    m = pattern.search(content)
    if not m:
        return False, "anchor 'elif len(standing_pins) == 0' block not found"

    indent = m.group("indent")
    replacement = (
        f'{indent}elif len(standing_pins) == 0:\n'
        f'{indent}    # {TAG}: STRIKE (ball=1) → STRIKE_PULSE (G15);\n'
        f'{indent}    # SPARE (ball=2) → CYCLE:500 (std re-rack)\n'
        f'{indent}    if ball_before == 1:\n'
        f'{indent}        logger.info("Lane %d: STRIKE → STRIKE_PULSE (G15)", lane_id)\n'
        f'{indent}        self.udp_sender.strike_pulse(fbox_ip)\n'
        f'{indent}    else:\n'
        f'{indent}        logger.info("Lane %d: SPARE → CYCLE:500 (std re-rack)", lane_id)\n'
        f'{indent}        self.udp_sender.cycle(fbox_ip, 500)\n'
    )
    new = content[:m.start()] + replacement + content[m.end():]

    if dry:
        return True, "dry-run (replace standing_pins==0 branch)"
    b = backup(p, bdir)
    write(p, new)
    manifest["shot_controller"] = {"file": str(p.relative_to(root)), "backup": str(b)}
    return True, f"applied (backup: {b.name})"


# ============================================================================
# P4: udp_listener.py — ACK-лог STRIKE_PULSE_SENT
# ============================================================================
def patch_udp_listener(root, dry, bdir, manifest):
    p = root / "server/modules/udp_listener.py"
    if not p.exists():
        return False, "file not found"
    content = read(p)
    if "STRIKE_PULSE_SENT" in content:
        return True, "already present"

    m = re.search(r'^([ \t]*)# Handle Lane Set Ack[ \t]*\n',
                  content, re.MULTILINE)
    if not m:
        return False, "anchor '# Handle Lane Set Ack' not found"

    indent = m.group(1)
    insert = (
        f'{indent}# {TAG}: STRIKE_PULSE ACK\n'
        f'{indent}if event.name == "STRIKE_PULSE_SENT":\n'
        f'{indent}    logger.info("[F-Box] STRIKE_PULSE ACKed from %s", source_ip)\n'
        f'{indent}    return\n'
        f'\n'
    )
    new = content[:m.start()] + insert + content[m.start():]

    if dry:
        return True, "dry-run (insert ACK block before Lane Set)"
    b = backup(p, bdir)
    write(p, new)
    manifest["udp_listener"] = {"file": str(p.relative_to(root)), "backup": str(b)}
    return True, f"applied (backup: {b.name})"


# ============================================================================
# Проверки
# ============================================================================
def check_syntax(files):
    failed = []
    for f in files:
        r = subprocess.run([sys.executable, "-m", "py_compile", str(f)],
                           capture_output=True, text=True)
        if r.returncode != 0:
            failed.append((f, r.stderr))
    return failed


def verify(root):
    h("VERIFY")
    checks = [
        ("protocol.py",       "CMD_STRIKE_PULSE"),
        ("udp_sender.py",     "def strike_pulse"),
        ("shot_controller.py", "STRIKE → STRIKE_PULSE"),
        ("udp_listener.py",   "STRIKE_PULSE_SENT"),
    ]
    all_ok = True
    for fname, marker in checks:
        p = root / "server/modules" / fname
        if not p.exists():
            print(err(f"  ✗ {fname}: file missing"))
            all_ok = False
            continue
        if marker in read(p):
            print(ok(f"  ✓ {fname}: {marker}"))
        else:
            print(warn(f"  ✗ {fname}: '{marker}' not found"))
            all_ok = False
    return all_ok


def rollback(root, bdir):
    h("ROLLBACK")
    manifests = sorted((root / "runtime").glob("fbox_v610_manifest_*.json"))
    if not manifests:
        print(warn("  ⚠ манифест не найден"))
        return False
    mpath = manifests[-1]
    print(f"  manifest: {mpath.name}")
    data = json.loads(mpath.read_text())
    n = 0
    for k, v in data.items():
        if k.startswith("_"):
            continue
        bk = Path(v.get("backup", ""))
        tg = root / v["file"]
        if bk.exists() and tg.exists():
            shutil.copy2(bk, tg)
            print(ok(f"  ✓ restored {v['file']}"))
            n += 1
        else:
            print(warn(f"  ⚠ skip {v.get('file')} (backup missing)"))
    print()
    if n:
        print(ok(f"  откачено {n} файл(ов)"))
        print(dim("  → sudo systemctl restart bowsys.service"))
    return True


# ============================================================================
# main
# ============================================================================
def main():
    ap = argparse.ArgumentParser(description="BoWSys v6.1.0 patcher")
    ap.add_argument("--root", default="/home/rog/BoWSys")
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--rollback", action="store_true")
    ap.add_argument("--verify", action="store_true")
    ap.add_argument("--no-restart", action="store_true")
    ap.add_argument("--no-color", action="store_true")
    args = ap.parse_args()

    global USE_COLOR
    if args.no_color:
        USE_COLOR = False

    root = Path(args.root).resolve()
    if not root.exists():
        print(err(f"ERROR: root not found: {root}"))
        return 2

    bdir = root / "runtime" / "fboxpatcher_backups"

    if args.rollback:
        return 0 if rollback(root, bdir) else 1
    if args.verify:
        return 0 if verify(root) else 1

    dry = not args.apply
    mode_str = "DRY-RUN" if dry else "APPLY"
    h(f"{mode_str}  root={root}")

    # Проверка что сервис сейчас active
    r = subprocess.run(["systemctl", "is-active", "bowsys.service"],
                       capture_output=True, text=True)
    svc = r.stdout.strip()
    print(f"  bowsys.service: {info(svc)}")

    manifest = {"_ts": now_ts(), "_root": str(root), "_mode": mode_str.lower()}

    h("ПАТЧИ")
    patches = [
        ("P1 protocol.py",      patch_protocol),
        ("P2 udp_sender.py",    patch_udp_sender),
        ("P3 shot_controller.py", patch_shot_controller),
        ("P4 udp_listener.py",  patch_udp_listener),
    ]
    changed = []
    for label, fn in patches:
        try:
            ok_flag, msg = fn(root, dry, bdir, manifest)
            mark = "✓" if ok_flag else "✗"
            line = f"  {mark} {label:22s} {msg}"
            print(ok(line) if ok_flag else warn(line))
            if ok_flag and msg.startswith("applied"):
                for k, v in manifest.items():
                    if not k.startswith("_"):
                        changed.append(root / v["file"])
        except Exception as e:
            print(err(f"  ✗ {label:22s} exception: {e}"))

    if dry:
        print()
        print(warn("  Это был dry-run. Для применения:"))
        print(dim("    python3 fbox_v610_patcher.py --apply"))
        return 0

    if not changed:
        print()
        print(warn("  нет изменённых файлов — патчи уже применены?"))
        return 0

    h("SYNTAX CHECK")
    failed = check_syntax(sorted(set(changed)))
    if failed:
        for f, e in failed:
            print(err(f"  ✗ {f.name}: {e.strip()[:300]}"))
        print()
        print(err("  SYNTAX ERROR — откатываю"))
        for k, v in manifest.items():
            if k.startswith("_"):
                continue
            shutil.copy2(v["backup"], root / v["file"])
            print(dim(f"    restored {v['file']}"))
        return 3
    for f in sorted(set(changed)):
        print(ok(f"  ✓ {f.name}"))

    # Манифест
    (root / "runtime").mkdir(parents=True, exist_ok=True)
    mpath = root / "runtime" / f"fbox_v610_manifest_{manifest['_ts']}.json"
    mpath.write_text(json.dumps(manifest, indent=2, ensure_ascii=False))
    print()
    print(ok(f"  manifest: {mpath.relative_to(root)}"))

    if args.no_restart:
        print(warn("  --no-restart: перезапуск пропущен"))
        return 0

    h("RESTART")
    print(info("  → sudo systemctl restart bowsys.service"))
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print(err(f"  ✗ {r.stderr.strip()[:200]}"))
        print(dim("  перезапусти вручную: sudo systemctl restart bowsys.service"))
        return 4
    time.sleep(3)
    r = subprocess.run(["systemctl", "is-active", "bowsys.service"],
                       capture_output=True, text=True)
    svc = r.stdout.strip()
    if svc == "active":
        print(ok(f"  service: {svc}"))
    else:
        print(err(f"  service: {svc}"))
        print(dim("  → journalctl -u bowsys.service -n 50 --no-pager"))
        return 5

    # Хвост логов
    time.sleep(2)
    r = subprocess.run(
        ["journalctl", "-u", "bowsys.service", "-n", "25", "--no-pager"],
        capture_output=True, text=True
    )
    h("LOG TAIL")
    lines = r.stdout.splitlines()
    has_error = any("Traceback" in l or " ERROR " in l for l in lines[-25:])
    for l in lines[-25:]:
        print(dim("  " + l))
    if has_error:
        print()
        print(warn("  ⚠ в хвосте есть ERROR/Traceback — проверь"))
        print(dim("    при проблемах: python3 fbox_v610_patcher.py --rollback"))
    else:
        print()
        print(ok("  ✓ в хвосте нет ERROR/Traceback"))

    h("ГОТОВО")
    print(f"  verify:   python3 {sys.argv[0]} --verify")
    print(f"  rollback: python3 {sys.argv[0]} --rollback")
    return 0


if __name__ == "__main__":
    sys.exit(main())
