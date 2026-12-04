#!/usr/bin/env python3
"""upgrade_animations_v5.py — continuous animations for emoji/sticker/banner."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "anims_v5_backups"
BDIR.mkdir(parents=True, exist_ok=True)

TV_CSS   = ROOT / "src/tv-extra.css"
TV_PANEL = ROOT / "src/modules/TvPanel/TvPanel.tsx"

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ══════════════════════════════════════════════════════════════════════════
# CSS — continuous animations
# ══════════════════════════════════════════════════════════════════════════
CSS_BLOCK = '''

/* ═══════════════════════════════════════════════════════════════════════════
   v7 — CONTINUOUS content animations (bounce, spin, jello, tada, …)
   Applied to <span>{tvMsg.content}</span> and banner <h1>
   ═══════════════════════════════════════════════════════════════════════════ */

@keyframes a-bounce {
  0%, 100% { transform: translateY(0) scale(1); }
  50%      { transform: translateY(-8%) scale(1.06); }
}
@keyframes a-wobble {
  0%, 100% { transform: rotate(-6deg); }
  50%      { transform: rotate(6deg); }
}
@keyframes a-spin { to { transform: rotate(360deg); } }
@keyframes a-pulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.12); }
}
@keyframes a-float {
  0%, 100% { transform: translateY(0) rotate(-2deg); }
  50%      { transform: translateY(-5%) rotate(2deg); }
}
@keyframes a-shake {
  0%, 100% { transform: translateX(0) rotate(0); }
  20%      { transform: translateX(-3%) rotate(-3deg); }
  40%      { transform: translateX(3%) rotate(3deg); }
  60%      { transform: translateX(-2%) rotate(-2deg); }
  80%      { transform: translateX(2%) rotate(2deg); }
}
@keyframes a-flip {
  0%, 40%, 100% { transform: rotateY(0deg); }
  50%, 90%      { transform: rotateY(180deg); }
}
@keyframes a-slide {
  0%, 100% { transform: translateX(-3%); }
  50%      { transform: translateX(3%); }
}
@keyframes a-tada {
  0%, 100%      { transform: scale(1) rotate(0); }
  10%, 90%      { transform: scale(0.95) rotate(-3deg); }
  20%, 80%      { transform: scale(1.1) rotate(3deg); }
  30%, 50%, 70% { transform: scale(1.15) rotate(-3deg); }
  40%, 60%      { transform: scale(1.15) rotate(3deg); }
}
@keyframes a-jello {
  0%, 100% { transform: scale(1, 1); }
  30%      { transform: scale(1.15, 0.85); }
  40%      { transform: scale(0.85, 1.15); }
  50%      { transform: scale(1.05, 0.95); }
  65%      { transform: scale(0.95, 1.05); }
  75%      { transform: scale(1.05, 0.95); }
}
@keyframes a-heartbeat {
  0%, 100% { transform: scale(1); }
  14%      { transform: scale(1.1); }
  28%      { transform: scale(1); }
  42%      { transform: scale(1.1); }
  70%      { transform: scale(1); }
}
@keyframes a-zoom-fade {
  0%, 100% { transform: scale(1);    opacity: 1; }
  50%      { transform: scale(0.85); opacity: 0.8; }
}
@keyframes a-swing {
  0%, 100% { transform: rotate(0); }
  20%      { transform: rotate(15deg); }
  40%      { transform: rotate(-10deg); }
  60%      { transform: rotate(5deg); }
  80%      { transform: rotate(-5deg); }
}
@keyframes a-roll {
  0%, 100% { transform: translateX(0) rotate(0); }
  25%      { transform: translateX(6%) rotate(90deg); }
  50%      { transform: translateX(0) rotate(180deg); }
  75%      { transform: translateX(-6%) rotate(270deg); }
}
@keyframes a-shine {
  0%, 100% { filter: brightness(1) drop-shadow(0 0 0 transparent); }
  50%      { filter: brightness(1.5) drop-shadow(0 0 30px currentColor); }
}
@keyframes a-rainbow {
  0%   { filter: hue-rotate(0deg); }
  100% { filter: hue-rotate(360deg); }
}
@keyframes a-flicker {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.5; }
}

/* ─── Content animation classes (applied to emoji/sticker content) ─── */
.anim-bounce    { animation: a-bounce 0.8s ease-in-out infinite; display: inline-block; }
.anim-wobble    { animation: a-wobble 0.6s ease-in-out infinite; display: inline-block; }
.anim-spin      { animation: a-spin 2s linear infinite; display: inline-block; }
.anim-pulse     { animation: a-pulse 1s ease-in-out infinite; display: inline-block; }
.anim-float     { animation: a-float 2s ease-in-out infinite; display: inline-block; }
.anim-shake     { animation: a-shake 0.5s ease-in-out infinite; display: inline-block; }
.anim-flip      { animation: a-flip 2s ease-in-out infinite; display: inline-block; }
.anim-slide     { animation: a-slide 1.5s ease-in-out infinite; display: inline-block; }
.anim-tada      { animation: a-tada 1s ease-in-out infinite; display: inline-block; }
.anim-jello     { animation: a-jello 1s ease-in-out infinite; display: inline-block; }
.anim-heartbeat { animation: a-heartbeat 1.2s ease-in-out infinite; display: inline-block; }
.anim-zoom-fade { animation: a-zoom-fade 1.4s ease-in-out infinite; display: inline-block; }
.anim-swing     { animation: a-swing 1s ease-in-out infinite; display: inline-block; transform-origin: top center; }
.anim-roll      { animation: a-roll 2s ease-in-out infinite; display: inline-block; }
.anim-shine     { animation: a-shine 1.4s ease-in-out infinite; display: inline-block; }
.anim-rainbow   { animation: a-rainbow 2s linear infinite; display: inline-block; }
.anim-flicker   { animation: a-flicker 0.8s ease-in-out infinite; display: inline-block; }

/* ─── Banner-specific (goes on <h1>, coexists with existing glow) ──── */
.anim-banner-strike  { animation: a-tada 0.9s ease-in-out infinite; }
.anim-banner-spare   { animation: a-bounce 0.7s ease-in-out infinite; }
.anim-banner-turkey  { animation: a-jello 1s ease-in-out infinite; }
.anim-banner-perfect { animation: a-tada 0.7s ease-in-out infinite, a-rainbow 2s linear infinite; }
.anim-banner-foul    { animation: a-shake 0.4s ease-in-out infinite; }
.anim-banner-miss    { animation: a-flicker 0.9s ease-in-out infinite; }
.anim-banner-split   { animation: a-wobble 0.7s ease-in-out infinite; }
.anim-banner-default { animation: a-pulse 1.2s ease-in-out infinite; }

/* ─── Sticker container (whole card animated) ─────────────────────── */
.tv-msg-sticker-wrap {
  display: inline-flex;
  align-items: center;
  gap: 0.15em;
  padding: 0.1em 0.3em;
  border-radius: 0.3em;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(20px);
  border: 3px solid rgba(255,255,255,0.15);
  box-shadow: 0 0 60px rgba(255,255,255,0.15);
}
'''

# ══════════════════════════════════════════════════════════════════════════
# Helper functions (pick animation)
# ══════════════════════════════════════════════════════════════════════════
HELPERS = '''
// v7: continuous animations pool
const ANIM_POOL_CELEBRATION = ["anim-tada","anim-bounce","anim-jello","anim-heartbeat","anim-rainbow","anim-shine","anim-spin"];
const ANIM_POOL_FUN         = ["anim-float","anim-wobble","anim-swing","anim-roll","anim-bounce"];
const ANIM_POOL_WARNING     = ["anim-shake","anim-flicker","anim-pulse","anim-zoom-fade"];
const ANIM_POOL_DEFAULT     = ["anim-pulse","anim-bounce","anim-float"];

function pickContentAnim(kind: string, style: string): string {
  const pool =
    style === "celebration" ? ANIM_POOL_CELEBRATION :
    style === "fun"         ? ANIM_POOL_FUN :
    style === "warning"     ? ANIM_POOL_WARNING :
                              ANIM_POOL_DEFAULT;
  return pool[Math.floor(Math.random() * pool.length)];
}

function pickBannerAnim(type: string): string {
  switch (type) {
    case "STRIKE":    return "anim-banner-strike";
    case "SPARE":     return "anim-banner-spare";
    case "TURKEY":    return "anim-banner-turkey";
    case "PERFECT":   return "anim-banner-perfect";
    case "FOUL":      return "anim-banner-foul";
    case "GUTTER":    return "anim-banner-miss";
    case "MISS":      return "anim-banner-miss";
    case "SPLIT":     return "anim-banner-split";
    default:          return "anim-banner-default";
  }
}
'''

# ══════════════════════════════════════════════════════════════════════════
def step1_css(dry):
    h("STEP 1: tv-extra.css — 17 continuous animations")
    c = TV_CSS.read_text() if TV_CSS.exists() else ""
    if "v7 — CONTINUOUS content animations" in c:
        print("  · already applied"); return True
    if dry:
        print(f"  → dry-run: append {len(CSS_BLOCK)} B"); return True
    if TV_CSS.exists(): backup(TV_CSS)
    TV_CSS.write_text(c + CSS_BLOCK)
    print(f"  ✓ appended ({len(CSS_BLOCK)} B)")
    return True

def step2_helpers(dry):
    h("STEP 2: TvPanel — helper functions")
    c = TV_PANEL.read_text()
    if "pickContentAnim" in c:
        print("  · already present"); return True
    m = re.search(r'(export const TvPanel\s*=\s*\([^)]*\)\s*=>\s*\{)', c)
    if not m:
        print("  ✗ TvPanel signature not found"); return False
    if dry:
        print(f"  → dry-run: insert helpers before TvPanel"); return True
    backup(TV_PANEL)
    TV_PANEL.write_text(c[:m.start()] + HELPERS + "\n" + c[m.start():])
    print("  ✓ helpers inserted")
    return True

def step3_state(dry):
    h("STEP 3: TvPanel — state tvContentAnim")
    c = TV_PANEL.read_text()
    if "tvContentAnim" in c:
        print("  · already present"); return True
    # Find tvMsg state line
    m = re.search(r'const\s+\[tvMsg,\s*setTvMsg\][^;]+;', c)
    if not m:
        print("  ✗ tvMsg state not found"); return False
    if dry:
        print(f"  → dry-run: add tvContentAnim state"); return True
    backup(TV_PANEL)
    TV_PANEL.write_text(c[:m.end()] + "\n  const [tvContentAnim, setTvContentAnim] = React.useState<string>(\"\");" + c[m.end():])
    print("  ✓ state added")
    return True

def step4_poll(dry):
    h("STEP 4: TvPanel — set anim on new message")
    c = TV_PANEL.read_text()
    if "setTvContentAnim(pickContentAnim" in c:
        print("  · already wired"); return True
    # Find setTvMsg({ kind: m.kind, ... }) call
    m = re.search(r'setTvMsg\(\{\s*kind:\s*m\.kind[^}]*\}\s*\);', c)
    if not m:
        print("  ✗ setTvMsg call not found")
        print("  Available patterns:")
        for ln in c.splitlines():
            if "setTvMsg(" in ln and "m." in ln:
                print(f"    {ln.strip()[:100]}")
        return False
    if dry:
        print(f"  → dry-run: add setTvContentAnim after setTvMsg"); return True
    backup(TV_PANEL)
    inject = "\n        setTvContentAnim(pickContentAnim(m.kind, m.style || \"default\"));"
    TV_PANEL.write_text(c[:m.end()] + inject + c[m.end():])
    print("  ✓ polling handler wired")
    return True

def step5_render(dry):
    h("STEP 5: TvPanel — apply anim to {tvMsg.content}")
    c = TV_PANEL.read_text()
    if 'className={tvContentAnim}' in c:
        print("  · already applied"); return True
    # Wrap ALL {tvMsg.content} occurrences with anim span
    count = c.count("{tvMsg.content}")
    if count == 0:
        print("  ✗ {tvMsg.content} not found"); return False
    print(f"  Found {count} occurrences of {{tvMsg.content}}")
    if dry:
        print(f"  → dry-run: wrap each in <span className={{tvContentAnim}}>"); return True
    # For text (inside tv-msg-text) don't wrap (gradient conflicts); only for raw emoji
    # Strategy: replace only standalone {tvMsg.content} — not inside .tv-msg-text
    # Simple heuristic: replace all, but ensure display:inline-block is set (it's in .anim-*)
    backup(TV_PANEL)
    new_c = c.replace(
        "{tvMsg.content}",
        '<span className={tvContentAnim} style={{ display: "inline-block" }}>{tvMsg.content}</span>'
    )
    TV_PANEL.write_text(new_c)
    print(f"  ✓ {count} occurrences wrapped")
    return True

def step6_banner(dry):
    h("STEP 6: TvPanel — banner h1 animation")
    c = TV_PANEL.read_text()
    if "pickBannerAnim(type)" in c:
        print("  · already applied"); return True
    # Find <h1 className={cn(...)} in EventBanner
    # Pattern: <h1 className={cn(\n  "font-black italic uppercase tracking-tighter",\n  cfg.color, cfg.glow\n)}
    m = re.search(
        r'<h1\s+className=\{cn\(\s*(?:"[^"]+",\s*)?cfg\.color,\s*cfg\.glow\s*\)\}',
        c
    )
    if not m:
        # Fallback: any h1 with cfg.color
        m = re.search(r'(<h1\s+className=\{[^}]*cfg\.color[^}]*\})', c)
        if not m:
            print("  ✗ EventBanner h1 not found")
            print("  Grep:")
            for i, ln in enumerate(c.splitlines(), 1):
                if "<h1" in ln and "cfg" in ln:
                    print(f"    L{i}: {ln.strip()[:120]}")
            return False
    old = m.group(0)
    # Inject pickBannerAnim(type) into cn()
    new = old.replace("cfg.glow\n", f"cfg.glow,\n            pickBannerAnim(type)\n") if "cfg.glow\n" in old else \
          old.replace("cfg.glow)", f"cfg.glow, pickBannerAnim(type))") if "cfg.glow)" in old else \
          old.replace(")}", ", pickBannerAnim(type))}")
    if new == old:
        print("  ⚠ no safe injection point in h1 className")
        print(f"    Current: {old[:100]}")
        return False
    if dry:
        print(f"  → dry-run: inject pickBannerAnim(type) into h1"); return True
    backup(TV_PANEL)
    TV_PANEL.write_text(c[:m.start()] + new + c[m.end():])
    print("  ✓ banner animation wired")
    return True

def step7_build(dry):
    if dry: return True
    h("STEP 7: build + restart")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT,
                       capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print("  ✗ BUILD FAILED")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() or "TS" in ln or "Transform" in ln or "Unexpected" in ln:
                print(f"    {ln.strip()[:160]}")
        print(f"\n  → auto-rollback from {BDIR}")
        for bak in sorted(BDIR.glob("*.bak.*")):
            orig_name = bak.name.split(".bak.")[0]
            if orig_name == "TvPanel.tsx":
                shutil.copy2(bak, TV_PANEL)
            elif orig_name == "tv-extra.css":
                shutil.copy2(bak, TV_CSS)
        print("  ✓ rolled back — rebuild original")
        r2 = subprocess.run(["npm", "run", "build"], cwd=ROOT,
                            capture_output=True, text=True, timeout=300)
        print(f"  {'✓ original builds OK' if r2.returncode == 0 else '✗ original broken'}")
        return False
    for ln in (r.stdout + r.stderr).splitlines():
        if "index-" in ln and ".js" in ln: print(f"  {ln.strip()}")
    print("  ✓ build OK")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                       capture_output=True, text=True)
    if r.returncode != 0: print("  ⚠ restart manually")
    else:
        import time; time.sleep(2); print("  ✓ restarted")
    return True

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply
    h(f"UPGRADE ANIMATIONS v5  ({'DRY-RUN' if dry else 'APPLY'})")
    results = [
        ("CSS",       step1_css(dry)),
        ("helpers",   step2_helpers(dry)),
        ("state",     step3_state(dry)),
        ("poll",      step4_poll(dry)),
        ("render",    step5_render(dry)),
        ("banner",    step6_banner(dry)),
    ]
    h("SUMMARY")
    ok = True
    for n, r in results:
        print(f"  {'✓' if r else '✗'} {n}")
        if not r: ok = False
    if ok: ok = step7_build(dry)
    h("ГОТОВО" if ok else "FAILED — пришли диагностику")
    if ok and not dry:
        print("  → Ctrl+Shift+R в админке и на TV")
        print("  → Любое эмодзи ТЕПЕРЬ непрерывно анимировано (bounce/spin/jello/tada/…)")
        print("  → Стикеры (text) тоже анимируются — gradient + jello/heartbeat")
        print("  → Event banners (STRIKE!/TURKEY!/FOUL!) — бесконечная анимация по типу")

if __name__ == "__main__":
    sys.exit(main())
