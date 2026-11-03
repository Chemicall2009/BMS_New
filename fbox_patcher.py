#!/usr/bin/env python3
"""fbox_patcher.py — BoWSys backend patcher for F-Box v6.1.0."""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

# ============================================================================
# Цвета
# ============================================================================
USE_COLOR = True

def _c(code, s):
    if not USE_COLOR: return s
    return f"\033[{code}m{s}\033[0m"

def ok(s):    return _c("32", s)
def warn(s):  return _c("33", s)
def err(s):   return _c("31", s)
def info(s):  return _c("36", s)
def dim(s):   return _c("2",  s)
def bold(s):  return _c("1",  s)

def h(title):
    print()
    print(bold("═" * 72))
    print(bold(f"  {title}"))
    print(bold("═" * 72))

# ============================================================================
# Константы
# ============================================================================
TAG = "# FBOX_PATCHER_v6.1.0"

SCAN_MARKERS = {
    "hal_cyc":         r'["\']HALF_CYCLE["\']',
    "cyc":             r'["\']CYCLE["\']',
    "strike_pulse":    r'["\']STRIKE_PULSE["\']',
    "strike_sent":     r'["\']STRIKE_PULSE_SENT["\']',
    "udp_sender":      r'No transport available',
    "udp_listener":    r'UDPListener',
    "ver_strict":      r'ver\s*==\s*["\'](6\.0\.12|7\.0\.0)["\']',
    "half_seq_strict": r'half_seq\s*==\s*2\b',
    "hb_prefix":       r'HB:',
}

# ============================================================================
# Утилиты
# ============================================================================
def now_ts(): return datetime.now().strftime("%Y%m%d-%H%M%S")

def run(cmd, cwd=None, check=False):
    try:
        r = subprocess.run(cmd, cwd=cwd, shell=isinstance(cmd, str),
                           capture_output=True, text=True, timeout=30)
        if check and r.returncode != 0:
            raise RuntimeError(f"cmd failed: {cmd}\n{r.stderr}")
        return r
    except subprocess.TimeoutExpired:
        return subprocess.CompletedProcess(cmd, 124, "", "timeout")
    except Exception as e:
        return subprocess.CompletedProcess(cmd, 1, "", str(e))

def py_files(root):
    out = []
    for sub in ("server", "src"):
        base = root / sub
        if not base.exists(): continue
        for p in base.rglob("*.py"):
            rel = p.relative_to(base).as_posix()
            if "__pycache__" in rel or "backup-" in p.name or ".bak" in p.name:
                continue
            out.append(p)
    return sorted(out)

def read(p):
    try: return p.read_text(encoding="utf-8", errors="replace")
    except Exception: return ""

def write(p, content):
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(content, encoding="utf-8")
    tmp.replace(p)

def backup(p, backup_dir):
    backup_dir.mkdir(parents=True, exist_ok=True)
    b = backup_dir / (p.name + ".bak.fboxpatcher-" + now_ts())
    shutil.copy2(p, b)
    return b

def has_tag(content, tag_id):
    return f"{TAG}: {tag_id}" in content

# ============================================================================
# Сканер
# ============================================================================
def scan(root):
    result = {k: [] for k in SCAN_MARKERS}
    for p in py_files(root):
        content = read(p)
        for key, pat in SCAN_MARKERS.items():
            matches = list(re.finditer(pat, content))
            if matches:
                lines = sorted(set(content[:m.start()].count("\n") + 1 for m in matches))
                result[key].append({"path": p, "rel": str(p.relative_to(root)),
                                    "count": len(matches), "lines": lines})
    return result

