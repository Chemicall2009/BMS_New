#!/usr/bin/env python3
"""Fix: добавить apply_sensor_polarity в RegistryManager."""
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
def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


def fix(dry):
    rel = "server/modules/registry_manager.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "def apply_sensor_polarity" in text:
        return _skip("already has apply_sensor_polarity")

    # Найдём класс RegistryManager и его __init__
    cls_m = re.search(r'class\s+RegistryManager[^:]*:\s*\n', text)
    if not cls_m:
        return _fail("class RegistryManager not found")
    cls_start = cls_m.end()

    # Найдём __init__ (с любыми отступами)
    init_m = re.search(r'\n([ \t]+)def\s+__init__\s*\(', text[cls_start:])
    if not init_m:
        # fallback: ищем первое "def " внутри класса
        first_def = re.search(r'\n([ \t]+)def\s+', text[cls_start:])
        if not first_def:
            return _fail("no methods in RegistryManager")
        insert_pos = cls_start + first_def.start() + 1
        indent = first_def.group(1)
    else:
        indent = init_m.group(1)
        # Найдём конец __init__ (следующий "\n{indent}def ")
        after_init = text[cls_start + init_m.end():]
        nxt = re.search(rf'\n{re.escape(indent)}def\s+', after_init)
        if not nxt:
            # до конца файла
            insert_pos = len(text)
        else:
            insert_pos = cls_start + init_m.end() + nxt.start() + 1

    method = (
        f'{indent}def apply_sensor_polarity(self, udp_sender, settings_mgr) -> int:\n'
        f'{indent}    """Применить полярность датчиков на все FBox (FW 6.5.0+).\n'
        f'\n'
        f'{indent}    Возвращает количество устройств, куда успешно отправлено.\n'
        f'{indent}    """\n'
        f'{indent}    try:\n'
        f'{indent}        gs = settings_mgr.get().get("gameSettings", {{}}) or {{}}\n'
        f'{indent}        pol = gs.get("sensorPolarity") or {{}}\n'
        f'{indent}    except Exception:\n'
        f'{indent}        return 0\n'
        f'{indent}    if not isinstance(pol, dict) or not pol:\n'
        f'{indent}        return 0\n'
        f'{indent}    count = 0\n'
        f'{indent}    for key, dev in list(getattr(self, "devices", {{}}).items()):\n'
        f'{indent}        ip = dev.get("ip") if isinstance(dev, dict) else None\n'
        f'{indent}        if not ip:\n'
        f'{indent}            continue\n'
        f'{indent}        try:\n'
        f'{indent}            ok = udp_sender.set_polarity(\n'
        f'{indent}                ip,\n'
        f'{indent}                bd1=pol.get("bd1"), bd2=pol.get("bd2"),\n'
        f'{indent}                fol=pol.get("fol"), nd2=pol.get("2nd"),\n'
        f'{indent}            )\n'
        f'{indent}            if ok:\n'
        f'{indent}                count += 1\n'
        f'{indent}                _log = getattr(self, "logger", None)\n'
        f'{indent}                if _log is None:\n'
        f'{indent}                    import logging\n'
        f'{indent}                    _log = logging.getLogger("BoWSys.RegistryManager")\n'
        f'{indent}                _log.info("[POLARITY] %s (%s): bd1=%s bd2=%s fol=%s 2nd=%s",\n'
        f'{indent}                          key, ip, pol.get("bd1"), pol.get("bd2"),\n'
        f'{indent}                          pol.get("fol"), pol.get("2nd"))\n'
        f'{indent}        except Exception as e:\n'
        f'{indent}            import logging\n'
        f'{indent}            logging.getLogger("BoWSys.RegistryManager").warning(\n'
        f'{indent}                "[POLARITY] %s (%s) failed: %s", key, ip, e)\n'
        f'{indent}    return count\n'
        f'\n'
    )
    text = text[:insert_pos] + method + text[insert_pos:]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")

    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("registry_manager: +apply_sensor_polarity()", dry)


def cmd_apply(dry):
    print("Fix: apply_sensor_polarity in RegistryManager")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  sudo systemctl restart bowsys")
        print("  sleep 3")
        print("  curl -s -X POST http://127.0.0.1:3000/api/debug/reapply_polarity | python3 -m json.tool")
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
