#!/usr/bin/env python3
"""v5.7.2: New Year — Дед Мороз, снег, подарки, мандарины."""
from __future__ import annotations
import re, shutil
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


DECOR_CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   v5.7.2: New Year DECOR
   Дед Мороз 🎅 · снег ❄ · подарки 🎁 · мандарины 🍊
   Гейтинг по качеству: q1 = off, q2 = static, q3 = light,
                        q4 = medium, q5 = heavy + celebration
   ═══════════════════════════════════════════════════════════════════ */

/* гарантируем контейнеры для декоративных элементов */
.tv-theme-new-year header { position: relative; }
.tv-theme-new-year .tv-pin-deck { position: relative; }
.tv-theme-new-year .tv-score-table { position: relative; }

/* ─────────────── Q2+: статичные Дед Мороз + мандарин ─────────────── */

.tv-theme-new-year[data-quality="2"] header::after,
.tv-theme-new-year[data-quality="3"] header::after,
.tv-theme-new-year[data-quality="4"] header::after,
.tv-theme-new-year[data-quality="5"] header::after {
  content: "🎅";
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 2.4rem;
  line-height: 1;
  filter: drop-shadow(0 0 12px rgba(251,191,36,0.55))
          drop-shadow(0 2px 4px rgba(0,0,0,0.5));
  z-index: 5;
  pointer-events: none;
  user-select: none;
}

/* мандарин в углу pin-deck */
.tv-theme-new-year[data-quality="2"] .tv-pin-deck::before,
.tv-theme-new-year[data-quality="3"] .tv-pin-deck::before,
.tv-theme-new-year[data-quality="4"] .tv-pin-deck::before,
.tv-theme-new-year[data-quality="5"] .tv-pin-deck::before {
  content: "🍊";
  position: absolute;
  bottom: 8px;
  left: 10px;
  font-size: 1.4rem;
  line-height: 1;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));
  z-index: 3;
  pointer-events: none;
  user-select: none;
}

/* подарок в другом углу pin-deck */
.tv-theme-new-year[data-quality="2"] .tv-pin-deck::after,
.tv-theme-new-year[data-quality="3"] .tv-pin-deck::after,
.tv-theme-new-year[data-quality="4"] .tv-pin-deck::after,
.tv-theme-new-year[data-quality="5"] .tv-pin-deck::after {
  content: "🎁";
  position: absolute;
  bottom: 8px;
  right: 10px;
  font-size: 1.4rem;
  line-height: 1;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));
  z-index: 3;
  pointer-events: none;
  user-select: none;
}

/* мандарин-ёлочная игрушка в правом верхнем углу таблицы */
.tv-theme-new-year[data-quality="3"] .tv-score-table::after,
.tv-theme-new-year[data-quality="4"] .tv-score-table::after,
.tv-theme-new-year[data-quality="5"] .tv-score-table::after {
  content: "🍊";
  position: absolute;
  top: 6px;
  right: 8px;
  font-size: 1rem;
  line-height: 1;
  opacity: 0.65;
  z-index: 2;
  pointer-events: none;
  user-select: none;
}

/* ─────────────── Q3+: покачивание Деда Мороза и мандарина ─────────────── */

.tv-theme-new-year[data-quality="3"] header::after,
.tv-theme-new-year[data-quality="4"] header::after,
.tv-theme-new-year[data-quality="5"] header::after {
  animation: ny-santa-bob calc(var(--fx-speed, 1) * 3s) ease-in-out infinite;
}
.tv-theme-new-year[data-quality="3"] .tv-pin-deck::before,
.tv-theme-new-year[data-quality="4"] .tv-pin-deck::before,
.tv-theme-new-year[data-quality="5"] .tv-pin-deck::before {
  animation: ny-mandarin-sway calc(var(--fx-speed, 1) * 2.6s) ease-in-out infinite;
}
.tv-theme-new-year[data-quality="3"] .tv-pin-deck::after,
.tv-theme-new-year[data-quality="4"] .tv-pin-deck::after,
.tv-theme-new-year[data-quality="5"] .tv-pin-deck::after {
  animation: ny-gift-bounce calc(var(--fx-speed, 1) * 2.2s) ease-in-out infinite;
}

