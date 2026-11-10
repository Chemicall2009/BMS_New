#!/usr/bin/env python3
"""BoWSys — Themes Pack v2: шрифты + 5 новых тем + post-game + kids decor.

Делает:
  1. Обновляет themes/kids-cartoon.css — правильные шрифты + больше декора
  2. Создаёт 5 новых тем:
     - minecraft    (пиксельная, Press Start 2P / VT323)
     - handoff      (спортивная, Bebas Neue / Anton)
     - russia       (триколор, PT Sans / Roboto)
     - labubu       (милая игрушка, Baloo 2 / Fredoka)
     - popit        (антистресс-пузырьки, Fredoka One / Bubblegum Sans)
  3. TvPanel.tsx — добавляет 5 записей в THEMES
  4. tv-extra.css — модификаторы .tv-theme-* + post-game overlay в стиле темы
                   + увеличивает шрифты в результатах
  5. Админка — добавляет <option> в селектор тем
  6. kids-cartoon — больше эмодзи, облаков, пузырей, шариков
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
        for base in (ROOT / "src", ROOT / "tv", ROOT / "public", ROOT / "server", ROOT):
            if not base.exists():
                continue
            for p in base.rglob(name):
                s = str(p)
                if any(x in s for x in ("node_modules", "/dist/", "_patch_backups", "/build/")):
                    continue
                return p
    return None


def _find_themes_dir() -> Path | None:
    for base in (ROOT / "src", ROOT / "tv", ROOT / "public", ROOT / "server"):
        if not base.exists():
            continue
        for p in base.rglob("modern-dark.css"):
            s = str(p)
            if any(x in s for x in ("node_modules", "/dist/", "_patch_backups")):
                continue
            return p.parent
    return None


# ═══════════════════════════════════════════════════════════════════════════
# 1. THEMES CSS (переменные)
# ═══════════════════════════════════════════════════════════════════════════
THEME_FILES = {
    "kids-cartoon.css": """/* BoWSys — Kids Cartoon v2: правильные шрифты + акцент на детство */
@font-face {
  font-family: 'Baloo2Local';
  src: url('/fonts/Baloo2-ExtraBold.woff2') format('woff2'),
       url('/fonts/Baloo2-ExtraBold.ttf') format('truetype');
  font-weight: 800;
  font-display: swap;
}
@font-face {
  font-family: 'Baloo2Local';
  src: url('/fonts/Baloo2-Bold.woff2') format('woff2'),
       url('/fonts/Baloo2-Bold.ttf') format('truetype');
  font-weight: 700;
  font-display: swap;
}

