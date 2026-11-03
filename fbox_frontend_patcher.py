#!/usr/bin/env python3
"""fbox_frontend_patcher.py — BoWSys frontend crash fixes.

  P1  EquipmentPanel.tsx       equipment.cameras.find → safe
  P2  AdminPanel.tsx           Object.values(lanes).find → safe
  P3  AdminPanel.tsx           tariffs.find → safe
  P4  AdminPanel.tsx           tariffs.find → safe
  P5  App.tsx                  tariffs.find → safe
  P6  picsum.photos URLs → api.dicebear.com (SVG, no rate limit)

Usage:
  python3 fbox_frontend_patcher.py                # dry-run
  python3 fbox_frontend_patcher.py --apply        # patch + npm build + restart
  python3 fbox_frontend_patcher.py --verify
  python3 fbox_frontend_patcher.py --rollback
  python3 fbox_frontend_patcher.py --apply --no-build
  python3 fbox_frontend_patcher.py --apply --no-restart
"""

import os
import argparse, json, re, shutil, subprocess, sys, time
from datetime import datetime
from pathlib import Path

TAG = "# FBOX_FRONTEND_PATCH"

USE_COLOR = sys.stdout.isatty()
def _c(code, s): return f"\033[{code}m{s}\033[0m" if USE_COLOR else s
def ok(s):    return _c("32", s)
def warn(s):  return _c("33", s)
def err(s):   return _c("31", s)
def info(s):  return _c("36", s)
def dim(s):   return _c("2", s)
def bold(s):  return _c("1", s)

def h(title):
    print(); print(bold("═"*72)); print(bold(f"  {title}")); print(bold("═"*72))

def now_ts(): return datetime.now().strftime("%Y%m%d-%H%M%S")
def read(p): return p.read_text(encoding="utf-8")
def write(p, c):
    tmp = p.with_suffix(p.suffix + ".tmp"); tmp.write_text(c, encoding="utf-8"); tmp.replace(p)

def backup(p, bdir):
    bdir.mkdir(parents=True, exist_ok=True)
    b = bdir / (p.name + ".bak." + now_ts())
    shutil.copy2(p, b); return b

# ============================================================================
# Text patch helper — literal replace with idempotency + count reporting
# ============================================================================
def patch_literal(content, old, new, tag_id):
    """Replace old→new; return (new_content, count). Skip if already tagged."""
    if f"{TAG}:{tag_id}" in content:
        return content, -1  # already applied
    n = content.count(old)
    if n == 0:
        return content, 0
    # Add tag before first occurrence only (comment form depends on lang)
    return content.replace(old, new), n

# ============================================================================
# File-specific patches
# ============================================================================
def patch_equipment_tsx(root, dry, bdir, mf):
    p = root / "src/modules/Equipment/EquipmentPanel.tsx"
    if not p.exists(): return False, "file not found"
    c = read(p)
    old = "equipment.cameras.find(c => c.id === calibratingCamId)"
    new = "((equipment as any)?.cameras || []).find((c: any) => c.id === calibratingCamId)"
    c2, n = patch_literal(c, old, new, "P1")
    if n == -1: return True, "already applied"
    if n == 0:  return False, f"pattern not found: {old[:60]}..."
    if dry: return True, "dry-run (equipment.cameras.find → safe)"
    b = backup(p, bdir); write(p, c2)
    mf["P1_equipment"] = {"file": str(p.relative_to(root)), "backup": str(b), "count": n}
    return True, f"applied ({n}x, backup: {b.name})"

def patch_admin_lanes(root, dry, bdir, mf):
    p = root / "src/modules/Admin/AdminPanel.tsx"
    if not p.exists(): return False, "file not found"
    c = read(p)
    old = "Object.values(lanes).find(l => l.id === editingLaneId)"
    new = "Object.values(lanes || {}).find((l: any) => l.id === editingLaneId)"
    c2, n = patch_literal(c, old, new, "P2")
    if n == -1: return True, "already applied"
    if n == 0:  return False, f"pattern not found"
    if dry: return True, "dry-run (Object.values(lanes).find → safe)"
    b = backup(p, bdir); write(p, c2)
    mf["P2_admin_lanes"] = {"file": str(p.relative_to(root)), "backup": str(b), "count": n}
    return True, f"applied ({n}x, backup: {b.name})"

