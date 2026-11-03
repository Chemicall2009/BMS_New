#!/usr/bin/env python3
"""beautify_tv_messages.py — expand presets + beautiful animations."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "beautify_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ══════════════════════════════════════════════════════════════════════════
# P1: CSS animations
# ══════════════════════════════════════════════════════════════════════════
CSS_BLOCK = '''

/* ═══════════════════════════════════════════════════════════════════════════
   v5 TV Messages — beautiful overlay animations
   ═══════════════════════════════════════════════════════════════════════════ */

@keyframes tvMsgScaleIn {
  0%   { transform: scale(0.2) rotate(-15deg); opacity: 0; }
  50%  { transform: scale(1.15) rotate(5deg); opacity: 1; }
  70%  { transform: scale(0.95) rotate(-2deg); }
  100% { transform: scale(1) rotate(0); opacity: 1; }
}

@keyframes tvMsgShake {
  0%, 100% { transform: translateX(0) rotate(0); }
  20%      { transform: translateX(-16px) rotate(-3deg); }
  40%      { transform: translateX(16px) rotate(3deg); }
  60%      { transform: translateX(-10px) rotate(-2deg); }
  80%      { transform: translateX(10px) rotate(2deg); }
}

@keyframes tvMsgFloat {
  0%, 100% { transform: translateY(0) scale(1); }
  50%      { transform: translateY(-40px) scale(1.05); }
}

@keyframes tvMsgPulse {
  0%, 100% { transform: scale(1); filter: brightness(1); }
  50%      { transform: scale(1.1); filter: brightness(1.3); }
}

@keyframes tvMsgRain {
  0%   { transform: translateY(-100vh) rotate(0deg) scale(1); opacity: 0; }
  10%  { opacity: 1; }
  90%  { opacity: 1; }
  100% { transform: translateY(110vh) rotate(720deg) scale(0.7); opacity: 0; }
}

@keyframes tvMsgGradient {
  0%   { background-position: 0% 50%; }
  100% { background-position: 300% 50%; }
}

@keyframes tvMsgSparkle {
  0%, 100% { opacity: 0.3; transform: scale(0.8); }
  50%      { opacity: 1; transform: scale(1.2); }
}

/* ─── Overlay container ─────────────────────────────────────────────── */
.tv-msg-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

/* ─── Styles per kind ───────────────────────────────────────────────── */
.tv-msg-celebration {
  animation: tvMsgScaleIn 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
  filter: drop-shadow(0 0 80px rgba(251, 191, 36, 1))
          drop-shadow(0 0 40px rgba(251, 191, 36, 0.6));
}

.tv-msg-warning {
  animation: tvMsgShake 0.4s ease-in-out infinite;
  filter: drop-shadow(0 0 80px rgba(248, 113, 113, 1))
          drop-shadow(0 0 30px rgba(220, 38, 38, 0.8));
}

.tv-msg-fun {
  animation: tvMsgFloat 2s ease-in-out infinite;
  filter: drop-shadow(0 0 80px rgba(139, 92, 246, 1))
          drop-shadow(0 0 40px rgba(192, 38, 211, 0.7));
}

.tv-msg-default {
  animation: tvMsgScaleIn 0.5s ease-out, tvMsgPulse 3s ease-in-out infinite 0.5s;
  filter: drop-shadow(0 0 60px rgba(255, 255, 255, 0.9));
}

/* ─── Text with animated rainbow gradient ──────────────────────────── */
.tv-msg-text {
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: -0.04em;
  text-align: center;
  background: linear-gradient(90deg,
    #fbbf24 0%, #f472b6 25%, #8b5cf6 50%, #38bdf8 75%, #fbbf24 100%);
  background-size: 300% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: tvMsgGradient 4s linear infinite;
}

/* ─── Rain layer (celebration background) ──────────────────────────── */
.tv-msg-rain-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  overflow: hidden;
}

.tv-msg-rain-item {
  position: absolute;
  font-size: 64px;
  animation: tvMsgRain 2.5s linear infinite;
  will-change: transform, opacity;
}

/* ─── Sparkle layer (default/fun) ──────────────────────────────────── */
.tv-msg-sparkle-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  overflow: hidden;
}

.tv-msg-sparkle {
  position: absolute;
  font-size: 32px;
  animation: tvMsgSparkle 1.5s ease-in-out infinite;
  will-change: transform, opacity;
}
'''

def p1_css(dry):
    h("P1: tv-extra.css — animations")
    p = ROOT / "src/tv-extra.css"
    if not p.exists():
        print("  ⚠ tv-extra.css not found, will create")
        if dry:
            print("  → dry-run: create with animation block")
            return True
        p.write_text(CSS_BLOCK)
        print(f"  ✓ created ({len(CSS_BLOCK)} bytes)")
        return True

    c = p.read_text()
    if "v5 TV Messages" in c:
        print("  · already added"); return True

    if dry:
        print("  → dry-run: append ~150 lines animations")
        return True
    p.write_text(c + CSS_BLOCK)
    print(f"  ✓ appended to existing tv-extra.css")
    return True

# ══════════════════════════════════════════════════════════════════════════
# P2: TVMessages.tsx — expand presets
# ══════════════════════════════════════════════════════════════════════════
NEW_EMOJI = '''const EMOJI_PRESETS = [
  // Celebration
  "🎉", "🎊", "🏆", "🥇", "🥳", "✨", "🎈", "🎁", "🎆", "🌟",
  // Reactions
  "👏", "💪", "🔥", "❤️", "👍", "🤩", "😎", "🙌", "💯", "👑",
  // Bowling
  "🎳", "🎯", "🏅", "🥈", "🥉",
  // Funny
  "😂", "🤣", "😱", "🤯", "🦃", "🍀", "💎", "🪩", "🤪", "🙃",
  // Food & drinks
  "🍕", "🍺", "🍔", "🍟", "🥤", "🍿", "🍩", "🍰",
  // Weather & effects
  "⚡", "🌪️", "❄️", "☀️", "🌈", "💥", "🌟", "☄️",
  // Warnings
  "⚠️", "🚫", "❗", "❌", "🚨",
];

const STICKER_PRESETS = [
  "🏆 WINNER", "🎳 STRIKE!", "🔥 HOT!", "💯 PERFECT",
  "🎯 ON FIRE", "👑 KING", "💎 LEGEND", "⚡ SPEED",
  "🥳 PARTY", "❤️ LOVE", "🍀 LUCKY", "🚀 GO!",
  "🎊 YAY!", "🪩 DISCO", "🥇 GOLD", "🤩 WOW",
];

const TEXT_PRESETS = [
  "МОЛОДЕЦ!", "СТРАЙК!", "СПЭР!", "ИГРА НАЧАЛАСЬ",
  "СКОРО ЗАКРЫТИЕ", "СПАСИБО ЗА ИГРУ!", "ДОБРО ПОЖАЛОВАТЬ!",
  "ПОСЛЕДНИЙ ШАНС", "ОТЛИЧНО!", "КРАСАВА!", "ПОБЕДА!",
  "НОВАЯ ИГРА", "СЧАСТЛИВОЙ ИГРЫ", "НЕ СДАВАЙСЯ",
];'''

def p2_presets(dry):
    h("P2: TVMessages.tsx — expand presets")
    p = ROOT / "src/modules/Admin/TVMessages.tsx"
    if not p.exists():
        print("  ✗ not found"); return False
    c = p.read_text()
    if "STICKER_PRESETS" in c and "🎳 STRIKE!" in c:
        print("  · already expanded"); return True

    # Replace EMOJI/TEXT/ANIM blocks
    # Find existing const EMOJI_PRESETS = ...
    m = re.search(r'const EMOJI_PRESETS = \[[^\]]*\];', c)
    m2 = re.search(r'const TEXT_PRESETS = \[[^\]]*\];', c)
    m3 = re.search(r'const ANIM_PRESETS = \[[^\]]*\];', c)

    if not (m and m2 and m3):
        print("  ✗ anchors not found (EMOJI/TEXT/ANIM)")
        return False

    # Replace in reverse order (highest index first) to keep positions valid
    positions = sorted([(m.start(), m.end(), "EMOJI"), (m2.start(), m2.end(), "TEXT"), (m3.start(), m3.end(), "ANIM")], reverse=True)

    new_c = c
    for start, end, kind in positions:
        if kind == "EMOJI":
            new_c = new_c[:start] + NEW_EMOJI.split("\n\nconst STICKER")[0] + new_c[end:]
        elif kind == "TEXT":
            new_c = new_c[:start] + 'const TEXT_PRESETS = [\n  "МОЛОДЕЦ!", "СТРАЙК!", "СПЭР!", "ИГРА НАЧАЛАСЬ",\n  "СКОРО ЗАКРЫТИЕ", "СПАСИБО ЗА ИГРУ!", "ДОБРО ПОЖАЛОВАТЬ!",\n  "ПОСЛЕДНИЙ ШАНС", "ОТЛИЧНО!", "КРАСАВА!", "ПОБЕДА!",\n  "НОВАЯ ИГРА", "СЧАСТЛИВОЙ ИГРЫ", "НЕ СДАВАЙСЯ",\n];' + new_c[end:]

    # Add STICKER_PRESETS after EMOJI
    emoji_end = new_c.find("];", new_c.find("const EMOJI_PRESETS")) + 2
    sticker_block = '\n\n' + NEW_EMOJI.split("const STICKER_PRESETS = [", 1)[1]
    sticker_block = 'const STICKER_PRESETS = [' + sticker_block if not sticker_block.startswith('const STICKER') else sticker_block
    # Simpler: just insert sticker block
    insert_sticker = '''\n\nconst STICKER_PRESETS = [
  "🏆 WINNER", "🎳 STRIKE!", "🔥 HOT!", "💯 PERFECT",
  "🎯 ON FIRE", "👑 KING", "💎 LEGEND", "⚡ SPEED",
  "🥳 PARTY", "❤️ LOVE", "🍀 LUCKY", "🚀 GO!",
  "🎊 YAY!", "🪩 DISCO", "🥇 GOLD", "🤩 WOW",
];'''
    new_c = new_c[:emoji_end] + insert_sticker + new_c[emoji_end:]

    if dry:
        print("  → dry-run: expand EMOJI to 55+, TEXT to 14+, add STICKER")
        return True
    b = backup(p); p.write_text(new_c)
    print(f"  ✓ applied (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
# P3: TvPanel.tsx — beautiful overlay
# ══════════════════════════════════════════════════════════════════════════
NEW_OVERLAY = '''{/* ==== v5: BEAUTIFUL TV_MESSAGE overlay ==== */}
{tvMsg && (
  <div className="tv-msg-overlay">
    {/* Celebration confetti rain */}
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
    {/* Fun sparkles */}
    {tvMsg.style === "fun" && (
      <div className="tv-msg-sparkle-layer">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="tv-msg-sparkle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 1.5}s`,
            }}
          >
            {["✨", "⭐", "💫", "🌟"][i % 4]}
          </div>
        ))}
      </div>
    )}

    {/* Main content */}
    <div className={`tv-msg-${tvMsg.style}`}>
      {tvMsg.kind === "text" ? (
        <div
          className="tv-msg-text"
          style={{ fontSize: "clamp(64px, 16vw, 220px)", lineHeight: 1.1 }}
        >
          {tvMsg.content}
        </div>
      ) : (
        <div
          style={{
            fontSize: "clamp(140px, 32vw, 480px)",
            lineHeight: 1,
            textAlign: "center",
            filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.6))",
          }}
        >
          {tvMsg.content}
        </div>
      )}
    </div>
  </div>
)}'''

def p3_overlay(dry):
    h("P3: TvPanel.tsx — replace overlay with beautiful version")
    p = ROOT / "src/modules/TvPanel/TvPanel.tsx"
    c = p.read_text()
    if "v5: BEAUTIFUL TV_MESSAGE" in c:
        print("  · already applied"); return True

    # Find old overlay (v4 block)
    # Pattern: {tvMsg && ( ... )}
    m = re.search(
        r'\{/\* ==== v4: TV_MESSAGE overlay ==== \*/\}\s*\{tvMsg && \([\s\S]+?\)\}',
        c
    )
    if not m:
        print("  ⚠ v4 overlay not found — trying looser")
        m = re.search(r'\{tvMsg && \([\s\S]{50,1500}?\n\s*\)\}', c)

    if not m:
        print("  ✗ overlay block not found")
        return False

    if dry:
        print("  → dry-run: replace overlay with 60+ lines")
        return True
    b = backup(p); p.write_text(c[:m.start()] + NEW_OVERLAY + c[m.end():])
    print(f"  ✓ applied (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply

    h(f"BEAUTIFY TV MESSAGES  ({'DRY-RUN' if dry else 'APPLY'})")

    results = []
    results.append(("P1 CSS animations", p1_css(dry)))
    results.append(("P2 Presets expand", p2_presets(dry)))
    results.append(("P3 Overlay",        p3_overlay(dry)))

    h("SUMMARY")
    for name, ok in results:
        print(f"  {'✓' if ok else '✗'} {name}")

    if not dry:
        h("BUILD")
        r = subprocess.run(["npm", "run", "build"], cwd=ROOT, capture_output=True, text=True, timeout=300)
        if r.returncode != 0:
            print("  ✗ build failed:")
            for ln in (r.stdout + r.stderr).splitlines():
                if "error" in ln.lower(): print(f"  {ln.strip()}")
            return 1
        for ln in (r.stdout + r.stderr).splitlines():
            if "index-" in ln and ".js" in ln: print(f"  {ln.strip()}")
        print("  ✓ build OK")

        h("RESTART")
        r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                           capture_output=True, text=True)
        if r.returncode != 0:
            print("  ⚠ restart manually")
        else:
            import time; time.sleep(2)
            print("  ✓ restarted")

if __name__ == "__main__":
    sys.exit(main())