:root {
  --bg: linear-gradient(180deg, #7DD3FC 0%, #BAE6FD 35%, #FEF3C7 100%);
  --header-bg: rgba(255, 255, 255, 0.88);
  --card-bg: rgba(255, 255, 255, 0.96);
  --card-border: rgba(251, 146, 60, 0.30);

  --accent: #F59E0B;
  --accent-text: #EA580C;
  --accent-dim: rgba(245, 158, 11, 0.28);
  --accent-glow: 0 6px 0 #B45309,
                 0 0 50px rgba(245, 158, 11, 0.6);

  --text-primary: #451A03;
  --text-secondary: #78350F;
  --fg-dim: #A16207;

  --table-header-bg: rgba(251, 191, 36, 0.30);
  --table-row-active: rgba(251, 191, 36, 0.45);

  --timer-bg: #EC4899;
  --timer-border: #FBCFE8;
  --timer-text: #ffffff;

  --ticker-bg: #7C2D12;
  --ticker-text: #FEF3C7;

  --event-strike: #F59E0B;
  --event-spare: #0EA5E9;
  --event-foul: #DC2626;
  --event-split: #A855F7;
  --event-turkey: #EA580C;

  /* Baloo 2 → самый детский и читаемый; fallback — системные «весёлые» */
  --font-family: 'Baloo2Local', 'Baloo 2', 'Fredoka One',
                 'Chalkboard SE', 'Comic Sans MS', 'Comic Neue',
                 system-ui, sans-serif;
}
""",

    "minecraft.css": """/* BoWSys — Minecraft: пиксельная, блочная */
@font-face {
  font-family: 'MinecraftLocal';
  src: url('/fonts/PressStart2P-Regular.woff2') format('woff2'),
       url('/fonts/PressStart2P-Regular.ttf') format('truetype');
  font-weight: 400;
  font-display: swap;
}

:root {
  --bg: linear-gradient(180deg, #3F3F46 0%, #27272A 45%, #1E1B4B 100%);
  --header-bg: rgba(30, 30, 30, 0.92);
  --card-bg: rgba(60, 60, 60, 0.88);
  --card-border: rgba(139, 195, 74, 0.35);

  --accent: #7CB342;
  --accent-text: #AEEA00;
  --accent-dim: rgba(124, 179, 66, 0.30);
  --accent-glow: 0 4px 0 #558B2F,
                 0 0 28px rgba(124, 179, 66, 0.55);

  --text-primary: #F5F5F5;
  --text-secondary: #A3E635;
  --fg-dim: #6B7280;

  --table-header-bg: rgba(124, 179, 66, 0.20);
  --table-row-active: rgba(124, 179, 66, 0.32);

  --timer-bg: #558B2F;
  --timer-border: #1A1A1A;
  --timer-text: #ffffff;

  --ticker-bg: #1A1A1A;
  --ticker-text: #AEEA00;

  --event-strike: #FBBF24;
  --event-spare: #38BDF8;
  --event-foul: #DC2626;
  --event-split: #A855F7;
  --event-turkey: #F97316;

  --font-family: 'MinecraftLocal', 'Press Start 2P', 'VT323',
                 'Courier New', monospace;
}
""",

    "handoff.css": """/* BoWSys — Handoff (спортивная): поле, мяч, свисток */
@font-face {
  font-family: 'BebasLocal';
  src: url('/fonts/BebasNeue-Bold.woff2') format('woff2'),
       url('/fonts/BebasNeue-Bold.ttf') format('truetype');
  font-weight: 700;
  font-display: swap;
}

:root {
  --bg: linear-gradient(135deg, #0C7C3F 0%, #15803D 45%, #064E3B 100%);
  --header-bg: rgba(6, 78, 59, 0.88);
  --card-bg: rgba(6, 78, 59, 0.55);
  --card-border: rgba(251, 191, 36, 0.35);

  --accent: #FBBF24;
  --accent-text: #FCD34D;
  --accent-dim: rgba(251, 191, 36, 0.28);
  --accent-glow: 0 4px 0 #B45309,
                 0 0 34px rgba(251, 191, 36, 0.45);

  --text-primary: #FFFFFF;
  --text-secondary: #FEF3C7;
  --fg-dim: rgba(255, 255, 255, 0.55);

  --table-header-bg: rgba(251, 191, 36, 0.18);
  --table-row-active: rgba(251, 191, 36, 0.30);

  --timer-bg: #DC2626;
  --timer-border: #FFFFFF;
  --timer-text: #FFFFFF;

  --ticker-bg: #064E3B;
  --ticker-text: #FEF3C7;

  --event-strike: #FBBF24;
  --event-spare: #38BDF8;
  --event-foul: #DC2626;
  --event-split: #A855F7;
  --event-turkey: #F97316;

  --font-family: 'BebasLocal', 'Bebas Neue', 'Anton', 'Impact',
                 'Roboto Condensed', system-ui, sans-serif;
}
""",

    "russia.css": """/* BoWSys — Россия: триколор, герб, кремль */
@font-face {
  font-family: 'PTSansLocal';
  src: url('/fonts/PTSans-Bold.woff2') format('woff2');
  font-weight: 700;
  font-display: swap;
}
@font-face {
  font-family: 'PTSansLocal';
  src: url('/fonts/PTSans-Regular.woff2') format('woff2');
  font-weight: 400;
  font-display: swap;
}

:root {
  /* Триколор: белый, синий, красный */
  --bg: linear-gradient(180deg,
        #FFFFFF 0%, #FFFFFF 33%,
        #0039A6 33%, #0039A6 66%,
        #D52B1E 66%, #D52B1E 100%);
  --header-bg: rgba(255, 255, 255, 0.94);
  --card-bg: rgba(255, 255, 255, 0.94);
  --card-border: rgba(0, 57, 166, 0.28);

  --accent: #0039A6;
  --accent-text: #D52B1E;
  --accent-dim: rgba(0, 57, 166, 0.22);
  --accent-glow: 0 4px 0 #002766,
                 0 0 34px rgba(0, 57, 166, 0.45);

  --text-primary: #0A0A0A;
  --text-secondary: #0039A6;
  --fg-dim: #6B7280;

  --table-header-bg: rgba(0, 57, 166, 0.12);
  --table-row-active: rgba(213, 43, 30, 0.15);

  --timer-bg: #D52B1E;
  --timer-border: #FFFFFF;
  --timer-text: #FFFFFF;

  --ticker-bg: #0039A6;
  --ticker-text: #FFFFFF;

  --event-strike: #D52B1E;
  --event-spare: #0039A6;
  --event-foul: #7F1D1D;
  --event-split: #B45309;
  --event-turkey: #DC2626;

  --font-family: 'PTSansLocal', 'PT Sans', 'Roboto', 'Arial',
                 system-ui, sans-serif;
}
""",

    "labubu.css": """/* BoWSys — Labubu: милая игрушка, пушистая, яркая */
@font-face {
  font-family: 'Baloo2Local';
  src: url('/fonts/Baloo2-ExtraBold.woff2') format('woff2');
  font-weight: 800;
  font-display: swap;
}

:root {
  --bg: linear-gradient(135deg, #FFE4E6 0%, #FBCFE8 40%, #DDD6FE 100%);
  --header-bg: rgba(255, 255, 255, 0.85);
  --card-bg: rgba(255, 255, 255, 0.94);
  --card-border: rgba(236, 72, 153, 0.28);

  --accent: #EC4899;
  --accent-text: #DB2777;
  --accent-dim: rgba(236, 72, 153, 0.25);
  --accent-glow: 0 6px 0 #9D174D,
                 0 0 40px rgba(236, 72, 153, 0.5);

  --text-primary: #831843;
  --text-secondary: #BE185D;
  --fg-dim: #F9A8D4;

  --table-header-bg: rgba(236, 72, 153, 0.16);
  --table-row-active: rgba(236, 72, 153, 0.32);

  --timer-bg: #A855F7;
  --timer-border: #FFFFFF;
  --timer-text: #FFFFFF;

  --ticker-bg: #831843;
  --ticker-text: #FBCFE8;

  --event-strike: #FBBF24;
  --event-spare: #38BDF8;
  --event-foul: #DC2626;
  --event-split: #A855F7;
  --event-turkey: #EC4899;

  --font-family: 'Baloo2Local', 'Baloo 2', 'Fredoka One',
                 'Comic Sans MS', system-ui, sans-serif;
}
""",

    "popit.css": """/* BoWSys — Pop It: пузырчатая антистресс-тема */
@font-face {
  font-family: 'FredokaLocal';
  src: url('/fonts/Fredoka-Bold.woff2') format('woff2');
  font-weight: 700;
  font-display: swap;
}

:root {
  --bg: linear-gradient(135deg,
        #A78BFA 0%, #F472B6 25%,
        #FBBF24 50%, #34D399 75%, #38BDF8 100%);
  --header-bg: rgba(255, 255, 255, 0.82);
  --card-bg: rgba(255, 255, 255, 0.92);
  --card-border: rgba(139, 92, 246, 0.30);

  --accent: #8B5CF6;
  --accent-text: #7C3AED;
  --accent-dim: rgba(139, 92, 246, 0.28);
  --accent-glow: 0 6px 0 #5B21B6,
                 0 0 40px rgba(139, 92, 246, 0.5);

  --text-primary: #1E1B4B;
  --text-secondary: #5B21B6;
  --fg-dim: #A78BFA;

  --table-header-bg: rgba(139, 92, 246, 0.14);
  --table-row-active: rgba(236, 72, 153, 0.25);

  --timer-bg: #EC4899;
  --timer-border: #FFFFFF;
  --timer-text: #FFFFFF;

  --ticker-bg: #1E1B4B;
  --ticker-text: #FBCFE8;

  --event-strike: #FBBF24;
  --event-spare: #38BDF8;
  --event-foul: #DC2626;
  --event-split: #A855F7;
  --event-turkey: #F472B6;

  --font-family: 'FredokaLocal', 'Fredoka One', 'Bubblegum Sans',
                 'Comic Sans MS', system-ui, sans-serif;
}
""",
}


# ═══════════════════════════════════════════════════════════════════════════
# 2. THEMES entries (для TvPanel.tsx)
# ═══════════════════════════════════════════════════════════════════════════
THEME_ENTRIES = {
    "minecraft": """  "minecraft": {
    bg: "bg-gradient-to-b from-[#3F3F46] via-[#27272A] to-[#1E1B4B]",
    headerBg: "bg-[#1E1E1E]/90 backdrop-blur-sm",
    accent: "bg-[#7CB342]",
    accentText: "text-[#AEEA00]",
    accentGlow: "shadow-[0_4px_0_#558B2F,0_0_28px_rgba(124,179,66,0.55)]",
    cardBg: "bg-[#3C3C3C]/85",
    cardBorder: "border-[#8BC34A]/35",
    textPrimary: "text-[#F5F5F5]",
    textSecondary: "text-[#A3E635]",
    tableHeaderBg: "bg-[#7CB342]/20",
    tableRowHover: "hover:bg-[#7CB342]/10",
    tableRowActive: "bg-[#7CB342]/30",
    timerBg: "bg-[#558B2F]",
    timerBorder: "border-[#1A1A1A]",
    timerText: "text-white",
    tickerBg: "bg-[#1A1A1A]",
    tickerText: "text-[#AEEA00]",
    glowColor: "rgba(124, 179, 66, 0.15)",
    fontFamily: "font-['Press_Start_2P',_'VT323',monospace]",
  },""",

    "handoff": """  "handoff": {
    bg: "bg-gradient-to-br from-[#0C7C3F] via-[#15803D] to-[#064E3B]",
    headerBg: "bg-[#064E3B]/85 backdrop-blur-xl",
    accent: "bg-[#FBBF24]",
    accentText: "text-[#FCD34D]",
    accentGlow: "shadow-[0_4px_0_#B45309,0_0_34px_rgba(251,191,36,0.45)]",
    cardBg: "bg-[#064E3B]/55",
    cardBorder: "border-[#FBBF24]/35",
    textPrimary: "text-white",
    textSecondary: "text-[#FEF3C7]",
    tableHeaderBg: "bg-[#FBBF24]/15",
    tableRowHover: "hover:bg-[#FBBF24]/8",
    tableRowActive: "bg-[#FBBF24]/25",
    timerBg: "bg-[#DC2626]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#064E3B]",
    tickerText: "text-[#FEF3C7]",
    glowColor: "rgba(251, 191, 36, 0.18)",
    fontFamily: "font-['Bebas_Neue',_'Anton',sans-serif]",
  },""",

    "russia": """  "russia": {
    bg: "bg-[linear-gradient(180deg,#FFFFFF_0%,#FFFFFF_33%,#0039A6_33%,#0039A6_66%,#D52B1E_66%,#D52B1E_100%)]",
    headerBg: "bg-white/95 backdrop-blur-md",
    accent: "bg-[#0039A6]",
    accentText: "text-[#D52B1E]",
    accentGlow: "shadow-[0_4px_0_#002766,0_0_34px_rgba(0,57,166,0.45)]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#0039A6]/30",
    textPrimary: "text-[#0A0A0A]",
    textSecondary: "text-[#0039A6]",
    tableHeaderBg: "bg-[#0039A6]/12",
    tableRowHover: "hover:bg-[#0039A6]/5",
    tableRowActive: "bg-[#D52B1E]/15",
    timerBg: "bg-[#D52B1E]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#0039A6]",
    tickerText: "text-white",
    glowColor: "rgba(0, 57, 166, 0.10)",
    fontFamily: "font-['PT_Sans','Roboto',sans-serif]",
  },""",

    "labubu": """  "labubu": {
    bg: "bg-gradient-to-br from-[#FFE4E6] via-[#FBCFE8] to-[#DDD6FE]",
    headerBg: "bg-white/85 backdrop-blur-xl",
    accent: "bg-[#EC4899]",
    accentText: "text-[#DB2777]",
    accentGlow: "shadow-[0_6px_0_#9D174D,0_0_40px_rgba(236,72,153,0.5)]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#EC4899]/30",
    textPrimary: "text-[#831843]",
    textSecondary: "text-[#BE185D]",
    tableHeaderBg: "bg-[#EC4899]/15",
    tableRowHover: "hover:bg-[#EC4899]/5",
    tableRowActive: "bg-[#EC4899]/30",
    timerBg: "bg-[#A855F7]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#831843]",
    tickerText: "text-[#FBCFE8]",
    glowColor: "rgba(236, 72, 153, 0.14)",
    fontFamily: "font-['Baloo_2',_'Fredoka_One',cursive]",
  },""",

    "popit": """  "popit": {
    bg: "bg-[linear-gradient(135deg,#A78BFA_0%,#F472B6_25%,#FBBF24_50%,#34D399_75%,#38BDF8_100%)]",
    headerBg: "bg-white/85 backdrop-blur-xl",
    accent: "bg-[#8B5CF6]",
    accentText: "text-[#7C3AED]",
    accentGlow: "shadow-[0_6px_0_#5B21B6,0_0_40px_rgba(139,92,246,0.5)]",
    cardBg: "bg-white/92",
    cardBorder: "border-[#8B5CF6]/30",
    textPrimary: "text-[#1E1B4B]",
    textSecondary: "text-[#5B21B6]",
    tableHeaderBg: "bg-[#8B5CF6]/14",
    tableRowHover: "hover:bg-[#8B5CF6]/5",
    tableRowActive: "bg-[#EC4899]/25",
    timerBg: "bg-[#EC4899]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#1E1B4B]",
    tickerText: "text-[#FBCFE8]",
    glowColor: "rgba(139, 92, 246, 0.16)",
    fontFamily: "font-['Fredoka_One',_'Bubblegum_Sans',cursive]",
  },""",
}


# ═══════════════════════════════════════════════════════════════════════════
# 3. CSS-модификаторы + post-game + увеличенные шрифты
# ═══════════════════════════════════════════════════════════════════════════
EXTRA_CSS = r"""

/* ═══════════════════════════════════════════════════════════════════════════
   BoWSys Themes Pack v2
   ═══════════════════════════════════════════════════════════════════════════ */

/* ─────────────────────── ПОСТ-ИГРА: увеличенные шрифты ─────────────────── */
.tv-postgame .tv-result-card td {
  font-size: clamp(14px, 1.6vw, 24px) !important;
  padding: clamp(4px, .7vh, 10px) 8px !important;
  line-height: 1.15 !important;
}
.tv-postgame .tv-result-card th {
  font-size: clamp(11px, 1vw, 15px) !important;
}
.tv-postgame .tv-result-card h3 {
  font-size: clamp(12px, 1.1vw, 18px) !important;
  letter-spacing: 0.2em !important;
  margin-bottom: clamp(6px, 1vh, 14px) !important;
}
.tv-postgame .tv-result-card .tv-rank {
  width: clamp(24px, 2.2vw, 34px) !important;
  height: clamp(24px, 2.2vw, 34px) !important;
  font-size: clamp(12px, 1.1vw, 16px) !important;
}
.tv-postgame .tv-invite {
  font-size: clamp(18px, 2.6vw, 42px) !important;
}
.tv-postgame h2 {
  font-size: clamp(26px, 4.2vw, 62px) !important;
}
/* Ограничение высоты — чтобы всегда влезало даже с 6 игроками */
@media (max-height: 820px) {
  .tv-postgame .tv-result-card td { font-size: clamp(12px, 1.4vw, 20px) !important; }
  .tv-postgame .tv-result-card h3 { font-size: clamp(10px, 1vw, 14px) !important; }
  .tv-postgame h2 { font-size: clamp(22px, 3.6vw, 52px) !important; }
  .tv-postgame .tv-invite { font-size: clamp(16px, 2.2vw, 34px) !important; }
}
@media (max-height: 700px) {
  .tv-postgame .tv-result-card td { font-size: clamp(11px, 1.2vw, 17px) !important; }
  .tv-postgame .tv-result-card h3 { font-size: 10px !important; }
  .tv-postgame h2 { font-size: clamp(18px, 3vw, 42px) !important; }
}

/* Пост-игра по темам — принудительно в стиле темы */
.tv-theme-kids-cartoon .tv-postgame,
.tv-theme-labubu .tv-postgame,
.tv-theme-popit .tv-postgame {
  background: rgba(255, 255, 255, 0.94) !important;
  backdrop-filter: blur(20px) !important;
  color: #451A03 !important;
}
.tv-theme-kids-cartoon .tv-postgame .tv-result-card,
.tv-theme-labubu .tv-postgame .tv-result-card,
.tv-theme-popit .tv-postgame .tv-result-card {
  background: linear-gradient(145deg, rgba(251, 191, 36, 0.15), rgba(236, 72, 153, 0.10)) !important;
  border-width: 4px !important;
  border-style: solid !important;
}
.tv-theme-kids-cartoon .tv-postgame .tv-result-card--gold,
.tv-theme-labubu .tv-postgame .tv-result-card--gold,
.tv-theme-popit .tv-postgame .tv-result-card--gold {
  border-color: rgba(245, 158, 11, 0.6) !important;
}
.tv-theme-kids-cartoon .tv-postgame .tv-result-card h3,
.tv-theme-labubu .tv-postgame .tv-result-card h3,
.tv-theme-popit .tv-postgame .tv-result-card h3 {
  color: #EA580C !important;
  -webkit-text-fill-color: #EA580C !important;
}
.tv-theme-kids-cartoon .tv-postgame .tv-result-card td,
.tv-theme-labubu .tv-postgame .tv-result-card td,
.tv-theme-popit .tv-postgame .tv-result-card td {
  color: #451A03 !important;
  font-weight: 800 !important;
}
.tv-theme-kids-cartoon .tv-postgame h2,
.tv-theme-labubu .tv-postgame h2,
.tv-theme-popit .tv-postgame h2 {
  -webkit-text-stroke: 4px #451A03 !important;
  paint-order: stroke fill !important;
  color: #F59E0B !important;
  -webkit-text-fill-color: #F59E0B !important;
  text-shadow:
    0 6px 0 #B45309,
    0 12px 24px rgba(69, 26, 3, 0.35) !important;
}

/* Minecraft post-game */
.tv-theme-minecraft .tv-postgame {
  background: rgba(26, 26, 26, 0.94) !important;
  color: #F5F5F5 !important;
}
.tv-theme-minecraft .tv-postgame h2,
.tv-theme-minecraft .tv-postgame .tv-result-card h3 {
  font-family: 'Press Start 2P', 'VT323', monospace !important;
  letter-spacing: 0.05em !important;
  text-transform: uppercase;
}
.tv-theme-minecraft .tv-postgame .tv-result-card {
  background: rgba(60, 60, 60, 0.88) !important;
  border-width: 4px !important;
  border-style: solid !important;
  border-color: #7CB342 !important;
  border-radius: 4px !important;
  box-shadow: inset 0 0 0 2px #558B2F, 0 8px 0 #1A1A1A !important;
}
.tv-theme-minecraft .tv-postgame .tv-rank {
  border-radius: 0 !important;
  background: #7CB342 !important;
  color: #1A1A1A !important;
}

/* Handoff post-game */
.tv-theme-handoff .tv-postgame {
  background: rgba(6, 78, 59, 0.92) !important;
  color: #FEF3C7 !important;
}
.tv-theme-handoff .tv-postgame h2,
.tv-theme-handoff .tv-postgame .tv-result-card h3 {
  font-family: 'Bebas Neue', 'Anton', Impact, sans-serif !important;
  letter-spacing: 0.08em !important;
  text-transform: uppercase;
}
.tv-theme-handoff .tv-postgame .tv-result-card {
  background: rgba(12, 124, 63, 0.55) !important;
  border: 3px solid #FBBF24 !important;
  box-shadow: 0 8px 0 rgba(251, 191, 36, 0.3) !important;
}

/* Russia post-game */
.tv-theme-russia .tv-postgame {
  background: rgba(255, 255, 255, 0.97) !important;
  color: #0A0A0A !important;
}
.tv-theme-russia .tv-postgame h2 {
  color: #D52B1E !important;
  -webkit-text-fill-color: #D52B1E !important;
}
.tv-theme-russia .tv-postgame .tv-result-card {
  background: linear-gradient(180deg, #FFFFFF, #F1F5F9) !important;
  border: 3px solid #0039A6 !important;
  box-shadow: 0 8px 0 rgba(0, 57, 166, 0.25) !important;
}
.tv-theme-russia .tv-postgame .tv-result-card--gold {
  border-color: #D52B1E !important;
}
.tv-theme-russia .tv-postgame .tv-result-card h3 {
  color: #0039A6 !important;
  -webkit-text-fill-color: #0039A6 !important;
}

/* ═══════════════════════════════════════════════════════════════════════════
   KIDS-CARTOON v2 — больше декора (эмодзи, облака, пузыри, шарики, звёзды)
   ═══════════════════════════════════════════════════════════════════════════ */

.tv-theme-kids-cartoon {
  --tv-accent: #F59E0B;
  --tv-lens: rgba(251, 191, 36, 0.4);
  --tv-lens-ring: #fff;
}

/* Облака — крупнее, больше, плавают */
.tv-theme-kids-cartoon::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    radial-gradient(ellipse 140px 60px at 12% 18%, rgba(255,255,255,0.95), transparent 70%),
    radial-gradient(ellipse 180px 70px at 22% 22%, rgba(255,255,255,0.9), transparent 70%),
    radial-gradient(ellipse 120px 50px at 72% 14%, rgba(255,255,255,0.95), transparent 70%),
    radial-gradient(ellipse 200px 80px at 82% 20%, rgba(255,255,255,0.9), transparent 70%),
    radial-gradient(ellipse 130px 55px at 45% 88%, rgba(255,255,255,0.85), transparent 70%),
    radial-gradient(ellipse 100px 45px at 5% 75%, rgba(255,255,255,0.75), transparent 70%),
    radial-gradient(ellipse 110px 50px at 95% 80%, rgba(255,255,255,0.75), transparent 70%);
  animation: kidsClouds 40s ease-in-out infinite;
}
@keyframes kidsClouds {
  0%, 100% { transform: translateX(0); }
  50%      { transform: translateX(-30px); }
}

/* Радуга сверху */
.tv-theme-kids-cartoon::after {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 120%;
  height: 10px;
  pointer-events: none;
  z-index: 1;
  background: linear-gradient(90deg,
    #EF4444 0%, #F97316 16.6%, #FBBF24 33.3%,
    #10B981 50%, #0EA5E9 66.6%, #8B5CF6 83.3%, #EC4899 100%);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

/* Декор-эмодзи в 4 угла + радуга + звёзды */
.tv-theme-kids-cartoon .tv-root {
  position: relative;
}

/* Пузыри — плавают по всему экрану через ::before на main */
.tv-theme-kids-cartoon .tv-root > main::before {
  content: "🎈 🎈 🎈 🦋 🌟 🎈 🌈 🎈 🎉";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  font-size: 0;
  background-image:
    radial-gradient(circle 20px at 8% 30%, rgba(236,72,153,0.35), transparent 70%),
    radial-gradient(circle 16px at 18% 60%, rgba(56,189,248,0.35), transparent 70%),
    radial-gradient(circle 24px at 88% 40%, rgba(251,191,36,0.40), transparent 70%),
    radial-gradient(circle 18px at 92% 70%, rgba(168,85,247,0.35), transparent 70%),
    radial-gradient(circle 22px at 42% 12%, rgba(16,185,129,0.30), transparent 70%),
    radial-gradient(circle 14px at 60% 78%, rgba(239,68,68,0.30), transparent 70%),
    radial-gradient(circle 20px at 28% 85%, rgba(56,189,248,0.35), transparent 70%),
    radial-gradient(circle 16px at 74% 88%, rgba(236,72,153,0.35), transparent 70%);
  animation: kidsBubblesFloat 12s ease-in-out infinite;
}
@keyframes kidsBubblesFloat {
  0%, 100% { transform: translateY(0); opacity: 0.6; }
  50%      { transform: translateY(-16px); opacity: 0.95; }
}

/* Декор-эмодзи по 4 углам + по бокам (без текста, font-size: 0, фон) */
.tv-theme-kids-cartoon .tv-root::before {
  content: "🌈 🐻 🐰 🦄 🎈 ⭐ 🦋 🌟 🎉 🎈 🐸 🦊";
  position: absolute;
  inset: 0;
  font-size: 0;
  pointer-events: none;
  z-index: 7;
  background-image:
    url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='80' font-size='80'>🌈</text></svg>"),
    url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='80' font-size='80'>⭐</text></svg>"),
    url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='80' font-size='80'>🐻</text></svg>"),
    url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='80' font-size='80'>🐰</text></svg>"),
    url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='80' font-size='80'>🎈</text></svg>"),
    url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='80' font-size='80'>🎉</text></svg>");
  background-position:
    12px 12px,
    right 12px top 12px,
    12px bottom 12px,
    right 12px bottom 12px,
    center 6% center,
    center bottom 4%;
  background-size: 44px 44px;
  background-repeat: no-repeat;
  animation: kidsTwinkle 3s ease-in-out infinite;
}
@keyframes kidsTwinkle {
  0%, 100% { opacity: 0.65; transform: scale(1); }
  50%      { opacity: 1; transform: scale(1.05); }
}

/* Пухлые карточки */
.tv-theme-kids-cartoon .tv-root > main > div,
.tv-theme-kids-cartoon .tv-footer > div,
.tv-theme-kids-cartoon .tv-result-card {
  border-width: 4px !important;
  border-color: rgba(251, 146, 60, 0.45) !important;
  border-radius: 36px !important;
  box-shadow:
    0 10px 0 rgba(120, 53, 15, 0.18),
    0 20px 40px rgba(251, 146, 60, 0.28) !important;
}

/* Таблица — как в детской книжке */
.tv-theme-kids-cartoon .tv-score-table th {
  font-weight: 900;
  font-size: 1.15em;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #7C2D12 !important;
  background: linear-gradient(180deg, #FEF3C7, #FDE68A) !important;
  border-bottom: 4px dashed #F59E0B;
}
.tv-theme-kids-cartoon .tv-score-table td {
  border-left: 2px dotted rgba(251, 146, 60, 0.35);
}

/* Активный игрок — скачет как мячик */
.tv-theme-kids-cartoon .tv-row-current {
  animation: kidsBounce 1.6s ease-in-out infinite;
  background: linear-gradient(90deg, rgba(251,191,36,0.45), rgba(251,191,36,0.15)) !important;
}
@keyframes kidsBounce {
  0%, 100% { transform: translateY(0) scale(1); }
  30%      { transform: translateY(-5px) scale(1.012); }
  60%      { transform: translateY(0) scale(1); }
}
.tv-theme-kids-cartoon .tv-row-current .tv-avatar {
  animation: kidsWiggle 1.2s ease-in-out infinite;
  background: linear-gradient(135deg, #FBBF24, #F59E0B, #EA580C) !important;
  box-shadow:
    0 0 0 5px #fff,
    0 0 0 9px #FBBF24,
    0 0 32px rgba(245, 158, 11, 0.9) !important;
}
@keyframes kidsWiggle {
  0%, 100% { transform: rotate(-8deg) scale(1.1); }
  50%      { transform: rotate(8deg) scale(1.15); }
}
.tv-theme-kids-cartoon .tv-row-current .tv-player-name {
  background: linear-gradient(90deg, #EF4444, #F59E0B, #10B981, #0EA5E9, #8B5CF6, #EC4899);
  background-size: 300% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: kidsRainbow 4s linear infinite;
  font-weight: 900 !important;
}
@keyframes kidsRainbow { to { background-position: 300% 0; } }

/* Таймер — «леденец» */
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

/* Кегли — воздушные шарики 3 цветов */
.tv-theme-kids-cartoon .pin-dot.standing {
  animation: kidsPinFloat 2.4s ease-in-out infinite;
  background: radial-gradient(circle at 30% 30%, #FBBF24, #EA580C) !important;
  box-shadow: 0 0 0 4px #fff, 0 0 20px rgba(251,146,60,0.75) !important;
}
.tv-theme-kids-cartoon .pin-dot.standing:nth-child(2n) {
  animation-delay: .4s;
  background: radial-gradient(circle at 30% 30%, #38BDF8, #0EA5E9) !important;
}
.tv-theme-kids-cartoon .pin-dot.standing:nth-child(3n) {
  animation-delay: .8s;
  background: radial-gradient(circle at 30% 30%, #F472B6, #EC4899) !important;
}
@keyframes kidsPinFloat {
  0%, 100% { transform: translateY(0) scale(1); }
  50%      { transform: translateY(-6px) scale(1.12); }
}

/* X / — звёзды */
.tv-theme-kids-cartoon .roll-strike {
  background: linear-gradient(135deg, #FBBF24, #F59E0B, #EA580C);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  font-size: 1.45em !important;
  font-weight: 900 !important;
  animation: kidsStarPulse 1.5s ease-in-out infinite;
  filter: drop-shadow(0 2px 6px rgba(245,158,11,0.7));
}
.tv-theme-kids-cartoon .roll-spare {
  background: linear-gradient(135deg, #38BDF8, #0EA5E9);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  font-size: 1.45em !important;
  font-weight: 900 !important;
  animation: kidsStarPulse 1.5s ease-in-out infinite;
  filter: drop-shadow(0 2px 6px rgba(14,165,233,0.7));
}
@keyframes kidsStarPulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.18) rotate(-3deg); }
}

/* Баннеры — пухлый 3D-текст с обводкой */
.tv-theme-kids-cartoon .event-banner .banner-text {
  -webkit-text-stroke: 6px #451A03;
  paint-order: stroke fill;
  text-shadow:
    0 4px 0 #451A03,
    0 8px 0 rgba(69,26,3,0.5),
    0 14px 24px rgba(69,26,3,0.5);
  animation: kidsBanner 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes kidsBanner {
  0%   { transform: scale(0.3) rotate(-20deg); opacity: 0; }
  50%  { transform: scale(1.2) rotate(8deg); opacity: 1; }
  100% { transform: scale(1) rotate(0); opacity: 1; }
}

/* Ticker — шоколадная плитка */
.tv-theme-kids-cartoon .tv-ticker {
  background: linear-gradient(90deg, #7C2D12, #92400E, #7C2D12) !important;
  background-size: 200% 100%;
  animation: kidsRainbow 10s linear infinite;
  font-weight: 900 !important;
}

/* ═══════════════════════════════════════════════════════════════════════════
   MINECRAFT — пиксельный стиль
   ═══════════════════════════════════════════════════════════════════════════ */
.tv-theme-minecraft { --tv-accent: #7CB342; --tv-lens: rgba(124,179,66,.35); --tv-lens-ring: #AEEA00; }
.tv-theme-minecraft::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    linear-gradient(rgba(124,179,66,0.06) 2px, transparent 2px),
    linear-gradient(90deg, rgba(124,179,66,0.06) 2px, transparent 2px);
  background-size: 48px 48px;
  animation: mcGrid 20s linear infinite;
}
@keyframes mcGrid { to { background-position: 48px 48px; } }

.tv-theme-minecraft .tv-root > main > div,
.tv-theme-minecraft .tv-footer > div {
  border: 4px solid #7CB342 !important;
  border-radius: 4px !important;
  box-shadow: inset 0 0 0 2px #558B2F, 0 8px 0 #1A1A1A !important;
  font-family: 'Press Start 2P', 'VT323', monospace !important;
}
.tv-theme-minecraft .tv-score-table th {
  background: #558B2F !important;
  color: #F5F5F5 !important;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 2px solid #1A1A1A !important;
}
.tv-theme-minecraft .tv-score-table td {
  border-left: 2px solid rgba(124,179,66,0.25);
}
.tv-theme-minecraft .tv-avatar {
  border-radius: 0 !important;
  background: #558B2F !important;
  box-shadow: 4px 4px 0 #1A1A1A !important;
}
.tv-theme-minecraft .tv-row-current {
  background: rgba(124,179,66,0.25) !important;
  box-shadow: inset 4px 0 0 #AEEA00 !important;
}
.tv-theme-minecraft .tv-row-current .tv-player-name {
  color: #AEEA00 !important;
  text-shadow: 2px 2px 0 #1A1A1A;
}
.tv-theme-minecraft .pin-dot.standing {
  background: #7CB342 !important;
  border-radius: 0 !important;
  box-shadow: 2px 2px 0 #1A1A1A !important;
}
.tv-theme-minecraft .event-banner .banner-text {
  font-family: 'Press Start 2P', monospace !important;
  -webkit-text-stroke: 3px #1A1A1A;
  paint-order: stroke fill;
  text-shadow: 6px 6px 0 #1A1A1A !important;
}

/* ═══════════════════════════════════════════════════════════════════════════
   HANDOFF — спортивная: поле, мяч, свисток
   ═══════════════════════════════════════════════════════════════════════════ */
.tv-theme-handoff { --tv-accent: #FBBF24; --tv-lens: rgba(251,191,36,.35); --tv-lens-ring: #FCD34D; }
.tv-theme-handoff::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 80px, transparent 80px 160px),
    radial-gradient(circle at center, rgba(255,255,255,0.04) 30%, transparent 70%);
}
.tv-theme-handoff .tv-root > main > div,
.tv-theme-handoff .tv-footer > div {
  border: 3px solid rgba(251,191,36,0.5) !important;
  border-radius: 8px !important;
  box-shadow: 0 8px 0 rgba(251,191,36,0.3), 0 0 40px rgba(251,191,36,0.2) !important;
}
.tv-theme-handoff .tv-row-current {
  background: rgba(251,191,36,0.22) !important;
  box-shadow: inset 6px 0 0 #FBBF24 !important;
}
.tv-theme-handoff .tv-row-current .tv-player-name {
  color: #FCD34D !important;
  letter-spacing: 0.05em;
}
.tv-theme-handoff .event-banner .banner-text {
  font-family: 'Bebas Neue', 'Anton', Impact, sans-serif !important;
  letter-spacing: 0.1em;
  text-shadow:
    0 6px 0 #B45309,
    0 12px 24px rgba(0,0,0,0.5) !important;
}

/* ═══════════════════════════════════════════════════════════════════════════
   RUSSIA — триколор, кремль, герб
   ═══════════════════════════════════════════════════════════════════════════ */
.tv-theme-russia { --tv-accent: #0039A6; --tv-lens: rgba(0,57,166,.3); --tv-lens-ring: #D52B1E; }
.tv-theme-russia::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    radial-gradient(circle at 50% 15%, rgba(255,215,0,0.10), transparent 40%);
}
.tv-theme-russia .tv-root > main > div,
.tv-theme-russia .tv-footer > div {
  border: 3px solid rgba(0,57,166,0.4) !important;
  box-shadow: 0 8px 0 rgba(213,43,30,0.25), 0 16px 32px rgba(0,57,166,0.2) !important;
}
.tv-theme-russia .tv-row-current {
  background: linear-gradient(90deg, rgba(213,43,30,0.18), rgba(0,57,166,0.10)) !important;
}
.tv-theme-russia .tv-row-current .tv-player-name {
  color: #D52B1E !important;
}
.tv-theme-russia .tv-row-current .tv-avatar {
  background: linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 33%, #0039A6 33%, #0039A6 66%, #D52B1E 66%, #D52B1E 100%) !important;
  color: transparent !important;
  box-shadow: 0 0 0 3px #FFFFFF, 0 0 0 6px #0039A6 !important;
}
.tv-theme-russia .event-banner .banner-text {
  -webkit-text-stroke: 3px #0039A6;
  paint-order: stroke fill;
  color: #D52B1E !important;
  -webkit-text-fill-color: #D52B1E !important;
  text-shadow: 0 6px 0 rgba(0,0,0,0.25) !important;
}

/* ═══════════════════════════════════════════════════════════════════════════
   LABUBU — милая игрушка, пушистая, розово-фиолетовая
   ═══════════════════════════════════════════════════════════════════════════ */
.tv-theme-labubu { --tv-accent: #EC4899; --tv-lens: rgba(236,72,153,.35); --tv-lens-ring: #FFFFFF; }
.tv-theme-labubu::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    radial-gradient(circle 60px at 12% 25%, rgba(255,255,255,0.9), transparent 70%),
    radial-gradient(circle 45px at 88% 30%, rgba(255,255,255,0.85), transparent 70%),
    radial-gradient(circle 55px at 20% 75%, rgba(255,255,255,0.8), transparent 70%),
    radial-gradient(circle 40px at 78% 82%, rgba(255,255,255,0.85), transparent 70%),
    radial-gradient(circle 30px at 50% 15%, rgba(255,255,255,0.85), transparent 70%);
  animation: kidsClouds 25s ease-in-out infinite;
}
.tv-theme-labubu .tv-root > main > div,
.tv-theme-labubu .tv-footer > div {
  border-width: 4px !important;
  border-color: rgba(236,72,153,0.4) !important;
  border-radius: 32px !important;
  box-shadow: 0 10px 0 rgba(157,23,77,0.18), 0 20px 40px rgba(236,72,153,0.25) !important;
}
.tv-theme-labubu .tv-row-current {
  background: linear-gradient(90deg, rgba(236,72,153,0.25), rgba(168,85,247,0.15)) !important;
  animation: kidsBounce 2s ease-in-out infinite;
}
.tv-theme-labubu .tv-row-current .tv-avatar {
  animation: kidsWiggle 1.4s ease-in-out infinite;
  background: linear-gradient(135deg, #F472B6, #EC4899, #A855F7) !important;
  box-shadow: 0 0 0 4px #fff, 0 0 30px rgba(236,72,153,0.8) !important;
}
.tv-theme-labubu .tv-row-current .tv-player-name {
  color: #DB2777 !important;
  font-weight: 900 !important;
}
.tv-theme-labubu .event-banner .banner-text {
  -webkit-text-stroke: 5px #831843;
  paint-order: stroke fill;
  text-shadow: 0 6px 0 #831843, 0 12px 24px rgba(131,24,67,0.4) !important;
}

/* ═══════════════════════════════════════════════════════════════════════════
   POP IT — пузырчатая антистресс-тема
   ═══════════════════════════════════════════════════════════════════════════ */
.tv-theme-popit { --tv-accent: #8B5CF6; --tv-lens: rgba(139,92,246,.35); --tv-lens-ring: #FFFFFF; }
.tv-theme-popit::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    radial-gradient(circle 24px at 8% 15%, rgba(255,255,255,0.6), transparent 70%),
    radial-gradient(circle 20px at 20% 40%, rgba(255,255,255,0.5), transparent 70%),
    radial-gradient(circle 30px at 88% 20%, rgba(255,255,255,0.55), transparent 70%),
    radial-gradient(circle 18px at 78% 60%, rgba(255,255,255,0.5), transparent 70%),
    radial-gradient(circle 26px at 15% 85%, rgba(255,255,255,0.55), transparent 70%),
    radial-gradient(circle 22px at 85% 88%, rgba(255,255,255,0.6), transparent 70%),
    radial-gradient(circle 32px at 50% 8%, rgba(255,255,255,0.5), transparent 70%);
  animation: popitBubbles 8s ease-in-out infinite;
}
@keyframes popitBubbles {
  0%, 100% { transform: scale(1); opacity: 0.7; }
  50%      { transform: scale(1.1); opacity: 1; }
}
.tv-theme-popit .tv-root > main > div,
.tv-theme-popit .tv-footer > div {
  border-width: 4px !important;
  border-color: rgba(139,92,246,0.4) !important;
  border-radius: 40px !important;
  box-shadow: 0 10px 0 rgba(91,33,182,0.18), 0 20px 40px rgba(139,92,246,0.25) !important;
}
.tv-theme-popit .tv-row-current {
  background: linear-gradient(90deg, rgba(236,72,153,0.20), rgba(139,92,246,0.20)) !important;
  animation: popitPulse 1.4s ease-in-out infinite;
}
@keyframes popitPulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.01); }
}
.tv-theme-popit .tv-row-current .tv-avatar {
  animation: popitBounce 1s ease-in-out infinite;
  background: radial-gradient(circle at 30% 30%, #F472B6, #EC4899) !important;
  box-shadow: 0 0 0 4px #fff, 0 0 26px rgba(236,72,153,0.8) !important;
}
@keyframes popitBounce {
  0%, 100% { transform: translateY(0) scale(1); }
  50%      { transform: translateY(-4px) scale(1.08); }
}
.tv-theme-popit .pin-dot.standing {
  animation: popitPinPulse 1.5s ease-in-out infinite;
}
@keyframes popitPinPulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.2); }
}
.tv-theme-popit .event-banner .banner-text {
  -webkit-text-stroke: 5px #1E1B4B;
  paint-order: stroke fill;
  text-shadow: 0 6px 0 #1E1B4B, 0 12px 24px rgba(30,27,75,0.4) !important;
}
"""


# ═══════════════════════════════════════════════════════════════════════════
# Патчи
# ═══════════════════════════════════════════════════════════════════════════
def patch_theme_files(dry: bool) -> tuple[int, int, int]:
    themes_dir = _find_themes_dir()
    if not themes_dir:
        print("  ✗ themes/ с modern-dark.css не найден")
        return 0, 0, len(THEME_FILES)
    a = s = e = 0
    for name, content in THEME_FILES.items():
        fp = themes_dir / name
        rel = str(fp.relative_to(ROOT))
        if fp.is_file() and content[:80] in fp.read_text(encoding="utf-8"):
            print(f"  = {rel} (уже существует)")
            s += 1
            continue
        if not dry:
            if fp.exists():
                _backup(rel)
            fp.parent.mkdir(parents=True, exist_ok=True)
            fp.write_text(content, encoding="utf-8")
        print(f"  {'~' if dry else '✓'} {rel}")
        a += 1
    return a, s, e


def _patch_theme_entry(text: str, key: str, entry: str) -> tuple[str, bool]:
    """Вставляет entry в THEMES[key], если его нет."""
    if f'"{key}":' in text:
        return text, False

    m = re.search(r'const\s+THEMES\s*(?::\s*[^=]+)?=\s*\{', text)
    if not m:
        return text, False
    open_pos = m.end()
    depth = 1
    i = open_pos
    while i < len(text) and depth > 0:
        c = text[i]
        if c == '{': depth += 1
        elif c == '}': depth -= 1
        i += 1
    if depth != 0:
        return text, False
    close_pos = i - 1

    before = text[:close_pos]
    after = text[close_pos:]
    before_r = before.rstrip()
    if before_r.endswith(','):
        before_r_stripped = before_r
    elif before_r.endswith('}'):
        before_r_stripped = before_r + ','
    else:
        return text, False

    new_text = before_r_stripped + '\n\n' + entry + '\n' + after
    return new_text, True


def patch_tvpanel(dry: bool) -> tuple[int, int, int]:
    fp = _find_first("TvPanel.tsx")
    if not fp:
        print("  ✗ TvPanel.tsx не найден")
        return 0, 0, 1
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    a = s = e = 0

    for key, entry in THEME_ENTRIES.items():
        if f'"{key}":' in text:
            print(f"  = THEMES['{key}'] уже есть")
            s += 1
            continue
        new_text, ok = _patch_theme_entry(text, key, entry)
        if ok:
            text = new_text
            print(f"  {'~' if dry else '✓'} THEMES['{key}']")
            a += 1
        else:
            print(f"  ✗ THEMES['{key}'] — не удалось вставить")
            e += 1

    if a and not dry:
        _backup(rel)
        fp.write_text(text, encoding="utf-8")
    return a, s, e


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

    # Маркер «Themes Pack v2» — если уже есть, ничего не делаем
    if "BoWSys Themes Pack v2" in text:
        print(f"  = {rel}: Themes Pack v2 уже есть")
        return 0, 1, 0

    if not dry:
        _backup(rel)
        fp.write_text(text.rstrip() + "\n" + EXTRA_CSS, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} {rel}: +{len(EXTRA_CSS.splitlines())} строк")
    return 1, 0, 0


def patch_admin_dropdown(dry: bool) -> tuple[int, int, int]:
    pattern = re.compile(
        r'(?P<indent>^[ \t]*)<option\s+value="(?P<val>[^"]+)"[^>]*>(?P<label>[^<]+)</option>',
        re.MULTILINE,
    )
    known_themes = [
        "modern-dark", "matrix-green", "classic-wood", "neon-night", "modern-light",
        "cartoon-modern", "kids-cartoon", "pro-league", "cosmic", "ocean",
        "cyber-neon", "royal-gold", "kids-pop", "retro-8bit",
    ]
    new_themes = {
        "minecraft": "⛏️ Minecraft",
        "handoff": "⚽ Handoff (спорт)",
        "russia": "🇷🇺 Россия",
        "labubu": "🐻 Labubu",
        "popit": "🫧 Pop It",
    }

    # Ищем файл с themeId и <option value="...">
    found = []
    for ext in ("*.tsx", "*.ts"):
        for f in (ROOT / "src").rglob(ext):
            s = str(f)
            if any(x in s for x in ("node_modules", "_patch_backups")):
                continue
            txt = f.read_text(encoding="utf-8")
            if "themeId" not in txt and "themes" not in txt.lower():
                continue
            if "<option" not in txt:
                continue
            if not any(f'"{v}"' in txt for v in known_themes):
                continue
            found.append((f, txt))

    if not found:
        print("  ~ селектор тем в админке не найден")
        print("    добавь вручную:")
        for k, v in new_themes.items():
            print(f'      <option value="{k}">{v}</option>')
        return 0, 1, 0

    a = 0
    for f, txt in found:
        rel = str(f.relative_to(ROOT))
        new_txt = txt
        for key, label in new_themes.items():
            if f'"{key}"' in new_txt:
                continue
            matches = list(pattern.finditer(new_txt))
            last = None
            for m in matches:
                if m.group("val") in known_themes:
                    last = m
            if not last:
                continue
            indent = last.group("indent")
            insert = f'\n{indent}<option value="{key}">{label}</option>'
            new_txt = new_txt[:last.end()] + insert + new_txt[last.end():]
            print(f"  {'~' if dry else '✓'} {rel}: +<option {key}>")
        if new_txt != txt and not dry:
            _backup(rel)
            f.write_text(new_txt, encoding="utf-8")
            a += 1
    return a, 0, 0


# ═══════════════════════════════════════════════════════════════════════════
# CLI
# ═══════════════════════════════════════════════════════════════════════════
def cmd_apply(dry: bool) -> int:
    print("BoWSys — Themes Pack v2")
    print(f"Корень: {ROOT}")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("theme CSS files (6)", patch_theme_files),
        ("TvPanel.tsx (THEMES)", patch_tvpanel),
        ("tv-extra.css (modifiers + post-game)", patch_extra_css),
        ("admin dropdown", patch_admin_dropdown),
    ]:
        print(f"\n▶ {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e

    print("\n" + "═" * 72)
    print(f"Итого: ✓ {ta} применено · = {ts} уже было · ✗ {te} ошибок")
    if te:
        print("\n⚠ Проверь ✗")
    if not dry and ta:
        print(f"\nБэкап: {BACKUP_DIR}")
        print(f"Откат:  python3 {Path(__file__).name} --revert")
        print("\nДальше:")
        print("  1. npx vite build")
        print("  2. Переключить тему: PUT /api/settings:")
        print("     {\"tvSettings\":{\"themeId\":\"minecraft\"}}")
        print("     {\"tvSettings\":{\"themeId\":\"handoff\"}}")
        print("     {\"tvSettings\":{\"themeId\":\"russia\"}}")
        print("     {\"tvSettings\":{\"themeId\":\"labubu\"}}")
        print("     {\"tvSettings\":{\"themeId\":\"popit\"}}")
        print("     {\"tvSettings\":{\"themeId\":\"kids-cartoon\"}}  ← обновлена")
        print("  3. /tv/1 → Ctrl+Shift+R")
        print("  4. Шрифты (опционально) положить в dist/fonts/:")
        print("     Baloo2-Bold.woff2, Baloo2-ExtraBold.woff2, PressStart2P-Regular.woff2,")
        print("     BebasNeue-Bold.woff2, PTSans-Bold.woff2, PTSans-Regular.woff2, Fredoka-Bold.woff2")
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
    print("\n⚠ Новые файлы тем НЕ удалены автоматически. Удалить:")
    print("  rm server/static/tv/themes/{minecraft,handoff,russia,labubu,popit}.css")
    return 0


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