def print_scan(root, sc):
    h("SCAN — что найдено в коде")
    print(f"  root: {root}")
    print(f"  файлов .py: {len(py_files(root))}")
    print()
    labels = {
        "hal_cyc": "HALF_CYCLE", "cyc": "CYCLE",
        "strike_pulse": "STRIKE_PULSE", "strike_sent": "STRIKE_PULSE_SENT",
        "udp_sender": "'No transport available'", "udp_listener": "UDPListener",
        "ver_strict": "ver == 6.0.12/7.0.0", "half_seq_strict": "half_seq == 2",
        "hb_prefix": "HB:",
    }
    for key, hits in sc.items():
        if not hits:
            mark = "·" if key not in ("strike_pulse", "strike_sent") else "⚠"
            print(f"  {mark} {labels[key]:34s} — не найдено")
            continue
        total = sum(x["count"] for x in hits)
        print(f"  • {labels[key]:34s} — {total} вхожд. в {len(hits)} файл(ах)")
        for hit in hits[:5]:
            print(f"      {hit['rel']}  (строки {hit['lines'][:8]}{'…' if len(hit['lines'])>8 else ''})")
    print()

# ============================================================================
# ПАТЧИ
# ============================================================================
def patch_b0(root, dry, bdir, mf):
    h("PATCH B0 — UDPSender: register_fbox()/get_fbox_ip()")
    target = next((p for p in py_files(root) if "No transport available" in read(p)), None)
    if not target:
        print(warn("  ⚠ файл не найден — пропуск")); return False
    content = read(target)
    if has_tag(content, "B0"):
        print(ok(f"  ✓ уже применён")); return False
    print(f"  → {target.relative_to(root)}")
    m = re.search(r'class\s+UDPSender\b[^\n]*:\s*\n', content)
    if not m:
        print(warn("  ⚠ class UDPSender не найден — ручной патч")); return False
    insert = (
        f'    {TAG}: B0\n'
        f'    def register_fbox(self, lane_id, ip):\n'
        f'        try:\n'
        f'            self._fbox_ips = getattr(self, "_fbox_ips", {{}})\n'
        f'            self._fbox_ips[str(lane_id)] = str(ip)\n'
        f'            import logging as _l\n'
        f'            _l.getLogger("BoWSys.UDPSender").info(\n'
        f'                f"[UDPSender] registered F-Box {{lane_id}} -> {{ip}}")\n'
        f'        except Exception as _e:\n'
        f'            import logging as _l\n'
        f'            _l.getLogger("BoWSys.UDPSender").warning(f"[UDPSender] register failed: {{_e}}")\n'
        f'    def get_fbox_ip(self, lane_id):\n'
        f'        return getattr(self, "_fbox_ips", {{}}).get(str(lane_id))\n'
        f'\n'
    )
    new = content[:m.end()] + insert + content[m.end():]
    if dry:
        print(warn("  → dry-run: метод будет добавлен"))
        mf["b0"] = {"file": str(target.relative_to(root)), "status": "dry-run"}; return True
    b = backup(target, bdir); write(target, new)
    print(ok(f"  ✓ добавлен register_fbox()")); print(dim(f"    backup: {b}"))
    mf["b0"] = {"file": str(target.relative_to(root)), "backup": str(b), "status": "applied"}
    return True

