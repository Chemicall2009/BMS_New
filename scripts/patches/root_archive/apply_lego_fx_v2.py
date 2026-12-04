#!/usr/bin/env python3
"""v5.6.3-fx-v2: качественный gating — data-quality + tv-q{N} класс на главный div + same-element CSS."""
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


def patch_tvpanel(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # 1. tv-q класс в cn()
    if "tv-q${" not in text:
        old = "`tv-theme-${activeThemeId}`"
        if old in text:
            text = text.replace(
                old,
                "`tv-theme-${activeThemeId}`, `tv-q${(settings?.tvSettings?.quality ?? 3)}`",
                1
            )
            applied += 1
            print("  v +`tv-q${quality}` в cn()")
        else:
            print("  ! не нашли `tv-theme-${activeThemeId}`")
    else:
        print("  = tv-q класс уже есть")

    # 2. data-quality attribute — вставить перед > после className
    if "data-quality=" not in text:
        tvq_pos = text.find("tv-q${")
        if tvq_pos > 0:
            cls_start = text.rfind("className={", 0, tvq_pos)
            if cls_start > 0:
                depth = 0
                i = cls_start + len("className={") - 1
                while i < len(text):
                    if text[i] == "{":
                        depth += 1
                    elif text[i] == "}":
                        depth -= 1
                        if depth == 0:
                            break
                    i += 1
                cls_end = i + 1
                gt_pos = text.find(">", cls_end)
                if gt_pos > 0:
                    text = text[:gt_pos] + ' data-quality={settings?.tvSettings?.quality ?? 3}' + text[gt_pos:]
                    applied += 1
                    print("  v +data-quality={quality}")
                else:
                    print("  ! не нашли > после className")
            else:
                print("  ! не нашли className={ перед tv-q")
        else:
            print("  ! не нашли tv-q${ для поиска >")
    else:
        print("  = data-quality уже есть")

    if applied > 0 and not dry:
        _backup(rel)
        p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0


SAME_ELEM_CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   v5.6.3-fx-v2: same-element quality gating для LEGO Classic
   [data-quality="N"] на корневом div темы
   ═══════════════════════════════════════════════════════════════════ */

/* ─── Q1: минимум ─── */
.tv-theme-lego-classic[data-quality="1"]::before,
.tv-theme-lego-classic[data-quality="1"]::after,
.tv-theme-lego-classic[data-quality="1"] .tv-score-table::before {
  display: none !important;
}
.tv-theme-lego-classic[data-quality="1"] .tv-ball-indicator { animation: none !important; }

/* ─── Q2: studs static ─── */
.tv-theme-lego-classic[data-quality="2"]::before,
.tv-theme-lego-classic[data-quality="2"]::after {
  animation: none !important;
}

/* ─── Q3: studs pulse + hover ─── */
.tv-theme-lego-classic[data-quality="3"]::before,
.tv-theme-lego-classic[data-quality="4"]::before,
.tv-theme-lego-classic[data-quality="5"]::before {
  animation: lego-stud-pulse 3s ease-in-out infinite !important;
}
.tv-theme-lego-classic[data-quality="3"] .tv-score-table,
.tv-theme-lego-classic[data-quality="4"] .tv-score-table,
.tv-theme-lego-classic[data-quality="5"] .tv-score-table {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.tv-theme-lego-classic[data-quality="3"] .tv-score-table:hover,
.tv-theme-lego-classic[data-quality="4"] .tv-score-table:hover,
.tv-theme-lego-classic[data-quality="5"] .tv-score-table:hover {
  transform: translate(-1px, -1px);
  box-shadow: 8px 8px 0 var(--lego-black, #1A1A1A), 0 12px 32px rgba(0,0,0,0.15);
}
.tv-theme-lego-classic[data-quality="3"] .tv-pin-deck > *,
.tv-theme-lego-classic[data-quality="4"] .tv-pin-deck > *,
.tv-theme-lego-classic[data-quality="5"] .tv-pin-deck > * {
  transition: transform 0.15s ease, filter 0.15s ease;
}
.tv-theme-lego-classic[data-quality="3"] .tv-pin-deck > *:hover,
.tv-theme-lego-classic[data-quality="4"] .tv-pin-deck > *:hover,
.tv-theme-lego-classic[data-quality="5"] .tv-pin-deck > *:hover {
  transform: translateY(-2px) scale(1.04);
  filter: drop-shadow(0 0 8px rgba(255,213,0,0.8));
}

/* ─── Q4: brick-fall, shake, build-in ─── */
.tv-theme-lego-classic[data-quality="4"] .tv-banner-STRIKE,
.tv-theme-lego-classic[data-quality="4"] .tv-banner-TURKEY,
.tv-theme-lego-classic[data-quality="5"] .tv-banner-STRIKE,
.tv-theme-lego-classic[data-quality="5"] .tv-banner-TURKEY {
  animation: lego-build-in 0.55s cubic-bezier(0.34, 1.56, 0.64, 1),
             lego-shake 0.6s ease-in-out 0.55s;
}
.tv-theme-lego-classic[data-quality="4"] .tv-banner-SPARE,
.tv-theme-lego-classic[data-quality="4"] .tv-banner-FOUL,
.tv-theme-lego-classic[data-quality="5"] .tv-banner-SPARE,
.tv-theme-lego-classic[data-quality="5"] .tv-banner-FOUL {
  animation: lego-build-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.tv-theme-lego-classic[data-quality="4"]::after,
.tv-theme-lego-classic[data-quality="5"]::after {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none; z-index: 2;
  background-image:
    radial-gradient(circle at 15% 20%, #E3000B 6px, transparent 7px),
    radial-gradient(circle at 42% 65%, #FFD500 7px, transparent 8px),
    radial-gradient(circle at 68% 30%, #0057A8 6px, transparent 7px),
    radial-gradient(circle at 88% 72%, #00852B 7px, transparent 8px),
    radial-gradient(circle at 25% 85%, #FFD500 5px, transparent 6px);
  background-size: 100% 100%;
  background-repeat: no-repeat;
  opacity: 0;
}
.tv-theme-lego-classic[data-quality="4"]:has(.tv-banner-STRIKE)::after,
.tv-theme-lego-classic[data-quality="4"]:has(.tv-ball-bonus)::after,
.tv-theme-lego-classic[data-quality="5"]:has(.tv-banner-STRIKE)::after,
.tv-theme-lego-classic[data-quality="5"]:has(.tv-ball-bonus)::after {
  opacity: 1;
  animation: lego-brick-fall 2.4s linear;
}
.tv-theme-lego-classic[data-quality="4"] .tv-score-table { transform-origin: center; }
.tv-theme-lego-classic[data-quality="4"]:has(.tv-row-current) .tv-score-table,
.tv-theme-lego-classic[data-quality="5"]:has(.tv-row-current) .tv-score-table {
  animation: lego-table-flip 0.8s ease-out;
}

/* ─── Q5: confetti + glow + bounce ─── */
.tv-theme-lego-classic[data-quality="5"] header {
  animation: lego-glow 2.4s ease-in-out infinite !important;
}
.tv-theme-lego-classic[data-quality="5"]:has(.tv-ball-bonus)::before {
  animation: lego-confetti-fall 3.2s linear infinite,
             lego-stud-pulse 3s ease-in-out infinite !important;
}
.tv-theme-lego-classic[data-quality="5"]:has(.tv-ball-bonus)::after {
  background-image:
    radial-gradient(circle at 10% 20%, #E3000B 8px, transparent 9px),
    radial-gradient(circle at 30% 50%, #FFD500 9px, transparent 10px),
    radial-gradient(circle at 55% 25%, #0057A8 8px, transparent 9px),
    radial-gradient(circle at 75% 70%, #00852B 9px, transparent 10px),
    radial-gradient(circle at 90% 40%, #FFD500 7px, transparent 8px),
    radial-gradient(circle at 20% 80%, #0057A8 6px, transparent 7px),
    radial-gradient(circle at 50% 90%, #E3000B 7px, transparent 8px);
  animation-duration: 3.8s;
}
.tv-theme-lego-classic[data-quality="5"] .tv-ball-indicator.tv-ball-bonus {
  animation: ball-bonus-pulse 1.1s ease-in-out infinite,
             lego-brick-bounce 0.9s ease-in-out infinite !important;
}
.tv-theme-lego-classic[data-quality="5"] .tv-score-table {
  box-shadow: 6px 6px 0 var(--lego-black, #1A1A1A),
              0 0 30px rgba(255,213,0,0.25),
              0 8px 24px rgba(0,0,0,0.12) !important;
}
'''


def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "v5.6.3-fx-v2: same-element quality gating" in text:
        print("  = same-element CSS уже есть")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + SAME_ELEM_CSS
    if not dry:
        _backup(rel)
        p.write_text(new_text, encoding="utf-8")
    print("  v +same-element CSS (data-quality)")
    return 1, 0, 0


def main(dry):
    print("v5.6.3-fx-v2: data-quality + tv-q{N} + same-element CSS")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("TvPanel.tsx: +tv-q{N} +data-quality",  patch_tvpanel),
        ("tv-extra.css: same-element rules",     patch_css),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {s} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("\nПроверка:")
        print("  /admin → Equipment → Timers → Quality 1..5 → /tv/1")


if __name__ == "__main__":
    import sys
    main("--dry-run" in sys.argv)
