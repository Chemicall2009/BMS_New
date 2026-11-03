#!/usr/bin/env python3
"""fix_tsc.py — add tsconfig excludes + patch tsc_check to ignore backup-* noise.

  P-T  tsconfig.json        add/merge "exclude": [backup-*, *.bak.*, ...]
  P-C  fbox_frontend_patcher.py  replace tsc_check() with backup-aware filter

Usage:
  python3 fix_tsc.py                # dry-run
  python3 fix_tsc.py --apply        # patch files + re-check tsc
  python3 fix_tsc.py --apply --then-apply   # auto-run fbox_frontend_patcher --apply
"""

import argparse, json, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

USE_COLOR = sys.stdout.isatty()
def _c(code, s): return f"\033[{code}m{s}\033[0m" if USE_COLOR else s
def ok(s):    return _c("32", s)
def warn(s):  return _c("33", s)
def err(s):   return _c("31", s)
def dim(s):   return _c("2", s)
def bold(s):  return _c("1", s)

def h(t):
    print(); print(bold("═"*72)); print(bold(f"  {t}")); print(bold("═"*72))

def now_ts(): return datetime.now().strftime("%Y%m%d-%H%M%S")
def read(p): return p.read_text(encoding="utf-8")
def write(p, c):
    t = p.with_suffix(p.suffix + ".tmp"); t.write_text(c, encoding="utf-8"); t.replace(p)

def backup(p, bdir):
    bdir.mkdir(parents=True, exist_ok=True)
    b = bdir / (p.name + ".bak." + now_ts()); shutil.copy2(p, b); return b


EXCLUDE_DEFAULTS = [
    "node_modules",
    "dist",
    "backups/**",
    "backup-*",
    "*.bak.*",
    ".venv",
    "runtime/**",
]


def patch_tsconfig(root, dry, bdir, mf):
    h("PATCH tsconfig.json")
    p = root / "tsconfig.json"
    if not p.exists(): print(err("  ✗ not found")); return False
    content = read(p)

    # Strict JSON first
    try:
        cfg = json.loads(content)
        existing = cfg.get("exclude", []) or []
        if isinstance(existing, str): existing = [existing]
        added = [x for x in EXCLUDE_DEFAULTS if x not in existing]
        if not added:
            print(ok("  ✓ already has all excludes")); return True
        cfg["exclude"] = existing + added
        if dry:
            print(warn(f"  → dry-run: +{len(added)} excludes"))
            for a in added: print(dim(f"    + {a}"))
            return True
        b = backup(p, bdir)
        write(p, json.dumps(cfg, indent=2, ensure_ascii=False) + "\n")
        mf["tsconfig"] = {"file": "tsconfig.json", "backup": str(b), "added": added}
        print(ok(f"  ✓ +{len(added)} excludes (backup: {b.name})"))
        return True
    except json.JSONDecodeError:
        print(warn("  JSONC (has comments) — regex fallback"))

    # Regex fallback (JSONC)
    m = re.search(r'"exclude"\s*:\s*\[([^\]]*)\]', content, re.DOTALL)
    if m:
        items = re.findall(r'"([^"]+)"', m.group(1))
        missing = [x for x in EXCLUDE_DEFAULTS if x not in items]
        if not missing:
            print(ok("  ✓ (JSONC) already complete")); return True
        if dry:
            print(warn(f"  → dry-run: +{len(missing)} (JSONC)"));
            for a in missing: print(dim(f"    + {a}"))
            return True
        body = m.group(1).rstrip()
        if body and not body.endswith(","): body += ","
        body += "\n    " + ",\n    ".join(f'"{x}"' for x in missing) + "\n  "
        new_content = content[:m.start(1)] + body + content[m.end(1):]
    else:
        idx = content.rfind("}")
        if idx < 0: print(err("  ✗ no } found")); return False
        block = ',\n  "exclude": [\n    ' + ",\n    ".join(f'"{x}"' for x in EXCLUDE_DEFAULTS) + '\n  ]\n'
        pre = content[:idx].rstrip()
        if pre.endswith(","): pre = pre[:-1]
        new_content = pre + block + content[idx:]
        if dry:
            print(warn("  → dry-run: add exclude block (JSONC)")); return True
    b = backup(p, bdir); write(p, new_content)
    mf["tsconfig"] = {"file": "tsconfig.json", "backup": str(b)}
    print(ok(f"  ✓ patched (backup: {b.name})"))
    return True


