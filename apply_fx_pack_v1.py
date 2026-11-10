#!/usr/bin/env python3
"""BoWSys - FX Pack v1: 22 новых эффекта + 5 тематических + 4 мема + 6 entry."""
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
# 1. TvPanel.tsx: EFFECT_VARIANTS + ENTRY + THEME/ADULT overrides
# ═══════════════════════════════════════════════════════════════════════════
OLD_VARIANTS_BLOCK = '''const EFFECT_VARIANTS: Record<string, string[]> = {
  STRIKE:    ["shockwave", "rays", "lightning", "confetti", "starburst", "supernova", "prism", "aurora"],
  SPARE:     ["sweep", "sparkle", "rings", "shine", "bubbles", "aurora", "prism"],
  DOUBLE:    ["rays", "confetti", "hearts", "sparkle", "shockwave", "supernova", "meteor"],
  TRIPLE:    ["flames", "shockwave", "confetti", "lightning", "bomb", "supernova", "vortex"],
  TURKEY:    ["flames", "confetti", "bomb", "slashes", "tornado", "supernova", "aurora", "meteor"],
  QUAD:      ["flames", "bomb", "lightning", "tornado", "matrix", "supernova", "vortex", "pixels"],
  FIVE_PLUS: ["rays", "bomb", "confetti", "starburst", "matrix", "supernova", "prism", "pixels"],
  PERFECT:   ["rays", "confetti", "bomb", "starburst", "tornado", "supernova", "aurora", "vortex"],
  FOUL:      ["shake", "glitch", "vignette", "flash-red", "crack", "freeze", "spotlight"],
  GUTTER:    ["slowmo", "crack", "glitch", "vignette", "flash-red", "freeze", "spotlight"],
  MISS:      ["vignette", "glitch", "slowmo", "crack", "flash-red", "freeze", "spotlight"],
  SPLIT:     ["crack", "slashes", "glitch", "rings", "vignette", "freeze", "electric"],
};

const ENTRY_VARIANTS = ["pop", "slide", "zoom", "drop"];'''

NEW_VARIANTS_BLOCK = '''const EFFECT_VARIANTS: Record<string, string[]> = {
  STRIKE:    ["shockwave", "rays", "lightning", "confetti", "starburst", "supernova", "prism", "aurora", "bullet", "crossbow", "sniper-scope", "shuriken"],
  SPARE:     ["sweep", "sparkle", "rings", "shine", "bubbles", "aurora", "prism", "coin-rain"],
  DOUBLE:    ["rays", "confetti", "hearts", "sparkle", "shockwave", "supernova", "meteor", "fireworks"],
  TRIPLE:    ["flames", "shockwave", "confetti", "lightning", "bomb", "supernova", "vortex", "meteor", "volcano"],
  TURKEY:    ["flames", "confetti", "bomb", "slashes", "tornado", "supernova", "aurora", "meteor", "volcano", "fireworks"],
  QUAD:      ["flames", "bomb", "lightning", "tornado", "matrix", "supernova", "vortex", "pixels", "meteor"],
  FIVE_PLUS: ["rays", "bomb", "confetti", "starburst", "matrix", "supernova", "prism", "pixels", "fireworks", "money-rain"],
  PERFECT:   ["rays", "confetti", "bomb", "starburst", "tornado", "supernova", "aurora", "vortex", "fireworks", "money-rain", "trophy-rise", "shooting-star"],
  FOUL:      ["shake", "glitch", "vignette", "flash-red", "crack", "freeze", "spotlight", "earthquake", "lava-pour", "boxing-glove", "fist-punch", "skull-rain", "boo-rain", "crying"],
  GUTTER:    ["slowmo", "crack", "glitch", "vignette", "flash-red", "freeze", "spotlight", "boo-rain", "crying", "fist-punch", "tsunami"],
  MISS:      ["vignette", "glitch", "slowmo", "crack", "flash-red", "freeze", "spotlight", "boo-rain", "crying", "earthquake"],
  SPLIT:     ["crack", "slashes", "glitch", "rings", "vignette", "freeze", "electric", "shuriken", "axe"],
};

// Только для tone=adult — никогда не выбираются в kids/standard
const ADULT_EFFECT_VARIANTS: Partial<Record<string, string[]>> = {
  STRIKE:  ["headshot", "noscope"],
  TURKEY:  ["fatality"],
  QUAD:    ["fatality"],
  PERFECT: ["fatality"],
  FOUL:    ["pog"],
  GUTTER:  ["pog"],
  MISS:    ["pog"],
  SPLIT:   ["pog"],
};

// Тематические эффекты: с 35% шансом заменяют обычный эффект события
const THEME_FX_OVERRIDES: Record<string, Partial<Record<string, string[]>>> = {
  minecraft: {
    STRIKE:  ["minecraft-tnt"],
    TURKEY:  ["minecraft-tnt"],
    QUAD:    ["minecraft-tnt"],
    PERFECT: ["minecraft-tnt"],
    FOUL:    ["minecraft-tnt"],
    GUTTER:  ["minecraft-tnt"],
  },
  russia: {
    STRIKE:  ["russia-matryoshka"],
    TURKEY:  ["russia-matryoshka"],
    PERFECT: ["russia-matryoshka"],
  },
  labubu: {
    STRIKE:  ["labubu-bear"],
    SPARE:   ["labubu-bear"],
    TURKEY:  ["labubu-bear"],
    PERFECT: ["labubu-bear"],
  },
  handoff: {
    STRIKE:  ["handoff-goal"],
    TURKEY:  ["handoff-goal"],
    PERFECT: ["handoff-goal"],
  },
  popit: {
    STRIKE:  ["popit-burst"],
    SPARE:   ["popit-burst"],
    TURKEY:  ["popit-burst"],
  },
};

// quality-gating: "лёгкие" работают везде, "тяжёлые" — только при quality >= 4
const HEAVY_EFFECTS = new Set([
  "earthquake", "volcano", "lava-pour", "fireworks", "meteor",
  "supernova", "tornado", "shooting-star", "fatality",
  "handoff-goal", "popit-burst", "minecraft-tnt",
  "money-rain", "skull-rain", "russia-matryoshka", "labubu-bear",
  "crying", "tsunami",
]);
const LIGHT_EFFECTS = new Set([
  "bullet", "crossbow", "sniper-scope", "shuriken", "axe",
  "coin-rain", "sweep", "sparkle", "rings", "shine", "bubbles",
  "glitch", "vignette", "flash-red", "shake", "pog", "headshot",
  "noscope", "boo-rain", "boxing-glove", "fist-punch",
  "crack", "slashes", "freeze", "spotlight", "electric",
]);

const ENTRY_VARIANTS = ["pop", "slide", "zoom", "drop", "spin-in", "flip-in", "bounce-in", "glitch-in", "gravity-fall", "wipe"];'''

