#!/usr/bin/env python3
"""BoWSys - fix: adultPassword в settings_manager + LaneToneSelector JSX."""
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


# ═══════════════════════════════════════════════════════════════════════════
# 1. settings_manager.py: adultPassword — гибкий поиск якоря
# ═══════════════════════════════════════════════════════════════════════════
def patch_settings_manager(dry):
    rel = "server/modules/settings_manager.py"
    text = _r(rel)
    if '"adultPassword"' in text:
        return _skip("adultPassword already in DEFAULT_SETTINGS")

    # Пробуем найти разные якоря в порядке приоритета
    anchors = [
        '"strikeModifierWindowMs": 2600,',
        '"pulseStrikeMs": 700,',
        '"pulseHalfCycleMs": 700,',
        '"pulseCycleMs": 700,',
        '"foulCountdownTickMs": 100,',
        '"bounceWindowMs": 5000,',
    ]
    used = None
    for a in anchors:
        if a in text:
            used = a
            break

    if used:
        # Вставляем после найденного anchor
        text = text.replace(used, used + '\n        "adultPassword": "boss1",', 1)
        print(f"    anchor: {used[:40]!r}")
        if not dry: _backup(rel); _w(rel, text)
        return _ok("DEFAULT_SETTINGS: +adultPassword=boss1", dry)

    # Fallback: ищем `"gameSettings": {` и добавляем сразу после `{`
    m = re.search(r'("gameSettings"\s*:\s*\{\n)', text)
    if m:
        text = text[:m.end()] + '        "adultPassword": "boss1",\n' + text[m.end():]
        if not dry: _backup(rel); _w(rel, text)
        return _ok("DEFAULT_SETTINGS: +adultPassword=boss1 (after gameSettings {)", dry)

    # Fallback 2: ищем `"foulsEnabled"` как первую настройку gameSettings
    m2 = re.search(r'("foulsEnabled"\s*:\s*\w+,)', text)
    if m2:
        text = text[:m2.end()] + '\n        "adultPassword": "boss1",' + text[m2.end():]
        if not dry: _backup(rel); _w(rel, text)
        return _ok("DEFAULT_SETTINGS: +adultPassword=boss1 (after foulsEnabled)", dry)

    return _fail("не нашёл ни одного якоря в DEFAULT_SETTINGS")


# ═══════════════════════════════════════════════════════════════════════════
# 2. AdminPanel: заменить JSX <LaneToneSelector ... /> на новый (без onChange)
# ═══════════════════════════════════════════════════════════════════════════
def patch_tone_jsx(dry):
    rel = "src/modules/Admin/AdminPanel.tsx"
    text = _r(rel)

    # Если onChange уже нет — ничего не делать
    if 'onChange={async (t) => { await setLaneTone' not in text:
        return _skip("JSX уже без старого onChange")

    # Ищем `<LaneToneSelector` в JSX (не в определении функции — там { ... } props)
    # Гарантированный поиск: `<LaneToneSelector` с последующим `/>` без вложенных <>
    positions = [m.start() for m in re.finditer(r'<LaneToneSelector\b', text)]
    if not positions:
        return _fail("<LaneToneSelector не найден в JSX")

    # Обрабатываем каждое вхождение
    replaced = 0
    # Идём в обратном порядке — чтобы позиции не сбивались
    for pos in reversed(positions):
        # Проверяем, это JSX-использование или определение функции?
        # Определение: `function LaneToneSelector({ ... })` — не матчит `<LaneToneSelector`
        # Так что все positions — это JSX.

        # Найти конец self-closing тега `/>` с учётом вложенности { } и <>>
        i = pos + len('<LaneToneSelector')
        depth_brace = 0
        depth_angle = 0
        in_str = None
        escape = False
        end = -1
        while i < len(text):
            c = text[i]
            if escape:
                escape = False; i += 1; continue
            if c == '\\':
                escape = True; i += 1; continue
            if in_str:
                if c == in_str: in_str = None
                i += 1; continue
            if c in '"\'':
                in_str = c; i += 1; continue
            if c == '{':
                depth_brace += 1
            elif c == '}':
                depth_brace -= 1
            elif c == '<':
                depth_angle += 1
            elif c == '>':
                # Если depth_brace=0 и depth_angle=0 и следующий / — это конец
                if depth_brace == 0 and depth_angle == 0 and i > 0 and text[i-1] == '/':
                    end = i + 1
                    break
                depth_angle -= 1
            i += 1

        if end < 0:
            print(f"  ~ не нашёл конец self-closing тега <LaneToneSelector на pos {pos}")
            continue

        old_tag = text[pos:end]
        # Проверить, что в старом теге есть onChange
        if 'onChange=' not in old_tag:
            print(f"  = тег на pos {pos} уже без onChange")
            continue

        # Заменить на упрощённый (без onChange — компонент сам prompt'ит)
        # Определить, какой currentTone используется — обычно (lane as any).tone
        new_tag = '<LaneToneSelector laneId={lane.id} currentTone={(lane as any).tone} />'
        text = text[:pos] + new_tag + text[end:]
        replaced += 1
        print(f"  v заменён тег на pos {pos}: {len(old_tag)}→{len(new_tag)} символов")

    if replaced > 0:
        if not dry: _backup(rel); _w(rel, text)
        return _ok(f"{rel}: {replaced} тегов <LaneToneSelector> обновлено", dry)

    return _skip(f"{rel}: ни один тег не изменён")


