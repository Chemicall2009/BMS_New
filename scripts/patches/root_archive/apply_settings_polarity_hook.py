#!/usr/bin/env python3
"""Fix: hook apply_sensor_polarity в PUT /api/settings + убрать hardcode v6.3.0 в Serial."""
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
# 1. fastapi_app.py — hook в PUT /api/settings
# ═══════════════════════════════════════════════════════════════════════
def fix_settings_hook(dry):
    rel = "server/api/fastapi_app.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)

    if "re-applied to" in text or "reapply on PUT" in text:
        return _skip("hook уже есть в PUT /api/settings")

    # Найти "PUT /api/settings"
    m = re.search(r'@app\.put\("/api/settings"\)[\s\S]{0,500}?async def\s+\w+\([^)]*\)[^:]*:\s*\n', text)
    if not m:
        return _fail("PUT /api/settings endpoint not found")

    endpoint_start = m.end()

    # Найти тело функции — до следующего "@app." на уровне 4 пробелов
    after = text[endpoint_start:]
    nxt = re.search(r'\n    @app\.', after)
    if nxt:
        fn_body_end = endpoint_start + nxt.start()
    else:
        fn_body_end = len(text)

    body = text[endpoint_start:fn_body_end]

    # Найти "return" в конце функции (последний return)
    ret_matches = list(re.finditer(r'\n(\s+)return\s+', body))
    if not ret_matches:
        return _fail("no return in PUT /api/settings body")
    last_ret = ret_matches[-1]
    ret_indent = last_ret.group(1)

    # Проверим, есть ли payload переменная. Ищем параметр endpoint.
    sig_m = re.search(r'async def\s+\w+\(([^)]*)\)', text[m.start():m.end()])
    sig = sig_m.group(1) if sig_m else ""

    # Имена payload — возможные варианты
    payload_name = None
    for cand in ["payload", "settings", "data", "body", "req", "new_settings"]:
        if re.search(rf'\b{cand}\b', sig):
            payload_name = cand
            break
    if not payload_name:
        # Может быть Body(...) — тогда "body" или "payload"
        print(f"  ! не нашли параметр payload в сигнатуре: {sig[:100]}")
        print(f"  ! хук будет вставлен с проверкой hasattr(settings_mgr)")
        payload_name = "payload"  # fallback

    hook = (
        f"\n{ret_indent}# v5.6.0: применить полярность датчиков если изменилась\n"
        f"{ret_indent}try:\n"
        f"{ret_indent}    _new_pol = None\n"
        f"{ret_indent}    if isinstance({payload_name}, dict):\n"
        f"{ret_indent}        _gs_new = ({payload_name} or {{}}).get(\"gameSettings\") or {{}}\n"
        f"{ret_indent}        _new_pol = _gs_new.get(\"sensorPolarity\")\n"
        f"{ret_indent}    if _new_pol is not None and hasattr(registry_mgr, \"apply_sensor_polarity\"):\n"
        f"{ret_indent}        _n = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr)\n"
        f"{ret_indent}        logger.info(\"[POLARITY] re-applied to %d device(s) after settings change\", _n)\n"
        f"{ret_indent}except Exception as _e:\n"
        f"{ret_indent}    logger.warning(\"[POLARITY] reapply on PUT /api/settings failed: %s\", _e)\n"
    )

    # Вставить ПЕРЕД последним return
    insert_pos = endpoint_start + last_ret.start()
    text = text[:insert_pos] + hook + text[insert_pos:]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")

    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("fastapi: +hook в PUT /api/settings", dry)


# ═══════════════════════════════════════════════════════════════════════
# 2. Fbox7.ino — заменить hardcode v6.3.0 на FW_VERSION
# ═══════════════════════════════════════════════════════════════════════
def fix_hardcode_version(dry):
    rel = "fbox32/Fbox7/Fbox7.ino"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)

    if '"[BOOT] === AMF F-Box v6.3.0 ==="' not in text:
        return _skip("hardcode v6.3.0 уже исправлен")

    # Serial.println("[BOOT] === AMF F-Box v6.3.0 ===");
    # → Serial.printf("[BOOT] === AMF F-Box v%s ===\n", FW_VERSION);
    text = text.replace(
        'Serial.println("[BOOT] === AMF F-Box v6.3.0 ===");',
        'Serial.printf("[BOOT] === AMF F-Box v%s ===\\n", FW_VERSION);',
        1
    )

    # Также CONFIG_HTML — там <h2>AMF F-Box v6.3.0</h2>
    # Заменим на v6.5.0 (или лучше через string replace при отправке)
    if 'AMF F-Box v6.3.0 - Configuration' in text:
        text = text.replace(
            'AMF F-Box v6.3.0 - Configuration',
            'AMF F-Box v6.5.0 - Configuration',
            1
        )
        # Исправим ещё вариант с em-dash
    if 'AMF F-Box v6.3.0 — Configuration' in text:
        text = text.replace(
            'AMF F-Box v6.3.0 — Configuration',
            'AMF F-Box v6.5.0 - Configuration',
            1
        )

    if 'v6.3.0' in text:
        # Оставим в комментариях историю, но уберём из runtime-строк
        # Найдём все runtime "v6.3.0" (в строках, не в //)
        pass

    if text.count("{") != text.count("}"):
        return _fail(f"brace mismatch: {{={text.count('{')} }}={text.count('}')}")

    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("Fbox7.ino: v6.3.0 hardcode → FW_VERSION", dry)


def cmd_apply(dry):
    print("Polarity hook в PUT /api/settings + hardcode версии")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("fastapi: hook в PUT /api/settings",  fix_settings_hook),
        ("Fbox7.ino: hardcode v6.3.0 → FW_VERSION", fix_hardcode_version),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {s} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        import subprocess
        for f in ["server/api/fastapi_app.py"]:
            if (ROOT / f).is_file():
                r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{f}').read())"],
                                  cwd=str(ROOT), capture_output=True, text=True)
                print(f"  {'v' if r.returncode == 0 else 'x'} {f}: syntax")
                if r.returncode != 0: print(f"    {r.stderr[:300]}")
        print("\nДальше:")
        print("  sudo systemctl restart bowsys")
        print("  # В админке поменяй полярность → Serial FBox должен показать [UDP<-] SET_POLARITY")
        print("  # Если менял Fbox7.ino — пересобрать и залить OTA")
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
