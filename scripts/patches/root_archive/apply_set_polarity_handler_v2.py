#!/usr/bin/env python3
"""Fix v2: SET_POLARITY handler — anchor = else if (strcmp(buf, "MOD_1_2"))."""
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
    rel = "fbox32/Fbox7/Fbox7.ino"
    if not (ROOT / rel).is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = _r(rel)

    if 'strncmp(buf, "SET_POLARITY"' in text:
        print(f"  = SET_POLARITY handler already present")
        return 0, 1, 0

    has_vars = "_polBD1" in text and "_polFOL" in text
    has_reattach = "void _reattachInterrupts()" in text
    has_persist = "_persistPolarity" in text
    has_lfs = "_levelFromStr" in text
    if not (has_vars and has_reattach and has_persist and has_lfs):
        print(f"  x prerequisites missing: vars={has_vars} reattach={has_reattach} persist={has_persist} lfs={has_lfs}")
        return 0, 0, 1

    # Ищем "else if (strcmp(buf, \"MOD_1_2\") == 0) {"
    anchor = 'else if (strcmp(buf, "MOD_1_2") == 0) {'
    pos = text.find(anchor)
    if pos == -1:
        # fallback — ищем "SHOT_ACK"
        anchor = 'else if (strcmp(buf, "SHOT_ACK") == 0) {'
        pos = text.find(anchor)
    if pos == -1:
        print(f"  x anchor not found"); return 0, 0, 1

    print(f"  i anchor found at pos {pos}: {anchor[:50]}")

    # Соберём блок (отступ 2 пробела — как в остальных else if)
    handler = (
        'else if (strncmp(buf, "SET_POLARITY", 12) == 0) {\n'
        '    // v6.5.0: SET_POLARITY:bd1=high:bd2=high:fol=low:2nd=low\n'
        '    Serial.printf("[POLARITY] cmd: %s\\n", cmd);\n'
        '    const char* _rest = cmd + 12;\n'
        '    if (*_rest == \':\') _rest++;\n'
        '    int _changed = 0;\n'
        '    char _tmp[96];\n'
        '    strncpy(_tmp, _rest, sizeof(_tmp) - 1); _tmp[sizeof(_tmp) - 1] = 0;\n'
        '    char* _saveptr = nullptr;\n'
        '    char* _tok = strtok_r(_tmp, ":", &_saveptr);\n'
        '    while (_tok) {\n'
        '      char* _eq = strchr(_tok, \'=\');\n'
        '      if (_eq) {\n'
        '        *_eq = 0;\n'
        '        const char* _key = _tok;\n'
        '        const char* _val = _eq + 1;\n'
        '        int _lv = _levelFromStr(_val);\n'
        '        if (_lv >= 0) {\n'
        '          if (strcasecmp(_key, "bd1") == 0 && _polBD1 != _lv) { _polBD1 = _lv; _changed++; }\n'
        '          else if (strcasecmp(_key, "bd2") == 0 && _polBD2 != _lv) { _polBD2 = _lv; _changed++; }\n'
        '          else if (strcasecmp(_key, "fol") == 0 && _polFOL != _lv) { _polFOL = _lv; _changed++; }\n'
        '          else if (strcasecmp(_key, "2nd") == 0 && _pol2ND != _lv) { _pol2ND = _lv; _changed++; }\n'
        '        }\n'
        '      }\n'
        '      _tok = strtok_r(nullptr, ":", &_saveptr);\n'
        '    }\n'
        '    if (_changed > 0) {\n'
        '      _persistPolarity();\n'
        '      _reattachInterrupts();\n'
        '      Serial.printf("[POLARITY] updated %d fields, persisted\\n", _changed);\n'
        '    } else {\n'
        '      Serial.println("[POLARITY] no change");\n'
        '    }\n'
        '    queueUdp("POLARITY_SET");\n'
        '    return;\n'
        '  }\n'
        '  '
    )
    text = text[:pos] + handler + text[pos:]

    if text.count("{") != text.count("}"):
        print(f"  x brace mismatch: {{={text.count('{')} }}={text.count('}')}")
        return 0, 0, 1

    if not dry:
        _backup(rel); _w(rel, text)
    print(f"  v SET_POLARITY handler added before MOD_1_2")
    return 1, 0, 0


def cmd_apply(dry):
    print("Add SET_POLARITY handler (anchor MOD_1_2)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  arduino-cli compile --fqbn esp32:esp32:esp32 --build-path /tmp/fboxbuild fbox32/Fbox7")
        print("  # OTA залить fbox7-v6.5.x.bin на FBox")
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
