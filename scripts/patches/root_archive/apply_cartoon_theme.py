#!/usr/bin/env python3
"""BoWSys — Cartoon Modern TV theme (пухлая, яркая, с отскоком).

Что делает:
  1. Создаёт themes/cartoon-modern.css       — CSS-переменные темы
  2. Вставляет запись "cartoon-modern" в THEMES в TvPanel.tsx
  3. Дополняет tv-extra.css модификаторами .tv-theme-cartoon-modern
  4. Если найдёт селектор тем в админке — добавляет <option>

Ищет файлы автоматически. Идемпотентно. --dry-run / --revert.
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
    """Ищет файл с заданным именем в типовых местах (без node_modules, dist, backups)."""
    roots = [ROOT / "src", ROOT / "tv", ROOT / "public", ROOT]
    for name in names:
        for base in roots:
            if not base.exists():
                continue
            for p in base.rglob(name):
                s = str(p)
                if any(x in s for x in ("node_modules", "/dist/", "_patch_backups", "/build/")):
                    continue
                return p
    return None


def _find_themes_dir() -> Path | None:
    """Ищет каталог themes/ с modern-dark.css."""
    for base in (ROOT / "src", ROOT / "tv", ROOT / "public", ROOT):
        if not base.exists():
            continue
        for p in base.rglob("modern-dark.css"):
            s = str(p)
            if any(x in s for x in ("node_modules", "/dist/", "_patch_backups")):
                continue
            return p.parent
    return None


# ─────────────────────────────────────────────────────────────────────────
# 1. themes/cartoon-modern.css
# ─────────────────────────────────────────────────────────────────────────
THEME_CSS = """/* BoWSys — Cartoon Modern: пухлая, яркая, с отскоком */
:root {
  --bg: linear-gradient(135deg, #FFF5E1 0%, #FFE0F0 50%, #E0F7FF 100%);
  --header-bg: rgba(255, 255, 255, 0.72);
  --card-bg: rgba(255, 255, 255, 0.85);
  --card-border: rgba(0, 0, 0, 0.06);

  --accent: #FF6B9D;
  --accent-text: #FF3D7F;
  --accent-dim: rgba(255, 107, 157, 0.25);
  --accent-glow: 0 8px 0 rgba(255, 61, 127, 0.18),
                 0 0 40px rgba(255, 107, 157, 0.35);

  --text-primary: #2A1B3D;
  --text-secondary: #7A6B8D;
  --fg-dim: #B8A8C9;

  --table-header-bg: rgba(255, 61, 127, 0.08);
  --table-row-active: rgba(255, 107, 157, 0.18);

  --timer-bg: #FF6B9D;
  --timer-border: #FFF5E1;
  --timer-text: #ffffff;

  --ticker-bg: #2A1B3D;
  --ticker-text: #FFF5E1;

  --event-strike: #FFB800;
  --event-spare: #00C2FF;
  --event-foul: #FF3D7F;
  --event-split: #A855F7;
  --event-turkey: #FF6B00;

  --font-family: 'Nunito', 'Baloo 2', 'Comic Neue',
                 system-ui, -apple-system, sans-serif;
}
"""


# ─────────────────────────────────────────────────────────────────────────
# 2. Запись в THEMES (TvPanel.tsx)
# ─────────────────────────────────────────────────────────────────────────
THEME_ENTRY = """  "cartoon-modern": {
    bg: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    headerBg: "bg-white/70 backdrop-blur-xl",
    accent: "bg-[#FF6B9D]",
    accentText: "text-[#FF3D7F]",
    accentGlow: "shadow-[0_8px_0_rgba(255,61,127,0.18),0_0_40px_rgba(255,107,157,0.35)]",
    cardBg: "bg-white/85",
    cardBorder: "border-black/5",
    textPrimary: "text-[#2A1B3D]",
    textSecondary: "text-[#7A6B8D]",
    tableHeaderBg: "bg-[#FF3D7F]/10",
    tableRowHover: "hover:bg-[#FF6B9D]/5",
    tableRowActive: "bg-[#FF6B9D]/15",
    timerBg: "bg-[#FF6B9D]",
    timerBorder: "border-[#FFF5E1]",
    timerText: "text-white",
    tickerBg: "bg-[#2A1B3D]",
    tickerText: "text-[#FFF5E1]",
    glowColor: "rgba(255,107,157,0.12)",
  },"""


# ─────────────────────────────────────────────────────────────────────────
# 3. CSS-модификаторы (append в tv-extra.css)
# ─────────────────────────────────────────────────────────────────────────
EXTRA_CSS = """

/* ═══════════════════════════════════════════════════════════════════════
   Cartoon Modern — «пухлая» тема: 3D-тени, отскок, качание, «пузыри»
   ═══════════════════════════════════════════════════════════════════════ */

.tv-theme-cartoon-modern {
  --tv-accent: #FF6B9D;
  --tv-lens: rgba(255, 107, 157, 0.3);
  --tv-lens-ring: rgba(255, 255, 255, 0.9);
}

.tv-theme-cartoon-modern::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background:
    radial-gradient(circle at 10% 20%, rgba(255, 107, 157, 0.12), transparent 40%),
    radial-gradient(circle at 90% 80%, rgba(0, 194, 255, 0.10), transparent 40%),
    radial-gradient(circle at 50% 50%, rgba(255, 184, 0, 0.08), transparent 60%);
  animation: cartoonBubbles 20s ease-in-out infinite;
}