/* ─────────────── Q4+: усиленный снегопад + emoji-снежинки ─────────────── */

.tv-theme-new-year[data-quality="4"]::after,
.tv-theme-new-year[data-quality="5"]::after {
  background-image:
    radial-gradient(circle 4px at 8%  0%,   #fff, transparent 5px),
    radial-gradient(circle 3px at 18% 0%,   #e2e8f0, transparent 4px),
    radial-gradient(circle 5px at 28% 0%,   #fff, transparent 6px),
    radial-gradient(circle 3px at 38% 0%,   #7dd3fc, transparent 4px),
    radial-gradient(circle 4px at 48% 0%,   #fff, transparent 5px),
    radial-gradient(circle 3px at 58% 0%,   #e2e8f0, transparent 4px),
    radial-gradient(circle 5px at 68% 0%,   #fff, transparent 6px),
    radial-gradient(circle 3px at 78% 0%,   #7dd3fc, transparent 4px),
    radial-gradient(circle 4px at 88% 0%,   #fff, transparent 5px),
    radial-gradient(circle 3px at 96% 0%,   #e2e8f0, transparent 4px);
  animation-duration: calc(var(--fx-speed, 1) * 9s);
}

/* ёлочные игрушки-мандарины падают (доп. слой) */
.tv-theme-new-year[data-quality="4"] .tv-score-table::before,
.tv-theme-new-year[data-quality="5"] .tv-score-table::before {
  content: "🍊  🎁  🍊";
  position: absolute;
  top: -24px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 1rem;
  letter-spacing: 12px;
  opacity: 0.7;
  pointer-events: none;
  z-index: 3;
  animation: ny-tree-toys-float calc(var(--fx-speed, 1) * 4s) ease-in-out infinite;
}

/* ─────────────── Q5: празднование на STRIKE/BONUS ─────────────── */

/* Дед Мороз ликует на STRIKE */
.tv-theme-new-year[data-quality="5"]:has(.tv-banner-STRIKE) header::after,
.tv-theme-new-year[data-quality="5"]:has(.tv-ball-bonus) header::after {
  content: "🎅";
  animation: ny-santa-celebrate 1.2s ease-in-out infinite;
  font-size: 2.8rem;
  filter: drop-shadow(0 0 20px rgba(251,191,36,0.8))
          drop-shadow(0 0 40px rgba(239,68,68,0.4));
}

/* мандарин-фейерверк на BONUS */
.tv-theme-new-year[data-quality="5"]:has(.tv-ball-bonus) .tv-pin-deck::before {
  content: "🍊🍊🍊";
  animation: ny-mandarin-burst 1.2s ease-out;
  letter-spacing: 4px;
  font-size: 1.2rem;
}
.tv-theme-new-year[data-quality="5"]:has(.tv-ball-bonus) .tv-pin-deck::after {
  content: "🎁🎁🎁";
  animation: ny-gift-burst 1.2s ease-out;
  letter-spacing: 4px;
  font-size: 1.2rem;
}

/* снежинки-эмодзи на BONUS */
.tv-theme-new-year[data-quality="5"]:has(.tv-ball-bonus) .tv-score-table::before {
  content: "❄  🎁  ❄  🍊  ❄  🎅  ❄  🍊  ❄  🎁  ❄";
  font-size: 1.1rem;
  letter-spacing: 8px;
  top: -20px;
  animation: ny-confetti-row 2s ease-out;
  opacity: 1;
}

/* тень-pulse на таблице при праздновании */
.tv-theme-new-year[data-quality="5"]:has(.tv-banner-STRIKE) .tv-score-table,
.tv-theme-new-year[data-quality="5"]:has(.tv-ball-bonus) .tv-score-table {
  box-shadow: 0 8px 32px rgba(0,0,0,0.5),
              0 0 60px rgba(251,191,36,0.55),
              0 0 100px rgba(239,68,68,0.35) !important;
}

/* ─────────────── KEYFRAMES ─────────────── */

@keyframes ny-santa-bob {
  0%, 100% { transform: translateY(-50%) rotate(-4deg); }
  50%      { transform: translateY(calc(-50% - 4px)) rotate(4deg); }
}

@keyframes ny-santa-celebrate {
  0%, 100% { transform: translateY(-50%) scale(1);    }
  30%      { transform: translateY(-60%) scale(1.2) rotate(-12deg); }
  60%      { transform: translateY(-45%) scale(0.95) rotate(10deg); }
}

@keyframes ny-mandarin-sway {
  0%, 100% { transform: rotate(-6deg); }
  50%      { transform: rotate(6deg);  }
}

@keyframes ny-gift-bounce {
  0%, 100% { transform: translateY(0) scale(1, 1); }
  50%      { transform: translateY(-3px) scale(1.05, 0.95); }
}

@keyframes ny-tree-toys-float {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50%      { transform: translateX(-50%) translateY(-4px); }
}

@keyframes ny-mandarin-burst {
  0%   { transform: translate(-8px, 8px)  scale(0.4); opacity: 0; }
  40%  { transform: translate(-8px, -12px) scale(1.3); opacity: 1; }
  100% { transform: translate(-8px, 8px)  scale(1);   opacity: 0.8; }
}

@keyframes ny-gift-burst {
  0%   { transform: translate(8px, 8px)   scale(0.4) rotate(-20deg); opacity: 0; }
  40%  { transform: translate(8px, -14px) scale(1.3) rotate(10deg);  opacity: 1; }
  100% { transform: translate(8px, 8px)   scale(1)   rotate(0deg);   opacity: 0.8; }
}

@keyframes ny-confetti-row {
  0%   { opacity: 0; transform: translateX(-50%) translateY(30px) scale(0.5); }
  40%  { opacity: 1; transform: translateX(-50%) translateY(-8px) scale(1.1); }
  100% { opacity: 0.7; transform: translateX(-50%) translateY(0) scale(1); }
}

/* ─────────────── prefers-reduced-motion ─────────────── */
@media (prefers-reduced-motion: reduce) {
  .tv-theme-new-year header::after,
  .tv-theme-new-year .tv-pin-deck::before,
  .tv-theme-new-year .tv-pin-deck::after,
  .tv-theme-new-year .tv-score-table::before,
  .tv-theme-new-year .tv-score-table::after,
  .tv-theme-new-year::after {
    animation: none !important;
  }
}
'''


def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    if "v5.7.2: New Year DECOR" in text:
        print("  = v5.7.2 уже применён")
        return 0, 1, 0

    if ".tv-theme-new-year" not in text:
        print("  ! темы new-year нет в CSS — сначала запусти apply_new_year_theme.py")
        return 0, 0, 1

    new_text = text.rstrip() + "\n" + DECOR_CSS
    if not dry:
        _backup(rel)
        p.write_text(new_text, encoding="utf-8")
    print("  v +New Year DECOR (Дед Мороз, снег, подарки, мандарины)")
    return 1, 0, 0


def bump_version(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.7.2"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.7.2"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.7.2'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.7.2")
            applied += 1
    return (1 if applied else 0), 0, 0


def main(dry):
    print("v5.7.2: New Year — Дед Мороз, снег, подарки, мандарины")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = patch_css(dry)
    ta = a; ts = s; te = e
    print("\n> versions → 5.7.2")
    a2, s2, e2 = bump_version(dry)
    ta += a2; ts += s2; te += e2
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("\nПроверка:")
        print("  /admin → Equipment → Lane Theme → New Year")
        print("  /admin → Equipment → Timers → Quality:")
        print("    q1 = чистый midnight (без Деда Мороза, без мандаринов)")
        print("    q2 = 🎅 + 🍊 + 🎁 статично")
        print("    q3 = 🎅 покачивается, 🍊 качается, 🎁 подпрыгивает")
        print("    q4 = + плотный снегопад + 🍊🎁🍊 над таблицей")
        print("    q5 = + 🎅 ликует на STRIKE/BONUS, мандарин-фейерверк")


if __name__ == "__main__":
    import sys
    main("--dry-run" in sys.argv)