def patch_b0_wire(root, dry, bdir, mf):
    h("PATCH B0-wire — вызов register_fbox() при получении HB")
    candidates = []
    for p in py_files(root):
        c = read(p)
        if "HB:" in c and "register_fbox" not in c and ("lane" in c.lower() or "src" in c.lower()):
            candidates.append(p)
    if not candidates:
        print(warn("  ⚠ точка вставки не найдена — см. инструкцию")); 
        print(dim('    в месте разбора HB добавь: self.udp_sender.register_fbox(lane_id, src_ip)'))
        return False
    target = candidates[0]
    print(f"  → {target.relative_to(root)}")
    content = read(target)
    if has_tag(content, "B0-wire"):
        print(ok("  ✓ уже применён")); return False
    m = re.search(r'^([ \t]*)if\s+[^\n]*["\']HB:["\'][^\n]*:\s*$', content, re.MULTILINE)
    if not m:
        print(warn("  ⚠ if 'HB:' не найден — ручной патч")); return False
    indent = m.group(1)
    start = m.end()
    lines = content[start:].splitlines(keepends=True)
    body = 0
    for ln in lines:
        s = ln.lstrip()
        if not s: body += len(ln); continue
        if len(ln) - len(s) <= len(indent): break
        body += len(ln)
    hook = (
        f'{indent}    {TAG}: B0-wire\n'
        f'{indent}    try:\n'
        f'{indent}        _lane = locals().get("lane_id") or locals().get("lane")\n'
        f'{indent}        _src = locals().get("src_ip") or locals().get("addr")\n'
        f'{indent}        if isinstance(_src, tuple): _src = _src[0]\n'
        f'{indent}        if _lane and _src and hasattr(self, "udp_sender"):\n'
        f'{indent}            self.udp_sender.register_fbox(str(_lane), str(_src))\n'
        f'{indent}    except Exception:\n'
        f'{indent}        pass\n'
    )
    new = content[:start + body] + hook + content[start + body:]
    if dry:
        print(warn("  → dry-run: хук будет добавлен"))
        mf["b0_wire"] = {"file": str(target.relative_to(root)), "status": "dry-run"}; return True
    b = backup(target, bdir); write(target, new)
    print(ok("  ✓ хук добавлен")); print(dim(f"    backup: {b}"))
    mf["b0_wire"] = {"file": str(target.relative_to(root)), "backup": str(b), "status": "applied"}
    return True

def patch_b1(root, dry, bdir, mf):
    h("PATCH B1 — STRIKE_PULSE при ball=1, standing=0")
    target = None
    for p in py_files(root):
        c = read(p)
        if re.search(r'["\']HALF_CYCLE["\']', c) and "ball" in c.lower():
            target = p; break
    if not target:
        for p in py_files(root):
            if re.search(r'["\']HALF_CYCLE["\']', read(p)): target = p; break
    if not target:
        print(warn("  ⚠ файл с HALF_CYCLE не найден — ручной патч")); return False
    print(f"  → {target.relative_to(root)}")
    content = read(target)
    if has_tag(content, "B1"):
        print(ok("  ✓ уже применён")); return False
    if '"STRIKE_PULSE"' in content:
        print(warn("  ⚠ STRIKE_PULSE уже есть — пропуск")); return False
    m = re.search(r'^([ \t]*)([^\n#]*["\']HALF_CYCLE["\'][^\n]*)\n', content, re.MULTILINE)
    if not m:
        print(warn("  ⚠ строка HALF_CYCLE не найдена — ручной патч")); return False
    indent = m.group(1); line = m.group(2)
    line_no = content[:m.start()].count("\n") + 1
    ball_var = next((v for v in ("ball_in_frame", "current_ball", "ball_num", "ball", "frame_ball")
                     if re.search(rf'\b{v}\b', content)), None)
    stand_var = next((v for v in ("standing_count", "pins_standing", "remaining_pins", "standing", "standing_pins")
                      if re.search(rf'\b{v}\b', content)), None)
    if not ball_var or not stand_var:
        print(warn(f"  ⚠ переменные ball/standing не найдены: ball={ball_var}, stand={stand_var}"))
        print(dim(f"    вставь перед строкой {line_no}: {line.strip()}"))
        print(dim(f"      if ball == 1 and standing == 0:"))
        print(dim(f"          send('STRIKE_PULSE'); return"))
        return False
    new_line = line.replace('"HALF_CYCLE"', '"STRIKE_PULSE"').replace("'HALF_CYCLE'", "'STRIKE_PULSE'")
    snippet = (
        f'{indent}# {TAG}: B1\n'
        f'{indent}if {ball_var} == 1 and {stand_var} == 0:\n'
        f'{indent}    {new_line.strip()}\n'
        f'{indent}    return\n'
        f'{indent}# end {TAG}: B1\n'
    )
    new = content[:m.start()] + snippet + content[m.start():]
    if dry:
        print(warn("  → dry-run, будет вставлено:"))
        for ln in snippet.splitlines(): print(dim("      " + ln))
        mf["b1"] = {"file": str(target.relative_to(root)), "ball_var": ball_var,
                    "stand_var": stand_var, "line": line_no, "status": "dry-run"}
        return True
    b = backup(target, bdir); write(target, new)
    print(ok(f"  ✓ вставлен STRIKE_PULSE (перед строкой {line_no})"))
    print(dim(f"    backup: {b}"))
    mf["b1"] = {"file": str(target.relative_to(root)), "backup": str(b),
                "ball_var": ball_var, "stand_var": stand_var, "line": line_no, "status": "applied"}
    return True