@keyframes cartoonBubbles {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50%      { transform: translate(-20px, 10px) scale(1.03); }
}

/* Толстые обводки и 3D-тени на карточках */
.tv-theme-cartoon-modern .tv-root > main > div,
.tv-theme-cartoon-modern .tv-footer > div,
.tv-theme-cartoon-modern .tv-result-card {
  border-width: 3px !important;
  border-color: rgba(42, 27, 61, 0.12) !important;
  box-shadow:
    0 8px 0 rgba(42, 27, 61, 0.08),
    0 16px 32px rgba(255, 107, 157, 0.15) !important;
  border-radius: 28px !important;
}

/* Пухлая таблица */
.tv-theme-cartoon-modern .tv-score-table th {
  font-weight: 900;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  border-bottom: 3px solid rgba(42, 27, 61, 0.1);
}
.tv-theme-cartoon-modern .tv-score-table td {
  border-left: 2px dashed rgba(42, 27, 61, 0.06);
}

/* Активный игрок — «скачет» */
.tv-theme-cartoon-modern .tv-row-current {
  animation: cartoonBounce 2.4s ease-in-out infinite;
}
@keyframes cartoonBounce {
  0%, 100% { transform: translateY(0) scale(1); }
  50%      { transform: translateY(-2px) scale(1.005); }
}

.tv-theme-cartoon-modern .tv-row-current .tv-avatar {
  animation: cartoonWiggle 1.8s ease-in-out infinite;
  box-shadow:
    0 0 0 4px rgba(255, 255, 255, 0.9),
    0 0 24px rgba(255, 107, 157, 0.6) !important;
}
@keyframes cartoonWiggle {
  0%, 100% { transform: rotate(-3deg); }
  50%      { transform: rotate(3deg); }
}

/* Таймер в critical — «сердечко» */
.tv-theme-cartoon-modern .tv-timer-critical {
  animation: cartoonHeartbeat 0.6s ease-in-out infinite !important;
}
@keyframes cartoonHeartbeat {
  0%, 100% { transform: scale(1); }
  25%      { transform: scale(1.06); }
  50%      { transform: scale(0.98); }
  75%      { transform: scale(1.05); }
}

/* Pin dots — «воздушные шарики» */
.tv-theme-cartoon-modern .pin-dot.standing {
  animation: cartoonFloat 3s ease-in-out infinite;
  box-shadow:
    0 0 0 3px rgba(255, 255, 255, 0.9),
    0 0 16px rgba(255, 107, 157, 0.5) !important;
}
@keyframes cartoonFloat {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-3px); }
}

