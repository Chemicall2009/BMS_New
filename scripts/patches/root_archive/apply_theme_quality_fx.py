#!/usr/bin/env python3
"""v5.7.0: THEME QUALITY FX — 5 уровней качества × 19 тем × фирменные эффекты."""
from __future__ import annotations
import re, shutil
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

THEMES = [
    "modern-dark", "classic-wood", "neon-night", "minimal-light",
    "lego-classic", "pro-league", "cosmic", "ocean", "cyber-neon",
    "royal-gold", "kids-pop", "matrix-green", "cartoon-modern",
    "kids-cartoon", "minecraft", "handoff", "russia", "labubu", "popit",
]

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


# ─────────────────────────────────────────────────────────────
# ФАЗА 0: ПРОВЕРКА
# ─────────────────────────────────────────────────────────────
def check_themes():
    print("> ФАЗА 0: проверка тем\n")
    # TV Panel
    p = ROOT / "src/modules/TvPanel/TvPanel.tsx"
    if not p.is_file():
        print("  x TvPanel.tsx not found"); return
    text = p.read_text(encoding="utf-8")
    in_ts = [t for t in THEMES if f'"{t}":' in text or f"'{t}':" in text]
    missing_ts = [t for t in THEMES if t not in in_ts]
    print(f"  THEMES в TSX: {len(in_ts)}/{len(THEMES)}")
    if missing_ts:
        print(f"  ! отсутствуют в TSX: {missing_ts}")
    # data-quality / tv-q
    has_dq = "data-quality=" in text
    has_tvq = "tv-q${" in text
    print(f"  data-quality на div: {'v' if has_dq else 'x'}")
    print(f"  tv-q{{N}} класс:       {'v' if has_tvq else 'x'}")

    # CSS
    css_p = ROOT / "src/tv-extra.css"
    if css_p.is_file():
        css = css_p.read_text(encoding="utf-8")
        in_css = []
        for t in THEMES:
            if f".tv-theme-{t}" in css:
                in_css.append(t)
        missing_css = [t for t in THEMES if t not in in_css]
        print(f"\n  tv-theme-* в CSS: {len(in_css)}/{len(THEMES)}")
        if missing_css:
            print(f"  ! отсутствуют в CSS: {missing_css}")
        # сколько правил [data-quality] на тему
        print(f"\n  Правил [data-quality]:")
        for t in THEMES:
            cnt = len(re.findall(rf'\.tv-theme-{re.escape(t)}\[data-quality=', css))
            if cnt > 0:
                print(f"    {t:20s} {cnt} правил")
        # количество per-theme анимаций
        print(f"\n  Per-theme animation (на любом уровне):")
        for t in THEMES:
            cnt = len(re.findall(rf'\.tv-theme-{re.escape(t)}[^{{]*\{{[^}}]*animation:', css, re.DOTALL))
            bar = "█" * min(cnt, 20) + ("..." if cnt > 20 else "")
            print(f"    {t:20s} {cnt} {bar}")
    print()


# ─────────────────────────────────────────────────────────────
# ФАЗА 1: УНИВЕРСАЛЬНЫЙ GATING + KEYFRAMES + PER-THEME
# ─────────────────────────────────────────────────────────────
FX_CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   v5.7.0: THEME QUALITY FX
   Фирменные эффекты 19 тем × 5 уровней качества.
   Уровни: 1=off, 2=static, 3=light, 4=medium, 5=heavy
   ═══════════════════════════════════════════════════════════════════ */

/* ───── УНИВЕРСАЛЬНЫЙ GATING ───── */
.tv-root[data-quality="1"] *,
.tv-root[data-quality="1"] *::before,
.tv-root[data-quality="1"] *::after {
  animation: none !important;
  transition: none !important;
}
.tv-root[data-quality="2"] *,
.tv-root[data-quality="2"] *::before,
.tv-root[data-quality="2"] *::after {
  animation: none !important;
}
.tv-root[data-quality="3"] { --fx-speed: 2.5; --fx-intensity: 0.55; }
.tv-root[data-quality="4"] { --fx-speed: 1.4; --fx-intensity: 0.85; }
.tv-root[data-quality="5"] { --fx-speed: 1.0; --fx-intensity: 1.2;  }