# ═══════════════════════════════════════════════════════════════════════════
# 3. Проверка что везде консистентно
# ═══════════════════════════════════════════════════════════════════════════
def verify():
    print("\n> Verification:")
    # settings_manager
    try:
        sm = _r("server/modules/settings_manager.py")
        if '"adultPassword"' in sm:
            m = re.search(r'"adultPassword"\s*:\s*"([^"]+)"', sm)
            print(f"  v settings_manager: adultPassword={m.group(1)!r}" if m else "  x settings_manager: malformed")
        else:
            print("  x settings_manager: adultPassword MISSING")
    except Exception:
        print("  x settings_manager.py not found")
    # AdminPanel — старый onChange
    try:
        ap = _r("src/modules/Admin/AdminPanel.tsx")
        old_count = ap.count('onChange={async (t) => { await setLaneTone')
        print(f"  {'v' if old_count == 0 else 'x'} AdminPanel: old onChange count={old_count} (норма=0)")
        # Посчитать <LaneToneSelector .../>
        uses = len(re.findall(r'<LaneToneSelector\s+laneId=\{lane\.id\}', ap))
        print(f"  {'v' if uses > 0 else '?'} AdminPanel: <LaneToneSelector> в JSX: {uses} шт.")
    except Exception:
        print("  x AdminPanel.tsx not found")
    # settings.json
    try:
        import json
        sj = json.loads(_r("data/settings.json"))
        val = sj.get("gameSettings", {}).get("adultPassword")
        print(f"  {'v' if val else 'x'} data/settings.json: adultPassword={val!r}")
    except Exception as e:
        print(f"  x data/settings.json: {e}")


def cmd_apply(dry):
    print("BoWSys - fix adult protection")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("settings_manager.py: adultPassword (flexible anchor)", patch_settings_manager),
        ("AdminPanel: replace JSX (brace-counting)",              patch_tone_jsx),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry:
        verify()
        import subprocess
        r = subprocess.run([sys.executable, "-c", "import ast; ast.parse(open('server/modules/settings_manager.py').read())"],
                          cwd=str(ROOT), capture_output=True, text=True)
        print(f"\n  {'v' if r.returncode == 0 else 'x'} settings_manager.py: syntax")
        if r.returncode != 0:
            print(f"  {r.stderr[:300]}")
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. systemctl restart bowsys")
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