def patch_variants(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    text = _r(rel)
    if "ADULT_EFFECT_VARIANTS" in text:
        return _skip("EFFECT_VARIANTS v2 already")
    if OLD_VARIANTS_BLOCK not in text:
        return _fail("OLD_VARIANTS_BLOCK not found")
    text = text.replace(OLD_VARIANTS_BLOCK, NEW_VARIANTS_BLOCK, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("EFFECT_VARIANTS + THEME_OVERRIDES + ADULT + quality gates", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 2. FxLayer: signature + 22 новых case
# ═══════════════════════════════════════════════════════════════════════════
def patch_fxlayer_signature(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    text = _r(rel)
    old = 'function FxLayer({ variant, color }: { variant: string; color: string }) {'
    new = 'function FxLayer({ variant, color, quality = 3 }: { variant: string; color: string; quality?: number }) {'
    if new in text:
        return _skip("FxLayer quality param already")
    if old not in text:
        return _fail("FxLayer signature not found")
    text = text.replace(old, new, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("FxLayer: +quality param", dry)


NEW_CASES = '''    case "bullet":
      return (
        <div className="tv-fx-bullet-scene absolute inset-0 pointer-events-none">
          <div className="tv-fx-crosshair absolute left-1/2 top-1/2" style={{ borderColor: color }} />
          <div className="tv-fx-bullet-trail absolute left-1/2 top-1/2" style={{ background: `linear-gradient(90deg, transparent, ${color})` }} />
          <div className="tv-fx-bullet-flash absolute left-1/2 top-1/2" style={{ background: `radial-gradient(circle, #fff 0%, ${color} 40%, transparent 70%)` }} />
        </div>
      );
    case "crossbow":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="tv-fx-crossbow-arrow absolute" style={{ color }}>
            <svg viewBox="0 0 200 20" width="200" height="20" fill="none" stroke="currentColor" strokeWidth="3">
              <line x1="0" y1="10" x2="180" y2="10" />
              <polygon points="180,10 200,10 175,0" fill="currentColor" />
              <path d="M0,0 L0,20 M10,5 L10,15" />
            </svg>
          </div>
          <div className="tv-fx-crossbow-impact absolute left-1/2 top-1/2" style={{ backgroundColor: color }} />
        </div>
      );
    case "sniper-scope":
      return (
        <div className="tv-fx-scope absolute inset-0 pointer-events-none">
          <div className="tv-fx-scope-ring" style={{ borderColor: color }} />
          <div className="tv-fx-scope-cross-h" style={{ background: color }} />
          <div className="tv-fx-scope-cross-v" style={{ background: color }} />
        </div>
      );
    case "shuriken":
      return (
        <div className="tv-fx-shuriken absolute left-1/2 top-1/2" style={{ color }}>✦</div>
      );
    case "axe":
      return (
        <div className="tv-fx-axe absolute left-1/2 top-1/2">🪓</div>
      );
    case "earthquake":
      return (
        <>
          <div className="tv-fx-earthquake-layer absolute inset-0 pointer-events-none" />
          <div className="tv-fx-dust-left absolute left-0 top-0 bottom-0 w-32 pointer-events-none" style={{ background: `linear-gradient(90deg, ${color}99, transparent)` }} />
          <div className="tv-fx-dust-right absolute right-0 top-0 bottom-0 w-32 pointer-events-none" style={{ background: `linear-gradient(-90deg, ${color}99, transparent)` }} />
          <div className="tv-fx-dust-bottom absolute left-0 right-0 bottom-0 h-24 pointer-events-none" style={{ background: `linear-gradient(0deg, ${color}99, transparent)` }} />
        </>
      );
    case "lava-pour": {
      const useBlur = quality >= 4;
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden" style={useBlur ? { filter: "blur(4px)" } : undefined}>
          <div className="tv-fx-lava-pour absolute left-0 right-0 top-0"
               style={{ background: "linear-gradient(180deg, #ff4500 0%, #ff8c00 40%, #ffd700 100%)" }} />
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="tv-fx-lava-drop absolute"
                 style={{ left: `${(i * 8.3) % 100}%`,
                          background: `linear-gradient(180deg, ${color}, #ff4500)`,
                          animationDelay: `${(i % 6) * 0.15}s` }} />
          ))}
        </div>
      );
    }
    case "volcano":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="tv-fx-volcano-erupt absolute left-1/2 bottom-0"
               style={{ background: `radial-gradient(ellipse at bottom, ${color}, #ff4500 60%, transparent 85%)` }} />
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="tv-fx-volcano-spark absolute"
                 style={{ left: `${42 + (i * 3.7) % 16}%`, backgroundColor: color,
                          animationDelay: `${(i % 6) * 0.1}s` }} />
          ))}
        </div>
      );
    case "tsunami":
      return (
        <div className="tv-fx-tsunami absolute inset-y-0 left-0 pointer-events-none"
             style={{ background: `linear-gradient(90deg, transparent, ${color}66 20%, ${color}99 50%, ${color}66 80%, transparent)` }} />
      );
    case "fireworks":
      return (
        <>
          {[
            { x: 25, y: 30, d: 0 },
            { x: 70, y: 25, d: 0.15 },
            { x: 45, y: 55, d: 0.3 },
            { x: 80, y: 60, d: 0.45 },
            { x: 20, y: 70, d: 0.6 },
          ].map((p, i) => (
            <div key={i} className="tv-fx-firework-burst absolute pointer-events-none"
                 style={{ left: `${p.x}%`, top: `${p.y}%`, color,
                          animationDelay: `${p.d}s` }} />
          ))}
        </>
      );
    case "money-rain":
    case "coin-rain":
    case "skull-rain":
    case "crying":
    case "russia-matryoshka":
    case "labubu-bear": {
      const emojiMap: Record<string, string> = {
        "money-rain": "💵", "coin-rain": "🪙", "skull-rain": "💀",
        "crying": "😭", "russia-matryoshka": "🪆", "labubu-bear": "🧸",
      };
      const emoji = emojiMap[variant] || "✨";
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="tv-fx-fall-emoji absolute"
                 style={{ left: `${(i * 5.1) % 100}%`, fontSize: 32 + (i % 4) * 10,
                          animationDelay: `${(i % 9) * 0.12}s`,
                          animationDuration: `${1.8 + (i % 5) * 0.3}s` }}>{emoji}</div>
          ))}
        </div>
      );
    }
    case "boo-rain":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="tv-fx-rise-emoji absolute"
                 style={{ left: `${(i * 7.3) % 100}%`, fontSize: 36,
                          animationDelay: `${(i % 6) * 0.15}s` }}>
              {["👎", "👻", "🥱"][i % 3]}
            </div>
          ))}
        </div>
      );
    case "trophy-rise":
      return <div className="tv-fx-trophy-rise absolute left-1/2 bottom-0">🏆</div>;
    case "shooting-star":
      return (
        <div className="tv-fx-shooting-star absolute pointer-events-none"
             style={{ background: `linear-gradient(90deg, transparent, ${color}, #fff)` }} />
      );
    case "boxing-glove":
      return <div className="tv-fx-boxing-glove absolute left-1/2 top-1/2">🥊</div>;
    case "fist-punch":
      return (
        <div className="tv-fx-fist-punch absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="tv-fx-fist-ring" style={{ borderColor: color }} />
        </div>
      );
    case "fatality":
      return (
        <>
          <div className="tv-fx-fatality-bg absolute inset-0 pointer-events-none" />
          <div className="tv-fx-fatality-text absolute inset-0 flex items-center justify-center pointer-events-none">FATALITY</div>
        </>
      );
    case "pog":
      return (
        <div className="tv-fx-pog absolute inset-0 pointer-events-none">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="tv-fx-pog-emoji absolute"
                 style={{ left: `${(i * 8.3) % 100}%`, top: `${10 + (i * 11) % 75}%`,
                          animationDelay: `${(i % 6) * 0.1}s` }}>😲</div>
          ))}
        </div>
      );
    case "headshot":
      return (
        <>
          <div className="tv-fx-headshot-cross absolute left-1/2 top-1/2" style={{ borderColor: color }} />
          <div className="tv-fx-headshot-text absolute inset-0 flex items-center justify-center pointer-events-none">HEADSHOT</div>
        </>
      );
    case "noscope":
      return (
        <div className="tv-fx-noscope absolute inset-0 flex items-center justify-center pointer-events-none"
             style={{ color }}>360° NO SCOPE</div>
      );
    case "minecraft-tnt":
      return (
        <>
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="tv-fx-mc-block absolute"
                   style={{ left: `${(i * 13) % 90}%`, top: `${(i * 17) % 80}%`,
                            animationDelay: `${(i % 4) * 0.08}s` }} />
            ))}
          </div>
          <div className="tv-fx-explosion absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
               style={{ width: 620, height: 620, color: "#7CB342" }} />
        </>
      );
    case "handoff-goal":
      return (
        <>
          <div className="tv-fx-goal-net absolute inset-0 pointer-events-none"
               style={{ background: `radial-gradient(ellipse at center, transparent 30%, ${color}44 65%, ${color}88 100%)` }} />
          <div className="tv-fx-goal-ball absolute">⚽</div>
          <div className="tv-fx-goal-text absolute inset-0 flex items-center justify-center pointer-events-none">ГОЛ!</div>
        </>
      );
    case "popit-burst":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="tv-fx-popit-bubble absolute"
                 style={{ left: `${(i * 4.3) % 100}%`, top: `${(i * 7.1) % 100}%`,
                          borderColor: color, animationDelay: `${(i % 8) * 0.08}s` }} />
          ))}
        </div>
      );
'''

def patch_fxlayer_cases(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    text = _r(rel)
    if 'case "popit-burst"' in text:
        return _skip("FxLayer cases already added")
    anchor = "    default:\n      return null;"
    if anchor not in text:
        return _fail("'default: return null;' anchor not found in FxLayer")
    text = text.replace(anchor, NEW_CASES + anchor, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("FxLayer: +22 новых case", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 3. EventBanner: signature + variant picking + FxLayer quality
# ═══════════════════════════════════════════════════════════════════════════
OLD_BANNER_PICK = '''  // v13: 5 variants per event, each with its own sound flavour
  const variants = EFFECT_VARIANTS[type] || ["shockwave"];
  const variant = React.useMemo(
    () => pickRandom(variants),
    [laneKey, type]
  );'''

NEW_BANNER_PICK = '''  // v14: thematic override (35%) + adult gating + quality filter
  const variant = React.useMemo(() => {
    // 1. Тематический эффект — шанс 35%
    const themeOverride = themeId ? THEME_FX_OVERRIDES[themeId]?.[type] : null;
    if (themeOverride && themeOverride.length > 0 && Math.random() < 0.35) {
      const tv = pickRandom(themeOverride);
      if (quality < 4 && HEAVY_EFFECTS.has(tv)) return "shockwave";
      return tv;
    }
    // 2. Собираем пул
    let pool = [...(EFFECT_VARIANTS[type] || ["shockwave"])];
    if (safeTone === "adult") {
      pool.push(...(ADULT_EFFECT_VARIANTS[type] || []));
    }
    // 3. Quality-фильтр
    if (quality < 4) pool = pool.filter(v => !HEAVY_EFFECTS.has(v));
    if (!pool.length) pool = ["shockwave"];
    return pickRandom(pool);
  }, [laneKey, type, safeTone, themeId, quality]);
  const variants = EFFECT_VARIANTS[type] || ["shockwave"];'''

def patch_banner_pick(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    text = _r(rel)
    if "v14: thematic override" in text:
        return _skip("EventBanner variant picking already v2")
    if OLD_BANNER_PICK not in text:
        return _fail("EventBanner variant pick block not found")
    text = text.replace(OLD_BANNER_PICK, NEW_BANNER_PICK, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("EventBanner: thematic + adult + quality filter", dry)


def patch_banner_signature(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    text = _r(rel)
    old = 'function EventBanner({ type, laneKey, tone = "standard", quality = 3 }: { type: string; laneKey: string; tone?: string; quality?: number }) {'
    new = 'function EventBanner({ type, laneKey, tone = "standard", quality = 3, themeId }: { type: string; laneKey: string; tone?: string; quality?: number; themeId?: string }) {'
    if new in text:
        return _skip("EventBanner themeId param already")
    if old not in text:
        return _fail("EventBanner signature not found")
    text = text.replace(old, new, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("EventBanner: +themeId param", dry)


def patch_banner_fxlayer_calls(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    text = _r(rel)
    applied = 0
    # Kids branch
    old_kids = '{quality >= 2 && <FxLayer variant={variant} color={k.color} />}'
    new_kids = '{quality >= 2 && <FxLayer variant={variant} color={k.color} quality={quality} />}'
    if old_kids in text:
        text = text.replace(old_kids, new_kids, 1)
        applied += 1
    # Adult branch
    old_adult = '{quality >= 2 && <FxLayer variant={variant} color={hexColor} />}'
    new_adult = '{quality >= 2 && <FxLayer variant={variant} color={hexColor} quality={quality} />}'
    if old_adult in text:
        text = text.replace(old_adult, new_adult, 1)
        applied += 1
    if applied == 0:
        return _skip("FxLayer calls already have quality")
    if not dry: _backup(rel); _w(rel, text)
    return _ok(f"EventBanner: FxLayer quality passed ({applied} calls)", dry)


def patch_call_site(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    text = _r(rel)
    old = '<EventBanner type={activeBanner.type} laneKey={activeBanner.key} tone={activeBanner.tone || (lane as any)?.tone || "standard"} quality={tvQuality} />'
    new = '<EventBanner type={activeBanner.type} laneKey={activeBanner.key} tone={activeBanner.tone || (lane as any)?.tone || "standard"} quality={tvQuality} themeId={activeThemeId} />'
    if new in text:
        return _skip("call site already has themeId")
    if old not in text:
        return _fail("EventBanner call site not found")
    text = text.replace(old, new, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("EventBanner call: +themeId={activeThemeId}", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 4. Append CSS
# ═══════════════════════════════════════════════════════════════════════════
CSS_APPEND = r'''

/* ═══════════════════════════════════════════════════════════════════════════
   BoWSys FX Pack v1 — 22 эффекта + 6 entry (5.3.0)
   ═══════════════════════════════════════════════════════════════════════════ */

/* ── BULLET ────────────────────────────────────────────────────────── */
.tv-fx-crosshair { width: 180px; height: 180px; border: 3px solid; border-radius: 50%;
  transform: translate(-50%, -50%); animation: tvFxCrosshair 0.6s ease-out forwards; }
@keyframes tvFxCrosshair { 0% { transform: translate(-50%,-50%) scale(2.5); opacity: 0; }
  40% { transform: translate(-50%,-50%) scale(1); opacity: 1; }
  100% { transform: translate(-50%,-50%) scale(1); opacity: 0.3; } }
.tv-fx-bullet-flash { width: 60px; height: 60px; border-radius: 50%;
  transform: translate(-50%, -50%); animation: tvFxBulletFlash 0.6s 0.15s ease-out forwards; }
@keyframes tvFxBulletFlash { 0% { transform: translate(-50%,-50%) scale(0.1); opacity: 0; }
  30% { transform: translate(-50%,-50%) scale(1.5); opacity: 1; }
  100% { transform: translate(-50%,-50%) scale(4); opacity: 0; } }
.tv-fx-bullet-trail { width: 260px; height: 4px; border-radius: 2px;
  transform-origin: right center; transform: translate(-100%, -50%);
  animation: tvFxBulletTrail 0.35s ease-out forwards; }
@keyframes tvFxBulletTrail { 0% { transform: translate(-100%,-50%) scaleX(0); opacity: 0; }
  40% { transform: translate(-100%,-50%) scaleX(1); opacity: 1; }
  100% { transform: translate(-100%,-50%) scaleX(1); opacity: 0; } }

/* ── CROSSBOW ──────────────────────────────────────────────────────── */
.tv-fx-crossbow-arrow { top: 50%; left: 0; transform-origin: left center;
  animation: tvFxCrossbowFly 0.6s cubic-bezier(0.4, 0, 0.8, 1) forwards; }
@keyframes tvFxCrossbowFly { 0% { transform: translate(-220px,-50%) rotate(-15deg); opacity: 0; }
  20% { opacity: 1; }
  80% { transform: translate(calc(50vw - 100px),-50%) rotate(0deg); opacity: 1; }
  100% { transform: translate(calc(50vw - 100px),-50%) rotate(0deg); opacity: 0; } }
.tv-fx-crossbow-impact { width: 40px; height: 40px; border-radius: 50%;
  transform: translate(-50%,-50%); opacity: 0;
  animation: tvFxCrossbowImpact 0.4s 0.5s ease-out forwards; }
@keyframes tvFxCrossbowImpact { 0% { transform: translate(-50%,-50%) scale(0.2); opacity: 0; }
  40% { transform: translate(-50%,-50%) scale(1); opacity: 1; }
  100% { transform: translate(-50%,-50%) scale(3); opacity: 0; } }

/* ── SNIPER-SCOPE ──────────────────────────────────────────────────── */
.tv-fx-scope { display: flex; align-items: center; justify-content: center;
  animation: tvFxScopeBg 1.2s ease-out forwards; }
@keyframes tvFxScopeBg { 0% { background: rgba(0,0,0,0.6); }
  70% { background: rgba(0,0,0,0.4); }
  85% { background: rgba(255,255,255,0.9); }
  100% { background: transparent; } }
.tv-fx-scope-ring { width: 70vmin; height: 70vmin; border: 6px solid; border-radius: 50%;
  box-shadow: 0 0 0 200vmax rgba(0,0,0,0.6);
  animation: tvFxScopeRing 1s ease-out forwards; }
@keyframes tvFxScopeRing { 0% { transform: scale(2.5); opacity: 0; }
  50% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1); opacity: 0.9; } }
.tv-fx-scope-cross-h { position: absolute; left: 15%; right: 15%; top: 50%;
  height: 2px; transform: translateY(-50%); opacity: 0.8; }
.tv-fx-scope-cross-v { position: absolute; top: 15%; bottom: 15%; left: 50%;
  width: 2px; transform: translateX(-50%); opacity: 0.8; }

/* ── SHURIKEN / AXE ────────────────────────────────────────────────── */
.tv-fx-shuriken { font-size: 90px; transform: translate(-50%,-50%);
  animation: tvFxShuriken 1.2s ease-out forwards; }
@keyframes tvFxShuriken { 0% { transform: translate(-150vw,-100vh) rotate(0deg) scale(0.3); opacity: 0; }
  60% { transform: translate(-50%,-50%) rotate(720deg) scale(1.1); opacity: 1; }
  100% { transform: translate(-50%,-50%) rotate(1080deg) scale(1); opacity: 0.2; } }
.tv-fx-axe { font-size: 100px; transform: translate(-50%,-50%);
  animation: tvFxAxе 1s cubic-bezier(0.4, 0, 0.8, 1) forwards; }
@keyframes tvFxAxе { 0% { transform: translate(-100vw,-100vh) rotate(-720deg); opacity: 0; }
  70% { transform: translate(-50%,-50%) rotate(0deg) scale(1.15); opacity: 1; }
  100% { transform: translate(-50%,-50%) rotate(0deg) scale(1); opacity: 0.5; } }

/* ── EARTHQUAKE ────────────────────────────────────────────────────── */
.tv-fx-earthquake-layer { animation: tvFxEarthquake 0.6s ease-in-out 3; }
@keyframes tvFxEarthquake {
  0%,100% { transform: translate(0,0); }
  10% { transform: translate(-8px, -4px); }
  25% { transform: translate(7px, 5px); }
  40% { transform: translate(-6px, -5px); }
  55% { transform: translate(5px, 4px); }
  70% { transform: translate(-4px, 3px); }
  85% { transform: translate(3px, -2px); }
}
.tv-fx-dust-left, .tv-fx-dust-right, .tv-fx-dust-bottom {
  animation: tvFxDust 1.2s ease-out forwards; }
@keyframes tvFxDust { 0% { opacity: 0; transform: scale(0.5); }
  40% { opacity: 1; }
  100% { opacity: 0; transform: scale(1.3); } }

/* ── LAVA-POUR ─────────────────────────────────────────────────────── */
.tv-fx-lava-pour { height: 0;
  animation: tvFxLavaPour 2s cubic-bezier(0.4, 0, 0.6, 1) forwards; }
@keyframes tvFxLavaPour { 0% { height: 0; }
  40% { height: 60vh; }
  100% { height: 110vh; } }
.tv-fx-lava-drop { width: 6px; height: 20px; border-radius: 3px; top: 0;
  animation: tvFxLavaDrop 1.8s linear infinite; }
@keyframes tvFxLavaDrop { 0% { transform: translateY(-20px); opacity: 0; }
  20% { opacity: 1; }
  100% { transform: translateY(110vh); opacity: 0.4; } }

/* ── VOLCANO ───────────────────────────────────────────────────────── */
.tv-fx-volcano-erupt { width: 200vw; height: 200vh;
  transform: translateX(-50%) scale(0.2); transform-origin: bottom center;
  animation: tvFxVolcanoErupt 1.5s ease-out forwards; }
@keyframes tvFxVolcanoErupt { 0% { transform: translateX(-50%) scale(0.2); opacity: 0; }
  30% { opacity: 1; }
  100% { transform: translateX(-50%) scale(1); opacity: 0.7; } }
.tv-fx-volcano-spark { width: 8px; height: 8px; border-radius: 50%;
  box-shadow: 0 0 12px currentColor;
  animation: tvFxVolcanoSpark 1.4s ease-out infinite; }
@keyframes tvFxVolcanoSpark { 0% { transform: translateY(0) scale(0.5); opacity: 0; }
  20% { opacity: 1; }
  100% { transform: translateY(-70vh) scale(1.2); opacity: 0; } }

/* ── TSUNAMI ───────────────────────────────────────────────────────── */
.tv-fx-tsunami { width: 100vw;
  animation: tvFxTsunami 1.4s cubic-bezier(0.4, 0, 0.6, 1) forwards; }
@keyframes tvFxTsunami { 0% { transform: translateX(-100%); }
  70% { transform: translateX(20%); }
  100% { transform: translateX(120%); } }

/* ── FIREWORKS ─────────────────────────────────────────────────────── */
.tv-fx-firework-burst { width: 40px; height: 40px; border-radius: 50%;
  background: radial-gradient(circle, currentColor 0%, transparent 60%);
  animation: tvFxFirework 1.2s ease-out forwards; }
@keyframes tvFxFirework { 0% { transform: scale(0.2); opacity: 0; }
  30% { transform: scale(1.5); opacity: 1; }
  60% { transform: scale(3); opacity: 0.8; box-shadow: 0 0 40px currentColor; }
  100% { transform: scale(5); opacity: 0; } }

/* ── EMOJI RAIN (money / coin / skull / crying / matryoshka / labubu) ─ */
.tv-fx-fall-emoji { top: -60px; animation: tvFxFall 2s linear infinite;
  will-change: transform, opacity; }
@keyframes tvFxFall { 0% { transform: translateY(0) rotate(0deg); opacity: 0; }
  15% { opacity: 1; }
  100% { transform: translateY(110vh) rotate(540deg); opacity: 0.2; } }
.tv-fx-rise-emoji { bottom: 0; animation: tvFxRise 2.2s linear infinite;
  will-change: transform, opacity; }
@keyframes tvFxRise { 0% { transform: translateY(0) rotate(0deg); opacity: 0; }
  15% { opacity: 1; }
  100% { transform: translateY(-110vh) rotate(-360deg); opacity: 0.2; } }

/* ── TROPHY-RISE ───────────────────────────────────────────────────── */
.tv-fx-trophy-rise { font-size: 140px; transform: translateX(-50%);
  animation: tvFxTrophyRise 1.8s ease-out forwards; }
@keyframes tvFxTrophyRise { 0% { transform: translate(-50%, 110vh) rotate(-180deg); opacity: 0; }
  40% { opacity: 1; }
  100% { transform: translate(-50%, -30vh) rotate(0deg); opacity: 0.3; } }

/* ── SHOOTING-STAR ─────────────────────────────────────────────────── */
.tv-fx-shooting-star { top: -10%; left: -10%; width: 30vw; height: 4px;
  transform: rotate(35deg); transform-origin: left center;
  animation: tvFxShootingStar 1.4s ease-out forwards; }
@keyframes tvFxShootingStar { 0% { transform: translate(-30vw,-30vh) rotate(35deg) scaleX(0); opacity: 0; }
  20% { transform: translate(0,0) rotate(35deg) scaleX(1); opacity: 1; }
  80% { transform: translate(60vw,60vh) rotate(35deg) scaleX(1.5); opacity: 1; }
  100% { transform: translate(90vw,90vh) rotate(35deg) scaleX(0); opacity: 0; } }

/* ── BOXING-GLOVE ──────────────────────────────────────────────────── */
.tv-fx-boxing-glove { font-size: 140px; transform: translate(-50%,-50%);
  animation: tvFxBoxingGlove 0.7s cubic-bezier(0.5, 0, 0.75, 1) forwards; }
@keyframes tvFxBoxingGlove { 0% { transform: translate(-50%,-50%) scale(0.1) rotate(-45deg); opacity: 0; }
  30% { transform: translate(-50%,-50%) scale(2) rotate(-10deg); opacity: 1; }
  60% { transform: translate(-50%,-50%) scale(1.8) rotate(-15deg); }
  100% { transform: translate(-50%,-50%) scale(2.5) rotate(-20deg); opacity: 0; } }

/* ── FIST-PUNCH ────────────────────────────────────────────────────── */
.tv-fx-fist-ring { width: 200px; height: 200px; border: 6px solid; border-radius: 50%;
  animation: tvFxFistRing 0.6s ease-out forwards; }
@keyframes tvFxFistRing { 0% { transform: scale(0.1); opacity: 1; }
  60% { transform: scale(4); opacity: 0.7; }
  100% { transform: scale(8); opacity: 0; } }

/* ── FATALITY (adult) ──────────────────────────────────────────────── */
.tv-fx-fatality-bg { background: radial-gradient(circle, rgba(200,0,0,0.85), rgba(80,0,0,0.95));
  animation: tvFxFatalityBg 2s ease-out forwards; }
@keyframes tvFxFatalityBg { 0% { opacity: 0; }
  10% { opacity: 1; }
  80% { opacity: 1; }
  100% { opacity: 0; } }
.tv-fx-fatality-text { font-family: 'Impact', 'Bebas Neue', sans-serif;
  font-size: clamp(80px, 22vw, 300px); font-weight: 900; letter-spacing: 0.05em;
  color: #fff; -webkit-text-stroke: 6px #8B0000;
  paint-order: stroke fill; text-shadow: 0 0 60px #ff0000;
  animation: tvFxFatalityText 2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
@keyframes tvFxFatalityText { 0% { transform: scale(0.1) rotate(-15deg); opacity: 0; }
  20% { transform: scale(1.3) rotate(3deg); opacity: 1; }
  30% { transform: scale(1) rotate(0deg); }
  90% { transform: scale(1) rotate(0deg); opacity: 1; }
  100% { transform: scale(1.2); opacity: 0; } }

/* ── POG (adult) ───────────────────────────────────────────────────── */
.tv-fx-pog-emoji { font-size: 60px;
  animation: tvFxPog 1s ease-in-out infinite; }
@keyframes tvFxPog { 0%,100% { transform: scale(1) rotate(-5deg); }
  50% { transform: scale(1.3) rotate(5deg); } }

/* ── HEADSHOT (adult) ──────────────────────────────────────────────── */
.tv-fx-headshot-cross { width: 300px; height: 300px; border: 4px solid;
  border-radius: 50%; transform: translate(-50%,-50%);
  animation: tvFxHeadshotCross 1.5s ease-out forwards; }
@keyframes tvFxHeadshotCross { 0% { transform: translate(-50%,-50%) scale(2); opacity: 0; }
  30% { transform: translate(-50%,-50%) scale(1); opacity: 1; }
  100% { transform: translate(-50%,-50%) scale(1); opacity: 0.2; } }
.tv-fx-headshot-text { font-family: 'Impact', sans-serif; font-size: clamp(60px, 14vw, 200px);
  color: #fff; -webkit-text-stroke: 5px #dc2626;
  paint-order: stroke fill; text-shadow: 0 0 60px #dc2626;
  animation: tvFxHeadshotText 1.5s ease-out forwards; }
@keyframes tvFxHeadshotText { 0% { transform: scale(0.3); opacity: 0; }
  15% { transform: scale(1.1); opacity: 1; }
  25% { transform: scale(1); }
  85% { opacity: 1; }
  100% { opacity: 0; } }

/* ── NOSCOPE (adult) ───────────────────────────────────────────────── */
.tv-fx-noscope { font-family: 'Impact', sans-serif; font-size: clamp(60px, 12vw, 180px);
  font-weight: 900; -webkit-text-stroke: 4px currentColor;
  transform: rotate(-15deg); text-shadow: 0 0 40px currentColor;
  animation: tvFxNoscope 1.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
@keyframes tvFxNoscope { 0% { transform: rotate(-15deg) scale(0.2) translateX(-200%); opacity: 0; }
  30% { transform: rotate(-15deg) scale(1.1) translateX(0); opacity: 1; }
  100% { transform: rotate(-15deg) scale(1) translateX(0); opacity: 0.3; } }

/* ── MINECRAFT TNT ─────────────────────────────────────────────────── */
.tv-fx-mc-block { width: 48px; height: 48px;
  background: linear-gradient(135deg, #7CB342 0%, #558B2F 50%, #1A1A1A 50%, #1A1A1A 100%);
  border: 3px solid #1A1A1A; image-rendering: pixelated;
  animation: tvFxMcBlock 1.4s ease-in forwards; }
@keyframes tvFxMcBlock { 0% { transform: translateY(-100vh) rotate(0deg); opacity: 0; }
  20% { opacity: 1; }
  100% { transform: translateY(100vh) rotate(360deg); opacity: 0.3; } }

/* ── HANDOFF GOAL ──────────────────────────────────────────────────── */
.tv-fx-goal-net { animation: tvFxGoalNet 1.5s ease-out forwards; }
@keyframes tvFxGoalNet { 0% { opacity: 0; transform: scale(1.5); }
  40% { opacity: 1; transform: scale(1); }
  100% { opacity: 0.5; } }
.tv-fx-goal-ball { font-size: 120px; top: 50%; left: -20%;
  transform: translateY(-50%);
  animation: tvFxGoalBall 1.2s cubic-bezier(0.4, 0, 0.8, 1) forwards; }
@keyframes tvFxGoalBall { 0% { transform: translate(-20vw, -50%) scale(0.5); opacity: 0; }
  30% { opacity: 1; }
  80% { transform: translate(50vw, -50%) scale(1); }
  100% { transform: translate(50vw, -50%) scale(0); opacity: 0; } }
.tv-fx-goal-text { font-family: 'Bebas Neue', 'Anton', sans-serif;
  font-size: clamp(100px, 20vw, 280px); font-weight: 900; color: #FCD34D;
  -webkit-text-stroke: 6px #064E3B; paint-order: stroke fill;
  text-shadow: 0 0 60px #FBBF24;
  animation: tvFxGoalText 1.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
@keyframes tvFxGoalText { 0% { transform: scale(0.2); opacity: 0; }
  20% { transform: scale(1.15); opacity: 1; }
  30% { transform: scale(1); }
  90% { opacity: 1; }
  100% { opacity: 0; } }

/* ── POPIT BURST ───────────────────────────────────────────────────── */
.tv-fx-popit-bubble { width: 44px; height: 44px; border: 4px solid; border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8), transparent 60%);
  animation: tvFxPopitBubble 0.8s ease-out forwards; }
@keyframes tvFxPopitBubble { 0% { transform: scale(0.2); opacity: 0; }
  40% { transform: scale(1.2); opacity: 1; }
  70% { transform: scale(1); opacity: 0.8; }
  100% { transform: scale(1.8); opacity: 0; } }

/* ── ENTRY: SPIN-IN ────────────────────────────────────────────────── */
.tv-fx-enter-spin-in { animation: tvFxEnterSpin 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
@keyframes tvFxEnterSpin { 0% { transform: rotate(-720deg) scale(0.2); opacity: 0; }
  100% { transform: rotate(0deg) scale(1); opacity: 1; } }

/* ── ENTRY: FLIP-IN ────────────────────────────────────────────────── */
.tv-fx-enter-flip-in { animation: tvFxEnterFlip 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  transform-style: preserve-3d; }
@keyframes tvFxEnterFlip { 0% { transform: rotateY(90deg) scale(0.5); opacity: 0; }
  100% { transform: rotateY(0deg) scale(1); opacity: 1; } }

/* ── ENTRY: BOUNCE-IN ──────────────────────────────────────────────── */
.tv-fx-enter-bounce-in { animation: tvFxEnterBounce 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
@keyframes tvFxEnterBounce { 0% { transform: translateY(-120vh) scale(0.5); opacity: 0; }
  50% { transform: translateY(20px) scale(1.1); opacity: 1; }
  70% { transform: translateY(-10px) scale(0.95); }
  100% { transform: translateY(0) scale(1); } }

/* ── ENTRY: GLITCH-IN ──────────────────────────────────────────────── */
.tv-fx-enter-glitch-in { animation: tvFxEnterGlitch 0.6s steps(4, end) both; }
@keyframes tvFxEnterGlitch {
  0% { transform: translateX(-30px) skewX(20deg); opacity: 0; filter: hue-rotate(0deg); }
  20% { transform: translateX(20px) skewX(-20deg); opacity: 0.8; filter: hue-rotate(180deg); }
  40% { transform: translateX(-15px) skewX(15deg); opacity: 0.9; filter: hue-rotate(90deg); }
  60% { transform: translateX(10px) skewX(-10deg); opacity: 1; filter: hue-rotate(270deg); }
  80% { transform: translateX(-5px) skewX(5deg); opacity: 1; filter: hue-rotate(0deg); }
  100% { transform: translateX(0) skewX(0); opacity: 1; filter: none; } }

/* ── ENTRY: GRAVITY-FALL ───────────────────────────────────────────── */
.tv-fx-enter-gravity-fall { animation: tvFxEnterGravity 0.7s cubic-bezier(0.4, 0, 0.8, 1) both;
  transform-origin: center; }
@keyframes tvFxEnterGravity { 0% { transform: translate(60vw, -80vh) rotate(-45deg) scale(0.3); opacity: 0; }
  60% { transform: translate(0, 20px) rotate(5deg) scale(1.05); opacity: 1; }
  100% { transform: translate(0, 0) rotate(0) scale(1); } }

/* ── ENTRY: WIPE ───────────────────────────────────────────────────── */
.tv-fx-enter-wipe { animation: tvFxEnterWipe 0.6s cubic-bezier(0.4, 0, 0.6, 1) both;
  clip-path: inset(0 100% 0 0); }
@keyframes tvFxEnterWipe { 0% { clip-path: inset(0 100% 0 0); }
  100% { clip-path: inset(0 0 0 0); } }
'''

def patch_css(dry):
    rel = "src/tv-extra.css"
    if not (ROOT / rel).is_file():
        return _fail("src/tv-extra.css not found")
    text = _r(rel)
    if "BoWSys FX Pack v1" in text:
        return _skip("FX Pack v1 CSS already present")
    if not dry:
        _backup(rel)
        (ROOT / rel).write_text(text.rstrip() + "\n" + CSS_APPEND, encoding="utf-8")
    return _ok(f"{rel}: +{len(CSS_APPEND.splitlines())} строк CSS", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 5. Version bumps
# ═══════════════════════════════════════════════════════════════════════════
def patch_version_ts(dry):
    rel = "src/version.ts"
    text = _r(rel)
    if 'APP_VERSION = "5.3.0"' in text:
        return _skip("version.ts already 5.3.0")
    text = re.sub(r'APP_VERSION = "[^"]+"', 'APP_VERSION = "5.3.0"', text, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("version.ts: APP_VERSION 5.3.0", dry)


def patch_sw_cache(dry):
    rel = "public/sw.js"
    text = _r(rel)
    if 'bowsys-v5.3.0' in text:
        return _skip("sw.js already v5.3.0")
    text = re.sub(r'bwosys-v[0-9.]+|bowsys-v[0-9.]+', 'bowsys-v5.3.0', text, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("sw.js: cache bumped to v5.3.0", dry)


def patch_server_version(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if 'SERVER_VERSION = "5.3.0"' in text:
        return _skip("SERVER_VERSION already 5.3.0")
    m = re.search(r'SERVER_VERSION\s*=\s*"[^"]+"', text)
    if not m:
        return _fail("SERVER_VERSION not found")
    text = text.replace(m.group(0), 'SERVER_VERSION = "5.3.0"', 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("fastapi_app.py: SERVER_VERSION 5.3.0", dry)


# ═══════════════════════════════════════════════════════════════════════════
PATCHES = [
    ("TvPanel: EFFECT_VARIANTS + overrides", patch_variants),
    ("TvPanel: FxLayer signature +quality",  patch_fxlayer_signature),
    ("TvPanel: FxLayer +22 case",            patch_fxlayer_cases),
    ("TvPanel: EventBanner +themeId",        patch_banner_signature),
    ("TvPanel: EventBanner variant v2",      patch_banner_pick),
    ("TvPanel: FxLayer quality passthrough", patch_banner_fxlayer_calls),
    ("TvPanel: call site +themeId",          patch_call_site),
    ("tv-extra.css: FX Pack v1",             patch_css),
    ("src/version.ts: 5.3.0",                patch_version_ts),
    ("public/sw.js: cache v5.3.0",           patch_sw_cache),
    ("fastapi_app.py: SERVER_VERSION 5.3.0", patch_server_version),
]


def cmd_apply(dry):
    print("BoWSys - FX Pack v1 (22 новых эффекта + 5 тематических + 4 мема + 6 entry)")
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
        # Проверка Python
        r = subprocess.run(
            [sys.executable, "-c", "import ast; ast.parse(open('server/api/fastapi_app.py').read())"],
            cwd=str(ROOT), capture_output=True, text=True,
        )
        print(f"  {'v' if r.returncode == 0 else 'x'} fastapi_app.py: syntax")
        if r.returncode != 0:
            print(f"  {r.stderr[:300]}")
        
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. systemctl restart bowsys")
        print("  3. /tv/1 → Ctrl+Shift+R (новый бандл)")
        print("  4. Тест: зайди /tv/1?hold=1 (не скрывать баннер) + сделай броски")
        print("\nНОВЫЕ ЭФФЕКТЫ (22):")
        print("  атака:       bullet, crossbow, sniper-scope, shuriken, axe")
        print("  катастрофы:  earthquake, lava-pour (blur при quality>=4), volcano, tsunami, fireworks")
        print("  награды:     money-rain, coin-rain, trophy-rise, shooting-star")
        print("  провал:      skull-rain, boo-rain, crying, boxing-glove, fist-punch")
        print("  мемы 18+:    fatality, pog, headshot, noscope")
        print("  тематич.:    minecraft-tnt, russia-matryoshka, labubu-bear, handoff-goal, popit-burst")
        print("\nПривязка:")
        print("  STRIKE  → bullet/crossbow/sniper-scope/shuriken + (adult) headshot/noscope")
        print("  FOUL    → earthquake/lava-pour/boxing-glove/fist-punch/skull-rain/boo-rain/crying + (adult) pog")
        print("  PERFECT → fireworks/money-rain/trophy-rise/shooting-star + (adult) fatality")
        print("  TURKEY  → volcano/meteor/fireworks + (adult) fatality")
        print("  SPLIT   → shuriken/axe")
        print("\nQuality gating:")
        print("  q1: только entry + текст")
        print("  q2: лёгкие (bullet, crossbow, shuriken, axe, coin-rain, ...)")
        print("  q3: средние (shockwave, rays, confetti)")
        print("  q4: тяжёлые (earthquake, volcano, lava-pour-blur, fireworks, money-rain, ...)")
        print("\nТематические: 35% шанс замены обычного эффекта (minecraft→TNT, russia→matryoshka, labubu→bear, handoff→goal, popit→bubble)")
        print("Мемы: только при tone=adult — kids/standard их никогда не увидят")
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
