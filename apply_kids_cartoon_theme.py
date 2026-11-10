#!/usr/bin/env python3
"""BoWSys — детская мультяшная TV тема 'kids-cartoon'.

Отличия от 'cartoon-modern':
  • Ярко-жёлтый/голубой/розовый фон с облаками
  • Радуга сверху, шарики снизу, звёздочки
  • Крупные эмодзи-зверята (🐻🐰🐸🦄)
  • Comic-style шрифт (Baloo 2 / Fredoka)
  • Всё округлое, «пухлое», с «глазками»
  • Каждый элемент подпрыгивает и качается
  • Детские звуки в баннерах (⭐🎳🎊)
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


def _find_themes_dir() -> Path | None:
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
# 1. themes/kids-cartoon.css — CSS-переменные
# ─────────────────────────────────────────────────────────────────────────
THEME_CSS = """/* BoWSys — Kids Cartoon: детская, яркая, облачно-радужная */
:root {
  /* Фон — нежно-голубое небо */
  --bg: linear-gradient(180deg, #7DD3FC 0%, #BAE6FD 35%, #FEF3C7 100%);
  --header-bg: rgba(255, 255, 255, 0.85);
  --card-bg: rgba(255, 255, 255, 0.95);
  --card-border: rgba(251, 146, 60, 0.25);

  /* Акценты — детские «конфетные» */
  --accent: #F59E0B;             /* солнечно-жёлтый */
  --accent-text: #EA580C;         /* апельсин */
  --accent-dim: rgba(245, 158, 11, 0.28);
  --accent-glow: 0 6px 0 #B45309,
                 0 0 50px rgba(245, 158, 11, 0.6);

  /* Текст — тёмно-коричневый (как в комиксах) */
  --text-primary: #451A03;
  --text-secondary: #78350F;
  --fg-dim: #A16207;

  /* Таблица */
  --table-header-bg: rgba(251, 191, 36, 0.30);
  --table-row-active: rgba(251, 191, 36, 0.45);

  /* Таймер — «леденец» */
  --timer-bg: #EC4899;            /* розовый */
  --timer-border: #FBCFE8;
  --timer-text: #ffffff;

  /* Ticker — «шоколад» */
  --ticker-bg: #7C2D12;
  --ticker-text: #FEF3C7;

  /* События — ярко и различимо */
  --event-strike: #F59E0B;        /* солнечный */
  --event-spare: #0EA5E9;         /* небесный */
  --event-foul: #DC2626;          /* тревожный */
  --event-split: #A855F7;         /* фиолетовый */
  --event-turkey: #EA580C;        /* оранжевый */

  /* Шрифт — детский пухлый */
  --font-family: 'Fredoka', 'Baloo 2', 'Comic Sans MS',
                 'Chalkboard SE', 'Comic Neue', cursive;
}
"""


# ─────────────────────────────────────────────────────────────────────────
# 2. Запись в THEMES (TvPanel.tsx)
# ─────────────────────────────────────────────────────────────────────────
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


# ─────────────────────────────────────────────────────────────────────────
# 3. CSS-модификаторы — облака, радуга, шарики, звёзды, зверята
# ─────────────────────────────────────────────────────────────────────────
EXTRA_CSS = """

/* ═══════════════════════════════════════════════════════════════════════
   Kids Cartoon — детская тема:
   облака, радуга, шарики, звёзды, зверята-эмодзи, скачущие элементы
   ═══════════════════════════════════════════════════════════════════════ */

.tv-theme-kids-cartoon {
  --tv-accent: #F59E0B;
  --tv-lens: rgba(251, 191, 36, 0.4);
  --tv-lens-ring: #fff;
}

/* ── Облака на фоне ──────────────────────────────────────────────────── */
.tv-theme-kids-cartoon::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    radial-gradient(ellipse 80px 40px at 15% 20%, rgba(255,255,255,0.9), transparent 70%),
    radial-gradient(ellipse 120px 50px at 25% 22%, rgba(255,255,255,0.85), transparent 70%),
    radial-gradient(ellipse 100px 45px at 80% 15%, rgba(255,255,255,0.9), transparent 70%),
    radial-gradient(ellipse 140px 55px at 90% 20%, rgba(255,255,255,0.85), transparent 70%),
    radial-gradient(ellipse 90px 40px at 50% 90%, rgba(255,255,255,0.7), transparent 70%);
  animation: kidsClouds 40s ease-in-out infinite;
}
@keyframes kidsClouds {
  0%, 100% { transform: translateX(0); }
  50%      { transform: translateX(-20px); }
}