/* X и / в 10-м фрейме — «радуга» */
.tv-theme-cartoon-modern .roll-strike,
.tv-theme-cartoon-modern .roll-spare {
  background: linear-gradient(90deg, #FF6B9D, #FFB800, #00C2FF, #A855F7);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: cartoonRainbow 3s linear infinite;
  font-weight: 900 !important;
}
@keyframes cartoonRainbow {
  to { background-position: 200% 0; }
}

/* Баннеры — «пухлая» 3D-надпись с обводкой */
.tv-theme-cartoon-modern .event-banner .banner-text {
  -webkit-text-stroke: 4px rgba(42, 27, 61, 0.85);
  paint-order: stroke fill;
  filter: drop-shadow(0 10px 0 rgba(42, 27, 61, 0.2))
          drop-shadow(0 0 40px rgba(255, 107, 157, 0.5));
}

/* Ticker — «конфета» */
.tv-theme-cartoon-modern .tv-ticker {
  background: linear-gradient(90deg, #2A1B3D, #4A2B5D, #2A1B3D) !important;
  background-size: 200% 100%;
  animation: cartoonRainbow 8s linear infinite;
}

/* Свечение фона — активное */
.tv-theme-cartoon-modern .absolute.blur-\\[120px\\] {
  animation: cartoonBubbles 15s ease-in-out infinite;
  opacity: 0.7;
}
"""


# ─────────────────────────────────────────────────────────────────────────
# Патчи
# ─────────────────────────────────────────────────────────────────────────
def patch_theme_css(dry: bool) -> tuple[int, int, int]:
    themes_dir = _find_themes_dir()
    if not themes_dir:
        print("  ✗ не найден каталог themes/ с modern-dark.css")
        return 0, 0, 1
    fp = themes_dir / "cartoon-modern.css"
    rel = str(fp.relative_to(ROOT))
    if fp.is_file() and "Cartoon Modern" in fp.read_text(encoding="utf-8"):
        print(f"  = {rel} уже существует")
        return 0, 1, 0
    if not dry:
        fp.parent.mkdir(parents=True, exist_ok=True)
        fp.write_text(THEME_CSS, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} {rel}: создан")
    return 1, 0, 0


def patch_tvpanel(dry: bool) -> tuple[int, int, int]:
    fp = _find_first("TvPanel.tsx")
    if not fp:
        print("  ✗ TvPanel.tsx не найден")
        return 0, 0, 1
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")

    if '"cartoon-modern":' in text:
        print(f"  = {rel}: 'cartoon-modern' уже есть в THEMES")
        return 0, 1, 0

    # Вставляем перед }; — сразу после закрытия "matrix-green"
    anchor = text.find('"matrix-green":')
    if anchor == -1:
        print(f"  ✗ {rel}: 'matrix-green' не найден (файл в другом состоянии?)")
        return 0, 0, 1

    close = text.find('\n};', anchor)
    if close == -1:
        print(f"  ✗ {rel}: '}};' закрытие THEMES не найдено после matrix-green")
        return 0, 0, 1

    # Перед '\n};' — закрытие matrix-green: '\n  }'. Заменяем на ',\n\n  "cartoon-modern": {...}'
    chunk_before = text[:anchor]
    chunk_after = text[anchor:]

    old_tail = '  }\n};'
    if old_tail not in chunk_after:
        print(f"  ✗ {rel}: шаблон '  }}\\n}};' не найден после matrix-green")
        return 0, 0, 1

    new_tail = (
        '  },\n\n'
        + THEME_ENTRY + '\n'
        + '};'
    )
    chunk_after = chunk_after.replace(old_tail, new_tail, 1)
    new_text = chunk_before + chunk_after

    if not dry:
        _backup(rel)
        fp.write_text(new_text, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} {rel}: +THEMES['cartoon-modern']")
    return 1, 0, 0


def patch_extra_css(dry: bool) -> tuple[int, int, int]:
    fp = _find_first("tv-extra.css")
    if not fp:
        # Создаём в src/styles/
        fp = ROOT / "src" / "styles" / "tv-extra.css"
        print(f"  ! {fp.relative_to(ROOT)} не найден — создам новый")
        if not dry:
            fp.parent.mkdir(parents=True, exist_ok=True)
            fp.write_text(EXTRA_CSS, encoding="utf-8")
        print(f"  {'~' if dry else '✓'} {fp.relative_to(ROOT)}: создан")
        return 1, 0, 0
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    if ".tv-theme-cartoon-modern" in text:
        print(f"  = {rel}: модификаторы уже есть")
        return 0, 1, 0
    if not dry:
        _backup(rel)
        fp.write_text(text.rstrip() + "\n" + EXTRA_CSS, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} {rel}: +{len(EXTRA_CSS.splitlines())} строк CSS")
    return 1, 0, 0


def patch_admin_dropdown(dry: bool) -> tuple[int, int, int]:
    """Ищет <option value="modern-dark"> в админке и добавляет cartoon-modern."""
    pattern = re.compile(
        r'(?P<indent>^[ \t]*)<option\s+value="(?P<val>[^"]+)"[^>]*>(?P<label>[^<]+)</option>',
        re.MULTILINE,
    )
    # Ищем файл в src/ с "themeId" и <option value="modern-dark"> или любой из тем
    theme_values = ["modern-dark", "matrix-green", "classic-wood", "neon-night", "modern-light"]
    found_files = []
    for ext in ("*.tsx", "*.ts"):
        for f in (ROOT / "src").rglob(ext):
            s = str(f)
            if any(x in s for x in ("node_modules", "_patch_backups")):
                continue
            txt = f.read_text(encoding="utf-8")
            if "themeId" not in txt:
                continue
            if "cartoon-modern" in txt:
                continue
            if any(f'"{v}"' in txt for v in theme_values):
                found_files.append((f, txt))

    if not found_files:
        print("  ~ селектор тем в админке не найден (добавь <option value=\"cartoon-modern\"> вручную)")
        return 0, 1, 0

    applied = 0
    for f, txt in found_files:
        rel = str(f.relative_to(ROOT))
        # Найти последний <option value="..."> из themes и добавить после него
        matches = list(pattern.finditer(txt))
        last = None
        for m in matches:
            if m.group("val") in theme_values:
                last = m
        if not last:
            print(f"  ~ {rel}: не нашёл <option value=\"...\"> с известной темой")
            continue
        indent = last.group("indent")
        insert = f'\n{indent}<option value="cartoon-modern">🎨 Cartoon Modern</option>'
        new_txt = txt[:last.end()] + insert + txt[last.end():]
        if not dry:
            _backup(rel)
            f.write_text(new_txt, encoding="utf-8")
        print(f"  {'~' if dry else '✓'} {rel}: +<option cartoon-modern>")
        applied += 1

    return applied, 0, 0


# ─────────────────────────────────────────────────────────────────────────
# CLI
# ─────────────────────────────────────────────────────────────────────────
def cmd_apply(dry: bool) -> int:
    print("BoWSys — Cartoon Modern TV theme")
    print(f"Корень: {ROOT}")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("themes/cartoon-modern.css",   patch_theme_css),
        ("TvPanel.tsx (THEMES)",        patch_tvpanel),
        ("tv-extra.css (CSS FX)",       patch_extra_css),
        ("admin dropdown",              patch_admin_dropdown),
    ]:
        print(f"\n▶ {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e

    print("\n" + "═" * 72)
    print(f"Итого: ✓ {ta} применено · = {ts} уже было · ✗ {te} ошибок")
    if te:
        print("\n⚠ Проверь ✗ — возможно, файл в другом состоянии.")
    if not dry and ta:
        print(f"\nБэкап: {BACKUP_DIR}")
        print(f"Откат:  python3 {Path(__file__).name} --revert")
        print("\nДальше:")
        print("  1. npx vite build")
        print("  2. curl -X PUT http://127.0.0.1:3000/api/settings \\")
        print("       -H 'Content-Type: application/json' \\")
        print("       -d '{\"tvSettings\":{\"themeId\":\"cartoon-modern\"}}'")
        print("  3. /tv/1 → Ctrl+Shift+R")
        print("  4. Проверить idle / busy / STRIKE / post-game / 10-й фрейм")
    return 1 if te else 0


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
    print("\n⚠ Новый файл themes/cartoon-modern.css откат не удалит — убрать вручную:")
    print(f"  rm themes/cartoon-modern.css  (или путь из вывода apply)")
    return 0


def main() -> int:
    p = argparse.ArgumentParser(description="BoWSys: Cartoon Modern TV theme")
    p.add_argument("--dry-run", action="store_true", help="только показать")
    p.add_argument("--revert", action="store_true", help="откатить последний патч")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