NEW_TSC_CHECK = '''def tsc_check(root):
    h("TSC CHECK")
    pkg = root / "package.json"
    if not pkg.exists(): print(warn("  package.json not found — skip")); return True
    data = json.loads(read(pkg))
    if "lint" not in data.get("scripts", {}):
        print(warn("  no 'lint' script — skip")); return True
    r = run_cmd(["npx", "tsc", "--noEmit"], cwd=root, timeout=180)
    if r.returncode == 0:
        print(ok("  ✓ tsc OK")); return True
    # v2: filter backup-* noise
    real_errors = []
    for ln in (r.stdout + r.stderr).splitlines():
        if "backup-" in ln or ".bak." in ln: continue
        if ln.startswith("npm notice"): continue
        if re.search(r'error TS\\d+', ln): real_errors.append(ln)
    if not real_errors:
        print(ok("  ✓ tsc OK (backup-* errors filtered)"))
        return True
    print(err(f"  ✗ tsc: {len(real_errors)} real error(s):"))
    for ln in real_errors[:20]: print(dim("    " + ln))
    return False
'''


def patch_patcher(root, dry, bdir, mf):
    h("PATCH fbox_frontend_patcher.py :: tsc_check")
    p = root / "fbox_frontend_patcher.py"
    if not p.exists(): print(err("  ✗ not found")); return False
    c = read(p)
    if "v2: filter backup-* noise" in c:
        print(ok("  ✓ already patched")); return True
    m = re.search(r'def tsc_check\(root\):.*?(?=^def |\Z)', c, re.MULTILINE | re.DOTALL)
    if not m: print(err("  ✗ tsc_check not found")); return False
    new_c = c[:m.start()] + NEW_TSC_CHECK + "\n" + c[m.end():]
    if dry:
        print(warn("  → dry-run: tsc_check replaced")); return True
    b = backup(p, bdir); write(p, new_c)
    mf["patcher"] = {"file": "fbox_frontend_patcher.py", "backup": str(b)}
    print(ok(f"  ✓ tsc_check updated (backup: {b.name})"))
    return True


def run(cmd, cwd=None, timeout=180):
    try:
        return subprocess.run(cmd, cwd=cwd, shell=isinstance(cmd, str),
                              capture_output=True, text=True, timeout=timeout)
    except Exception as e:
        return subprocess.CompletedProcess(cmd, 1, "", str(e))


def main():
    global USE_COLOR
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default="/home/rog/BoWSys")
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--then-apply", action="store_true")
    ap.add_argument("--no-color", action="store_true")
    args = ap.parse_args()
    if args.no_color: USE_COLOR = False
    root = Path(args.root).resolve()
    if not root.exists(): print(err(f"root not found: {root}")); return 2

    bdir = root / "runtime" / "fix_tsc_backups"
    dry = not args.apply
    h(f"{'DRY-RUN' if dry else 'APPLY'}  root={root}")
    mf = {"_ts": now_ts(), "_root": str(root), "_mode": "dry-run" if dry else "apply"}

    r1 = patch_tsconfig(root, dry, bdir, mf)
    r2 = patch_patcher(root, dry, bdir, mf)

    if dry:
        print(); print(warn("  Dry-run. Применить:"))
        print(dim("    python3 fix_tsc.py --apply"))
        print(dim("    python3 fbox_frontend_patcher.py --apply"))
        print(dim("  Или одной командой:"))
        print(dim("    python3 fix_tsc.py --apply --then-apply"))
        return 0

    if not (r1 or r2):
        print(); print(warn("  нечего патчить")); return 0

    (root / "runtime").mkdir(parents=True, exist_ok=True)
    mp = root / "runtime" / f"fix_tsc_manifest_{mf['_ts']}.json"
    mp.write_text(json.dumps(mf, indent=2, ensure_ascii=False))
    print(ok(f"  manifest: {mp.relative_to(root)}"))

    h("RE-CHECK tsc")
    r = run(["npx", "tsc", "--noEmit"], cwd=root, timeout=180)
    if r.returncode == 0:
        print(ok("  ✓ tsc clean"))
    else:
        real = [ln for ln in (r.stdout + r.stderr).splitlines()
                if "error TS" in ln and "backup-" not in ln and ".bak." not in ln]
        if not real:
            print(ok("  ✓ tsc OK (only backup noise, filtered)"))
        else:
            print(warn(f"  ⚠ tsc has {len(real)} real error(s):"))
            for ln in real[:10]: print(dim("    " + ln))

    h("ГОТОВО")
    print(dim("  Следующий шаг:"))
    print(dim(f"    cd {root}"))
    print(dim("    python3 fbox_frontend_patcher.py --apply"))
    print(dim("    sudo systemctl restart bowsys.service"))

    if args.then_apply:
        h("AUTO: fbox_frontend_patcher --apply")
        r = run(["python3", "fbox_frontend_patcher.py", "--apply"], cwd=root, timeout=600)
        print(r.stdout)
        if r.stderr: print(dim(r.stderr))
        return r.returncode

    return 0


if __name__ == "__main__":
    sys.exit(main())