/* ── Радуга сверху экрана ─────────────────────────────────────────────── */
.tv-theme-kids-cartoon::after {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 120%;
  height: 8px;
  pointer-events: none;
  z-index: 1;
  background: linear-gradient(90deg,
    #EF4444 0%, #F97316 16.6%,
    #FBBF24 33.3%, #10B981 50%,
    #0EA5E9 66.6%, #8B5CF6 83.3%,
    #EC4899 100%);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

/* ── Шарики снизу экрана ─────────────────────────────────────────────── */
.tv-theme-kids-cartoon .tv-root > main {
  position: relative;
}
.tv-theme-kids-cartoon .tv-root > main::after {
  content: "🎈 🎈 🎈";
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 32px;
  letter-spacing: 20px;
  opacity: 0.35;
  pointer-events: none;
  animation: kidsBalloons 6s ease-in-out infinite;
  z-index: 1;
}
@keyframes kidsBalloons {
  0%, 100% { transform: translateX(-50%) translateY(0) rotate(-2deg); }
  50%      { transform: translateX(-50%) translateY(-8px) rotate(2deg); }
}

/* ── Пухлые карточки как «стикеры» ────────────────────────────────────── */
.tv-theme-kids-cartoon .tv-root > main > div,
.tv-theme-kids-cartoon .tv-footer > div,
.tv-theme-kids-cartoon .tv-result-card {
  border-width: 4px !important;
  border-color: rgba(251, 146, 60, 0.4) !important;
  border-radius: 36px !important;
  box-shadow:
    0 10px 0 rgba(120, 53, 15, 0.15),
    0 20px 40px rgba(251, 146, 60, 0.25) !important;
}

/* ── Таблица — как в детской книжке ──────────────────────────────────── */
.tv-theme-kids-cartoon .tv-score-table th {
  font-weight: 900;
  font-size: 1.1em;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #7C2D12 !important;
  background: linear-gradient(180deg, #FEF3C7, #FDE68A) !important;
  border-bottom: 4px dashed #F59E0B;
}
.tv-theme-kids-cartoon .tv-score-table td {
  border-left: 2px dotted rgba(251, 146, 60, 0.3);
}

/* ── Активный игрок — «скачет как мячик» ─────────────────────────────── */
.tv-theme-kids-cartoon .tv-row-current {
  animation: kidsBounce 1.6s ease-in-out infinite;
  background: linear-gradient(90deg, rgba(251,191,36,0.4), rgba(251,191,36,0.15)) !important;
}
@keyframes kidsBounce {
  0%, 100% { transform: translateY(0) scale(1); }
  30%      { transform: translateY(-4px) scale(1.01); }
  60%      { transform: translateY(0) scale(1); }
}

.tv-theme-kids-cartoon .tv-row-current .tv-avatar {
  animation: kidsWiggle 1.2s ease-in-out infinite;
  background: linear-gradient(135deg, #FBBF24, #F59E0B, #EA580C) !important;
  box-shadow:
    0 0 0 5px #fff,
    0 0 0 9px #FBBF24,
    0 0 30px rgba(245, 158, 11, 0.8) !important;
}
@keyframes kidsWiggle {
  0%, 100% { transform: rotate(-8deg) scale(1.1); }
  50%      { transform: rotate(8deg) scale(1.15); }
}

/* ── Аватар — «зверёныш» ──────────────────────────────────────────────── */
.tv-theme-kids-cartoon .tv-avatar::before {
  content: "🐻";
  position: absolute;
  font-size: 0.9em;
  opacity: 0.9;
  pointer-events: none;
}
.tv-theme-kids-cartoon .tv-row-current .tv-avatar::before {
  content: "🐰";
}
.tv-theme-kids-cartoon .tv-row-current:nth-child(odd) .tv-avatar::before {
  content: "🐸";
}

/* ── Имя игрока — радужное ───────────────────────────────────────────── */
.tv-theme-kids-cartoon .tv-row-current .tv-player-name {
  background: linear-gradient(90deg, #EF4444, #F59E0B, #10B981, #0EA5E9, #8B5CF6, #EC4899);
  background-size: 300% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: kidsRainbow 4s linear infinite;
  font-weight: 900 !important;
}
@keyframes kidsRainbow {
  to { background-position: 300% 0; }
}

/* ── Таймер — «конфета» ───────────────────────────────────────────────── */
.tv-theme-kids-cartoon .tv-timer-critical {
  animation: kidsHeartbeat 0.7s ease-in-out infinite !important;
  background: linear-gradient(135deg, #EC4899, #F43F5E, #EF4444) !important;
}
@keyframes kidsHeartbeat {
  0%, 100% { transform: scale(1) rotate(-2deg); }
  25%      { transform: scale(1.08) rotate(2deg); }
  50%      { transform: scale(0.98) rotate(-1deg); }
  75%      { transform: scale(1.05) rotate(1deg); }
}

/* ── Кегли — «воздушные шарики» ─────────────────────────────────────── */
.tv-theme-kids-cartoon .pin-dot.standing {
  animation: kidsPinFloat 2.4s ease-in-out infinite;
  background: radial-gradient(circle at 30% 30%, #FBBF24, #EA580C) !important;
  box-shadow:
    0 0 0 4px #fff,
    0 0 20px rgba(251, 146, 60, 0.7) !important;
}
.tv-theme-kids-cartoon .pin-dot.standing:nth-child(2n) {
  animation-delay: 0.4s;
  background: radial-gradient(circle at 30% 30%, #38BDF8, #0EA5E9) !important;
}
.tv-theme-kids-cartoon .pin-dot.standing:nth-child(3n) {
  animation-delay: 0.8s;
  background: radial-gradient(circle at 30% 30%, #F472B6, #EC4899) !important;
}
@keyframes kidsPinFloat {
  0%, 100% { transform: translateY(0) scale(1); }
  50%      { transform: translateY(-6px) scale(1.1); }
}

/* ── X и / — звёздочки и сердечки ─────────────────────────────────────── */
.tv-theme-kids-cartoon .roll-strike {
  background: linear-gradient(135deg, #FBBF24, #F59E0B, #EA580C);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  font-size: 1.4em !important;
  font-weight: 900 !important;
  animation: kidsStarPulse 1.5s ease-in-out infinite;
  filter: drop-shadow(0 2px 4px rgba(245, 158, 11, 0.6));
}
.tv-theme-kids-cartoon .roll-spare {
  background: linear-gradient(135deg, #38BDF8, #0EA5E9);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  font-size: 1.4em !important;
  font-weight: 900 !important;
  animation: kidsStarPulse 1.5s ease-in-out infinite;
  filter: drop-shadow(0 2px 4px rgba(14, 165, 233, 0.6));
}
@keyframes kidsStarPulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.15) rotate(-3deg); }
}

/* ── Баннеры — «пухлые» 3D с обводкой ────────────────────────────────── */
.tv-theme-kids-cartoon .event-banner .banner-text {
  -webkit-text-stroke: 6px #451A03;
  paint-order: stroke fill;
  text-shadow:
    0 4px 0 #451A03,
    0 8px 0 rgba(69, 26, 3, 0.5),
    0 14px 24px rgba(69, 26, 3, 0.5);
  animation: kidsBanner 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes kidsBanner {
  0%   { transform: scale(0.3) rotate(-20deg); opacity: 0; }
  50%  { transform: scale(1.2) rotate(8deg); opacity: 1; }
  100% { transform: scale(1) rotate(0); opacity: 1; }
}

/* ── Декор-эмодзи по углам ───────────────────────────────────────────── */
.tv-theme-kids-cartoon .tv-root::before {
  content: "🌈";
  position: absolute;
  top: 16px;
  left: 24px;
  font-size: 44px;
  z-index: 8;
  animation: kidsTwinkle 2.5s ease-in-out infinite;
  pointer-events: none;
}
.tv-theme-kids-cartoon .tv-root::after {
  content: "⭐";
  position: absolute;
  top: 16px;
  right: 24px;
  font-size: 40px;
  z-index: 8;
  animation: kidsTwinkle 2.5s ease-in-out infinite 1.2s;
  pointer-events: none;
}
@keyframes kidsTwinkle {
  0%, 100% { opacity: 0.5; transform: scale(1) rotate(0); }
  50%      { opacity: 1; transform: scale(1.15) rotate(15deg); }
}

/* ── Ticker — «шоколадная плитка» ─────────────────────────────────────── */
.tv-theme-kids-cartoon .tv-ticker {
  background: linear-gradient(90deg, #7C2D12, #92400E, #7C2D12) !important;
  background-size: 200% 100%;
  animation: kidsRainbow 10s linear infinite;
  font-weight: 900 !important;
  font-size: 1.1em !important;
}

/* ── Фоновое свечение — «солнышко» ────────────────────────────────────── */
.tv-theme-kids-cartoon .absolute.blur-\\[120px\\] {
  animation: kidsSunShine 5s ease-in-out infinite;
  opacity: 0.85;
}
@keyframes kidsSunShine {
  0%, 100% { opacity: 0.7; transform: scale(1); }
  50%      { opacity: 1; transform: scale(1.1); }
}
"""


# ─────────────────────────────────────────────────────────────────────────
# Патчи
# ─────────────────────────────────────────────────────────────────────────
def patch_theme_css(dry: bool) -> tuple[int, int, int]:
    themes_dir = _find_themes_dir()
    if not themes_dir:
        print("  ✗ themes/ с modern-dark.css не найден")
        return 0, 0, 1
    fp = themes_dir / "kids-cartoon.css"
    rel = str(fp.relative_to(ROOT))
    if fp.is_file() and "Kids Cartoon" in fp.read_text(encoding="utf-8"):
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

    if '"kids-cartoon":' in text:
        print(f"  = {rel}: 'kids-cartoon' уже в THEMES")
        return 0, 1, 0

    # Ищем закрытие THEMES — ищем "matrix-green": ... }, \n};
    idx_anchor = text.find('"matrix-green":')
    if idx_anchor == -1:
        print(f"  ✗ {rel}: 'matrix-green' не найден")
        return 0, 0, 1

    tail_anchor = text.find('\n};', idx_anchor)
    if tail_anchor == -1:
        print(f"  ✗ {rel}: закрытие THEMES ('\\n}};') не найдено")
        return 0, 0, 1

    # Перед tail_anchor: '  }' (закрытие matrix-green) + '\n};'
    # Заменяем на '  },\n\n' + THEME_ENTRY + '\n};'
    before = text[:tail_anchor]
    after = text[tail_anchor:]

    if not before.rstrip().endswith("}"):
        print(f"  ✗ {rel}: перед '}};' не найдено '}}' (закрытие matrix-green)")
        return 0, 0, 1

    new_before = before.rstrip()[:-1].rstrip() + ',\n\n' + THEME_ENTRY + '\n'
    new_text = new_before + after

    if not dry:
        _backup(rel)
        fp.write_text(new_text, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} {rel}: +THEMES['kids-cartoon']")
    return 1, 0, 0


def patch_extra_css(dry: bool) -> tuple[int, int, int]:
    fp = _find_first("tv-extra.css")
    if not fp:
        fp = ROOT / "src" / "styles" / "tv-extra.css"
        if not dry:
            fp.parent.mkdir(parents=True, exist_ok=True)
            fp.write_text(EXTRA_CSS, encoding="utf-8")
        print(f"  {'~' if dry else '✓'} {fp.relative_to(ROOT)}: создан")
        return 1, 0, 0
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    if ".tv-theme-kids-cartoon" in text:
        print(f"  = {rel}: модификаторы уже есть")
        return 0, 1, 0
    if not dry:
        _backup(rel)
        fp.write_text(text.rstrip() + "\n" + EXTRA_CSS, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} {rel}: +{len(EXTRA_CSS.splitlines())} строк CSS")
    return 1, 0, 0


def patch_admin_dropdown(dry: bool) -> tuple[int, int, int]:
    pattern = re.compile(
        r'(?P<indent>^[ \t]*)<option\s+value="(?P<val>[^"]+)"[^>]*>(?P<label>[^<]+)</option>',
        re.MULTILINE,
    )
    theme_values = ["modern-dark", "matrix-green", "classic-wood", "neon-night", "modern-light", "cartoon-modern"]
    found_files = []
    for ext in ("*.tsx", "*.ts"):
        for f in (ROOT / "src").rglob(ext):
            s = str(f)
            if any(x in s for x in ("node_modules", "_patch_backups")):
                continue
            txt = f.read_text(encoding="utf-8")
            if "themeId" not in txt:
                continue
            if "kids-cartoon" in txt:
                continue
            if any(f'"{v}"' in txt for v in theme_values):
                found_files.append((f, txt))

    if not found_files:
        print("  ~ селектор тем в админке не найден (добавь <option value=\"kids-cartoon\"> вручную)")
        return 0, 1, 0

    applied = 0
    for f, txt in found_files:
        rel = str(f.relative_to(ROOT))
        matches = list(pattern.finditer(txt))
        last = None
        for m in matches:
            if m.group("val") in theme_values:
                last = m
        if not last:
            continue
        indent = last.group("indent")
        insert = f'\n{indent}<option value="kids-cartoon">🎈 Kids Cartoon — детская</option>'
        new_txt = txt[:last.end()] + insert + txt[last.end():]
        if not dry:
            _backup(rel)
            f.write_text(new_txt, encoding="utf-8")
        print(f"  {'~' if dry else '✓'} {rel}: +<option kids-cartoon>")
        applied += 1

    return applied, 0, 0


# ─────────────────────────────────────────────────────────────────────────
# CLI
# ─────────────────────────────────────────────────────────────────────────
def cmd_apply(dry: bool) -> int:
    print("BoWSys — Kids Cartoon TV theme")
    print(f"Корень: {ROOT}")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("themes/kids-cartoon.css", patch_theme_css),
        ("TvPanel.tsx (THEMES)",    patch_tvpanel),
        ("tv-extra.css (CSS FX)",   patch_extra_css),
        ("admin dropdown",          patch_admin_dropdown),
    ]:
        print(f"\n▶ {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e

    print("\n" + "═" * 72)
    print(f"Итого: ✓ {ta} применено · = {ts} уже было · ✗ {te} ошибок")
    if te:
        print("\n⚠ Проверь ✗ — файл в другом состоянии.")
    if not dry and ta:
        print(f"\nБэкап: {BACKUP_DIR}")
        print(f"Откат:  python3 {Path(__file__).name} --revert")
        print("\nДальше:")
        print("  1. npx vite build")
        print("  2. curl -X PUT http://127.0.0.1:3000/api/settings \\")
        print("       -H 'Content-Type: application/json' \\")
        print("       -d '{\"tvSettings\":{\"themeId\":\"kids-cartoon\",\"quality\":3}}'")
        print("  3. /tv/1 → Ctrl+Shift+R")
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
    print("⚠ Новый themes/kids-cartoon.css удалить вручную, если нужно")
    return 0


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
