#!/usr/bin/env python3
"""fix_lengths.py — wrap x.length → (x || []).length for known array vars."""
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

def ts(): return datetime.now().strftime("%Y%m%d-%H%M%S")
def read(p): return p.read_text(encoding="utf-8")
def write(p, c): p.write_text(c, encoding="utf-8")
def backup(p, bdir):
    bdir.mkdir(parents=True, exist_ok=True)
    b = bdir/(p.name+".bak."+ts()); shutil.copy2(p,b); return b

# Only wrap these specific names — массив-подобные поля от backend
TARGETS = {
    "players", "frames", "tariffs", "messages", "lanes", "games",
    "rolls", "frameRolls", "foulRolls", "standingPins", "pins",
    "standing", "knocked", "history", "items", "entries",
    "tournament_ranking", "tournamentRanking", "game_results", "gameResults",
    "club_records", "clubRecords",
}

# Matches: foo.length, foo.bar.length, foo?.bar.length
PAT = re.compile(r'\b([a-zA-Z_][a-zA-Z0-9_\.]*?)\.length\b(?!\s*=)')

def fix_content(c):
    def repl(m):
        expr = m.group(1)
        if expr.endswith("?"):  # already ?.length
            return m.group(0)
        last = expr.split(".")[-1]
        if last not in TARGETS:
            return m.group(0)
        # Skip if already inside (X || []).length — check context
        start = m.start()
        # look back 20 chars
        pre = c[max(0, start-30):start]
        if "((" in pre and "||" in pre:
            return m.group(0)
        return f"({expr} || []).length"
    return PAT.sub(repl, c)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default="/home/rog/BoWSys")
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    root = Path(args.root).resolve()
    bdir = root / "runtime" / "fix_lengths_backups"
    dry = not args.apply
    src = root / "src"
    total = 0
    changed = []
    for f in src.rglob("*.ts*"):
        if "backup" in f.name or ".bak." in f.name: continue
        try: c = read(f)
        except: continue
        c2 = fix_content(c)
        if c2 != c:
            diff = sum(1 for a,b in zip(c.splitlines(), c2.splitlines()) if a!=b)
            if diff > 0:
                total += diff
                changed.append((f, diff))
                if not dry:
                    backup(f, bdir); write(f, c2)
    print(f"{'DRY-RUN' if dry else 'APPLIED'}: {total} lines changed in {len(changed)} files")
    for f, n in changed[:25]:
        print(f"  {f.relative_to(root)}: {n} line(s)")
    if not dry and changed:
        print("\n  NEXT:")
        print("  npm run build")
        print("  sudo systemctl restart bowsys.service")
        print("  Ctrl+Shift+R in browser")
    return 0

if __name__ == "__main__":
    sys.exit(main())
