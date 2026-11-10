#!/usr/bin/env python3
"""BoWSys — тематизация баннеров, стикеров и FX-эффектов под выбранную тему."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

MARKER = "/* BoWSys themed events v1 */"

CSS = r"""

/* BoWSys themed events v1 */

/* ── Общие переменные для баннеров ─────────────────────────────────────── */
.tv-theme-minecraft {
  --tv-banner-color: #AEEA00;
  --tv-banner-stroke: #1A1A1A;
  --tv-banner-shadow: 6px 6px 0 #1A1A1A;
  --tv-banner-font: 'Press Start 2P', 'VT323', monospace;
  --tv-fx-color: #7CB342;
}
.tv-theme-handoff {
  --tv-banner-color: #FBBF24;
  --tv-banner-stroke: #064E3B;
  --tv-banner-shadow: 0 8px 0 #B45309, 0 12px 24px rgba(0,0,0,0.5);
  --tv-banner-font: 'Bebas Neue', 'Anton', Impact, sans-serif;
  --tv-fx-color: #FBBF24;
}
.tv-theme-russia {
  --tv-banner-color: #D52B1E;
  --tv-banner-stroke: #0039A6;
  --tv-banner-shadow: 0 6px 0 rgba(0,57,166,0.3);
  --tv-banner-font: 'PT Sans', 'Roboto', sans-serif;
  --tv-fx-color: #D52B1E;
}
.tv-theme-labubu {
  --tv-banner-color: #EC4899;
  --tv-banner-stroke: #831843;
  --tv-banner-shadow: 0 6px 0 #831843, 0 12px 24px rgba(131,24,67,0.4);
  --tv-banner-font: 'Baloo 2', 'Fredoka One', cursive;
  --tv-fx-color: #EC4899;
}
.tv-theme-popit {
  --tv-banner-color: #8B5CF6;
  --tv-banner-stroke: #1E1B4B;
  --tv-banner-shadow: 0 6px 0 #1E1B4B, 0 12px 24px rgba(30,27,75,0.4);
  --tv-banner-font: 'Fredoka One', 'Bubblegum Sans', cursive;
  --tv-fx-color: #8B5CF6;
}
.tv-theme-kids-cartoon {
  --tv-banner-color: #F59E0B;
  --tv-banner-stroke: #451A03;
  --tv-banner-shadow: 0 4px 0 #451A03, 0 8px 0 rgba(69,26,3,0.5);
  --tv-banner-font: 'Baloo 2', 'Comic Sans MS', cursive;
  --tv-fx-color: #F59E0B;
}

/* ── Применение к баннерам ─────────────────────────────────────────────── */
.tv-event-banner .tv-event-banner-text {
  color: var(--tv-banner-color) !important;
  font-family: var(--tv-banner-font) !important;
  text-shadow: var(--tv-banner-shadow) !important;
  -webkit-text-fill-color: var(--tv-banner-color) !important;
  -webkit-text-stroke: 2px var(--tv-banner-stroke) !important;
  paint-order: stroke fill;
}

/* Minecraft: пиксельная обводка */
.tv-theme-minecraft .tv-event-banner-text {
  -webkit-text-stroke: 4px #1A1A1A !important;
  letter-spacing: 0.05em !important;
}

/* Russia: белый контур */
.tv-theme-russia .tv-event-banner-text {
  -webkit-text-stroke: 3px #FFFFFF !important;
  text-shadow: 0 6px 0 #0039A6 !important;
}

/* Labubu/Popit/Kids: пухлый контур */
.tv-theme-labubu .tv-event-banner-text,
.tv-theme-popit .tv-event-banner-text,
.tv-theme-kids-cartoon .tv-event-banner-text {
  -webkit-text-stroke: 6px var(--tv-banner-stroke) !important;
}

/* ── FX-эффекты под тему ───────────────────────────────────────────────── */
.tv-fx-shockwave, .tv-fx-pulse-waves, .tv-fx-starburst {
  border-color: var(--tv-fx-color) !important;
  background-color: var(--tv-fx-color) !important;
}
.tv-fx-explosion {
  background: radial-gradient(circle, var(--tv-fx-color) 0%, transparent 60%) !important;
}
.tv-fx-rays div {
  background: linear-gradient(to top, var(--tv-fx-color), transparent) !important;
}
.tv-fx-tornado {
  background: conic-gradient(from 0deg, transparent, var(--tv-fx-color), transparent 60%) !important;
}