def patch_c3(root, dry, bdir, mf):
    h("PATCH C3 — try/except вокруг UDP-диспетчера")
    target = None; fname = None
    for p in py_files(root):
        c = read(p)
        if "UDPListener" not in c: continue
        for name in ("handle_udp", "on_udp", "dispatch", "process_packet",
                     "handle_packet", "_handle_packet", "handle_message"):
            if re.search(rf'def\s+{name}\s*\(', c):
                target = p; fname = name; break
        if target: break
    if not target:
        print(warn("  ⚠ диспетчер не найден — пропуск")); return False
    print(f"  → {target.relative_to(root)}::{fname}()")
    content = read(target)
    if has_tag(content, "C3"):
        print(ok("  ✓ уже применён")); return False
    m = re.search(rf'def\s+{fname}\s*\([^)]*\)\s*:\s*\n', content)
    if not m:
        print(warn("  ⚠ тело не найдено")); return False
    start = m.end()
    rest = content[start:]
    first = [ln for ln in rest.splitlines() if ln.strip()][:3]
    if any("try:" in ln for ln in first):
        print(ok("  ✓ уже обёрнут")); return False
    blines = rest.splitlines(keepends=True)
    base = None; body = 0
    for ln in blines:
        if not ln.strip(): body += len(ln); continue
        cur = len(ln) - len(ln.lstrip())
        if base is None: base = cur; body += len(ln); continue
        if cur < base: break
        body += len(ln)
    if base is None:
        print(warn("  ⚠ пустое тело")); return False
    ind = " " * base
    inner = rest[:body]
    inner_re = "\n".join(("    " + ln if ln.strip() else ln) for ln in inner.rstrip("\n").split("\n"))
    wrapped = (
        f'{ind}\n'
        f'{ind}# {TAG}: C3\n'
        f'{ind}try:\n'
        f'{inner_re}\n'
        f'{ind}except Exception as _e:\n'
        f'{ind}    import logging as _l\n'
        f'{ind}    _l.getLogger("BoWSys.UDPListener").warning(f"[UDP] ignored: {{_e}}")\n'
    )
    new = content[:start] + wrapped + rest[body:]
    if dry:
        print(warn("  → dry-run: тело будет обёрнуто")); 
        mf["c3"] = {"file": str(target.relative_to(root)), "func": fname, "status": "dry-run"}
        return True
    b = backup(target, bdir); write(target, new)
    print(ok(f"  ✓ обёрнуто: {fname}()")); print(dim(f"    backup: {b}"))
    mf["c3"] = {"file": str(target.relative_to(root)), "func": fname, "backup": str(b), "status": "applied"}
    return True

