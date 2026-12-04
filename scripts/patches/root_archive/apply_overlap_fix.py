#!/usr/bin/env python3
"""v5.7.3: UI/UX overlap fix — safety layer, santa position, score-table clipping."""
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


FIX_CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   v5.7.3: OVERLAP & SAFETY FIX
   P0: 🎅 не перекрывает BallIndicator
   P1: score-table игрушки не обрезаются
   P2: все декоративные псевдоэлементы — pointer-events: none
   ═══════════════════════════════════════════════════════════════════ */

/* ─── P0: SANTA → левый угол, за контентом header ─── */
.tv-theme-new-year[data-quality="2"] header::after,
.tv-theme-new-year[data-quality="3"] header::after,
.tv-theme-new-year[data-quality="4"] header::after,
.tv-theme-new-year[data-quality="5"] header::after {
  left: 12px !important;
  right: auto !important;
  top: 50% !important;
  transform: translateY(-50%) !important;
  z-index: 1 !important;
}
.tv-theme-new-year[data-quality="5"]:has(.tv-banner-STRIKE) header::after,
.tv-theme-new-year[data-quality="5"]:has(.tv-ball-bonus) header::after {
  left: 12px !important;
  right: auto !important;
}
/* при праздновании scale-анимация меняет transform — переопределим */
.tv-theme-new-year[data-quality="5"]:has(.tv-banner-STRIKE) header::after {
  animation: ny-santa-celebrate-left 1.2s ease-in-out infinite !important;
}
.tv-theme-new-year[data-quality="5"]:has(.tv-ball-bonus) header::after {
  animation: ny-santa-celebrate-left 1.2s ease-in-out infinite !important;
}
@keyframes ny-santa-celebrate-left {
  0%, 100% { transform: translateY(-50%) scale(1); }
  30%      { transform: translateY(calc(-50% - 4px)) scale(1.2) rotate(-12deg); }
  60%      { transform: translateY(-50%) scale(0.95) rotate(10deg); }
}

/* ─── P0: header children above santa ─── */
.tv-theme-new-year header > * {
  position: relative;
  z-index: 2;
}
.tv-theme-new-year header::before { z-index: 0 !important; }

/* ─── P0: BallIndicator — выше santa, ничего не перекрывает ─── */
.tv-theme-new-year .tv-ball-indicator {
  position: relative !important;
  z-index: 5 !important;
}

/* ─── P1: score-table decorations — не выше header, в пределах карточки ─── */
.tv-theme-new-year[data-quality="4"] .tv-score-table,
.tv-theme-new-year[data-quality="5"] .tv-score-table {
  overflow: visible !important;
}
.tv-theme-new-year[data-quality="4"] .tv-score-table::before,
.tv-theme-new-year[data-quality="5"] .tv-score-table::before {
  top: -14px !important;
  z-index: 0 !important;
  opacity: 0.55 !important;
}
.tv-theme-new-year[data-quality="3"] .tv-score-table::after,
.tv-theme-new-year[data-quality="4"] .tv-score-table::after,
.tv-theme-new-year[data-quality="5"] .tv-score-table::after {
  z-index: 0 !important;
  opacity: 0.45 !important;
  top: 4px !important;
  right: 6px !important;
}

/* ─── P1: pin-deck — decorations внутри, не вылезают ─── */
.tv-theme-new-year .tv-pin-deck {
  overflow: hidden;
  position: relative;
}
.tv-theme-new-year .tv-pin-deck::before,
.tv-theme-new-year .tv-pin-deck::after {
  z-index: 1 !important;
}

/* ─── P2: все декоративные pseudo — pointer-events: none ─── */
.tv-theme-new-year::before,
.tv-theme-new-year::after,
.tv-theme-new-year *::before,
.tv-theme-new-year *::after {
  pointer-events: none !important;
  user-select: none !important;
}

/* ─── P2: снег и звёзды — под контентом ─── */
.tv-theme-new-year[data-quality="2"]::before,
.tv-theme-new-year[data-quality="3"]::before,
.tv-theme-new-year[data-quality="4"]::before,
.tv-theme-new-year[data-quality="5"]::before { z-index: 0 !important; }
.tv-theme-new-year[data-quality="4"]::after,
.tv-theme-new-year[data-quality="5"]::after { z-index: 1 !important; }

/* ─── P2: BallIndicator — fix legacy z-index if still present ─── */
.tv-ball-indicator { position: static !important; z-index: auto !important; }

/* ─── GLOBAL: header content above decorations ─── */
.tv-theme-new-year header,
.tv-theme-new-year main {
  position: relative;
  isolation: isolate;
}

/* ─── DEBUG overlay (по ?debug-overlaps=1) ─── */
body.tv-debug-overlaps .tv-theme-new-year [style*="position: absolute"],
body.tv-debug-overlaps .tv-theme-new-year::before,
body.tv-debug-overlaps .tv-theme-new-year::after,
body.tv-debug-overlaps .tv-theme-new-year header::before,
body.tv-debug-overlaps .tv-theme-new-year header::after,
body.tv-debug-overlaps .tv-theme-new-year .tv-pin-deck::before,
body.tv-debug-overlaps .tv-theme-new-year .tv-pin-deck::after,
body.tv-debug-overlaps .tv-theme-new-year .tv-score-table::before,
body.tv-debug-overlaps .tv-theme-new-year .tv-score-table::after {
  outline: 2px dashed red !important;
  background: rgba(255, 0, 0, 0.08) !important;
  box-shadow: 0 0 0 2px rgba(255, 0, 0, 0.3) inset !important;
}

/* ─── prefers-reduced-motion ─── */
@media (prefers-reduced-motion: reduce) {
  .tv-theme-new-year *,
  .tv-theme-new-year::before,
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
    if "v5.7.3: OVERLAP & SAFETY FIX" in text:
        print("  = v5.7.3 уже применён")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + FIX_CSS
    if not dry:
        _backup(rel)
        p.write_text(new_text, encoding="utf-8")
    print("  v +overlap & safety fix (v5.7.3)")
    return 1, 0, 0


def bump_version(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.7.3"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.7.3"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.7.3'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.7.3")
            applied += 1
    return (1 if applied else 0), 0, 0


def main(dry):
    print("v5.7.3: OVERLAP & SAFETY FIX")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    print("\n> tv-extra.css: overlap fix")
    a, s, e = patch_css(dry)
    print("\n> versions → 5.7.3")
    a2, s2, e2 = bump_version(dry)
    ta, ts, te = a + a2, s + s2, e + e2
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("\nПроверка:")
        print("  /tv/1 → тема New Year, quality 4 или 5")
        print("  🎅 теперь СЛЕВА (не наезжает на BallIndicator справа)")
        print("\nDebug overlay (проверить наложения):")
        print("  /tv/1?debug-overlaps=1 → в DevTools → Console:")
        print("    document.body.classList.add('tv-debug-overlaps')")
        print("  Все absolute/pseudo элементы обведены красным")


if __name__ == "__main__":
    import sys
    main("--dry-run" in sys.argv)
