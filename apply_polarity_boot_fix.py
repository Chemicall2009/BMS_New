#!/usr/bin/env python3
"""Fix:
1. main.py — settings_mgr перед apply_sensor_polarity (boot)
2. Fbox7.ino — _reattachInterrupts(first_time): без detach при первом вызове
3. Fbox7.ino — Serial для SET_POLARITY (cmd/updated/no change)
"""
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


# ═══════════════════════════════════════════════════════════════════════
# 1. main.py — создать settings_mgr перед boot hook
# ═══════════════════════════════════════════════════════════════════════
def fix_main_py(dry):
    rel = "server/main.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)

    if "settings_mgr = SettingsManager" in text and "apply_sensor_polarity" in text:
        # Проверим, что settings_mgr создан ДО apply_sensor_polarity
        pos_sm = text.find("settings_mgr = SettingsManager")
        pos_ap = text.find("apply_sensor_polarity")
        if pos_sm != -1 and pos_sm < pos_ap:
            return _skip("main.py already creates settings_mgr before apply_sensor_polarity")

    # Найдём блок с apply_sensor_polarity
    m = re.search(
        r'(\n[ \t]+# v5\.6\.0:.*?\n'
        r'[ \t]+try:\n'
        r'[ \t]+_pol_n\s*=\s*registry_mgr\.apply_sensor_polarity\(udp_sender,\s*settings_mgr\)[\s\S]*?'
        r'[ \t]+except\s+Exception\s+as\s+_e:\n'
        r'[ \t]+logger\.warning\([^\n]*\n)',
        text
    )
    if not m:
        # Более гибкий поиск
        m = re.search(
            r'(\n[ \t]+try:\n[ \t]+_pol_n\s*=\s*registry_mgr\.apply_sensor_polarity\(udp_sender,\s*settings_mgr\)[\s\S]*?'
            r'except\s+Exception\s+as\s+_e:\n[ \t]+logger\.warning\([^\n]*\n)',
            text
        )
    if not m:
        return _fail("boot hook apply_sensor_polarity block not found")

    insert_pos = m.start()
    inject = (
        "\n    # v5.6.0-fix: settings_mgr для apply_sensor_polarity\n"
        "    try:\n"
        "        from .modules.settings_manager import SettingsManager as _SettingsManager\n"
        "        settings_mgr = _SettingsManager(\"data/settings.json\")\n"
        "    except Exception as _e:\n"
        "        settings_mgr = None\n"
        "        logger.warning(\"[BOOT] settings_mgr init failed: %s\", _e)\n"
    )
    # Оборачиваем apply_sensor_polarity в условие settings_mgr is not None
    block = m.group(1)
    # Заменим "try:" на "if settings_mgr is not None:\n    try:" (с сохранением отступа)
    indent_m = re.search(r'\n([ \t]+)try:', block)
    if indent_m:
        ind = indent_m.group(1)
        block_new = block.replace(
            f"\n{ind}try:",
            f"\n{ind}if settings_mgr is not None:\n{ind}    try:",
            1,
        )
        # Заменяем только первую "try" на вложенную
        # (в блоке только одна try, это safe)
        # Теперь надо также увеличить отступы внутри try на 4
        lines = block_new.split("\n")
        out_lines = []
        in_try = False
        for ln in lines:
            if re.search(rf'^{ind}if settings_mgr is not None:', ln):
                out_lines.append(ln)
                in_try = True
                continue
            if in_try and ln.startswith(ind + "    try:"):
                out_lines.append(ln)
                continue
            if in_try and ln.startswith(ind + "        "):
                out_lines.append(ln)
                continue
            if in_try and ln.strip() == "":
                out_lines.append(ln)
                continue
            if in_try and (ln.startswith(ind + "    _pol_n") or ln.startswith(ind + "    if _pol_n")
                           or ln.startswith(ind + "        logger.info") or ln.startswith(ind + "    except")):
                # Увеличиваем отступ на 4
                out_lines.append("    " + ln)
                continue
            if in_try and ln.strip() and not ln.startswith(ind):
                in_try = False
            out_lines.append(ln)
        block = "\n".join(out_lines)

    text = text[:insert_pos] + inject + block + text[m.end():]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")

    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("main.py: +settings_mgr перед apply_sensor_polarity", dry)