/* ─────────────────────────────────────────────────────────────
   KEYFRAMES BANK (37)
   ───────────────────────────────────────────────────────────── */

/* modern-dark */
@keyframes md-scan-line {
  0%   { transform: translateY(-100%); opacity: 0; }
  10%  { opacity: 0.35; }
  90%  { opacity: 0.35; }
  100% { transform: translateY(100vh); opacity: 0; }
}
@keyframes md-tech-pulse {
  0%, 100% { box-shadow: 0 0 12px rgba(59,130,246,0.35); }
  50%      { box-shadow: 0 0 28px rgba(59,130,246,0.75); }
}
@keyframes md-data-dot {
  0%   { transform: translateX(-10px); opacity: 0; }
  20%  { opacity: 1; }
  100% { transform: translateX(110%); opacity: 0; }
}

/* classic-wood */
@keyframes cw-wood-pulse {
  0%, 100% { filter: brightness(1); }
  50%      { filter: brightness(1.08); }
}
@keyframes cw-amber-glow {
  0%, 100% { box-shadow: inset 0 0 20px rgba(217,119,6,0.15), 0 4px 16px rgba(0,0,0,0.4); }
  50%      { box-shadow: inset 0 0 40px rgba(217,119,6,0.35), 0 6px 22px rgba(0,0,0,0.5); }
}

/* neon-night */
@keyframes nn-neon-flicker {
  0%, 100% { opacity: 1;   filter: drop-shadow(0 0 8px currentColor); }
  44%      { opacity: 1; }
  45%      { opacity: 0.55; }
  46%      { opacity: 1; }
  92%      { opacity: 1; }
  93%      { opacity: 0.7; }
  94%      { opacity: 1; }
}
@keyframes nn-glow-pulse {
  0%, 100% { box-shadow: 0 0 16px rgba(0,240,255,0.4), 0 0 32px rgba(255,0,230,0.2); }
  50%      { box-shadow: 0 0 28px rgba(0,240,255,0.8), 0 0 56px rgba(255,0,230,0.45); }
}

