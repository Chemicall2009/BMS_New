#!/usr/bin/env python3
"""v5.7.3: safe-layers — z-index дисциплина, pointer-events, safe-zones для всех тем."""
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


SAFE_CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   v5.7.3: SAFE LAYERS — дисциплина z-index + pointer-events + safe-zones
   Применяется ко ВСЕМ темам. Гарантирует, что декор не перекрывает
   контент, кнопки и интерактив.
   ═══════════════════════════════════════════════════════════════════ */

/* ─── КОРНЕВОЙ КОНТЕКСТ ─── */
.tv-root {
  position: relative;
  isolation: isolate;      /* новый stacking context для всей темы */
  overflow: hidden;        /* декор не вылезает за границы */
}

/* ─── СЛОИ (канонические) ───
   0   — фон и декоративные псевдоэлементы (snow, studs, stars, aurora)
   1   — содержимое темы (таблица, кегли, шапка)
   2   — слой украшений поверх фона (confetti, brick-fall, bubble-rise)
   3   — emoji-декор в углах (🍊, 🎁)
   5   — inline декор в шапке (🎅, BallIndicator)
   10  — event banners (STRIKE / SPARE / FOUL)
   50  — ticker bar
   100 — post-game overlay
   200 — модалки / debug поверх всего
*/

/* ─── ЗАЩИТА: ВСЕ декоративные псевдоэлементы — не кликаются ─── */
.tv-root::before,
.tv-root::after,
.tv-root *::before,
.tv-root *::after {
  pointer-events: none;
}

/* ─── Header: flex + safe-zone справа под 🎅 ─── */
.tv-root header,
.tv-root .tv-header {
  position: relative;
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 12px;
  z-index: 1;
  min-height: 64px;
}
/* запас справа, чтобы 🎅 не наложился на BallIndicator */
.tv-theme-new-year header {
  padding-right: 76px;
}
.tv-theme-new-year header::after {
  right: 12px;
  z-index: 5;
  pointer-events: none;
}

/* ─── BallIndicator: safe в шапке ─── */
.tv-ball-indicator {
  position: relative;
  flex-shrink: 0;
  z-index: 5;
  max-width: 260px;
  white-space: nowrap;
}

/* ─── main контент — выше декора фона, но ниже баннеров ─── */
.tv-main {
  position: relative;
  z-index: 1;
  overflow: hidden;      /* снег/конфетти не вылезают за пределы main */
}

/* ─── Score table: relative для дочерних ::before/::after ─── */
.tv-score-table {
  position: relative;
  z-index: 1;
}
/* декор над таблицей (🍊🎁🍊, studs, brick) — pointer-events:none уже есть */
.tv-theme-new-year .tv-score-table::before { z-index: 3; pointer-events: none; }
.tv-theme-new-year .tv-score-table::after  { z-index: 3; pointer-events: none; }
.tv-theme-lego-classic .tv-score-table::before { z-index: 3; pointer-events: none; }

/* ─── Pin-deck: relative для 🍊/🎁 в углах ─── */
.tv-pin-deck {
  position: relative;
  z-index: 2;
}
.tv-theme-new-year .tv-pin-deck::before,
.tv-theme-new-year .tv-pin-deck::after {
  z-index: 3;
  pointer-events: none;
}

/* ─── Event banners: поверх всего, но не перекрывают ticker ─── */
.tv-banner,
.tv-banner-STRIKE,
.tv-banner-SPARE,
.tv-banner-FOUL,
.tv-banner-GUTTER,
.tv-banner-MISS,
.tv-banner-TURKEY,
.tv-banner-DOUBLE,
.tv-banner-SPLIT_PICKUP {
  position: relative;
  z-index: 10;
}

/* ─── Ticker: всегда выше контента ─── */
.tv-ticker,
[class*="ticker"] {
  position: relative;
  z-index: 50;
}

/* ─── Post-game overlay: поверх всего ─── */
.tv-postgame {
  position: absolute;
  inset: 0;
  z-index: 100;
}

/* ─── Модалки/оверлеи — самый верх ─── */
[role="dialog"],
[class*="modal"],
[class*="Modal"] {
  z-index: 200;
}

/* ─── Декоративные фоны — ниже контента ─── */
.tv-theme-lego-classic::before,
.tv-theme-lego-classic::after,
.tv-theme-new-year::before,
.tv-theme-new-year::after,
.tv-theme-cosmic::before,
.tv-theme-cosmic::after,
.tv-theme-cyber-neon::before,
.tv-theme-royal-gold::before,
.tv-theme-matrix-green::before,
.tv-theme-ocean::before,
.tv-theme-handoff::before,
.tv-theme-kids-cartoon::before,
.tv-theme-minecraft::before,
.tv-theme-modern-dark::before {
  pointer-events: none;
}
.tv-theme-new-year::before { z-index: 0; }
.tv-theme-new-year::after  { z-index: 0; }
.tv-theme-lego-classic::before { z-index: 0; }
.tv-theme-lego-classic::after  { z-index: 0; }

/* ─── Защита: если декор наложился на важный UI ─── */
/* Полностью отключаем декор при very low quality */
.tv-root[data-quality="1"]::before,
.tv-root[data-quality="1"]::after {
  display: none !important;
}

/* ─── Truncate длинных имён игроков (чтобы не ломали таблицу) ─── */
.tv-player-name,
.tv-player-cell {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}

/* ─── Header элементы не слипаются ─── */
.tv-root header > * {
  flex-shrink: 0;
}
.tv-root header .text-right {
  flex-shrink: 1;
  min-width: 0;
}
.tv-root header .text-right p {
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ─── Малые экраны: шапка в 2 строки, 🎅 меньше ─── */
@media (max-width: 1280px) {
  .tv-theme-new-year header { padding-right: 64px; }
  .tv-theme-new-year header::after { font-size: 1.8rem; }
  .tv-ball-indicator { max-width: 200px; font-size: 0.75rem !important; }
}
@media (max-width: 1024px) {
  .tv-theme-new-year header { padding-right: 52px; }
  .tv-theme-new-year header::after { font-size: 1.5rem; right: 8px; }
  .tv-ball-indicator { max-width: 160px; font-size: 0.68rem !important; }
  .tv-root header { gap: 8px; min-height: 56px; }
}
@media (max-width: 768px) {
  .tv-root header { flex-wrap: wrap; min-height: 0; }
  .tv-theme-new-year header::after { display: none; } /* 🎅 убираем на телефонах */
}

/* ─── prefers-reduced-motion: декор не двигается ─── */
@media (prefers-reduced-motion: reduce) {
  .tv-root *,
  .tv-root *::before,
  .tv-root *::after {
    animation-duration: 0s !important;
    transition-duration: 0s !important;
  }
}
'''


def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "v5.7.3: SAFE LAYERS" in text:
        print("  = safe-layers уже применён")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + SAFE_CSS
    if not dry:
        _backup(rel)
        p.write_text(new_text, encoding="utf-8")
    print("  v +SAFE LAYERS (z-index дисциплина, pointer-events, safe-zones)")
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
    print("v5.7.3: SAFE LAYERS — защита от наложения во всех темах")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = patch_css(dry)
    ta = a; ts = s; te = e
    print("\n> versions → 5.7.3")
    a2, s2, e2 = bump_version(dry)
    ta += a2; ts += s2; te += e2
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")


if __name__ == "__main__":
    import sys
    main("--dry-run" in sys.argv)
