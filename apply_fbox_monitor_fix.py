#!/usr/bin/env python3
"""BoWSys v5.5.0 fix — 2 anchor'а: main.py + udp_listener.py (гибкий поиск)."""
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
# main.py — найти создание ShotController гибко
# ═══════════════════════════════════════════════════════════════════════
def patch_main_py(dry):
    rel = "server/main.py"
    if not (ROOT / rel).is_file():
        return _fail("main.py not found")
    text = _r(rel)
    if "FBoxWSManager" in text:
        return _skip("main.py already has FBoxWSManager")

    # 1. Найдём любое присваивание ShotController
    patterns = [
        r'(?P<indent>[ \t]*)(?P<var>\w+)\s*=\s*ShotController\s*\([^)]*\)\n',
        r'(?P<indent>[ \t]*)(?P<var>\w+):\s*ShotController\s*=\s*ShotController\s*\([^)]*\)\n',
    ]
    matched = None
    for pat in patterns:
        m = re.search(pat, text)
        if m:
            matched = m
            break
    if not matched:
        # 2. Fallback — ищем ShotController( где-то
        m = re.search(r'(?P<var>\w+)\s*=\s*ShotController\s*\(', text)
        if m:
            # найдём закрывающую ) по балансу скобок
            start = m.start()
            paren = text.find("(", m.end() - 1)
            depth = 0
            end = paren
            for i in range(paren, len(text)):
                if text[i] == "(":
                    depth += 1
                elif text[i] == ")":
                    depth -= 1
                    if depth == 0:
                        end = i + 1
                        break
            # и до конца строки
            nl = text.find("\n", end)
            end = nl if nl > 0 else len(text)
            matched = re.match(r'(?P<var>\w+)\s*=', text[m.start():end])
            # создадим фиктивный match-объект
            class _M:
                def __init__(self, start, end, var, indent=""):
                    self._start = start
                    self._end = end
                    self._var = var
                    self._indent = indent
                def start(self): return self._start
                def end(self): return self._end
                def group(self, name):
                    if name == "var": return self._var
                    if name == "indent": return self._indent
                    return ""
            matched = _M(start, end, matched.group("var") if matched else "shot_ctrl")
        else:
            return _fail("ShotController creation not found")

    var_name = matched.group("var") if "var" in (matched.groupdict() if hasattr(matched, "groupdict") else {}) else "shot_ctrl"
    # Вставим блок сразу после создания ShotController
    inject = (
        "\n\n    # BoWSys 5.5.0: FBox WebSocket manager (live telemetry)\n"
        "    try:\n"
        "        from .modules.fbox_ws_client import set_manager as _fbox_set_mgr, FBoxWSManager as _FBoxWSManager\n"
        "        _fbox_ws_mgr = _FBoxWSManager(on_event=None)\n"
        "        _fbox_set_mgr(_fbox_ws_mgr)\n"
        "        logger.info('[BOOT] FBoxWSManager initialized')\n"
        "    except Exception as _e:\n"
        "        logger.warning('[BOOT] FBoxWSManager init failed: %s', _e)\n"
    )
    pos = matched.end()
    # Убедимся, что сразу после есть \n, чтобы не слить
    if pos < len(text) and text[pos] != "\n":
        inject = "\n" + inject
    text = text[:pos] + inject + text[pos:]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("main.py: +FBoxWSManager init", dry)


# ═══════════════════════════════════════════════════════════════════════
# udp_listener.py — найти process_heartbeat и обернуть broadcast
# ═══════════════════════════════════════════════════════════════════════
def patch_udp_listener(dry):
    rel = "server/modules/udp_listener.py"
    text = _r(rel)
    if "INPUT_STATE_CHANGED" in text:
        return _skip("udp_listener already patched")

    # Найдём вызов process_heartbeat
    pat = re.compile(
        r'(?P<indent>[ \t]*)registry_mgr\.process_heartbeat\s*\((?P<args>[^)]*)\)\s*\n',
        re.DOTALL,
    )
    m = pat.search(text)
    if not m:
        return _fail("process_heartbeat call not found")

    indent = m.group("indent")
    old_block = m.group(0)
    # Заменим на try + broadcast
    new_block = (
        f'{indent}# BoWSys 5.5.0: process_heartbeat + input state broadcast\n'
        f'{indent}try:\n'
        f'{indent}    registry_mgr.process_heartbeat({m.group("args")})\n'
        f'{indent}    try:\n'
        f'{indent}        _prev = getattr(registry_mgr, "_prev_inputs", {{}})\n'
        f'{indent}        _ln = str(lane_str)\n'
        f'{indent}        if _prev.get(_ln) != inputs:\n'
        f'{indent}            _prev[_ln] = dict(inputs)\n'
        f'{indent}            registry_mgr._prev_inputs = _prev\n'
        f'{indent}            _cb = getattr(registry_mgr, "_ws_broadcast", None)\n'
        f'{indent}            if _cb:\n'
        f'{indent}                await _cb("INPUT_STATE_CHANGED", {{"lane": _ln, "inputs": inputs, "source": "HB"}})\n'
        f'{indent}except TypeError:\n'
        f'{indent}    # fallback старая сигнатура\n'
        f'{indent}    registry_mgr.process_heartbeat({m.group("args")})\n'
    )
    text = text[:m.start()] + new_block + text[m.end():]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("udp_listener.py: broadcast INPUT_STATE_CHANGED", dry)