# ═══════════════════════════════════════════════════════════════════════
# 2. Fbox7.ino — _reattachInterrupts(first_time)
# ═══════════════════════════════════════════════════════════════════════
def fix_reattach(dry):
    rel = "fbox32/Fbox7/Fbox7.ino"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)

    if "void _reattachInterrupts(bool first_time" in text:
        return _skip("_reattachInterrupts already has first_time param")

    old = (
        'void _reattachInterrupts() {\n'
        '  detachInterrupt(digitalPinToInterrupt(PIN_BD1));\n'
        '  detachInterrupt(digitalPinToInterrupt(PIN_BD2));\n'
        '  detachInterrupt(digitalPinToInterrupt(PIN_FOL));\n'
        '  detachInterrupt(digitalPinToInterrupt(PIN_2ND));\n'
        '  int modeBD = (_polBD1 == HIGH) ? RISING : FALLING;\n'
        '  int modeFOL = (_polFOL == HIGH) ? RISING : FALLING;\n'
        '  attachInterrupt(digitalPinToInterrupt(PIN_BD1), isrBD1, modeBD);\n'
        '  attachInterrupt(digitalPinToInterrupt(PIN_BD2), isrBD2, modeBD);\n'
        '  attachInterrupt(digitalPinToInterrupt(PIN_FOL), isrFOL, modeFOL);\n'
        '  attachInterrupt(digitalPinToInterrupt(PIN_2ND), isr2ND, modeFOL);\n'
        '}'
    )
    new = (
        'void _reattachInterrupts(bool first_time = false) {\n'
        '  if (!first_time) {\n'
        '    detachInterrupt(digitalPinToInterrupt(PIN_BD1));\n'
        '    detachInterrupt(digitalPinToInterrupt(PIN_BD2));\n'
        '    detachInterrupt(digitalPinToInterrupt(PIN_FOL));\n'
        '    detachInterrupt(digitalPinToInterrupt(PIN_2ND));\n'
        '  }\n'
        '  int modeBD = (_polBD1 == HIGH) ? RISING : FALLING;\n'
        '  int modeFOL = (_polFOL == HIGH) ? RISING : FALLING;\n'
        '  attachInterrupt(digitalPinToInterrupt(PIN_BD1), isrBD1, modeBD);\n'
        '  attachInterrupt(digitalPinToInterrupt(PIN_BD2), isrBD2, modeBD);\n'
        '  attachInterrupt(digitalPinToInterrupt(PIN_FOL), isrFOL, modeFOL);\n'
        '  attachInterrupt(digitalPinToInterrupt(PIN_2ND), isr2ND, modeFOL);\n'
        '}'
    )
    if old not in text:
        # Попробуем мягкий поиск
        m = re.search(
            r'(void _reattachInterrupts\(\)\s*\{)([\s\S]*?)(\n\})',
            text
        )
        if not m:
            return _fail("_reattachInterrupts() not found")
        body = m.group(2)
        # Добавим условие вокруг detach
        body_new = body
        for pin in ["PIN_BD1", "PIN_BD2", "PIN_FOL", "PIN_2ND"]:
            pat = rf'detachInterrupt\(digitalPinToInterrupt\({pin}\)\);'
            body_new = re.sub(pat, '', body_new, count=1)
        # Убираем пустые строки
        body_new = re.sub(r'\n\s*\n', '\n', body_new)
        # Собираем detach внутри if
        detach_block = (
            '\n  if (!first_time) {\n'
            '    detachInterrupt(digitalPinToInterrupt(PIN_BD1));\n'
            '    detachInterrupt(digitalPinToInterrupt(PIN_BD2));\n'
            '    detachInterrupt(digitalPinToInterrupt(PIN_FOL));\n'
            '    detachInterrupt(digitalPinToInterrupt(PIN_2ND));\n'
            '  }'
        )
        text = text[:m.start(1)] + m.group(1).replace('()', '(bool first_time = false)') + detach_block + body_new + m.group(3) + text[m.end():]
    else:
        text = text.replace(old, new, 1)

    # В setup() — вызвать с first_time=true
    old_setup = '  _loadPolarity();\n  _reattachInterrupts();'
    new_setup = '  _loadPolarity();\n  _reattachInterrupts(/*first_time=*/true);'
    if old_setup in text:
        text = text.replace(old_setup, new_setup, 1)
    else:
        # fallback: любой "_reattachInterrupts();" в setup-контексте
        pass

    # В SET_POLARITY — _reattachInterrupts() (по умолчанию first_time=false) — уже так

    if text.count("{") != text.count("}"):
        return _fail(f"brace mismatch: {{={text.count('{')} }}={text.count('}')}")

    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("Fbox7.ino: _reattachInterrupts(first_time) + setup(true)", dry)