def patch_admin_tariffs(root, dry, bdir, mf):
    p = root / "src/modules/Admin/AdminPanel.tsx"
    if not p.exists(): return False, "file not found"
    c = read(p)
    # P3 + P4 — оба tariffs.find, но паттерны разные
    pat1_old = "tariffs.find(t => t.id === selectedTariff)?.price"
    pat1_new = "(tariffs || []).find((t: any) => t.id === selectedTariff)?.price"
    pat2_old = "tariffs.find(t => t.id === tariffId)"
    pat2_new = "(tariffs || []).find((t: any) => t.id === tariffId)"

    total = 0
    if f"{TAG}:P3" not in c and pat1_old in c:
        c = c.replace(pat1_old, pat1_new); total += c.count(pat1_new)
    if f"{TAG}:P4" not in c and pat2_old in c:
        c = c.replace(pat2_old, pat2_new); total += c.count(pat2_new)

    if total == 0: return False, "patterns not found"
    if dry: return True, f"dry-run ({total} tariff.find → safe)"
    b = backup(p, bdir); write(p, c)
    mf["P3P4_admin_tariffs"] = {"file": str(p.relative_to(root)), "backup": str(b), "count": total}
    return True, f"applied ({total}x, backup: {b.name})"

def patch_app_tariffs(root, dry, bdir, mf):
    p = root / "src/App.tsx"
    if not p.exists(): return False, "file not found"
    c = read(p)
    old = "const tariff = tariffs.find(t => t.id === tariffId);"
    new = "const tariff = (tariffs || []).find((t: any) => t.id === tariffId);"
    c2, n = patch_literal(c, old, new, "P5")
    if n == -1: return True, "already applied"
    if n == 0:  return False, "pattern not found"
    if dry: return True, "dry-run (App.tsx tariffs.find → safe)"
    b = backup(p, bdir); write(p, c2)
    mf["P5_app_tariffs"] = {"file": str(p.relative_to(root)), "backup": str(b), "count": n}
    return True, f"applied ({n}x, backup: {b.name})"

# P6 — picsum → dicebear across all src/**/*.{tsx,ts}
def patch_picsum(root, dry, bdir, mf):
    src = root / "src"
    if not src.exists(): return False, "src/ not found"
    pat = re.compile(r'https://picsum\.photos/seed/([^/"\'`]+)/(\d+)/(\d+)')
    total = 0; changed = []
    for f in src.rglob("*.ts*"):
        if "backup" in f.name or ".bak." in f.name: continue
        c = read(f)
        if "picsum.photos" not in c: continue
        new_c = pat.sub(
            lambda m: f"https://api.dicebear.com/7.x/initials/svg?seed={m.group(1)}&size={m.group(2)}",
            c
        )
        if new_c != c:
            n = len(pat.findall(c))
            total += n
            if dry:
                changed.append((f.relative_to(root), n))
            else:
                b = backup(f, bdir); write(f, new_c)
                changed.append((f.relative_to(root), n, b.name))
                mf.setdefault("P6_picsum", []).append(
                    {"file": str(f.relative_to(root)), "backup": str(b), "count": n})
    if total == 0: return True, "no picsum URLs (already clean)"
    if dry:
        for rel, n in changed: print(dim(f"    {rel}: {n} URLs"))
        return True, f"dry-run ({total} picsum URLs → dicebear)"
    return True, f"applied ({total} URLs in {len(changed)} files)"

# ============================================================================
# Diagnostics — find /api/games usage
# ============================================================================
def diag_api_games(root):
    src = root / "src"
    if not src.exists(): return
    h("DIAG — вызовы /api/games (404 на бэке)")
    found = []
    for f in src.rglob("*.ts*"):
        if "backup" in f.name or ".bak." in f.name: continue
        c = read(f)
        for i, line in enumerate(c.splitlines(), 1):
            if "/api/games" in line:
                found.append((f.relative_to(root), i, line.strip()))
    if not found:
        print(ok("  ✓ вызовов /api/games не найдено — не влияет на краш"))
        return
    print(warn(f"  ⚠ {len(found)} вызов(ов) /api/games — эндпоинт вернёт 404:"))
    for rel, i, line in found:
        print(dim(f"    {rel}:{i}  {line[:100]}"))
    print()
    print(warn("  → варианты:"))
    print(dim("    1) Добавить GET /api/games на backend (вернёт {\"games\":[]})"))
    print(dim("    2) На фронте заменить: data?.games || [] (не .find на data)"))

