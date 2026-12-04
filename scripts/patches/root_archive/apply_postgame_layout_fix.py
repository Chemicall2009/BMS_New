#!/usr/bin/env python3
"""BoWSys — fix post-game overlay: обрезанный текст, адаптивность по разрешениям."""
from __future__ import annotations
import argparse, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

MARKER = "/* BoWSys Post-game universal visibility fix */"

CSS = r"""

/* BoWSys Post-game universal visibility fix */
.tv-postgame .tv-result-card {
  min-height: 0;
}
.tv-postgame .tv-result-card table {
  table-layout: auto !important;
  width: 100% !important;
}
.tv-postgame .tv-result-card td {
  overflow: visible !important;
  text-overflow: clip !important;
  white-space: nowrap !important;
  padding-left: 6px !important;
  padding-right: 6px !important;
}
.tv-postgame .tv-result-card td.truncate {
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
}

.tv-postgame .grid {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)) !important;
  gap: clamp(6px, 1vh, 16px) !important;
}

.tv-postgame .tv-result-card td {
  font-size: clamp(12px, 1.4vw + 0.5vh, 22px) !important;
  line-height: 1.2 !important;
}
.tv-postgame .tv-result-card h3 {
  font-size: clamp(10px, 1.2vw, 16px) !important;
  margin-bottom: clamp(4px, 0.5vh, 10px) !important;
}

@media (max-height: 750px) {
  .tv-postgame {
    padding: clamp(6px, 1.5vh, 16px) !important;
  }
  .tv-postgame h2 {
    font-size: clamp(20px, 3.5vw, 42px) !important;
  }
  .tv-postgame .tv-postgame-trophy {
    width: clamp(40px, 5vw, 64px) !important;
    height: clamp(40px, 5vw, 64px) !important;
    margin-bottom: 4px !important;
  }
  .tv-postgame .tv-result-card td {
    font-size: clamp(11px, 1.2vw + 0.3vh, 18px) !important;
    padding-top: 2px !important;
    padding-bottom: 2px !important;
  }
  .tv-postgame .tv-invite {
    font-size: clamp(16px, 2vw, 28px) !important;
    margin-top: 4px !important;
  }
  .tv-postgame .tv-postgame-cta {
    margin-top: 4px !important;
    padding: 4px 12px !important;
  }
  .tv-postgame .tv-rank {
    width: clamp(20px, 2vw, 28px) !important;
    height: clamp(20px, 2vw, 28px) !important;
    font-size: clamp(10px, 1vw, 14px) !important;
  }
}

@media (max-height: 600px) {
  .tv-postgame h2 { font-size: clamp(16px, 3vw, 32px) !important; }
  .tv-postgame .tv-result-card td { font-size: clamp(10px, 1vw + 0.2vh, 15px) !important; }
  .tv-postgame .tv-invite { font-size: clamp(14px, 1.8vw, 22px) !important; }
  .tv-postgame .tv-result-card h3 { font-size: clamp(9px, 1vw, 12px) !important; }
}
"""


def _backup(rel: str) -> None:
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def _find_extra_css() -> Path | None:
    for base in (ROOT / "src", ROOT / "public", ROOT):
        if not base.exists():
            continue
        for p in base.rglob("tv-extra.css"):
            s = str(p)
            if any(x in s for x in ("node_modules", "/dist/", "_patch_backups")):
                continue
            return p
    return None


def cmd_apply(dry: bool) -> int:
    print("BoWSys — Post-game layout fix")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)

    fp = _find_extra_css()
    if not fp:
        print("  ✗ tv-extra.css не найден")
        return 1
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")

    if MARKER in text:
        print(f"  = {rel}: фикс уже применён")
    else:
        if not dry:
            _backup(rel)
            fp.write_text(text.rstrip() + "\n" + CSS, encoding="utf-8")
        print(f"  {'~' if dry else '✓'} {rel}: +{len(CSS.splitlines())} строк CSS")

    print("─" * 72)
    if not dry:
        print("\nДальше:")
        print("  1. npx vite build")
        print("  2. /tv/1 → Ctrl+Shift+R")
        print("  3. Проверить post-game на 1280x720 и 1920x1080")
    return 0


def cmd_revert() -> int:
    if not BACKUP_DIR.parent.is_dir():
        print("✗ Нет бэкапов")
        return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands:
        print("✗ Нет бэкапов")
        return 1
    latest = cands[-1]
    print(f"Откат из: {latest}")
    for fp in latest.rglob("*"):
        if not fp.is_file():
            continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  ↺ {rel}")
    return 0


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
