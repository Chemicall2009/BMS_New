#!/usr/bin/env python3
"""v5.6.1-tune: Ball Indicator — ниже и левее (не перекрывает надписи)."""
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

TUNE_CSS = '''

/* ═══════════════════════════════════════════════════════════════════
   v5.6.1-tune: Ball Indicator — НИЖЕ и ЛЕВЕЕ
   Подстройка: --ball-bottom (от низа), --ball-left (от левого края)
   ═══════════════════════════════════════════════════════════════════ */
:root {
  --ball-bottom: 64px;     /* ниже: 64px от низа экрана (было 150px) */
  --ball-left: 48px;       /* левее: 48px от левого края (было центр) */
}

.tv-ball-indicator {
  top: auto !important;
  bottom: var(--ball-bottom, 64px) !important;
  left: var(--ball-left, 48px) !important;
  right: auto !important;
  transform: none !important;
  padding: 8px 20px;
  font-size: 0.92rem;
  gap: 10px;
  z-index: 65;
  border-radius: 999px;
  box-shadow: var(--ball-glow, 0 6px 20px rgba(0, 0, 0, 0.5)),
              0 2px 6px rgba(0, 0, 0, 0.35);
}
.tv-ball-indicator .tv-ball-emoji { font-size: 1.4em; }
.tv-ball-indicator.tv-ball-bonus { font-size: 1rem; }

/* slide-in слева-снизу (без translateX, чтобы не дёргалось) */
@keyframes ball-slide-in-corner {
  from { opacity: 0; transform: translate(-8px, 12px) scale(0.9); }
  to   { opacity: 1; transform: translate(0, 0)       scale(1); }
}

.tv-ball-indicator.tv-ball-1,
.tv-ball-indicator.tv-ball-2 {
  animation: ball-slide-in-corner 0.4s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
.tv-ball-indicator.tv-ball-bonus {
  animation: ball-slide-in-corner 0.4s ease-out,
             ball-bonus-shift 2.4s linear infinite,
             ball-bonus-pulse 1.1s ease-in-out infinite !important;
}

/* wiggle для kids-тем — без горизонтального сдвига */
@keyframes ball-wiggle-corner {
  0%, 100% { transform: rotate(-2deg); }
  50%      { transform: rotate(2deg); }
}
.tv-theme-kids-pop .tv-ball-indicator.tv-ball-bonus {
  animation: ball-slide-in-corner 0.4s ease-out,
             ball-bonus-pulse 0.8s ease-in-out infinite,
             ball-wiggle-corner 2s ease-in-out infinite !important;
}
.tv-theme-kids-cartoon .tv-ball-indicator.tv-ball-bonus {
  animation: ball-slide-in-corner 0.4s ease-out,
             ball-bonus-pulse 0.7s ease-in-out infinite,
             ball-wiggle-corner 1.6s ease-in-out infinite !important;
}
.tv-theme-labubu .tv-ball-indicator.tv-ball-bonus {
  animation: ball-slide-in-corner 0.4s ease-out,
             ball-bonus-pulse 0.85s ease-in-out infinite,
             ball-wiggle-corner 2.2s ease-in-out infinite !important;
}

/* mobile / планшет */
@media (max-width: 1024px) {
  :root { --ball-bottom: 48px; --ball-left: 24px; }
  .tv-ball-indicator { padding: 6px 14px; font-size: 0.8rem; gap: 8px; }
  .tv-ball-indicator.tv-ball-bonus { font-size: 0.88rem; }
}
'''


def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    # Удалить предыдущий v5.6.1-fix блок (если есть), чтобы не конфликтовал
    # Ищем от маркера "v5.6.1-fix" до конца файла — но аккуратно, до медиа-запроса
    pattern = re.compile(
        r'\n/\* ═+\n   v5\.6\.1-fix: Ball Indicator в НИЖНЕМ ФУТЕРЕ[\s\S]*?(?=\n/\* ═+|\Z)',
        re.MULTILINE
    )
    text_clean = pattern.sub('', text)

    if "v5.6.1-tune: Ball Indicator" in text_clean:
        print(f"  = tune CSS уже есть")
        return 0, 1, 0

    new_text = text_clean.rstrip() + "\n" + TUNE_CSS
    if not dry:
        _backup(rel); p.write_text(new_text, encoding="utf-8")
    print(f"  {'~' if dry else 'v'} +CSS tune (bottom-left) в {rel}")
    return 1, 0, 0


def main(dry):
    print("v5.6.1-tune: Ball Indicator — ниже и левее")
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
        print("\nТочная подстройка — в src/tv-extra.css, в самом конце:")
        print("  :root { --ball-bottom: 64px;  --ball-left: 48px; }")
        print("  --ball-bottom: 40-100px   (ниже = меньше)")
        print("  --ball-left:   20-100px   (левее = меньше)")


if __name__ == "__main__":
    import sys
    main("--dry-run" in sys.argv)
