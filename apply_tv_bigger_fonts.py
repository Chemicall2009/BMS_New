#!/usr/bin/env python3
"""v5.11.0: TV score table — крупнее шрифты во всех темах."""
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

BIG_FONTS_CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   v5.11.0: TV SCORE TABLE — крупнее шрифты (все 19 тем)
   Игрок · Фреймы 1-10 · Всего
   Работает на: 1280×720, 1920×1080, 3840×2160
   ═══════════════════════════════════════════════════════════════════ */

/* ─── Заголовок таблицы (Игрок · 1..10 · Всего) ─── */
.tv-score-table > thead > tr > th {
  font-size: clamp(14px, 1.0vw, 22px) !important;
  font-weight: 900 !important;
  letter-spacing: 0.06em !important;
  padding: 10px 6px !important;
}

.tv-score-table > thead > tr > th.tv-player-head {
  font-size: clamp(16px, 1.2vw, 26px) !important;
  padding-left: 16px !important;
}

.tv-score-table > thead > tr > th:last-child {
  font-size: clamp(16px, 1.2vw, 26px) !important;
}

/* ─── Тело: номера фреймов, очки ─── */
.tv-score-table > tbody > tr > td {
  font-size: clamp(24px, 1.9vw, 42px) !important;
  font-weight: 900 !important;
  padding: 10px 6px !important;
  line-height: 1.1 !important;
}

/* Всего (последняя колонка) — самый крупный */
.tv-score-table > tbody > tr > td:last-child {
  font-size: clamp(28px, 2.2vw, 48px) !important;
  font-weight: 900 !important;
}

/* Имя игрока (левая колонка) */
.tv-score-table .tv-player-cell,
.tv-score-table .tv-player-name {
  font-size: clamp(20px, 1.5vw, 32px) !important;
  font-weight: 900 !important;
}

/* ─── Переопределяем Tailwind классы размеров внутри таблицы ─── */
.tv-score-table .text-3xl  { font-size: clamp(28px, 2.2vw, 48px) !important; }
.tv-score-table .text-2xl  { font-size: clamp(24px, 1.9vw, 42px) !important; }
.tv-score-table .text-xl   { font-size: clamp(20px, 1.5vw, 32px) !important; }
.tv-score-table .text-lg   { font-size: clamp(17px, 1.25vw, 26px) !important; }
.tv-score-table .text-base { font-size: clamp(15px, 1.05vw, 22px) !important; }
.tv-score-table .text-sm   { font-size: clamp(13px, 0.95vw, 18px) !important; }
.tv-score-table .text-xs   { font-size: clamp(11px, 0.75vw, 15px) !important; }

/* Текущий игрок — тот же размер что и остальные */
.tv-score-table .tv-row-current > td {
  font-size: clamp(24px, 1.9vw, 42px) !important;
}

/* ─── 720p / маленький экран ─── */
@media (max-width: 1366px) {
  .tv-score-table > thead > tr > th {
    font-size: 12px !important;
    padding: 6px 3px !important;
  }
  .tv-score-table > thead > tr > th.tv-player-head {
    font-size: 14px !important;
  }
  .tv-score-table > thead > tr > th:last-child {
    font-size: 14px !important;
  }
  .tv-score-table > tbody > tr > td {
    font-size: 20px !important;
    padding: 6px 3px !important;
  }
  .tv-score-table > tbody > tr > td:last-child {
    font-size: 24px !important;
  }
  .tv-score-table .tv-player-cell,
  .tv-score-table .tv-player-name {
    font-size: 16px !important;
  }
  .tv-score-table .text-3xl  { font-size: 24px !important; }
  .tv-score-table .text-2xl  { font-size: 20px !important; }
  .tv-score-table .text-xl   { font-size: 16px !important; }
  .tv-score-table .text-lg   { font-size: 14px !important; }
  .tv-score-table .text-base { font-size: 12px !important; }
  .tv-score-table .text-sm   { font-size: 11px !important; }
  .tv-score-table .text-xs   { font-size: 10px !important; }
}

/* ─── 4K (3840×2160) ─── */
@media (min-width: 2560px) {
  .tv-score-table > thead > tr > th {
    font-size: 24px !important;
  }
  .tv-score-table > thead > tr > th.tv-player-head,
  .tv-score-table > thead > tr > th:last-child {
    font-size: 30px !important;
  }
  .tv-score-table > tbody > tr > td {
    font-size: 52px !important;
    padding: 14px 8px !important;
  }
  .tv-score-table > tbody > tr > td:last-child {
    font-size: 60px !important;
  }
  .tv-score-table .tv-player-cell,
  .tv-score-table .tv-player-name {
    font-size: 40px !important;
  }
  .tv-score-table .text-3xl  { font-size: 60px !important; }
  .tv-score-table .text-2xl  { font-size: 52px !important; }
  .tv-score-table .text-xl   { font-size: 40px !important; }
  .tv-score-table .text-lg   { font-size: 32px !important; }
  .tv-score-table .text-base { font-size: 26px !important; }
  .tv-score-table .text-sm   { font-size: 22px !important; }
  .tv-score-table .text-xs   { font-size: 18px !important; }
}
'''

def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "v5.11.0: TV SCORE TABLE — крупнее шрифты" in text:
        print("  = шрифты уже увеличены")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + BIG_FONTS_CSS
    if not dry:
        _backup(rel); p.write_text(new_text, encoding="utf-8")
    print("  v tv-extra.css: +крупные шрифты таблицы (все темы)")
    return 1, 0, 0

def bump_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.11.0"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.11.0"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.11.0'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.11.0")
            applied += 1
    return (1 if applied else 0), 0, 0

def main(dry):
    print("v5.11.0: TV — крупные шрифты таблицы")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("tv-extra.css: +крупные шрифты",    patch_css),
        ("versions → 5.11.0",                 bump_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("  # /tv/1 — шрифты крупнее")

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
