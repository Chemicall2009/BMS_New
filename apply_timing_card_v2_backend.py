#!/usr/bin/env python3
"""v5.7.4-backend: расширить /api/lanes/{lane}/timing для гибрида."""
from __future__ import annotations
import re, shutil
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def find_timing_endpoint(text):
    """Найти @app.get("/api/lanes/{lane_id}/timing") ... return ..."""
    m = re.search(
        r'(@app\.get\("/api/lanes/\{lane_id\}/timing"\)[\s\S]*?)\n(    @app\.|\Z)',
        text
    )
    if not m:
        return None
    return m


def patch_backend(dry):
    rel = "server/api/fastapi_app.py"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    m = find_timing_endpoint(text)
    if not m:
        print("  ! /api/lanes/{lane}/timing не найден — пропуск backend")
        return 0, 1, 0

    body = m.group(1)
    if '"hybridEnabled"' in body or "hybridEnabled" in body:
        print("  = hybridEnabled уже в /timing")
        return 0, 1, 0

    # Расширим return — найдём последний return { ... } в функции
    # Ищем "return {...}" или "return (\n  {...}\n)" или "result = {...}"
    # Простой подход: вставить блок перед "return" в теле
    ret_m = list(re.finditer(r'\n(\s+)return\s*\{', body))
    if not ret_m:
        print("  ! не нашли return { в /timing — нужен ручной патч")
        return 0, 0, 1

    # Возьмём последний return
    last_ret = ret_m[-1]
    indent = last_ret.group(1)
    # Найти закрывающую } на том же уровне
    start = last_ret.end() - 1  # позиция {
    depth = 0
    i = start
    end = start
    while i < len(body):
        c = body[i]
        if c == "{": depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                end = i + 1
                break
        i += 1

    ret_block = body[start:end]  # "{...}"

    # Собрать расширения
    extra = (
        f'\n{indent}    # v5.7.4: гибридные тайминги\n'
        f'{indent}    _gs = settings_mgr.get().get("gameSettings", {{}}) or {{}}\n'
        f'{indent}    _hybrid = bool(_gs.get("hybridSnapshotEnabled", False))\n'
        f'{indent}    _known_lat = int(_gs.get("cameraLatencyMs", 0) or 0)\n'
        f'{indent}    _snap_timeout = int(_gs.get("cameraSnapshotTimeoutMs", 1500) or 1500)\n'
        f'{indent}    _lane_ref = state_mgr.lanes.get(lane_id) or {{}}\n'
        f'{indent}    _actual_lat = _lane_ref.get("_snapshot_latency_ms")\n'
        f'{indent}    _last_snap_at = _lane_ref.get("_last_snapshot_at")\n'
        f'{indent}    _cycle_sent_at = _lane_ref.get("_cycle_sent_at")\n'
        f'{indent}    _snap_status = "no_data"\n'
        f'{indent}    if _actual_lat is not None and _known_lat > 0:\n'
        f'{indent}        if _actual_lat > _known_lat * 1.5:\n'
        f'{indent}            _snap_status = "slow"\n'
        f'{indent}        elif _actual_lat > _known_lat * 1.2:\n'
        f'{indent}            _snap_status = "warm"\n'
        f'{indent}        else:\n'
        f'{indent}            _snap_status = "ok"\n'
        f'{indent}    elif _actual_lat is not None:\n'
        f'{indent}        _snap_status = "ok"\n'
    )

    # Расширить ret_block: перед закрывающей } добавить поля
    assert ret_block.startswith("{")
    inner = ret_block[1:-1].rstrip()
    if not inner.endswith(","):
        inner += ","
    extra_fields = (
        '\n'
        '        "hybridEnabled": _hybrid,\n'
        '        "cameraLatencyMs": _known_lat,\n'
        '        "cameraSnapshotTimeoutMs": _snap_timeout,\n'
        '        "actualLatencyMs": _actual_lat,\n'
        '        "snapStatus": _snap_status,\n'
        '        "lastSnapshotAt": _last_snap_at,\n'
        '        "cycleSentAt": _cycle_sent_at,\n'
        '        "guardDownDelayMs": int(_gs.get("guardDownDelayMs", 1300) or 1300),\n'
        '        "strikeModifierWindowMs": int(_gs.get("strikeModifierWindowMs", 2600) or 2600),\n'
    )
    new_ret = "{" + inner + extra_fields + "    }"

    # Заменить тело: extra (перед ret_block) + new_ret
    # Найти где был ret_block в body и заменить на extra + new_ret (extra идёт ДО return)
    # На самом деле last_ret уже начинается с return. Вставим extra перед return.
    return_pos_in_body = last_ret.start() + 1  # после \n
    # Проще: body[:last_ret.start()] + extra + "\n" + indent + "return " + new_ret + body[end:]
    new_body = (
        body[:last_ret.start()]
        + extra
        + "\n" + indent + "return " + new_ret
        + body[end:]
    )

    text = text[:m.start(1)] + new_body + text[m.end(1):]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v /timing: +hybridEnabled, cameraLatencyMs, snapStatus, actualLatencyMs")
    return 1, 0, 0


def main(dry):
    print("v5.7.4-backend: расширение /api/lanes/{lane}/timing")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = patch_backend(dry)
    print(f"\nItogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    return 0 if e == 0 else 1


if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