def patch_n1(root, dry, bdir, mf):
    h("PATCH N1 — лог STRIKE_PULSE_SENT")
    target = None
    for p in py_files(root):
        c = read(p)
        if "UDPListener" in c and "STRIKE_PULSE_SENT" not in c:
            target = p; break
    if not target:
        print(warn("  ⚠ файл не найден / N1 уже есть")); return False
    print(f"  → {target.relative_to(root)}")
    content = read(target)
    if has_tag(content, "N1"):
        print(ok("  ✓ уже применён")); return False
    m = re.search(r'^([ \t]*)if\s+[^\n]*["\']HB:["\'][^\n]*:\s*$', content, re.MULTILINE)
    if not m:
        print(warn("  ⚠ точка не найдена")); return False
    indent = m.group(1)
    snippet = (
        f'{indent}# {TAG}: N1\n'
        f'{indent}if text.startswith("STRIKE_PULSE_SENT"):\n'
        f'{indent}    import logging as _l\n'
        f'{indent}    _l.getLogger("BoWSys.UDPListener").info("[F-Box] STRIKE_PULSE ACKed")\n'
        f'{indent}    return\n'
        f'{indent}# end {TAG}: N1\n'
    )
    new = content[:m.start()] + snippet + content[m.start():]
    if dry:
        print(warn("  → dry-run")); 
        mf["n1"] = {"file": str(target.relative_to(root)), "status": "dry-run"}; return True
    b = backup(target, bdir); write(target, new)
    print(ok("  ✓ добавлен лог")); print(dim(f"    backup: {b}"))
    mf["n1"] = {"file": str(target.relative_to(root)), "backup": str(b), "status": "applied"}
    return True

# ============================================================================
# Проверки/сервис
# ============================================================================
def check_syntax(files):
    print(); print(bold("SYNTAX CHECK"))
    failed = []
    for f in files:
        r = run([sys.executable, "-m", "py_compile", str(f)])
        if r.returncode != 0:
            failed.append((f, r.stderr))
            print(err(f"  ✗ {f.name}: {r.stderr.strip()[:200]}"))
        else:
            print(ok(f"  ✓ {f.name}"))
    return failed

def svc_status():
    return run(["systemctl", "is-active", "bowsys.service"]).stdout.strip()

def svc_restart():
    print(info("  → systemctl restart bowsys.service"))
    r = run(["sudo", "-n", "systemctl", "restart", "bowsys.service"])
    if r.returncode != 0:
        print(err(f"  ✗ {r.stderr.strip()[:200]}")); return False
    time.sleep(2); return True

def svc_logs(n=60):
    time.sleep(3)
    r = run(["journalctl", "-u", "bowsys.service", "-n", str(n), "--no-pager"])
    text = r.stdout
    errs = [ln for ln in text.splitlines() if "Traceback" in ln or "ERROR" in ln]
    return text, errs

def rollback(root, bdir):
    h("ROLLBACK")
    manifests = sorted((root / "runtime").glob("fboxpatcher_manifest_*.json"))
    if not manifests:
        print(warn("  ⚠ манифест не найден")); return False
    mf = manifests[-1]
    print(f"  manifest: {mf.name}")
    data = json.loads(mf.read_text())
    cnt = 0
    for k, v in data.items():
        if k.startswith("_") or v.get("status") != "applied": continue
        bk = Path(v.get("backup", "")); tg = root / v["file"]
        if bk.exists() and tg.exists():
            shutil.copy2(bk, tg); print(ok(f"  ✓ {v['file']}")); cnt += 1
        else:
            print(warn(f"  ⚠ skip {v.get('file')}"))
    if cnt: print(ok(f"\n  откачено {cnt} файл(ов)"))
    return True

def verify(root):
    h("VERIFY")
    checks = {
        "B0": ("UDPSender", "register_fbox"),
        "B1": ("shot", "STRIKE_PULSE"),
        "C3": ("UDPListener", "handler error"),
        "N1": ("UDPListener", "STRIKE_PULSE ACKed"),
    }
    allok = True
    for pid, (mk, mt) in checks.items():
        found = False
        for p in py_files(root):
            c = read(p)
            if mt in c and f"{TAG}: {pid}" in c:
                print(ok(f"  ✓ {pid}: {p.relative_to(root)}")); found = True; break
        if not found:
            print(warn(f"  ⚠ {pid}: не применён")); allok = False
    return allok

