#!/usr/bin/env python3
"""patch_tvmsg_beautify_v2.py — surgical beautify (no greedy regex).

Strategy:
  1. Verify ALL anchors exist (abort if any missing)
  2. Replace short exact className strings
  3. Insert rain/sparkle layers at exact anchor
  4. Build
  5. Auto-rollback if build fails

Usage:
  python3 patch_tvmsg_beautify_v2.py            # dry-run
  python3 patch_tvmsg_beautify_v2.py --apply
"""
import argparse, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "tvmsg_beautify_v2_backups"
BDIR.mkdir(parents=True, exist_ok=True)

TARGET = ROOT / "src/modules/TvPanel/TvPanel.tsx"

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b

def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ──────────────────────────────────────────────────────────────────────────
# Replacements — exact strings from v4 overlay (set by patch_ui_sounds.py)
# ──────────────────────────────────────────────────────────────────────────
REPLACEMENTS = [
    # (exact_old, new, description)
    (
        'animate-[popIn_0.3s_ease-out] ',
        '',
        'remove old animate class'
    ),
    (
        '"drop-shadow-[0_0_80px_rgba(251,191,36,0.9)]"',
        '"tv-msg-celebration"',
        'celebration → CSS animation'
    ),
    (
        '"drop-shadow-[0_0_80px_rgba(248,113,113,0.9)]"',
        '"tv-msg-warning"',
        'warning → CSS shake'
    ),
    (
        '"drop-shadow-[0_0_80px_rgba(139,92,246,0.9)]"',
        '"tv-msg-fun"',
        'fun → CSS float'
    ),
    (
        '"drop-shadow-[0_0_50px_rgba(255,255,255,0.7)]"',
        '"tv-msg-default"',
        'default → CSS pulse'
    ),
    (
        '"font-black uppercase tracking-tighter text-center text-white"',
        '"tv-msg-text"',
        'text → rainbow gradient'
    ),
]

# Anchor for rain/sparkle insertion (right after outer container open)
OUTER_ANCHOR = '<div className="fixed inset-0 z-[200] pointer-events-none flex items-center justify-center">'