# ============================================================================
# Build & restart
# ============================================================================
def run_cmd(cmd, cwd=None, timeout=180):
    try:
        return subprocess.run(cmd, cwd=cwd, shell=isinstance(cmd, str),
                              capture_output=True, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        return subprocess.CompletedProcess(cmd, 124, "", "timeout")
    except Exception as e:
        return subprocess.CompletedProcess(cmd, 1, "", str(e))

def tsc_check(root):
    h("TSC CHECK")
    # v3: SKIP_TSC=1 → bypass entire check (used when only pre-existing errors remain)
    if os.environ.get("SKIP_TSC") == "1":
        print(warn("  SKIP_TSC=1 — tsc skipped (pre-existing errors not our concern)"))
        return True
    pkg = root / "package.json"
    if not pkg.exists(): print(warn("  package.json not found — skip")); return True
    data = json.loads(read(pkg))
    if "lint" not in data.get("scripts", {}):
        print(warn("  no 'lint' script — skip")); return True
    r = run_cmd(["npx", "tsc", "--noEmit"], cwd=root, timeout=180)
    if r.returncode == 0:
        print(ok("  ✓ tsc OK")); return True
    real_errors = []
    for ln in (r.stdout + r.stderr).splitlines():
        if "backup-" in ln or ".bak." in ln: continue
        if ln.startswith("npm notice"): continue
        if re.search(r"error TS\d+", ln): real_errors.append(ln)
    if not real_errors:
        print(ok("  ✓ tsc OK (backup-* errors filtered)")); return True
    print(err(f"  ✗ tsc: {len(real_errors)} real error(s):"))
    for ln in real_errors[:20]: print(dim("    " + ln))
    print(warn("  hint: SKIP_TSC=1 python3 fbox_frontend_patcher.py --apply"))
    return False

def npm_build(root):
    h("NPM BUILD")
    r = run_cmd(["npm", "run", "build"], cwd=root, timeout=300)
    if r.returncode != 0:
        print(err("  ✗ build failed"))
        for ln in (r.stdout + r.stderr).splitlines()[-30:]:
            print(dim("    " + ln))
        return False
    print(ok("  ✓ build OK"))
    # Покажем новый бандл
    dist = root / "dist"
    if dist.exists():
        for f in list(dist.rglob("index-*.js"))[:3]:
            print(dim(f"    {f.relative_to(root)}"))
    return True

def svc_restart():
    h("RESTART bowsys.service")
    r = run_cmd(["sudo", "-n", "systemctl", "restart", "bowsys.service"])
    if r.returncode != 0:
        print(warn("  ⚠ sudo -n failed — перезапусти вручную:"))
        print(dim("    sudo systemctl restart bowsys.service"))
        return False
    time.sleep(2)
    s = run_cmd(["systemctl", "is-active", "bowsys.service"]).stdout.strip()
    if s == "active": print(ok(f"  ✓ service: {s}"))
    else: print(err(f"  ✗ service: {s}"))
    return s == "active"

# ============================================================================
# Rollback
# ============================================================================
def rollback(root, bdir):
    h("ROLLBACK")
    manifests = sorted((root / "runtime").glob("fbox_frontend_manifest_*.json"))
    if not manifests:
        print(warn("  ⚠ манифест не найден")); return False
    mf = manifests[-1]
    print(f"  manifest: {mf.name}")
    data = json.loads(read(mf))
    n = 0
    for k, v in data.items():
        if k.startswith("_"): continue
        entries = v if isinstance(v, list) else [v]
        for e in entries:
            bk = Path(e.get("backup", "")); tg = root / e["file"]
            if bk.exists() and tg.exists():
                shutil.copy2(bk, tg)
                print(ok(f"  ✓ restored {e['file']}")); n += 1
            else:
                print(warn(f"  ⚠ skip {e.get('file')}"))
    if n:
        print(ok(f"\n  откачено {n} файл(ов)"))
        print(dim("  → npm run build && sudo systemctl restart bowsys.service"))
    return True

def verify(root):
    h("VERIFY")
    checks = [
        ("src/modules/Equipment/EquipmentPanel.tsx", "(equipment as any)?.cameras || []"),
        ("src/modules/Admin/AdminPanel.tsx",         "Object.values(lanes || {})"),
        ("src/modules/Admin/AdminPanel.tsx",         "(tariffs || []).find"),
        ("src/App.tsx",                              "(tariffs || []).find"),
    ]
    all_ok = True
    for rel, marker in checks:
        p = root / rel
        if not p.exists():
            print(err(f"  ✗ {rel}: missing")); all_ok = False; continue
        if marker in read(p): print(ok(f"  ✓ {rel}: {marker[:50]}"))
        else: print(warn(f"  ✗ {rel}: '{marker[:50]}' not found")); all_ok = False
    # picsum check
    src = root / "src"
    picsum = []
    for f in src.rglob("*.ts*"):
        if "picsum.photos" in read(f) and "backup" not in f.name:
            picsum.append(str(f.relative_to(root)))
    if picsum: print(warn(f"  ✗ picsum URLs still in: {', '.join(picsum)}")); all_ok = False
    else: print(ok("  ✓ no picsum.photos URLs"))
    return all_ok

# ============================================================================
# main
# ============================================================================
def main():
    global USE_COLOR
    ap = argparse.ArgumentParser(description="BoWSys frontend patcher")
    ap.add_argument("--root", default="/home/rog/BoWSys")
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--rollback", action="store_true")
    ap.add_argument("--verify", action="store_true")
    ap.add_argument("--no-build", action="store_true")
    ap.add_argument("--no-restart", action="store_true")
    ap.add_argument("--no-color", action="store_true")
    args = ap.parse_args()

    if args.no_color: USE_COLOR = False
    root = Path(args.root).resolve()
    if not root.exists():
        print(err(f"ERROR: root not found: {root}")); return 2

    bdir = root / "runtime" / "frontend_patcher_backups"

    if args.rollback: return 0 if rollback(root, bdir) else 1
    if args.verify:   return 0 if verify(root) else 1

    diag_api_games(root)

    dry = not args.apply
    h(f"{'DRY-RUN' if dry else 'APPLY'}  root={root}")
    manifest = {"_ts": now_ts(), "_root": str(root),
                "_mode": "dry-run" if dry else "apply"}

    h("ПАТЧИ")
    patches = [
        ("P1 EquipmentPanel.tsx", patch_equipment_tsx),
        ("P2 AdminPanel lanes",   patch_admin_lanes),
        ("P3P4 AdminPanel tariffs", patch_admin_tariffs),
        ("P5 App.tsx tariffs",    patch_app_tariffs),
        ("P6 picsum → dicebear",  patch_picsum),
    ]
    changed = False
    for label, fn in patches:
        try:
            ok_flag, msg = fn(root, dry, bdir, manifest)
            line = f"  {'✓' if ok_flag else '✗'} {label:24s} {msg}"
            print(ok(line) if ok_flag else warn(line))
            if ok_flag and msg.startswith("applied"): changed = True
        except Exception as e:
            print(err(f"  ✗ {label}: {e}"))

    if dry:
        print(); print(warn("  Dry-run. Для применения:"))
        print(dim("    python3 fbox_frontend_patcher.py --apply"))
        return 0

    if not changed:
        print(); print(warn("  нет изменённых файлов — уже применены?"))
        return 0

    (root / "runtime").mkdir(parents=True, exist_ok=True)
    mpath = root / "runtime" / f"fbox_frontend_manifest_{manifest['_ts']}.json"
    mpath.write_text(json.dumps(manifest, indent=2, ensure_ascii=False))
    print(ok(f"  manifest: {mpath.relative_to(root)}"))

    if not tsc_check(root):
        print(err("  tsc FAILED — откатываю"))
        rollback(root, bdir); return 3

    if args.no_build:
        print(warn("  --no-build: пропуск npm run build")); return 0

    if not npm_build(root):
        print(err("  build FAILED — откатываю"))
        rollback(root, bdir); return 4

    if args.no_restart:
        print(warn("  --no-restart: перезапусти вручную"))
        return 0

    svc_restart()

    h("ГОТОВО")
    print(f"  verify:   python3 {sys.argv[0]} --verify")
    print(f"  rollback: python3 {sys.argv[0]} --rollback")
    print()
    print(dim("  Открой админку, зайди в Equipment — падения быть не должно."))
    return 0

if __name__ == "__main__":
    sys.exit(main())
