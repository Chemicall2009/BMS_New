#!/usr/bin/env python3
"""BoWSys — fix: добавить 'kids-cartoon' в THEMES TvPanel.tsx.

Предыдущий скрипт упал на проверке endswith("}") — потому что после
apply_cartoon_theme.py последний entry уже с запятой (},). Эта версия
работает с любым вариантом: } или },.

Только TvPanel.tsx. Остальное (CSS темы, tv-extra.css, admin) уже применено.
"""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS


def _backup(rel: str) -> None:
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def _find_first(*names: str) -> Path | None:
    for name in names:
        for base in (ROOT / "src", ROOT / "tv", ROOT / "public", ROOT):
            if not base.exists():
                continue
            for p in base.rglob(name):
                s = str(p)
                if any(x in s for x in ("node_modules", "/dist/", "_patch_backups", "/build/")):
                    continue
                return p
    return None


THEME_ENTRY = """  "kids-cartoon": {
    bg: "bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#FEF3C7]",
    headerBg: "bg-white/85 backdrop-blur-xl",
    accent: "bg-[#F59E0B]",
    accentText: "text-[#EA580C]",
    accentGlow: "shadow-[0_6px_0_#B45309,0_0_50px_rgba(245,158,11,0.6)]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#FB923C]/25",
    textPrimary: "text-[#451A03]",
    textSecondary: "text-[#78350F]",
    tableHeaderBg: "bg-[#FBBF24]/30",
    tableRowHover: "hover:bg-[#FBBF24]/15",
    tableRowActive: "bg-[#FBBF24]/40",
    timerBg: "bg-[#EC4899]",
    timerBorder: "border-[#FBCFE8]",
    timerText: "text-white",
    tickerBg: "bg-[#7C2D12]",
    tickerText: "text-[#FEF3C7]",
    glowColor: "rgba(251, 191, 36, 0.18)",
    fontFamily: "font-['Fredoka',_'Baloo_2',_'Comic_Sans_MS',cursive]",
  },"""


def patch(dry: bool) -> tuple[int, int, int]:
    fp = _find_first("TvPanel.tsx")
    if not fp:
        print("  ✗ TvPanel.tsx не найден")
        return 0, 0, 1
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")

    if '"kids-cartoon":' in text:
        print(f"  = {rel}: 'kids-cartoon' уже есть")
        return 0, 1, 0

    # Найти `const THEMES: Record<string, ThemeConfig> = {`
    m = re.search(
        r'const\s+THEMES\s*(?::\s*[^=]+)?=\s*\{',
        text,
    )
    if not m:
        print(f"  ✗ {rel}: 'const THEMES ... = {{' не найден")
        return 0, 0, 1
    open_pos = m.end()

    # Найти закрывающую } THEMES с балансировкой скобок
    depth = 1
    i = open_pos
    while i < len(text) and depth > 0:
        c = text[i]
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
        i += 1
    if depth != 0:
        print(f"  ✗ {rel}: не удалось найти закрытие THEMES (балансировка скобок)")
        return 0, 0, 1
    close_pos = i - 1  # позиция закрывающей } THEMES

    # Проверяем, что после close_pos идёт ';' (опционально whitespace)
    tail_after = text[close_pos+1:close_pos+5].lstrip()
    if not tail_after.startswith(';'):
        print(f"  ✗ {rel}: после закрытия THEMES нет ';' (нашли: {text[close_pos+1:close_pos+10]!r})")
        return 0, 0, 1

    # before = всё до закрывающей } THEMES
    before = text[:close_pos]
    after = text[close_pos:]

    # Диагностика — что перед }
    tail_snippet = before[-80:].replace('\n', '\\n')
    print(f"    последние 80 символов перед '}}': ...{tail_snippet}")

    # Гарантируем, что последний entry заканчивается на запятую
    before_r = before.rstrip()
    if before_r.endswith(','):
        # Уже есть запятая (например, от cartoon-modern)
        before_r_stripped = before_r
    elif before_r.endswith('}'):
        # Нет запятой — добавим
        before_r_stripped = before_r + ','
    else:
        print(f"  ✗ {rel}: перед '}}' THEMES не '}}' и не '}},' — нашли: {before_r[-20:]!r}")
        return 0, 0, 1

    # Собираем: before (с запятой) + \n\n + ENTRY + \n + }THEMES + ;...
    new_text = before_r_stripped + '\n\n' + THEME_ENTRY + '\n' + after

    # Проверка баланса после патча
    depth2 = 0
    for c in new_text:
        if c == '{': depth2 += 1
        elif c == '}': depth2 -= 1
    if depth2 != 0:
        print(f"  ✗ {rel}: после вставки баланс скобок нарушен (depth={depth2})")
        print("    Откат не нужен — файл не изменён")
        return 0, 0, 1

    if not dry:
        _backup(rel)
        fp.write_text(new_text, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} {rel}: +THEMES['kids-cartoon']")
    return 1, 0, 0


def cmd_apply(dry: bool) -> int:
    print("BoWSys — fix TvPanel.tsx: kids-cartoon в THEMES")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)
    print("\n▶ TvPanel.tsx")
    a, s, e = patch(dry)
    print("\n" + "═" * 72)
    print(f"Итого: ✓ {a} · = {s} · ✗ {e}")
    if not dry and a:
        print(f"\nБэкап: {BACKUP_DIR}")
        print(f"Откат:  python3 {Path(__file__).name} --revert")
        print("\nДальше:")
        print("  1. npx vite build")
        print("  2. curl -X PUT http://127.0.0.1:3000/api/settings \\")
        print("       -H 'Content-Type: application/json' \\")
        print("       -d '{\"tvSettings\":{\"themeId\":\"kids-cartoon\",\"quality\":3}}'")
        print("  3. /tv/1 → Ctrl+Shift+R")
    return 1 if e else 0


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
    n = 0
    for fp in latest.rglob("*"):
        if not fp.is_file():
            continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  ↺ {rel}")
        n += 1
    print(f"\nОткачено: {n}")
    return 0


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