/* minimal-light */
@keyframes ml-soft-ripple {
  0%   { transform: scale(0.85); opacity: 0; }
  30%  { opacity: 0.3; }
  100% { transform: scale(1.4); opacity: 0; }
}
@keyframes ml-clean-shadow {
  0%, 100% { box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
  50%      { box-shadow: 0 8px 24px rgba(0,0,0,0.10); }
}

/* pro-league */
@keyframes pl-score-flip {
  0%   { transform: rotateX(0); }
  50%  { transform: rotateX(-8deg); }
  100% { transform: rotateX(0); }
}
@keyframes pl-bar-fill {
  0%   { clip-path: inset(0 100% 0 0); }
  100% { clip-path: inset(0 0 0 0); }
}

/* cosmic */
@keyframes co-star-twinkle {
  0%, 100% { opacity: 0.25; transform: scale(0.9); }
  50%      { opacity: 1;    transform: scale(1.15); }
}
@keyframes co-nebula-drift {
  0%   { transform: translate(0, 0)      rotate(0deg); }
  50%  { transform: translate(8px, -4px) rotate(1deg); }
  100% { transform: translate(0, 0)      rotate(0deg); }
}
@keyframes co-shooting-star {
  0%   { transform: translate(-10vw, -10vh) rotate(-45deg); opacity: 0; }
  10%  { opacity: 1; }
  50%  { transform: translate(50vw, 50vh)   rotate(-45deg); opacity: 1; }
  100% { transform: translate(110vw, 110vh) rotate(-45deg); opacity: 0; }
}

/* ocean */
@keyframes oc-wave-pulse {
  0%, 100% { transform: translateY(0)    scaleY(1); }
  50%      { transform: translateY(-4px) scaleY(1.04); }
}
@keyframes oc-bubble-rise {
  0%   { transform: translateY(100vh) scale(0.4); opacity: 0; }
  10%  { opacity: 0.6; }
  100% { transform: translateY(-10vh) scale(1.2); opacity: 0; }
}

/* cyber-neon */
@keyframes cn-glitch-flicker {
  0%, 100% { transform: translate(0, 0);    filter: none; }
  20%      { transform: translate(-2px, 1px); filter: hue-rotate(20deg); }
  40%      { transform: translate(1px, -1px); filter: hue-rotate(-15deg); }
  60%      { transform: translate(0, 0);     filter: none; }
  80%      { transform: translate(2px, 0);   filter: hue-rotate(10deg); }
}
@keyframes cn-data-stream {
  0%   { transform: translateY(0);     opacity: 0; }
  10%  { opacity: 0.7; }
  100% { transform: translateY(100vh); opacity: 0; }
}

/* royal-gold */
@keyframes rg-shine-sweep {
  0%   { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes rg-gold-rain {
  0%   { transform: translateY(-10vh) rotate(0deg);   opacity: 0; }
  10%  { opacity: 0.9; }
  100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
}

/* kids-pop */
@keyframes kp-bounce {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-8px) scale(1.04); }
}
@keyframes kp-sticker-burst {
  0%   { transform: scale(0) rotate(-20deg); opacity: 0; }
  60%  { transform: scale(1.2) rotate(10deg); opacity: 1; }
  100% { transform: scale(1)   rotate(0deg);  opacity: 1; }
}

/* matrix-green */
@keyframes mg-matrix-rain {
  0%   { transform: translateY(-100%); opacity: 0.9; }
  100% { transform: translateY(100vh); opacity: 0; }
}
@keyframes mg-typewriter {
  0%   { clip-path: inset(0 100% 0 0); }
  100% { clip-path: inset(0 0   0 0); }
}

/* cartoon-modern */
@keyframes cm-comic-pop {
  0%   { transform: scale(0.6) rotate(-8deg); opacity: 0; }
  60%  { transform: scale(1.15) rotate(4deg); opacity: 1; }
  100% { transform: scale(1)   rotate(0);     opacity: 1; }
}
@keyframes cm-squash {
  0%, 100% { transform: scale(1, 1); }
  50%      { transform: scale(1.08, 0.94); }
}

/* kids-cartoon */
@keyframes kc-wobble {
  0%, 100% { transform: rotate(-3deg); }
  50%      { transform: rotate(3deg); }
}
@keyframes kc-sparkle {
  0%, 100% { opacity: 0.3; transform: scale(0.8) rotate(0); }
  50%      { opacity: 1;   transform: scale(1.2) rotate(180deg); }
}

/* minecraft */
@keyframes mc-block-fall {
  0%   { transform: translateY(-100%) rotate(0); opacity: 0; }
  10%  { opacity: 1; }
  100% { transform: translateY(100vh) rotate(90deg); opacity: 0; }
}
@keyframes mc-pixel-dust {
  0%   { opacity: 0; transform: translate(0, 0); }
  50%  { opacity: 0.8; }
  100% { opacity: 0; transform: translate(20px, -30px); }
}

/* handoff */
@keyframes ho-scan-line {
  0%   { transform: translateY(-100%); opacity: 0.4; }
  100% { transform: translateY(100vh); opacity: 0; }
}
@keyframes ho-pulse {
  0%, 100% { box-shadow: inset 0 0 12px rgba(22,163,74,0.3); }
  50%      { box-shadow: inset 0 0 32px rgba(22,163,74,0.7); }
}

/* russia */
@keyframes ru-tricolor-sweep {
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
@keyframes ru-star-glow {
  0%, 100% { filter: drop-shadow(0 0 6px rgba(255,215,0,0.5)); }
  50%      { filter: drop-shadow(0 0 18px rgba(255,215,0,1)); }
}

/* labubu */
@keyframes la-heart-bounce {
  0%, 100% { transform: translateY(0) scale(1); }
  30%      { transform: translateY(-6px) scale(1.1); }
  60%      { transform: translateY(0) scale(1); }
}
@keyframes la-love-burst {
  0%   { transform: scale(0) rotate(-20deg); opacity: 0; }
  50%  { transform: scale(1.3) rotate(10deg); opacity: 1; }
  100% { transform: scale(1)   rotate(0);     opacity: 1; }
}

/* popit */
@keyframes po-bubble-pulse {
  0%, 100% { transform: scale(1);    box-shadow: 0 0 0 rgba(167,139,250,0.4); }
  50%      { transform: scale(1.06); box-shadow: 0 0 20px rgba(167,139,250,0.8); }
}
@keyframes po-bubble-pop {
  0%   { transform: scale(0.4); opacity: 0; }
  50%  { transform: scale(1.4); opacity: 1; }
  100% { transform: scale(1);   opacity: 1; }
}

/* ─────────────────────────────────────────────────────────────
   PER-THEME: q3 (light) / q4 (medium) / q5 (heavy)
   ───────────────────────────────────────────────────────────── */

/* ── modern-dark: scan-lines + tech-pulse ── */
.tv-theme-modern-dark[data-quality="3"] .tv-score-table,
.tv-theme-modern-dark[data-quality="4"] .tv-score-table,
.tv-theme-modern-dark[data-quality="5"] .tv-score-table {
  animation: md-tech-pulse calc(var(--fx-speed, 1) * 3s) ease-in-out infinite;
}
.tv-theme-modern-dark[data-quality="4"]::before,
.tv-theme-modern-dark[data-quality="5"]::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
  background: linear-gradient(180deg, transparent 0%, rgba(59,130,246,0.08) 50%, transparent 100%);
  background-size: 100% 200px;
  animation: md-scan-line calc(var(--fx-speed, 1) * 4s) linear infinite;
  opacity: var(--fx-intensity, 1);
}
.tv-theme-modern-dark[data-quality="5"] .tv-pin-deck {
  box-shadow: 0 0 30px rgba(59,130,246,0.35), inset 0 0 20px rgba(59,130,246,0.15);
}

/* ── classic-wood: warm pulse + amber glow ── */
.tv-theme-classic-wood[data-quality="3"] .tv-score-table,
.tv-theme-classic-wood[data-quality="4"] .tv-score-table,
.tv-theme-classic-wood[data-quality="5"] .tv-score-table {
  animation: cw-amber-glow calc(var(--fx-speed, 1) * 4s) ease-in-out infinite;
}
.tv-theme-classic-wood[data-quality="4"] header,
.tv-theme-classic-wood[data-quality="5"] header {
  animation: cw-wood-pulse calc(var(--fx-speed, 1) * 6s) ease-in-out infinite;
}
.tv-theme-classic-wood[data-quality="5"] .tv-row-current {
  box-shadow: inset 0 0 30px rgba(217,119,6,0.25);
}

/* ── neon-night: flicker + glow ── */
.tv-theme-neon-night[data-quality="3"] .tv-row-current,
.tv-theme-neon-night[data-quality="4"] .tv-row-current,
.tv-theme-neon-night[data-quality="5"] .tv-row-current {
  animation: nn-neon-flicker calc(var(--fx-speed, 1) * 3s) ease-in-out infinite;
}
.tv-theme-neon-night[data-quality="4"] .tv-score-table,
.tv-theme-neon-night[data-quality="5"] .tv-score-table {
  animation: nn-glow-pulse calc(var(--fx-speed, 1) * 3s) ease-in-out infinite;
}
.tv-theme-neon-night[data-quality="5"] .tv-pin-deck {
  filter: drop-shadow(0 0 12px rgba(0,240,255,0.6));
}

/* ── minimal-light: soft shadow / clean ── */
.tv-theme-minimal-light[data-quality="3"] .tv-score-table,
.tv-theme-minimal-light[data-quality="4"] .tv-score-table,
.tv-theme-minimal-light[data-quality="5"] .tv-score-table {
  animation: ml-clean-shadow calc(var(--fx-speed, 1) * 4s) ease-in-out infinite;
}
.tv-theme-minimal-light[data-quality="4"] .tv-row-current::before,
.tv-theme-minimal-light[data-quality="5"] .tv-row-current::before {
  content: ""; position: absolute; inset: -10px;
  border: 2px solid rgba(0,0,0,0.08); border-radius: 50%;
  animation: ml-soft-ripple calc(var(--fx-speed, 1) * 2.4s) ease-out infinite;
}

/* ── lego-classic: уже есть, добавим glow на q5 ── */
.tv-theme-lego-classic[data-quality="5"] header {
  animation: lego-glow 2.4s ease-in-out infinite !important;
}

/* ── pro-league: score-flip / bar-fill ── */
.tv-theme-pro-league[data-quality="3"] .tv-score-table,
.tv-theme-pro-league[data-quality="4"] .tv-score-table,
.tv-theme-pro-league[data-quality="5"] .tv-score-table {
  transform-origin: center;
}
.tv-theme-pro-league[data-quality="4"]:has(.tv-row-current) .tv-score-table,
.tv-theme-pro-league[data-quality="5"]:has(.tv-row-current) .tv-score-table {
  animation: pl-score-flip calc(var(--fx-speed, 1) * 1.2s) ease-out;
}
.tv-theme-pro-league[data-quality="5"] .tv-pin-deck {
  box-shadow: inset 0 0 20px rgba(255,255,255,0.06), 0 0 24px rgba(0,0,0,0.5);
}

/* ── cosmic: star-twinkle + nebula + shooting-star ── */
.tv-theme-cosmic[data-quality="3"]::before,
.tv-theme-cosmic[data-quality="4"]::before,
.tv-theme-cosmic[data-quality="5"]::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 0;
  background-image:
    radial-gradient(1px 1px at 15% 20%, #fff, transparent),
    radial-gradient(1px 1px at 42% 65%, #fff, transparent),
    radial-gradient(1.5px 1.5px at 68% 30%, #fff, transparent),
    radial-gradient(1px 1px at 88% 72%, #fff, transparent),
    radial-gradient(1px 1px at 25% 85%, #fff, transparent),
    radial-gradient(1.5px 1.5px at 55% 45%, #fff, transparent);
  animation: co-star-twinkle calc(var(--fx-speed, 1) * 3s) ease-in-out infinite;
}
.tv-theme-cosmic[data-quality="4"] .tv-score-table {
  animation: co-nebula-drift calc(var(--fx-speed, 1) * 8s) ease-in-out infinite;
}
.tv-theme-cosmic[data-quality="5"]::after {
  content: ""; position: absolute; top: 0; left: 0;
  width: 3px; height: 3px; background: #fff; border-radius: 50%;
  box-shadow: 0 0 20px 4px rgba(255,255,255,0.7);
  pointer-events: none; z-index: 2;
  animation: co-shooting-star calc(var(--fx-speed, 1) * 6s) ease-out infinite;
}

/* ── ocean: waves + bubbles ── */
.tv-theme-ocean[data-quality="3"] .tv-pin-deck,
.tv-theme-ocean[data-quality="4"] .tv-pin-deck,
.tv-theme-ocean[data-quality="5"] .tv-pin-deck {
  animation: oc-wave-pulse calc(var(--fx-speed, 1) * 3s) ease-in-out infinite;
}
.tv-theme-ocean[data-quality="4"]::before,
.tv-theme-ocean[data-quality="5"]::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
  background-image:
    radial-gradient(circle at 20% 95%, rgba(14,165,233,0.4) 8px, transparent 9px),
    radial-gradient(circle at 55% 98%, rgba(14,165,233,0.5) 6px, transparent 7px),
    radial-gradient(circle at 85% 96%, rgba(14,165,233,0.35) 10px, transparent 11px);
  background-size: 100% 100%;
  animation: oc-bubble-rise calc(var(--fx-speed, 1) * 5s) ease-out infinite;
}
.tv-theme-ocean[data-quality="5"] {
  box-shadow: inset 0 0 80px rgba(14,165,233,0.2);
}

/* ── cyber-neon: glitch ── */
.tv-theme-cyber-neon[data-quality="3"] .tv-row-current,
.tv-theme-cyber-neon[data-quality="4"] .tv-row-current,
.tv-theme-cyber-neon[data-quality="5"] .tv-row-current {
  animation: cn-glitch-flicker calc(var(--fx-speed, 1) * 3s) steps(8) infinite;
}
.tv-theme-cyber-neon[data-quality="4"]::before,
.tv-theme-cyber-neon[data-quality="5"]::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
  background: linear-gradient(180deg, transparent, rgba(34,211,238,0.25), transparent);
  background-size: 100% 60px;
  animation: cn-data-stream calc(var(--fx-speed, 1) * 4s) linear infinite;
}
.tv-theme-cyber-neon[data-quality="5"] .tv-score-table {
  text-shadow: 0 0 8px rgba(34,211,238,0.6), 0 0 20px rgba(244,114,182,0.4);
}

/* ── royal-gold: shine + gold-rain ── */
.tv-theme-royal-gold[data-quality="3"] header,
.tv-theme-royal-gold[data-quality="4"] header,
.tv-theme-royal-gold[data-quality="5"] header {
  background-size: 200% 100%;
  animation: rg-shine-sweep calc(var(--fx-speed, 1) * 4s) linear infinite;
}
.tv-theme-royal-gold[data-quality="4"]::before,
.tv-theme-royal-gold[data-quality="5"]::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
  background-image:
    radial-gradient(circle at 10% 5%, #fbbf24 3px, transparent 4px),
    radial-gradient(circle at 30% 15%, #fcd34d 2px, transparent 3px),
    radial-gradient(circle at 55% 10%, #fbbf24 3px, transparent 4px),
    radial-gradient(circle at 75% 20%, #fcd34d 2px, transparent 3px),
    radial-gradient(circle at 90% 8%, #fbbf24 3px, transparent 4px);
  background-size: 100% 100%;
  animation: rg-gold-rain calc(var(--fx-speed, 1) * 5s) linear infinite;
}
.tv-theme-royal-gold[data-quality="5"] .tv-score-table {
  box-shadow: 0 0 30px rgba(245,158,11,0.5), inset 0 0 20px rgba(245,158,11,0.2);
}

/* ── kids-pop: bounce + sticker-burst ── */
.tv-theme-kids-pop[data-quality="3"] .tv-pin-deck,
.tv-theme-kids-pop[data-quality="4"] .tv-pin-deck,
.tv-theme-kids-pop[data-quality="5"] .tv-pin-deck {
  animation: kp-bounce calc(var(--fx-speed, 1) * 2s) ease-in-out infinite;
}
.tv-theme-kids-pop[data-quality="4"] .tv-row-current,
.tv-theme-kids-pop[data-quality="5"] .tv-row-current {
  animation: kp-sticker-burst calc(var(--fx-speed, 1) * 0.8s) cubic-bezier(0.34, 1.56, 0.64, 1);
}
.tv-theme-kids-pop[data-quality="5"] .tv-score-table {
  box-shadow: 0 0 30px rgba(236,72,153,0.4), 0 0 60px rgba(59,130,246,0.25);
}

/* ── matrix-green: matrix-rain + typewriter ── */
.tv-theme-matrix-green[data-quality="3"] .tv-player-name,
.tv-theme-matrix-green[data-quality="4"] .tv-player-name,
.tv-theme-matrix-green[data-quality="5"] .tv-player-name {
  animation: mg-typewriter calc(var(--fx-speed, 1) * 2s) steps(20) infinite;
}
.tv-theme-matrix-green[data-quality="4"]::before,
.tv-theme-matrix-green[data-quality="5"]::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
  background: linear-gradient(180deg, rgba(34,197,94,0.05), rgba(34,197,94,0.15), transparent);
  background-size: 100% 100px;
  animation: mg-matrix-rain calc(var(--fx-speed, 1) * 4s) linear infinite;
}
.tv-theme-matrix-green[data-quality="5"] {
  text-shadow: 0 0 4px rgba(34,197,94,0.6);
}

/* ── cartoon-modern: comic-pop + squash ── */
.tv-theme-cartoon-modern[data-quality="3"] .tv-row-current,
.tv-theme-cartoon-modern[data-quality="4"] .tv-row-current,
.tv-theme-cartoon-modern[data-quality="5"] .tv-row-current {
  animation: cm-squash calc(var(--fx-speed, 1) * 1.6s) ease-in-out infinite;
}
.tv-theme-cartoon-modern[data-quality="4"] .tv-banner,
.tv-theme-cartoon-modern[data-quality="5"] .tv-banner {
  animation: cm-comic-pop calc(var(--fx-speed, 1) * 0.6s) cubic-bezier(0.34, 1.56, 0.64, 1);
}
.tv-theme-cartoon-modern[data-quality="5"] .tv-score-table {
  box-shadow: 6px 6px 0 rgba(0,0,0,0.6), 0 0 30px rgba(255,255,255,0.15);
}

/* ── kids-cartoon: wobble + sparkle ── */
.tv-theme-kids-cartoon[data-quality="3"] .tv-pin-deck,
.tv-theme-kids-cartoon[data-quality="4"] .tv-pin-deck,
.tv-theme-kids-cartoon[data-quality="5"] .tv-pin-deck {
  animation: kc-wobble calc(var(--fx-speed, 1) * 2.4s) ease-in-out infinite;
}
.tv-theme-kids-cartoon[data-quality="4"]::before,
.tv-theme-kids-cartoon[data-quality="5"]::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
  background-image:
    radial-gradient(circle at 15% 25%, #fde68a 4px, transparent 5px),
    radial-gradient(circle at 45% 60%, #f9a8d4 5px, transparent 6px),
    radial-gradient(circle at 75% 30%, #a7f3d0 4px, transparent 5px),
    radial-gradient(circle at 90% 75%, #fde68a 5px, transparent 6px);
  animation: kc-sparkle calc(var(--fx-speed, 1) * 2.8s) ease-in-out infinite;
}
.tv-theme-kids-cartoon[data-quality="5"] .tv-score-table {
  box-shadow: 0 0 40px rgba(253,224,71,0.5), 0 0 80px rgba(249,168,212,0.3);
}

/* ── minecraft: block-fall + pixel-dust ── */
.tv-theme-minecraft[data-quality="3"] .tv-row-current,
.tv-theme-minecraft[data-quality="4"] .tv-row-current,
.tv-theme-minecraft[data-quality="5"] .tv-row-current {
  animation: cm-squash calc(var(--fx-speed, 1) * 2s) steps(4) infinite;
}
.tv-theme-minecraft[data-quality="4"]::before,
.tv-theme-minecraft[data-quality="5"]::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
  background-image:
    radial-gradient(square 6px 6px at 20% 5%, #6b9e56, transparent),
    radial-gradient(square 4px 4px at 60% 10%, #8b6f47, transparent),
    radial-gradient(square 5px 5px at 85% 8%, #5d8a47, transparent);
  background-size: 100% 100%;
  animation: mc-block-fall calc(var(--fx-speed, 1) * 6s) linear infinite;
}
.tv-theme-minecraft[data-quality="5"] {
  image-rendering: pixelated;
  box-shadow: inset 0 0 60px rgba(0,0,0,0.4);
}

/* ── handoff: scan-line + pulse ── */
.tv-theme-handoff[data-quality="3"] .tv-score-table,
.tv-theme-handoff[data-quality="4"] .tv-score-table,
.tv-theme-handoff[data-quality="5"] .tv-score-table {
  animation: ho-pulse calc(var(--fx-speed, 1) * 3s) ease-in-out infinite;
}
.tv-theme-handoff[data-quality="4"]::before,
.tv-theme-handoff[data-quality="5"]::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
  background: linear-gradient(180deg, transparent, rgba(34,197,94,0.2), transparent);
  background-size: 100% 80px;
  animation: ho-scan-line calc(var(--fx-speed, 1) * 4s) linear infinite;
}
.tv-theme-handoff[data-quality="5"] {
  box-shadow: inset 0 0 60px rgba(22,163,74,0.15);
}

/* ── russia: tricolor-sweep + star-glow ── */
.tv-theme-russia[data-quality="3"] header,
.tv-theme-russia[data-quality="4"] header,
.tv-theme-russia[data-quality="5"] header {
  background-size: 200% 100%;
  animation: ru-tricolor-sweep calc(var(--fx-speed, 1) * 5s) linear infinite;
}
.tv-theme-russia[data-quality="4"] .tv-pin-deck,
.tv-theme-russia[data-quality="5"] .tv-pin-deck {
  animation: ru-star-glow calc(var(--fx-speed, 1) * 3s) ease-in-out infinite;
}
.tv-theme-russia[data-quality="5"] .tv-score-table {
  box-shadow: 0 0 30px rgba(213,43,30,0.4), 0 0 60px rgba(0,57,166,0.3);
}

/* ── labubu: heart-bounce + love-burst ── */
.tv-theme-labubu[data-quality="3"] .tv-pin-deck,
.tv-theme-labubu[data-quality="4"] .tv-pin-deck,
.tv-theme-labubu[data-quality="5"] .tv-pin-deck {
  animation: la-heart-bounce calc(var(--fx-speed, 1) * 2.2s) ease-in-out infinite;
}
.tv-theme-labubu[data-quality="4"] .tv-row-current,
.tv-theme-labubu[data-quality="5"] .tv-row-current {
  animation: la-love-burst calc(var(--fx-speed, 1) * 0.8s) cubic-bezier(0.34, 1.56, 0.64, 1);
}
.tv-theme-labubu[data-quality="5"] .tv-score-table {
  box-shadow: 0 0 30px rgba(249,168,212,0.5), 0 0 60px rgba(251,191,36,0.3);
}

/* ── popit: bubble-pulse + bubble-pop ── */
.tv-theme-popit[data-quality="3"] .tv-score-table,
.tv-theme-popit[data-quality="4"] .tv-score-table,
.tv-theme-popit[data-quality="5"] .tv-score-table {
  animation: po-bubble-pulse calc(var(--fx-speed, 1) * 2.6s) ease-in-out infinite;
}
.tv-theme-popit[data-quality="4"] .tv-row-current,
.tv-theme-popit[data-quality="5"] .tv-row-current {
  animation: po-bubble-pop calc(var(--fx-speed, 1) * 0.7s) cubic-bezier(0.34, 1.56, 0.64, 1);
}
.tv-theme-popit[data-quality="5"] {
  filter: saturate(1.2);
  box-shadow: inset 0 0 80px rgba(167,139,250,0.2);
}
'''


def apply_fx(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "v5.7.0: THEME QUALITY FX" in text:
        print("  = v5.7.0 уже применён")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + FX_CSS
    if not dry:
        _backup(rel)
        p.write_text(new_text, encoding="utf-8")
    print("  v +THEME QUALITY FX (19 тем × 5 уровней, 37 keyframes)")
    return 1, 0, 0


def main(dry):
    print("v5.7.0: THEME QUALITY FX")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Backup: {BACKUP_DIR}")
    print("=" * 72)
    check_themes()
    print("=" * 72)
    a, s, e = apply_fx(dry)
    print(f"\nItogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("\nПроверка:")
        print("  /admin → Equipment → Timers → Quality 1..5 → /tv/1")
        print("  На каждой теме — свои эффекты на q3/q4/q5")


if __name__ == "__main__":
    import sys
    main("--dry-run" in sys.argv)