# ═══════════════════════════════════════════════════════════════════════
# 3. Fbox7.ino — Serial для SET_POLARITY (если ещё нет)
# ═══════════════════════════════════════════════════════════════════════
def fix_polarity_logs(dry):
    rel = "fbox32/Fbox7/Fbox7.ino"
    text = _r(rel)

    if 'Serial.printf("[POLARITY] cmd:' in text and 'Serial.println("[POLARITY] no change")' in text:
        return _skip("SET_POLARITY already has Serial logs")

    applied = 0
    # 3.1 Serial.printf cmd
    m = re.search(r'(else if \(strncmp\(buf, "SET_POLARITY", 12\) == 0\) \{\n)', text)
    if m and 'Serial.printf("[POLARITY] cmd:' not in text:
        text = text[:m.end()] + '    Serial.printf("[POLARITY] cmd: %s\\n", cmd);\n' + text[m.end():]
        print(f"  {'~' if dry else 'v'} +Serial [POLARITY] cmd")
        applied += 1

    # 3.2 Serial updated / no change
    if 'Serial.println("[POLARITY] no change")' not in text:
        old_tail = (
            '    if (changed > 0) {\n'
            '      _persistPolarity();\n'
            '      _reattachInterrupts();\n'
            '      Serial.printf("[POLARITY] updated %d fields, persisted\\n", changed);\n'
            '    } else {\n'
            '    }\n'
        )
        new_tail = (
            '    if (changed > 0) {\n'
            '      _persistPolarity();\n'
            '      _reattachInterrupts();\n'
            '      Serial.printf("[POLARITY] updated %d fields, persisted\\n", changed);\n'
            '    } else {\n'
            '      Serial.println("[POLARITY] no change");\n'
            '    }\n'
        )
        if old_tail in text:
            text = text.replace(old_tail, new_tail, 1)
            print(f"  {'~' if dry else 'v'} +Serial [POLARITY] no change")
            applied += 1

    if applied == 0:
        return _skip("SET_POLARITY logs already present")

    try:
        if text.count("{") != text.count("}"):
            return _fail(f"brace mismatch: {{={text.count('{')} }}={text.count('}')}")
    except Exception:
        pass

    if not dry:
        _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


def cmd_apply(dry):
    print("Polarity boot fix + Serial logs")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("main.py: settings_mgr для boot apply", fix_main_py),
        ("Fbox7.ino: _reattachInterrupts(first_time)", fix_reattach),
        ("Fbox7.ino: Serial для SET_POLARITY", fix_polarity_logs),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {s} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        import subprocess
        if (ROOT / "server/main.py").is_file():
            r = subprocess.run([sys.executable, "-c", "import ast; ast.parse(open('server/main.py').read())"],
                              cwd=str(ROOT), capture_output=True, text=True)
            print(f"  {'v' if r.returncode == 0 else 'x'} server/main.py: syntax")
            if r.returncode != 0: print(f"    {r.stderr[:300]}")
        print("\nДальше:")
        print("  arduino-cli compile --fqbn esp32:esp32:esp32 --build-path /tmp/fboxbuild fbox32/Fbox7")
        print("  # OTA залить fbox7-v6.5.x.bin на FBox")
        print("  sudo systemctl restart bowsys")
    return 1 if te else 0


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