/* ── Стикеры в таблице ─────────────────────────────────────────────────── */
.tv-theme-minecraft .sticker {
  border-radius: 0 !important;
  border: 2px solid #1A1A1A !important;
  box-shadow: 2px 2px 0 #1A1A1A !important;
  font-family: 'Press Start 2P', monospace !important;
}
.tv-theme-russia .sticker-strike { background-color: #D52B1E !important; color: #FFFFFF !important; }
.tv-theme-russia .sticker-spare  { background-color: #0039A6 !important; color: #FFFFFF !important; }

.tv-theme-kids-cartoon .sticker,
.tv-theme-labubu .sticker,
.tv-theme-popit .sticker {
  border-radius: 50% !important;
  border-width: 3px !important;
  box-shadow: 0 4px 0 rgba(0,0,0,0.15) !important;
  animation: tvStickerBounce 1.5s ease-in-out infinite !important;
}
@keyframes tvStickerBounce {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.15) rotate(-5deg); }
}

.tv-theme-handoff .sticker {
  border-radius: 4px !important;
  border: 3px solid #FBBF24 !important;
  background-color: #064E3B !important;
  color: #FCD34D !important;
}

/* ── TV-сообщения (emoji/sticker/text) ─────────────────────────────────── */
.tv-theme-minecraft .tv-msg-text {
  font-family: 'Press Start 2P', monospace !important;
  -webkit-text-stroke: 3px #1A1A1A !important;
  background: #1A1A1A !important;
  color: #AEEA00 !important;
  -webkit-text-fill-color: #AEEA00 !important;
  border-radius: 0 !important;
}
.tv-theme-russia .tv-msg-text {
  background: #FFFFFF !important;
  color: #D52B1E !important;
  -webkit-text-fill-color: #D52B1E !important;
  border: 4px solid #0039A6 !important;
}
.tv-theme-kids-cartoon .tv-msg-text,
.tv-theme-labubu .tv-msg-text,
.tv-theme-popit .tv-msg-text {
  border-radius: 40px !important;
  border: 6px solid var(--tv-banner-stroke) !important;
  box-shadow: 0 8px 0 rgba(0,0,0,0.2) !important;
}
"""


def _backup(rel: str) -> None:
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def _find_first(*names: str) -> Path | None:
    for name in names:
        for base in (ROOT / "src", ROOT / "public", ROOT):
            if not base.exists():
                continue
            for p in base.rglob(name):
                s = str(p)
                if any(x in s for x in ("node_modules", "/dist/", "_patch_backups")):
                    continue
                return p
    return None


def patch_tvpanel(dry: bool):
    fp = _find_first("TvPanel.tsx")
    if not fp: return 0
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    applied = 0

    # 1. Баннер: добавить классы для CSS-оверайд
    old_banner = 'return (\n    <>\n      {/* Fx layer */}'
    new_banner = 'return (\n    <>\n      {/* Fx layer */}'
    if 'tv-event-banner' not in text:
        # Ищем <h1 className={cn(...
        m = re.search(r'<h1 className=\{cn\(\s*"font-black italic uppercase tracking-tighter leading-none text-center",\s*cfg\.color,\s*cfg\.glow\s*\)\}', text)
        if m:
            text = text[:m.start()] + '<h1 className={cn("tv-event-banner-text font-black italic uppercase tracking-tighter leading-none text-center", cfg.color, cfg.glow)}' + text[m.end():]
            print(f"  {'~' if dry else '✓'} {rel}: h1 баннера получил класс tv-event-banner-text")
            applied += 1
        else:
            print(f"  ~ {rel}: h1 баннера не найден по паттерну")

    # 2. Стикеры: добавить класс tv-sticker (уже есть 'sticker', добавим для точности)
    # (CSS уже нацелен на .sticker-*, этого достаточно)

    if applied and not dry:
        _backup(rel)
        fp.write_text(text, encoding="utf-8")
    return applied


def patch_css(dry: bool):
    fp = _find_first("tv-extra.css")
    if not fp: return 0
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    if MARKER in text:
        print(f"  = {rel}: themed events CSS уже есть")
        return 0
    if not dry:
        _backup(rel)
        fp.write_text(text.rstrip() + "\n" + CSS, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} {rel}: +{len(CSS.splitlines())} строк themed CSS")
    return 1


def cmd_apply(dry: bool) -> int:
    print("BoWSys — Themed Events (banners, stickers, FX)")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)

    print("\n▶ TvPanel.tsx")
    patch_tvpanel(dry)

    print("\n▶ tv-extra.css")
    patch_css(dry)

    print("\n" + "═" * 72)
    if not dry:
        print("\nДальше:")
        print("  1. npx vite build")
        print("  2. Переключить тему: PUT /api/settings {\"tvSettings\":{\"themeId\":\"minecraft\"}}")
        print("  3. /tv/1 → Ctrl+Shift+R")
        print("  4. Сделать страйк: баннер STRIKE! должен быть в стиле Minecraft (пиксельный)")
        print("  5. Проверить стикеры в таблице (⭐, ✓)")
        print("  6. Проверить confetti/шоквейв под цвет темы")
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
        if not fp.is_file(): continue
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