RAIN_SPARKLE = '''
    {/* v5: celebration confetti rain */}
    {tvMsg.style === "celebration" && (
      <div className="tv-msg-rain-layer">
        {Array.from({ length: 14 }).map((_, i) => (
          <div
            key={i}
            className="tv-msg-rain-item"
            style={{
              left: `${(i * 7.3) % 100}%`,
              animationDelay: `${i * 0.12}s`,
              animationDuration: `${2 + (i % 3) * 0.4}s`,
            }}
          >
            {["🎉", "✨", "🎊", "⭐", "🎆"][i % 5]}
          </div>
        ))}
      </div>
    )}
    {/* v5: fun sparkles */}
    {tvMsg.style === "fun" && (
      <div className="tv-msg-sparkle-layer">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="tv-msg-sparkle"
            style={{
              left: `${(i * 7.7) % 100}%`,
              top: `${(i * 13.9) % 100}%`,
              animationDelay: `${(i % 5) * 0.3}s`,
            }}
          >
            {["✨", "⭐", "💫", "🌟"][i % 4]}
          </div>
        ))}
      </div>
    )}
'''

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply

    h(f"TVMSG BEAUTIFY v2  ({'DRY-RUN' if dry else 'APPLY'})")

    if not TARGET.exists():
        print(f"  ✗ {TARGET} not found")
        return 1

    c = TARGET.read_text()

    # ─── 0. Verify v4 overlay + check if already patched ─────────────────
    h("STEP 0: Verify anchors")
    if "v5: BEAUTIFUL" in c:
        print("  · v5 already applied (from previous failed attempt?)")
        print("  → откати сначала: cp runtime/beautify_backups/TvPanel.tsx.bak.* src/modules/TvPanel/TvPanel.tsx")
        return 1

    if "v4: TV_MESSAGE overlay" not in c:
        print("  ✗ 'v4: TV_MESSAGE overlay' marker not found — TvPanel may be corrupted")
        return 1
    print("  ✓ v4 overlay present")

    if OUTER_ANCHOR not in c:
        print(f"  ✗ OUTER_ANCHOR not found:")
        print(f"    {OUTER_ANCHOR[:80]}...")
        print("  → пришли: grep -n 'fixed inset-0 z-\\[200\\]' src/modules/TvPanel/TvPanel.tsx")
        return 1
    print("  ✓ outer container anchor present")

    # Verify all replacement strings exist (except optional ones)
    OPTIONAL_DESCS = {"remove old animate class"}
    missing = []
    optional_missing = []
    for old, new, desc in REPLACEMENTS:
        if old not in c:
            if desc in OPTIONAL_DESCS:
                optional_missing.append(desc)
            else:
                missing.append((old, desc))
    if missing:
        print(f"  ✗ {len(missing)} replacement anchors missing:")
        for old, desc in missing:
            print(f"    - {desc}: '{old[:60]}...'")
        return 1
    if optional_missing:
        for d in optional_missing:
            print(f"  · (optional) {d} — not present, skip")
    print(f"  ✓ all required anchors present ({len(REPLACEMENTS) - len(optional_missing)}/{len(REPLACEMENTS)})")

    # Check no duplicate anchors (would indicate prior partial apply)
    for old, new, desc in REPLACEMENTS:
        count = c.count(old)
        if count > 1:
            print(f"  ⚠ WARN: '{desc}' anchor appears {count} times (expected 1)")
            print(f"     Might affect multiple places — continue with caution")

    if dry:
        h("DRY-RUN SUMMARY")
        print("  Would apply:")
        for old, new, desc in REPLACEMENTS:
            print(f"    ✓ {desc}")
            print(f"        '{old[:70]}'")
            print(f"     → '{new[:70]}'")
        print(f"\n  Would insert rain/sparkle layers after anchor:")
        print(f"    {OUTER_ANCHOR[:70]}...")
        print(f"\n  → python3 patch_tvmsg_beautify_v2.py --apply")
        return 0

    # ─── 1. Backup ───────────────────────────────────────────────────────
    h("STEP 1: Backup")
    b = backup(TARGET)
    print(f"  ✓ {b.name}")

    # ─── 2. Apply replacements ───────────────────────────────────────────
    h("STEP 2: Apply replacements")
    new_c = c
    applied = 0
    OPTIONAL_DESCS = {"remove old animate class"}
    for old, new, desc in REPLACEMENTS:
        if old in new_c:
            new_c = new_c.replace(old, new, 1)
            applied += 1
            print(f"  ✓ {desc}")
        else:
            if desc in OPTIONAL_DESCS:
                print(f"  · skip (optional): {desc}")
            else:
                print(f"  ⚠ skip (not found): {desc}")

    # ─── 3. Insert rain/sparkle ──────────────────────────────────────────
    h("STEP 3: Insert rain/sparkle layers")
    if "v5: celebration confetti rain" in new_c:
        print("  · already present")
    else:
        anchor_with_close = OUTER_ANCHOR + "\n"
        if anchor_with_close in new_c:
            new_c = new_c.replace(
                anchor_with_close,
                OUTER_ANCHOR + "\n" + RAIN_SPARKLE,
                1
            )
            print("  ✓ rain + sparkle layers inserted")
        else:
            print("  ⚠ anchor not found with newline — trying without")
            if OUTER_ANCHOR in new_c:
                new_c = new_c.replace(OUTER_ANCHOR, OUTER_ANCHOR + RAIN_SPARKLE, 1)
                print("  ✓ inserted (no newline variant)")
            else:
                print("  ✗ failed to insert")

    # ─── 4. Sanity checks ────────────────────────────────────────────────
    h("STEP 4: Sanity checks")
    # Balanced braces
    open_b = new_c.count("{")
    close_b = new_c.count("}")
    if open_b == close_b:
        print(f"  ✓ braces balanced ({open_b})")
    else:
        print(f"  ✗ braces UNBALANCED: {{ = {open_b}, }} = {close_b}")
        print(f"  → not writing file, restoring backup")
        return 1

    # Balanced parens
    open_p = new_c.count("(")
    close_p = new_c.count(")")
    if open_p == close_p:
        print(f"  ✓ parens balanced ({open_p})")
    else:
        print(f"  ✗ parens UNBALANCED: ( = {open_p}, ) = {close_p}")
        print(f"  → not writing file")
        return 1

    # ─── 5. Write + build ────────────────────────────────────────────────
    h("STEP 5: Write file")
    TARGET.write_text(new_c)
    print(f"  ✓ written ({len(new_c)} bytes)")

    h("STEP 6: npm run build")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT,
                       capture_output=True, text=True, timeout=300)

    if r.returncode != 0:
        print("  ✗ BUILD FAILED")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() or "TS" in ln or ln.strip().startswith("/"):
                print(f"    {ln.strip()[:140]}")
        print(f"\n  → AUTO-ROLLBACK from {b.name}")
        shutil.copy2(b, TARGET)
        print("  ✓ restored original")

        # Rebuild original to confirm
        print("\n  → rebuild original to confirm clean state")
        r2 = subprocess.run(["npm", "run", "build"], cwd=ROOT,
                            capture_output=True, text=True, timeout=300)
        if r2.returncode == 0:
            print("  ✓ original builds OK")
        else:
            print("  ✗ original ALSO fails — пришли вывод")
        return 1

    for ln in (r.stdout + r.stderr).splitlines():
        if "index-" in ln and ".js" in ln:
            print(f"  {ln.strip()}")
    print("  ✓ build OK")

    # ─── 7. Restart ──────────────────────────────────────────────────────
    h("STEP 7: Restart")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print("  ⚠ restart manually: sudo systemctl restart bowsys.service")
    else:
        import time; time.sleep(2)
        print("  ✓ restarted")

    # ─── DONE ────────────────────────────────────────────────────────────
    h("ГОТОВО")
    print("  → Ctrl+Shift+R в браузере TV")
    print()
    print("  Что должно быть теперь:")
    print("    🎉 celebration → падают 🎉✨🎊 + gold glow + scale-in")
    print("    🔥 fun         → float + purple glow + sparkles")
    print("    ⚠️ warning     → shake + red glow")
    print("    Text          → animated rainbow gradient")
    print()
    print(f"  Backup: {b}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
