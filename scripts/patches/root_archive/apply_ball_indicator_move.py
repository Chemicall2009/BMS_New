#!/usr/bin/env python3
"""v5.6.1-fix: Ball Indicator в нижнем футере рядом с кеглями."""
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

MOVE_CSS = '''

/* ═══════════════════════════════════════════════════════════════════
   v5.6.1-fix: Ball Indicator в НИЖНЕМ ФУТЕРЕ (рядом с кеглями)
   Позиция настраивается через переменную --ball-indicator-bottom
   ═══════════════════════════════════════════════════════════════════ */
:root {
  /* расстояние от низа экрана до индикатора — подгони под свой layout */
  --ball-indicator-bottom: 150px;
}

.tv-ball-indicator {
  top: auto !important;
  bottom: var(--ball-indicator-bottom, 150px) !important;
  left: 50% !important;
  transform: translateX(-50%) !important;
  padding: 8px 22px;
  font-size: 0.95rem;
  gap: 12px;
  z-index: 60;
}
.tv-ball-indicator .tv-ball-emoji { font-size: 1.5em; }
.tv-ball-indicator.tv-ball-bonus { font-size: 1.05rem; }

/* slide-in снизу (переопределяет исходный ball-slide-in) */
@keyframes ball-slide-in-bottom {
  from { opacity: 0; transform: translateX(-50%) translateY(12px) scale(0.9); }
  to   { opacity: 1; transform: translateX(-50%) translateY(0)     scale(1); }
}

.tv-ball-indicator.tv-ball-1,
.tv-ball-indicator.tv-ball-2 {
  animation: ball-slide-in-bottom 0.4s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
.tv-ball-indicator.tv-ball-bonus {
  animation: ball-slide-in-bottom 0.4s ease-out,
             ball-bonus-shift 2.4s linear infinite,
             ball-bonus-pulse 1.1s ease-in-out infinite !important;
}

/* kids-wiggle с правильным transform (нет горизонтального сдвига) */
@keyframes ball-kids-wiggle-bottom {
  0%, 100% { transform: translateX(-50%) rotate(-2deg); }
  50%      { transform: translateX(-50%) rotate(2deg); }
}
.tv-theme-kids-pop .tv-ball-indicator.tv-ball-bonus {
  animation: ball-slide-in-bottom 0.4s ease-out,
             ball-bonus-pulse 0.8s ease-in-out infinite,
             ball-kids-wiggle-bottom 2s ease-in-out infinite !important;
}
.tv-theme-kids-cartoon .tv-ball-indicator.tv-ball-bonus {
  animation: ball-slide-in-bottom 0.4s ease-out,
             ball-bonus-pulse 0.7s ease-in-out infinite,
             ball-kids-wiggle-bottom 1.6s ease-in-out infinite !important;
}
.tv-theme-labubu .tv-ball-indicator.tv-ball-bonus {
  animation: ball-slide-in-bottom 0.4s ease-out,
             ball-bonus-pulse 0.85s ease-in-out infinite,
             ball-kids-wiggle-bottom 2.2s ease-in-out infinite !important;
}

/* mobile / планшет — ниже и меньше */
@media (max-width: 1024px) {
  :root { --ball-indicator-bottom: 110px; }
  .tv-ball-indicator { padding: 6px 16px; font-size: 0.85rem; }
  .tv-ball-indicator.tv-ball-bonus { font-size: 0.95rem; }
}
'''


def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "v5.6.1-fix: Ball Indicator в НИЖНЕМ ФУТЕРЕ" in text:
        print(f"  = CSS override уже есть")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + MOVE_CSS
    if not dry:
        _backup(rel); p.write_text(new_text, encoding="utf-8")
    print(f"  {'~' if dry else 'v'} +CSS override (bottom позиция) в {rel}")
    return 1, 0, 0


def main(dry):
    print("v5.6.1-fix: Ball Indicator → нижний футер")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = patch_css(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW в браузере + Ctrl+Shift+R")
        print("\nЕсли индикатор перекрывает кегли/тикер — подкрути в src/tv-extra.css:")
        print("  --ball-indicator-bottom: 150px;   → например 180px, 200px, 120px")


if __name__ == "__main__":
    import sys
    main("--dry-run" in sys.argv)