# ═══════════════════════════════════════════════════════════════════════
# Дополнительно: registry_manager — поддержка _ws_broadcast
# ═══════════════════════════════════════════════════════════════════════
def patch_registry_mgr(dry):
    rel = "server/modules/registry_manager.py"
    if not (ROOT / rel).is_file():
        return _fail("registry_manager.py not found")
    text = _r(rel)
    if "_ws_broadcast" in text:
        return _skip("registry_manager already supports _ws_broadcast")
    # Найдём __init__ и добавим self._ws_broadcast = None + метод
    m = re.search(r'(class\s+RegistryManager[^:]*:\s*\n)', text)
    if not m:
        return _fail("class RegistryManager not found")
    # Найдём первый def __init__ и его конец (примерно)
    init_m = re.search(r'(def\s+__init__\s*\(self[^)]*\)[^:]*:\s*\n)', text)
    if not init_m:
        # добавим class-level attribute
        text = text[:m.end()] + "    _ws_broadcast = None\n    _prev_inputs: dict = {}\n\n" + text[m.end():]
    else:
        # Найдём конец __init__ (до следующего def на том же уровне)
        after_init = text[init_m.end():]
        nxt_def = re.search(r'\n(?=    def\s+\w+)', after_init)
        insert_pos = init_m.end() + (nxt_def.start() + 1 if nxt_def else len(after_init))
        add = (
            "        self._ws_broadcast = None\n"
            "        self._prev_inputs = {}\n"
            "\n"
            "    def set_ws_broadcast(self, cb):\n"
            "        self._ws_broadcast = cb\n"
            "\n"
        )
        text = text[:insert_pos] + add + text[insert_pos:]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("registry_manager: +_ws_broadcast + set_ws_broadcast()", dry)


# ═══════════════════════════════════════════════════════════════════════
# Дополнительно: main.py — подключить ws_hub к registry_mgr
# ═══════════════════════════════════════════════════════════════════════
def patch_main_wire_registry(dry):
    rel = "server/main.py"
    text = _r(rel)
    if "set_ws_broadcast" in text:
        return _skip("main.py already wires registry._ws_broadcast")
    # Найдём инициализацию ws_hub
    m = re.search(r'(?P<var>\w+)\s*=\s*WebSocketHub\s*\(\s*\)\n', text)
    if not m:
        return _fail("WebSocketHub init not found")
    var = m.group("var")
    inject = (
        "\n    # BoWSys 5.5.0: wire WS broadcast to registry_manager (INPUT_STATE_CHANGED from HB)\n"
        "    try:\n"
        f"        if hasattr(registry_mgr, 'set_ws_broadcast'):\n"
        f"            registry_mgr.set_ws_broadcast({var}.broadcast)\n"
        "            logger.info('[BOOT] registry_mgr wired to WS broadcast')\n"
        "    except Exception as _e:\n"
        "        logger.warning('[BOOT] registry WS wire failed: %s', _e)\n"
    )
    pos = m.end()
    text = text[:pos] + inject + text[pos:]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("main.py: registry_mgr ↔ ws_hub", dry)


PATCHES = [
    ("main.py: FBoxWSManager init",           patch_main_py),
    ("registry_manager.py: set_ws_broadcast",  patch_registry_mgr),
    ("main.py: registry_mgr ↔ ws_hub",         patch_main_wire_registry),
    ("udp_listener.py: broadcast HB",          patch_udp_listener),
]


def cmd_apply(dry):
    print("BoWSys v5.5.0 fix — 2 anchor'а + wire")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in PATCHES:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        import subprocess
        for f in ["server/main.py", "server/modules/udp_listener.py", "server/modules/registry_manager.py"]:
            if (ROOT / f).is_file():
                r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{f}').read())"],
                                  cwd=str(ROOT), capture_output=True, text=True)
                print(f"  {'v' if r.returncode == 0 else 'x'} {f}: syntax")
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