# ============================================================================
# main
# ============================================================================
def main():
    global USE_COLOR
    ap = argparse.ArgumentParser(description="BoWSys F-Box v6.1.0 patcher")
    ap.add_argument("--root", default="/home/rog/BoWSys")
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--rollback", action="store_true")
    ap.add_argument("--verify", action="store_true")
    ap.add_argument("--no-restart", action="store_true")
    ap.add_argument("--no-color", action="store_true")
    args = ap.parse_args()
    if args.no_color: USE_COLOR = False
    root = Path(args.root).resolve()
    if not root.exists():
        print(err(f"root not found: {root}")); return 2
    print(f"bowsys.service: {info(svc_status())}")
    bdir = root / "runtime" / "fboxpatcher_backups"

    if args.rollback: rollback(root, bdir); return 0
    if args.verify:   return 0 if verify(root) else 1

    sc = scan(root); print_scan(root, sc)

    h("ПЛАН")
    plan = []
    plan.append(("B0", "UDPSender.register_fbox()" if sc["udp_sender"] else "skip"))
    plan.append(("B0-wire", "вызов register_fbox() при HB"))
    plan.append(("B1", "STRIKE_PULSE ball=1 standing=0" if sc["hal_cyc"] and not sc["strike_pulse"] else "skip"))
    plan.append(("C3", "try/except в UDP-диспетчере"))
    plan.append(("N1", "лог STRIKE_PULSE_SENT"))
    for pid, d in plan: print(f"  • {pid:8s} {d}")

    if not args.apply:
        h("DRY-RUN — ничего не пишем")
        mf = {"_ts": now_ts(), "_root": str(root), "_mode": "dry-run"}
        patch_b0(root, True, bdir, mf)
        patch_b0_wire(root, True, bdir, mf)
        patch_b1(root, True, bdir, mf)
        patch_c3(root, True, bdir, mf)
        patch_n1(root, True, bdir, mf)
        print(); print(warn("  Для применения: python3 fbox_patcher.py --apply"))
        return 0

    h("APPLY")
    mf = {"_ts": now_ts(), "_root": str(root), "_mode": "apply"}
    changed = set()
    for fn in (patch_b0, patch_b0_wire, patch_b1, patch_c3, patch_n1):
        try:
            if fn(root, False, bdir, mf):
                for k, v in mf.items():
                    if not k.startswith("_") and v.get("status") == "applied":
                        changed.add(root / v["file"])
        except Exception as e:
            print(err(f"  ✗ {fn.__name__}: {e}"))

    if changed:
        if check_syntax(sorted(changed)):
            print(err("  syntax errors — откат")); rollback(root, bdir); return 3
    else:
        print(warn("  нет изменений"))

    (root / "runtime").mkdir(parents=True, exist_ok=True)
    mfp = root / "runtime" / f"fboxpatcher_manifest_{mf['_ts']}.json"
    mfp.write_text(json.dumps(mf, indent=2, ensure_ascii=False))
    print(ok(f"  manifest: {mfp.relative_to(root)}"))

    if args.no_restart:
        print(warn("  --no-restart")); return 0

    h("RESTART")
    if not svc_restart(): return 4
    print(ok(f"  {svc_status()}"))
    _, errs = svc_logs()
    if errs:
        print(warn(f"  ⚠ {len(errs)} ERROR в логе:"))
        for e in errs[-10:]: print(dim(f"    {e}"))
        print(warn("  если Traceback — сделай --rollback"))
    else:
        print(ok("  ✓ в логе нет ERROR/Traceback"))

    h("ГОТОВО")
    print(f"  откат:  python3 {sys.argv[0]} --rollback")
    print(f"  verify: python3 {sys.argv[0]} --verify")
    return 0

if __name__ == "__main__":
    sys.exit(main())
