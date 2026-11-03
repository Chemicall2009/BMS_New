#!/usr/bin/env python3
"""patch_block_C.py — C.1 shatter + C.2 anims + C.3 adaptive."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "block_c_backups"
BDIR.mkdir(parents=True, exist_ok=True)

SHOT = ROOT / "server/modules/shot_controller.py"
TV   = ROOT / "src/modules/TvPanel/TvPanel.tsx"
CSS  = ROOT / "src/tv-extra.css"

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ══════════════════════════════════════════════════════════════════════════
# C.1 BACKEND: TURKEY/QUAD/FIVE_PLUS
# ══════════════════════════════════════════════════════════════════════════
BACKEND_OLD = '''                    streak = self._strike_streak.get(lane_id, 0) + 1
                    self._strike_streak[lane_id] = streak'''

BACKEND_NEW = '''                    streak = self._strike_streak.get(lane_id, 0) + 1
                    self._strike_streak[lane_id] = streak
                    # v10: streak tiers — DOUBLE/TRIPLE/TURKEY/QUAD/FIVE_PLUS
                    if streak == 2:
                        lane["event_banner"]["type"] = "DOUBLE"
                    elif streak == 3:
                        lane["event_banner"]["type"] = "TURKEY"
                    elif streak == 4:
                        lane["event_banner"]["type"] = "QUAD"
                    elif streak >= 5:
                        lane["event_banner"]["type"] = "FIVE_PLUS"'''

def c1_backend(dry):
    h("C.1 backend: streak tiers")
    c = SHOT.read_text()
    if "v10: streak tiers" in c:
        print("  · already applied"); return True

    if BACKEND_OLD not in c:
        print("  ✗ anchor not found")
        # Show context
        for i, ln in enumerate(c.splitlines(), 1):
            if "streak = self._strike_streak.get" in ln:
                print(f"    L{i}: {ln.strip()}")
        return False

    if dry:
        print("  → dry-run: +DOUBLE/QUAD/FIVE_PLUS tiers")
        return True

    b = backup(SHOT)
    c2 = c.replace(BACKEND_OLD, BACKEND_NEW, 1)

    # Remove old `elif streak >= 4: TURKEY` if exists
    old_turkey = '''                    if streak == 2:
                        lane["event_banner"]["type"] = "DOUBLE"
                    elif streak == 3:
                        lane["event_banner"]["type"] = "TRIPLE"
                    elif streak >= 4:
                        lane["event_banner"]["type"] = "TURKEY"'''
    if old_turkey in c2:
        c2 = c2.replace(old_turkey, "", 1)
        print("  · removed old streak block")

    SHOT.write_text(c2)
    print(f"  ✓ applied (backup: {b.name})")

    r = subprocess.run([sys.executable, "-m", "py_compile", str(SHOT)],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print(f"  ✗ syntax: {r.stderr[:200]}")
        shutil.copy2(b, SHOT); return False
    print("  ✓ py_compile OK")
    return True

# ══════════════════════════════════════════════════════════════════════════
# C.1 + C.2 + C.3 CSS — append блок
# ══════════════════════════════════════════════════════════════════════════
CSS_APPEND = '''

/* ═══════════════════════════════════════════════════════════════════════════
   v10 — C.1 Shatter + C.2 Continuous anims + C.3 Adaptive
   ═══════════════════════════════════════════════════════════════════════════ */

/* ─── C.1: Shatter (3+ strikes) ────────────────────────────────────── */
@keyframes tvShatterFlash {
  0%   { opacity: 0; }
  15%  { opacity: 1; }
  100% { opacity: 0; }
}
.tv-fx-shatter-flash {
  position: fixed; inset: 0;
  background: white;
  animation: tvShatterFlash 0.35s ease-out forwards;
  pointer-events: none;
  z-index: 195;
}

@keyframes tvShatterLeft  { to { transform: translate(-120vw, -20vh) rotate(-180deg); opacity: 0; } }
@keyframes tvShatterRight { to { transform: translate( 120vw,  20vh) rotate( 180deg); opacity: 0; } }
@keyframes tvShatterUp    { to { transform: translate( 10vw, -120vh) rotate(-270deg); opacity: 0; } }
@keyframes tvShatterDown  { to { transform: translate(-10vw,  120vh) rotate( 270deg); opacity: 0; } }

.tv-fx-shard {
  position: fixed;
  background: linear-gradient(135deg, rgba(255,255,255,0.35), rgba(200,200,200,0.15));
  border: 1px solid rgba(255,255,255,0.4);
  clip-path: polygon(0 0, 100% 20%, 80% 100%, 10% 80%);
  pointer-events: none;
  z-index: 194;
  opacity: 0.85;
  will-change: transform, opacity;
}

/* ─── C.2: 17 continuous animations ────────────────────────────────── */
@keyframes c2-bounce    { 0%,100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-8%) scale(1.06); } }
@keyframes c2-wobble    { 0%,100% { transform: rotate(-6deg); } 50% { transform: rotate(6deg); } }
@keyframes c2-spin      { to { transform: rotate(360deg); } }
@keyframes c2-pulse     { 0%,100% { transform: scale(1); } 50% { transform: scale(1.12); } }
@keyframes c2-float     { 0%,100% { transform: translateY(0) rotate(-2deg); } 50% { transform: translateY(-5%) rotate(2deg); } }
@keyframes c2-shake     { 0%,100% { transform: translateX(0) rotate(0); } 20% { transform: translateX(-3%) rotate(-3deg); } 40% { transform: translateX(3%) rotate(3deg); } 60% { transform: translateX(-2%) rotate(-2deg); } 80% { transform: translateX(2%) rotate(2deg); } }
@keyframes c2-flip      { 0%,40%,100% { transform: rotateY(0deg); } 50%,90% { transform: rotateY(180deg); } }
@keyframes c2-slide     { 0%,100% { transform: translateX(-3%); } 50% { transform: translateX(3%); } }
@keyframes c2-tada      { 0%,100% { transform: scale(1) rotate(0); } 10%,90% { transform: scale(0.95) rotate(-3deg); } 20%,80% { transform: scale(1.1) rotate(3deg); } 30%,50%,70% { transform: scale(1.15) rotate(-3deg); } 40%,60% { transform: scale(1.15) rotate(3deg); } }
@keyframes c2-jello     { 0%,100% { transform: scale(1, 1); } 30% { transform: scale(1.15, 0.85); } 40% { transform: scale(0.85, 1.15); } 50% { transform: scale(1.05, 0.95); } 65% { transform: scale(0.95, 1.05); } 75% { transform: scale(1.05, 0.95); } }
@keyframes c2-heartbeat { 0%,100% { transform: scale(1); } 14% { transform: scale(1.1); } 28% { transform: scale(1); } 42% { transform: scale(1.1); } 70% { transform: scale(1); } }
@keyframes c2-zoom-fade { 0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(0.85); opacity: 0.8; } }
@keyframes c2-swing     { 0%,100% { transform: rotate(0); } 20% { transform: rotate(15deg); } 40% { transform: rotate(-10deg); } 60% { transform: rotate(5deg); } 80% { transform: rotate(-5deg); } }
@keyframes c2-roll      { 0%,100% { transform: translateX(0) rotate(0); } 25% { transform: translateX(6%) rotate(90deg); } 50% { transform: translateX(0) rotate(180deg); } 75% { transform: translateX(-6%) rotate(270deg); } }
@keyframes c2-shine     { 0%,100% { filter: brightness(1) drop-shadow(0 0 0 transparent); } 50% { filter: brightness(1.5) drop-shadow(0 0 30px currentColor); } }
@keyframes c2-rainbow   { to { filter: hue-rotate(360deg); } }
@keyframes c2-flicker   { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }

.anim-bounce    { animation: c2-bounce 0.8s ease-in-out infinite; display: inline-block; }
.anim-wobble    { animation: c2-wobble 0.6s ease-in-out infinite; display: inline-block; }
.anim-spin      { animation: c2-spin 2s linear infinite; display: inline-block; }
.anim-pulse     { animation: c2-pulse 1s ease-in-out infinite; display: inline-block; }
.anim-float     { animation: c2-float 2s ease-in-out infinite; display: inline-block; }
.anim-shake     { animation: c2-shake 0.5s ease-in-out infinite; display: inline-block; }
.anim-flip      { animation: c2-flip 2s ease-in-out infinite; display: inline-block; }
.anim-slide     { animation: c2-slide 1.5s ease-in-out infinite; display: inline-block; }
.anim-tada      { animation: c2-tada 1s ease-in-out infinite; display: inline-block; }
.anim-jello     { animation: c2-jello 1s ease-in-out infinite; display: inline-block; }
.anim-heartbeat { animation: c2-heartbeat 1.2s ease-in-out infinite; display: inline-block; }
.anim-zoom-fade { animation: c2-zoom-fade 1.4s ease-in-out infinite; display: inline-block; }
.anim-swing     { animation: c2-swing 1s ease-in-out infinite; display: inline-block; transform-origin: top center; }
.anim-roll      { animation: c2-roll 2s ease-in-out infinite; display: inline-block; }
.anim-shine     { animation: c2-shine 1.4s ease-in-out infinite; display: inline-block; }
.anim-rainbow   { animation: c2-rainbow 2s linear infinite; display: inline-block; }
.anim-flicker   { animation: c2-flicker 0.8s ease-in-out infinite; display: inline-block; }

/* Banner-specific (не ломает existing glow) */
.anim-banner-strike  { animation: c2-tada 0.9s ease-in-out infinite; }
.anim-banner-spare   { animation: c2-bounce 0.7s ease-in-out infinite; }
.anim-banner-turkey  { animation: c2-jello 1s ease-in-out infinite; }
.anim-banner-quad    { animation: c2-tada 0.7s ease-in-out infinite, c2-rainbow 2s linear infinite; }
.anim-banner-perfect { animation: c2-tada 0.7s ease-in-out infinite, c2-rainbow 2s linear infinite; }
.anim-banner-foul    { animation: c2-shake 0.4s ease-in-out infinite; }
.anim-banner-miss    { animation: c2-flicker 0.9s ease-in-out infinite; }

/* ─── C.3: Adaptive (HD 720p / 1366×768) ───────────────────────────── */
@media (max-width: 1400px), (max-height: 800px) {
  .tv-msg-text { font-size: clamp(40px, 11vw, 140px) !important; }
  .tv-msg-sticker-wrap { font-size: clamp(48px, 12vw, 160px) !important; }
}

/* Emoji responsive (уже clamp, но с fallback) */
.tv-msg-emoji {
  font-size: clamp(100px, 28vw, 400px) !important;
  line-height: 1;
  display: inline-block;
}
'''

def c123_css(dry):
    h("C.1+C.2+C.3 CSS: shatter + anims + adaptive")
    c = CSS.read_text() if CSS.exists() else ""
    if "v10 — C.1 Shatter + C.2 Continuous" in c:
        print("  · already applied"); return True
    if dry:
        print(f"  → dry-run: append {len(CSS_APPEND)} B")
        return True
    if CSS.exists(): backup(CSS)
    CSS.write_text(c + CSS_APPEND)
    print(f"  ✓ appended ({len(CSS_APPEND)} B)")
    return True

# ══════════════════════════════════════════════════════════════════════════
# C.1 + C.2 + C.3 JSX — helpers + Shatter + apply anims
# ══════════════════════════════════════════════════════════════════════════

# Helpers — добавляются ПЕРЕД export const TvPanel (top-level)
HELPERS = '''
// v10: pick animation helper (не state, вычисляется в JSX)
const ANIM_POOL = {
  celebration: ["anim-tada","anim-bounce","anim-jello","anim-heartbeat","anim-rainbow","anim-shine","anim-spin"],
  fun:         ["anim-float","anim-wobble","anim-swing","anim-roll","anim-bounce"],
  warning:     ["anim-shake","anim-flicker","anim-pulse","anim-zoom-fade"],
  default:     ["anim-pulse","anim-bounce","anim-float"],
};

function pickContentAnim(style: string): string {
  const pool = ANIM_POOL[(style as keyof typeof ANIM_POOL)] || ANIM_POOL.default;
  return pool[Math.floor(Math.random() * pool.length)];
}

function pickBannerAnim(type: string): string {
  switch (type) {
    case "STRIKE":    return "anim-banner-strike";
    case "SPARE":     return "anim-banner-spare";
    case "TURKEY":    return "anim-banner-turkey";
    case "QUAD":      return "anim-banner-quad";
    case "FIVE_PLUS": return "anim-banner-quad";
    case "PERFECT":   return "anim-banner-perfect";
    case "FOUL":      return "anim-banner-foul";
    case "GUTTER":    return "anim-banner-miss";
    case "MISS":      return "anim-banner-miss";
    default:          return "";
  }
}

function isShatterType(type: string): boolean {
  return ["TURKEY","QUAD","FIVE_PLUS","TRIPLE","PERFECT"].includes(type);
}

// v10: Shatter component
function Shatter() {
  const shards = React.useMemo(() => {
    const out: Array<{x:number;y:number;size:number;angle:number;delay:number;dur:number;dir:string}> = [];
    const dirs = ["left","right","up","down"];
    for (let i = 0; i < 6; i++) {
      out.push({
        x: 10 + (i * 37) % 80,
        y: 10 + (i * 53) % 80,
        size: 20 + (i * 13) % 40,
        angle: (i * 71) % 360,
        delay: (i * 0.03) % 0.2,
        dur: 1.2 + (i % 4) * 0.15,
        dir: dirs[i % dirs.length],
      });
    }
    return out;
  }, []);
  return (
    <div className="fixed inset-0 z-[194] overflow-hidden pointer-events-none">
      <div className="tv-fx-shatter-flash" />
      {shards.map((sh, i) => (
        <div
          key={i}
          className="tv-fx-shard"
          style={{
            left: `${sh.x}%`, top: `${sh.y}%`,
            width: sh.size, height: sh.size,
            animationName: `tvShatter${sh.dir.charAt(0).toUpperCase() + sh.dir.slice(1)}`,
            animationDelay: `${sh.delay}s`,
            animationDuration: `${sh.dur}s`,
            animationTimingFunction: "cubic-bezier(0.2, 0.8, 0.3, 1)",
            transform: `rotate(${sh.angle}deg)`,
          }}
        />
      ))}
    </div>
  );
}

'''

def c123_helpers(dry):
    h("C.1+C.2 helpers (pickContentAnim, pickBannerAnim, Shatter)")
    c = TV.read_text()
    if "v10: pick animation helper" in c:
        print("  · already applied"); return True
    if dry:
        print(f"  → dry-run: insert helpers before TvPanel ({len(HELPERS)} B)")
        return True
    m = re.search(r'(export const TvPanel\s*=\s*\([^)]*\)\s*=>\s*\{)', c)
    if not m:
        print("  ✗ TvPanel signature not found"); return False
    b = backup(TV)
    TV.write_text(c[:m.start()] + HELPERS + c[m.start():])
    print(f"  ✓ helpers inserted (backup: {b.name})")
    return True

# C.2 JSX: применить anim к emoji/text
def c2_jsx(dry):
    h("C.2 JSX: apply pickContentAnim")
    c = TV.read_text()
    if "pickContentAnim(tvMsg.style" in c:
        print("  · already applied"); return True

    # Anchor 1: <div className="tv-msg-text" ...
    # Anchor 2: emoji <div style={{ fontSize: "clamp(120px, 30vw, 400px)"...
    count = 0
    if 'className="tv-msg-text"' in c:
        c = c.replace(
            'className="tv-msg-text"',
            'className={`tv-msg-text ${pickContentAnim(tvMsg.style || "default")}`}',
            1,
        )
        count += 1
    if 'style={{ fontSize: "clamp(120px, 30vw, 400px)", lineHeight: 1 }}' in c:
        c = c.replace(
            'style={{ fontSize: "clamp(120px, 30vw, 400px)", lineHeight: 1 }}',
            'className={pickContentAnim(tvMsg.style || "default")}\n             style={{ fontSize: "clamp(120px, 30vw, 400px)", lineHeight: 1 }}',
            1,
        )
        count += 1
    if count == 0:
        print("  ⚠ no anchors (tv-msg-text / emoji style)")
        print("  → пропуск C.2 JSX, но CSS anim применён (работает для sticker preview)")
        return True  # не блокируем
    if dry:
        print(f"  → dry-run: applied {count} anim className")
        return True
    b = backup(TV)
    TV.write_text(c)
    print(f"  ✓ applied {count} anim className (backup: {b.name})")
    return True

# C.2 banner: pickBannerAnim в BANNER_CONFIG lookup
def c2_banner_jsx(dry):
    h("C.2 banner anim: pickBannerAnim")
    c = TV.read_text()
    if "pickBannerAnim(" in c and "anim-banner" in c:
        print("  · already applied"); return True

    # Anchor: <h1 className={cn(...cfg.color, cfg.glow)}
    # Из BANNER_CONFIG используется как `cfg.color`, `cfg.glow`
    m = re.search(
        r'<h1\s+className=\{cn\([^)]*cfg\.color[^)]*cfg\.glow[^)]*\)\}',
        c
    )
    if not m:
        print("  ⚠ <h1 className={cn(...cfg.glow)}> not found")
        # Try alternative: <h1 className={cn("...", cfg.color, cfg.glow)}
        for i, ln in enumerate(c.splitlines(), 1):
            if "<h1" in ln and "cfg" in ln:
                print(f"    L{i}: {ln.strip()[:120]}")
        return True  # не блокер

    old = m.group(0)
    # Добавить pickBannerAnim(type) в cn()
    new = old.replace(")}", f", pickBannerAnim(type))}}") if ")}" in old else old
    if new == old:
        print("  ⚠ cannot inject into cn()")
        return True
    if dry:
        print("  → dry-run: inject pickBannerAnim(type) into h1")
        return True
    b = backup(TV)
    TV.write_text(c[:m.start()] + new + c[m.end():])
    print(f"  ✓ banner anim (backup: {b.name})")
    return True

# C.1 Shatter JSX trigger
def c1_shatter_jsx(dry):
    h("C.1 JSX: Shatter trigger")
    c = TV.read_text()
    if "<Shatter />" in c:
        print("  · already applied"); return True

    # Anchor: {activeBanner && !postGameVisible && <EventBanner ...
    anchor = '{activeBanner && !postGameVisible && <EventBanner'
    if anchor not in c:
        print("  ⚠ activeBanner anchor not found")
        return True

    shatter = (
        '      {activeBanner && !postGameVisible && isShatterType(activeBanner.type) && <Shatter />}\n'
        '      ' + anchor
    )
    if dry:
        print("  → dry-run: + Shatter trigger for TURKEY/QUAD/FIVE_PLUS/PERFECT")
        return True
    b = backup(TV)
    TV.write_text(c.replace(anchor, shatter, 1))
    print(f"  ✓ Shatter trigger (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
def build_restart(dry):
    if dry: return True
    h("BUILD + RESTART")

    r = subprocess.run([sys.executable, "-m", "py_compile", str(SHOT)],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print(f"  ✗ backend py_compile: {r.stderr[:200]}"); return False
    print("  ✓ backend py_compile")

    r = subprocess.run(["npm", "run", "build"], cwd=ROOT,
                       capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print("  ✗ BUILD FAILED")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() or "Transform" in ln:
                print(f"    {ln.strip()[:160]}")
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
    h(f"BLOCK C PATCH ({'DRY-RUN' if dry else 'APPLY'})")
    results = [
        ("C.1 backend tiers", c1_backend(dry)),
        ("C.1+C.2+C.3 CSS",   c123_css(dry)),
        ("C.2 helpers",       c123_helpers(dry)),
        ("C.1 shatter JSX",   c1_shatter_jsx(dry)),
        ("C.2 anim JSX",      c2_jsx(dry)),
        ("C.2 banner anim",   c2_banner_jsx(dry)),
    ]
    h("SUMMARY")
    for n, r in results:
        print(f"  {'✓' if r else '✗'} {n}")

    if all(r for _, r in results):
        build_restart(dry)
    else:
        print("\n  ⚠ some failed — build not run")
        return 1

    h("ГОТОВО")
    if not dry:
        print("  → Ctrl+Shift+R на TV")
        print("  → Тест: 3+ страйка → shatter + tada/rainbow banner")
        print("  → Тест: эмодзи → continuously animates (bounce/jello/spin)")
        print("  → Тест: HD (1366×768) → адаптив работает")
    return 0

if __name__ == "__main__":
    sys.exit(main())
