#!/usr/bin/env python3
"""v5.12.0: +4 темы (leather, paper, circuit, mechanism) с анимациями."""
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

# ═══════════════════════════════════════════════════════════════════════
# 1. THEMES в TvPanel.tsx — +4 темы
# ═══════════════════════════════════════════════════════════════════════
THEMES_BLOCK = '''    "leather": {
      bg: "linear-gradient(135deg, #2a1810 0%, #1a1008 100%)",
      headerBg: "linear-gradient(90deg, #3d2418 0%, #2a1810 100%)",
      headerText: "#f5e6d3",
      accent: "#c9a86a",
      accentText: "#e8c98a",
      accentGlow: "0 0 28px rgba(201, 168, 106, 0.5)",
      cardBg: "rgba(61, 36, 24, 0.85)",
      cardBorder: "rgba(201, 168, 106, 0.25)",
      textPrimary: "#f5e6d3",
      textSecondary: "#a68b6a",
      timerBg: "rgba(42, 24, 16, 0.9)",
      tickerBg: "#1a1008",
      eventStrike: "#e8c98a",
      eventFoul: "#8b4513",
      fontFamily: "Georgia, 'Times New Roman', serif",
    },
    "paper": {
      bg: "linear-gradient(160deg, #f5f1e8 0%, #ebe4d3 100%)",
      headerBg: "linear-gradient(90deg, #fefdfb 0%, #ebe4d3 100%)",
      headerText: "#3d2817",
      accent: "#8b5a2b",
      accentText: "#5d3a1a",
      accentGlow: "0 4px 16px rgba(139, 90, 43, 0.2)",
      cardBg: "rgba(254, 253, 251, 0.95)",
      cardBorder: "rgba(139, 90, 43, 0.2)",
      textPrimary: "#3d2817",
      textSecondary: "#8b7355",
      timerBg: "rgba(245, 241, 232, 0.9)",
      tickerBg: "#ebe4d3",
      eventStrike: "#8b5a2b",
      eventFoul: "#a0522d",
      fontFamily: "'Courier New', monospace",
    },
    "circuit": {
      bg: "linear-gradient(135deg, #0a1f0a 0%, #051005 100%)",
      headerBg: "linear-gradient(90deg, #0d2818 0%, #051005 100%)",
      headerText: "#00ff41",
      accent: "#00ff41",
      accentText: "#39ff14",
      accentGlow: "0 0 24px rgba(0, 255, 65, 0.6), 0 0 48px rgba(0, 255, 65, 0.3)",
      cardBg: "rgba(13, 40, 24, 0.9)",
      cardBorder: "rgba(0, 255, 65, 0.3)",
      textPrimary: "#00ff41",
      textSecondary: "#00cc33",
      timerBg: "rgba(5, 16, 5, 0.9)",
      tickerBg: "#051005",
      eventStrike: "#39ff14",
      eventFoul: "#ff0040",
      fontFamily: "'Courier New', monospace",
    },
    "mechanism": {
      bg: "linear-gradient(135deg, #1a1410 0%, #0d0a07 100%)",
      headerBg: "linear-gradient(90deg, #2a1f15 0%, #1a1410 100%)",
      headerText: "#f5d5a8",
      accent: "#d4a574",
      accentText: "#f5b86b",
      accentGlow: "0 0 28px rgba(212, 165, 116, 0.55)",
      cardBg: "rgba(42, 31, 21, 0.9)",
      cardBorder: "rgba(212, 165, 116, 0.3)",
      textPrimary: "#f5d5a8",
      textSecondary: "#a88a5f",
      timerBg: "rgba(26, 20, 16, 0.95)",
      tickerBg: "#0d0a07",
      eventStrike: "#f5b86b",
      eventFoul: "#c73e1d",
      fontFamily: "'Trebuchet MS', sans-serif",
    },
'''

def patch_themes(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    if '"leather"' in text and '"paper"' in text and '"circuit"' in text and '"mechanism"' in text:
        print("  = 4 темы уже есть")
        return 0, 1, 0

    # Найти конец THEMES — искать "}" после "new-year" или другой последней темы
    # Надёжнее — найти: const THEMES = {
    m = re.search(r'const\s+THEMES\s*[=:]\s*\{', text)
    if not m:
        print("  ! THEMES объект не найден")
        return 0, 0, 1

    # Найти закрывающую скобку THEMES — баланс { }
    start = text.find('{', m.start())
    depth = 0
    end = start
    for i in range(start, len(text)):
        if text[i] == '{': depth += 1
        elif text[i] == '}':
            depth -= 1
            if depth == 0:
                end = i
                break

    # Вставить 4 темы перед закрывающей } THEMES
    text = text[:end] + THEMES_BLOCK + text[end:]
    print("  v THEMES: +leather +paper +circuit +mechanism")

    try:
        # Не ast для TSX, но проверим баланс скобок
        if text.count('{') != text.count('}'):
            print(f"  ! brace mismatch: {text.count('{')} vs {text.count('}')}")
            return 0, 0, 1
    except Exception:
        pass

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return 1, 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 2. CSS в tv-extra.css
# ═══════════════════════════════════════════════════════════════════════
THEMES_CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   v5.12.0: 4 новые темы — LEATHER / PAPER / CIRCUIT / MECHANISM
   Современные анимации + quality gating q1-q5
   ═══════════════════════════════════════════════════════════════════ */

/* ═══════════════════════ LEATHER (Кожа) ═══════════════════════ */

.tv-theme-leather {
  --leather-grain-opacity: 0.08;
  --leather-stitch: #c9a86a;
  position: relative;
}

/* Кожаная текстура на фоне */
.tv-theme-leather::before {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none; z-index: 0;
  background-image:
    radial-gradient(circle at 25% 25%, rgba(255, 255, 255, 0.03) 1px, transparent 2px),
    radial-gradient(circle at 75% 75%, rgba(0, 0, 0, 0.15) 1px, transparent 2px),
    radial-gradient(circle at 50% 50%, rgba(139, 90, 43, 0.05) 2px, transparent 3px);
  background-size: 8px 8px, 6px 6px, 12px 12px;
  opacity: var(--leather-grain-opacity);
}

.tv-theme-leather > * { position: relative; z-index: 1; }

/* Стич на header */
.tv-theme-leather header {
  border-bottom: 3px dashed var(--leather-stitch) !important;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.6) !important;
}
.tv-theme-leather header::after {
  content: "";
  position: absolute;
  bottom: -6px; left: 16px; right: 16px;
  height: 2px;
  background: repeating-linear-gradient(90deg,
    var(--leather-stitch) 0 8px, transparent 8px 16px);
  opacity: 0.5;
}

/* Карточка с золотой каймой */
.tv-theme-leather .tv-score-table {
  border: 2px solid var(--leather-stitch) !important;
  border-radius: 14px !important;
  box-shadow:
    inset 0 0 40px rgba(0, 0, 0, 0.4),
    0 8px 32px rgba(0, 0, 0, 0.6),
    0 0 0 1px rgba(201, 168, 106, 0.3) !important;
}
.tv-theme-leather thead th {
  background: linear-gradient(180deg, rgba(61, 36, 24, 0.9), rgba(42, 24, 16, 0.9)) !important;
  color: var(--leather-stitch) !important;
  border-bottom: 2px solid var(--leather-stitch) !important;
  font-weight: 900 !important;
  letter-spacing: 0.1em !important;
}

/* Текущий игрок — золотая заливка */
.tv-theme-leather .tv-row-current {
  background: linear-gradient(90deg, rgba(201, 168, 106, 0.15), transparent) !important;
  border-left: 4px solid var(--leather-stitch) !important;
}

/* Таймер — золотые цифры на коже */
.tv-theme-leather .tv-timer {
  background: rgba(42, 24, 16, 0.95) !important;
  border: 2px solid var(--leather-stitch) !important;
  border-radius: 10px !important;
  color: var(--leather-stitch) !important;
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.6) !important;
  font-family: Georgia, serif !important;
  font-weight: 900 !important;
}

/* Ticker */
.tv-theme-leather [class*="ticker"] {
  background: #1a1008 !important;
  border-top: 2px dashed var(--leather-stitch) !important;
  color: var(--leather-stitch) !important;
}

/* Pin-deck */
.tv-theme-leather .tv-pin-deck {
  background: linear-gradient(135deg, rgba(61, 36, 24, 0.8), rgba(42, 24, 16, 0.8)) !important;
  border: 2px dashed var(--leather-stitch) !important;
  border-radius: 12px !important;
}

/* Ball indicator */
.tv-theme-leather .tv-ball-indicator {
  border: 2px solid var(--leather-stitch) !important;
  border-radius: 6px !important;
  font-family: Georgia, serif !important;
}
.tv-theme-leather .tv-ball-indicator.tv-ball-1 {
  --ball-bg: linear-gradient(135deg, #3d2418, #2a1810);
  --ball-color: var(--leather-stitch);
}
.tv-theme-leather .tv-ball-indicator.tv-ball-2 {
  --ball-bg: linear-gradient(135deg, #c9a86a, #8b5a2b);
  --ball-color: #2a1810;
}
.tv-theme-leather .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #f5e6d3, #c9a86a, #8b5a2b);
  --ball-color: #2a1810;
}

/* Banners */
.tv-theme-leather .tv-banner-STRIKE,
.tv-theme-leather .tv-banner-TURKEY,
.tv-theme-leather .tv-banner-DOUBLE {
  background: linear-gradient(135deg, #c9a86a, #8b5a2b) !important;
  color: #1a1008 !important;
  border: 3px double #f5e6d3 !important;
  border-radius: 8px !important;
  font-family: Georgia, serif !important;
}
.tv-theme-leather .tv-banner-SPARE {
  background: linear-gradient(135deg, #8b5a2b, #3d2418) !important;
  border: 3px double var(--leather-stitch) !important;
  color: #f5e6d3 !important;
}
.tv-theme-leather .tv-banner-FOUL,
.tv-theme-leather .tv-banner-GUTTER {
  background: linear-gradient(135deg, #4a2511, #2a1810) !important;
  border: 3px double #8b4513 !important;
  color: #f5e6d3 !important;
}

/* Post-game */
.tv-theme-leather .tv-postgame {
  background: linear-gradient(135deg, rgba(42, 24, 16, 0.98), rgba(26, 16, 8, 0.98)) !important;
  border: 3px dashed var(--leather-stitch) !important;
  border-radius: 16px !important;
}

/* q3+: shine sweep */
.tv-theme-leather[data-quality="3"] .tv-score-table,
.tv-theme-leather[data-quality="4"] .tv-score-table,
.tv-theme-leather[data-quality="5"] .tv-score-table {
  position: relative; overflow: hidden;
}
.tv-theme-leather[data-quality="3"] .tv-score-table::after,
.tv-theme-leather[data-quality="4"] .tv-score-table::after,
.tv-theme-leather[data-quality="5"] .tv-score-table::after {
  content: "";
  position: absolute; top: 0; left: -100%;
  width: 50%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(201, 168, 106, 0.15), transparent);
  animation: leather-shine 6s ease-in-out infinite;
  pointer-events: none;
}
@keyframes leather-shine {
  0%, 100% { left: -100%; }
  50% { left: 200%; }
}

/* q5: leather grain pulse */
.tv-theme-leather[data-quality="5"]::before {
  animation: leather-grain-pulse 5s ease-in-out infinite;
}
@keyframes leather-grain-pulse {
  0%, 100% { opacity: 0.08; }
  50% { opacity: 0.14; }
}

/* ═══════════════════════ PAPER (Бумага) ═══════════════════════ */

.tv-theme-paper {
  --paper-line: rgba(139, 90, 43, 0.15);
  --paper-crease: rgba(0, 0, 0, 0.05);
  position: relative;
}

/* Бумажная текстура — линии + лёгкие складки */
.tv-theme-paper::before {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none; z-index: 0;
  background-image:
    linear-gradient(90deg, transparent 49px, var(--paper-line) 49px, var(--paper-line) 50px, transparent 50px),
    linear-gradient(0deg, transparent 49px, var(--paper-line) 49px, var(--paper-line) 50px, transparent 50px);
  background-size: 50px 50px;
  opacity: 0.3;
}

.tv-theme-paper::after {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none; z-index: 0;
  background:
    radial-gradient(ellipse at 20% 30%, var(--paper-crease) 0%, transparent 40%),
    radial-gradient(ellipse at 80% 70%, var(--paper-crease) 0%, transparent 40%);
}

.tv-theme-paper > * { position: relative; z-index: 1; }

.tv-theme-paper header {
  border-bottom: 2px solid var(--accent, #8b5a2b) !important;
  box-shadow: 0 4px 12px rgba(139, 90, 43, 0.15) !important;
}

/* Таблица — как лист бумаги */
.tv-theme-paper .tv-score-table {
  border: 2px solid var(--paper-line) !important;
  border-radius: 4px !important;
  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.1),
    0 4px 16px rgba(139, 90, 43, 0.1) !important;
  background: rgba(254, 253, 251, 0.95) !important;
}
.tv-theme-paper thead th {
  background: rgba(235, 228, 211, 0.6) !important;
  color: #3d2817 !important;
  border-bottom: 2px solid var(--paper-line) !important;
  font-weight: 900 !important;
}
.tv-theme-paper tbody td {
  border-bottom: 1px dashed var(--paper-line) !important;
  color: #3d2817 !important;
}

.tv-theme-paper .tv-row-current {
  background: rgba(235, 228, 211, 0.7) !important;
  border-left: 4px solid var(--accent, #8b5a2b) !important;
}

.tv-theme-paper .tv-timer {
  background: #fefdfb !important;
  border: 2px solid var(--paper-line) !important;
  color: #3d2817 !important;
  font-family: 'Courier New', monospace !important;
  font-weight: 900 !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05) !important;
}

.tv-theme-paper [class*="ticker"] {
  background: #ebe4d3 !important;
  border-top: 2px solid var(--paper-line) !important;
  color: #3d2817 !important;
  font-family: 'Courier New', monospace !important;
}

.tv-theme-paper .tv-pin-deck {
  background: #fefdfb !important;
  border: 2px dashed var(--paper-line) !important;
  border-radius: 4px !important;
}

/* Ball indicator */
.tv-theme-paper .tv-ball-indicator {
  border: 2px solid var(--paper-line) !important;
  border-radius: 4px !important;
  font-family: 'Courier New', monospace !important;
  color: #3d2817 !important;
}
.tv-theme-paper .tv-ball-indicator.tv-ball-1 {
  --ball-bg: #fefdfb;
  --ball-color: #3d2817;
}
.tv-theme-paper .tv-ball-indicator.tv-ball-2 {
  --ball-bg: #ebe4d3;
  --ball-color: #8b5a2b;
}
.tv-theme-paper .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #f5f1e8, #8b5a2b);
  --ball-color: #fefdfb;
}

/* Banners */
.tv-theme-paper .tv-banner-STRIKE,
.tv-theme-paper .tv-banner-TURKEY,
.tv-theme-paper .tv-banner-DOUBLE {
  background: #8b5a2b !important;
  color: #fefdfb !important;
  border: 2px dashed #f5f1e8 !important;
  border-radius: 4px !important;
  font-family: 'Courier New', monospace !important;
}
.tv-theme-paper .tv-banner-SPARE {
  background: #a0522d !important;
  color: #fefdfb !important;
  border: 2px dashed #f5f1e8 !important;
}
.tv-theme-paper .tv-banner-FOUL,
.tv-theme-paper .tv-banner-GUTTER {
  background: #5d3a1a !important;
  color: #fefdfb !important;
  border: 2px dashed #f5f1e8 !important;
}

.tv-theme-paper .tv-postgame {
  background: linear-gradient(135deg, rgba(245, 241, 232, 0.98), rgba(235, 228, 211, 0.98)) !important;
  border: 2px solid var(--paper-line) !important;
  border-radius: 4px !important;
  color: #3d2817 !important;
}

/* q3+: page turn effect on banner */
.tv-theme-paper[data-quality="3"] .tv-banner,
.tv-theme-paper[data-quality="4"] .tv-banner,
.tv-theme-paper[data-quality="5"] .tv-banner {
  animation: paper-fold-in 0.6s ease-out;
  transform-origin: left center;
}
@keyframes paper-fold-in {
  0% { transform: perspective(800px) rotateY(-90deg); opacity: 0; }
  100% { transform: perspective(800px) rotateY(0deg); opacity: 1; }
}

/* q4+: ink bleed */
.tv-theme-paper[data-quality="4"]::before,
.tv-theme-paper[data-quality="5"]::before {
  animation: paper-ink-bleed 8s ease-in-out infinite;
}
@keyframes paper-ink-bleed {
  0%, 100% { opacity: 0.25; }
  50% { opacity: 0.35; }
}

/* q5: subtle page-curl */
.tv-theme-paper[data-quality="5"] .tv-score-table::after {
  content: "";
  position: absolute;
  bottom: 0; right: 0;
  width: 30px; height: 30px;
  background: linear-gradient(135deg, transparent 50%, rgba(139, 90, 43, 0.15) 50%);
  pointer-events: none;
  animation: paper-curl 4s ease-in-out infinite;
}
@keyframes paper-curl {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

/* ═══════════════════════ CIRCUIT (Микросхемы) ═══════════════════════ */

.tv-theme-circuit {
  --circuit-glow: #00ff41;
  --circuit-dim: #00400f;
  position: relative;
  text-shadow: 0 0 6px rgba(0, 255, 65, 0.3);
}

/* Схема на фоне — дорожки и пины */
.tv-theme-circuit::before {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none; z-index: 0;
  background-image:
    linear-gradient(90deg, transparent 0, var(--circuit-dim) 0, var(--circuit-dim) 1px, transparent 1px),
    linear-gradient(0deg, transparent 0, var(--circuit-dim) 0, var(--circuit-dim) 1px, transparent 1px);
  background-size: 40px 40px;
  opacity: 0.4;
}

.tv-theme-circuit > * { position: relative; z-index: 1; }

.tv-theme-circuit header {
  border-bottom: 2px solid var(--circuit-glow) !important;
  box-shadow:
    0 0 20px rgba(0, 255, 65, 0.4),
    inset 0 -2px 8px rgba(0, 255, 65, 0.2) !important;
}
.tv-theme-circuit header::after {
  content: "";
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg,
    transparent, var(--circuit-glow), transparent);
  animation: circuit-scan 3s linear infinite;
}
@keyframes circuit-scan {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

/* Таблица — микросхема с пинами */
.tv-theme-circuit .tv-score-table {
  border: 2px solid var(--circuit-glow) !important;
  border-radius: 4px !important;
  box-shadow:
    0 0 40px rgba(0, 255, 65, 0.2),
    inset 0 0 30px rgba(0, 255, 65, 0.05) !important;
  position: relative;
}
/* Пины по краям */
.tv-theme-circuit .tv-score-table::before {
  content: "";
  position: absolute;
  top: 4px; left: 4px; right: 4px; bottom: 4px;
  pointer-events: none;
  background:
    repeating-linear-gradient(90deg, var(--circuit-glow) 0 2px, transparent 2px 12px) top/100% 4px no-repeat,
    repeating-linear-gradient(90deg, var(--circuit-glow) 0 2px, transparent 2px 12px) bottom/100% 4px no-repeat;
  opacity: 0.4;
}

.tv-theme-circuit thead th {
  background: rgba(5, 16, 5, 0.9) !important;
  color: var(--circuit-glow) !important;
  border-bottom: 2px solid var(--circuit-glow) !important;
  font-family: 'Courier New', monospace !important;
  font-weight: 900 !important;
  letter-spacing: 0.15em !important;
}

.tv-theme-circuit .tv-row-current {
  background: rgba(0, 255, 65, 0.08) !important;
  border-left: 4px solid var(--circuit-glow) !important;
  box-shadow: inset 0 0 12px rgba(0, 255, 65, 0.2) !important;
}

.tv-theme-circuit .tv-timer {
  background: rgba(5, 16, 5, 0.95) !important;
  border: 2px solid var(--circuit-glow) !important;
  color: var(--circuit-glow) !important;
  font-family: 'Courier New', monospace !important;
  font-weight: 900 !important;
  box-shadow:
    0 0 16px rgba(0, 255, 65, 0.5),
    inset 0 0 12px rgba(0, 255, 65, 0.1) !important;
  text-shadow: 0 0 8px var(--circuit-glow) !important;
}

.tv-theme-circuit [class*="ticker"] {
  background: #051005 !important;
  border-top: 2px solid var(--circuit-glow) !important;
  color: var(--circuit-glow) !important;
  font-family: 'Courier New', monospace !important;
}

.tv-theme-circuit .tv-pin-deck {
  background: rgba(5, 16, 5, 0.9) !important;
  border: 2px solid var(--circuit-glow) !important;
  border-radius: 4px !important;
  box-shadow: 0 0 20px rgba(0, 255, 65, 0.3) !important;
}

/* Ball indicator */
.tv-theme-circuit .tv-ball-indicator {
  border: 2px solid var(--circuit-glow) !important;
  border-radius: 4px !important;
  font-family: 'Courier New', monospace !important;
  box-shadow: 0 0 12px rgba(0, 255, 65, 0.4) !important;
  text-shadow: 0 0 6px var(--circuit-glow) !important;
}
.tv-theme-circuit .tv-ball-indicator.tv-ball-1 {
  --ball-bg: rgba(5, 16, 5, 0.95);
  --ball-color: var(--circuit-glow);
}
.tv-theme-circuit .tv-ball-indicator.tv-ball-2 {
  --ball-bg: rgba(5, 16, 5, 0.95);
  --ball-color: #39ff14;
}
.tv-theme-circuit .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #00ff41, #39ff14);
  --ball-color: #051005;
  box-shadow: 0 0 24px rgba(0, 255, 65, 0.8) !important;
}

/* Banners */
.tv-theme-circuit .tv-banner-STRIKE,
.tv-theme-circuit .tv-banner-TURKEY {
  background: rgba(5, 16, 5, 0.95) !important;
  color: var(--circuit-glow) !important;
  border: 2px solid var(--circuit-glow) !important;
  box-shadow:
    0 0 30px var(--circuit-glow),
    inset 0 0 20px rgba(0, 255, 65, 0.2) !important;
  font-family: 'Courier New', monospace !important;
  text-shadow: 0 0 10px var(--circuit-glow) !important;
}
.tv-theme-circuit .tv-banner-FOUL,
.tv-theme-circuit .tv-banner-GUTTER {
  background: rgba(16, 5, 5, 0.95) !important;
  color: #ff0040 !important;
  border: 2px solid #ff0040 !important;
  box-shadow:
    0 0 30px #ff0040,
    inset 0 0 20px rgba(255, 0, 64, 0.2) !important;
  font-family: 'Courier New', monospace !important;
  text-shadow: 0 0 10px #ff0040 !important;
}

.tv-theme-circuit .tv-postgame {
  background: linear-gradient(135deg, rgba(5, 16, 5, 0.98), rgba(10, 31, 10, 0.98)) !important;
  border: 2px solid var(--circuit-glow) !important;
  border-radius: 4px !important;
  box-shadow: 0 0 40px rgba(0, 255, 65, 0.4) !important;
}

/* q3+: LED pulse */
.tv-theme-circuit[data-quality="3"] .tv-row-current,
.tv-theme-circuit[data-quality="4"] .tv-row-current,
.tv-theme-circuit[data-quality="5"] .tv-row-current {
  animation: circuit-led-pulse 2s ease-in-out infinite;
}
@keyframes circuit-led-pulse {
  0%, 100% { box-shadow: inset 0 0 8px rgba(0, 255, 65, 0.2); }
  50% { box-shadow: inset 0 0 24px rgba(0, 255, 65, 0.5), 0 0 16px rgba(0, 255, 65, 0.3); }
}

/* q4+: data streams */
.tv-theme-circuit[data-quality="4"]::after,
.tv-theme-circuit[data-quality="5"]::after {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none; z-index: 0;
  background-image:
    linear-gradient(180deg, transparent, var(--circuit-glow), transparent);
  background-size: 1px 100px;
  background-repeat: repeat;
  opacity: 0;
  animation: circuit-data-stream 4s linear infinite;
}
@keyframes circuit-data-stream {
  0% { background-position: 10% -100px, 30% -100px, 50% -100px, 70% -100px, 90% -100px; opacity: 0.3; }
  100% { background-position: 10% 100vh, 30% 100vh, 50% 100vh, 70% 100vh, 90% 100vh; opacity: 0.3; }
}

/* q5: chip glitch */
.tv-theme-circuit[data-quality="5"] header h1,
.tv-theme-circuit[data-quality="5"] header h2 {
  animation: circuit-glitch 4s steps(15) infinite;
}
@keyframes circuit-glitch {
  0%, 90%, 100% { transform: translate(0, 0); text-shadow: 0 0 8px var(--circuit-glow); }
  92% { transform: translate(-2px, 1px); text-shadow: 2px 0 #ff0040, -2px 0 var(--circuit-glow); }
  94% { transform: translate(2px, -1px); text-shadow: -2px 0 #ff0040, 2px 0 var(--circuit-glow); }
  96% { transform: translate(0, 0); text-shadow: 0 0 8px var(--circuit-glow); }
}

/* ═══════════════════════ MECHANISM (Механизмы) ═══════════════════════ */

.tv-theme-mechanism {
  --brass: #d4a574;
  --bronze: #b87333;
  --copper: #c9853d;
  position: relative;
}

/* Фон с шестерёнками */
.tv-theme-mechanism::before {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none; z-index: 0;
  background-image:
    radial-gradient(circle at 10% 20%, transparent 20px, rgba(212, 165, 116, 0.08) 20px, rgba(212, 165, 116, 0.08) 22px, transparent 22px),
    radial-gradient(circle at 80% 70%, transparent 30px, rgba(212, 165, 116, 0.06) 30px, rgba(212, 165, 116, 0.06) 32px, transparent 32px);
  background-size: 200px 200px, 300px 300px;
  opacity: 0.6;
}

.tv-theme-mechanism > * { position: relative; z-index: 1; }

.tv-theme-mechanism header {
  border-bottom: 3px double var(--brass) !important;
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.6),
    inset 0 -2px 8px rgba(212, 165, 116, 0.1) !important;
}

/* Таблица — металлическая пластина с заклёпками */
.tv-theme-mechanism .tv-score-table {
  border: 3px double var(--brass) !important;
  border-radius: 8px !important;
  box-shadow:
    inset 0 2px 8px rgba(255, 255, 255, 0.05),
    inset 0 -2px 8px rgba(0, 0, 0, 0.4),
    0 8px 32px rgba(0, 0, 0, 0.6) !important;
  position: relative;
}
.tv-theme-mechanism .tv-score-table::before,
.tv-theme-mechanism .tv-score-table::after {
  content: "";
  position: absolute;
  width: 12px; height: 12px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #f5d5a8, #8b5a2b);
  box-shadow: inset -1px -1px 2px rgba(0, 0, 0, 0.5), 1px 1px 2px rgba(0, 0, 0, 0.3);
  pointer-events: none;
}
.tv-theme-mechanism .tv-score-table::before {
  top: 8px; left: 8px;
}
.tv-theme-mechanism .tv-score-table::after {
  top: 8px; right: 8px;
}

.tv-theme-mechanism thead th {
  background: linear-gradient(180deg, rgba(42, 31, 21, 0.95), rgba(26, 20, 16, 0.95)) !important;
  color: var(--brass) !important;
  border-bottom: 2px double var(--brass) !important;
  font-family: 'Trebuchet MS', sans-serif !important;
  font-weight: 900 !important;
  letter-spacing: 0.1em !important;
}

.tv-theme-mechanism .tv-row-current {
  background: linear-gradient(90deg, rgba(212, 165, 116, 0.15), transparent) !important;
  border-left: 4px double var(--brass) !important;
}

/* Таймер — как шестерёнка */
.tv-theme-mechanism .tv-timer {
  background: radial-gradient(circle at 30% 30%, rgba(212, 165, 116, 0.15), rgba(26, 20, 16, 0.95)) !important;
  border: 3px double var(--brass) !important;
  border-radius: 50% !important;
  color: var(--brass) !important;
  font-family: 'Trebuchet MS', sans-serif !important;
  font-weight: 900 !important;
  box-shadow:
    inset 0 2px 8px rgba(0, 0, 0, 0.6),
    0 0 20px rgba(212, 165, 116, 0.3) !important;
}

.tv-theme-mechanism [class*="ticker"] {
  background: #0d0a07 !important;
  border-top: 3px double var(--brass) !important;
  color: var(--brass) !important;
}

.tv-theme-mechanism .tv-pin-deck {
  background: linear-gradient(135deg, rgba(42, 31, 21, 0.9), rgba(26, 20, 16, 0.9)) !important;
  border: 3px double var(--brass) !important;
  border-radius: 8px !important;
}

/* Ball indicator */
.tv-theme-mechanism .tv-ball-indicator {
  border: 3px double var(--brass) !important;
  border-radius: 8px !important;
  font-family: 'Trebuchet MS', sans-serif !important;
}
.tv-theme-mechanism .tv-ball-indicator.tv-ball-1 {
  --ball-bg: linear-gradient(135deg, #2a1f15, #1a1410);
  --ball-color: var(--brass);
}
.tv-theme-mechanism .tv-ball-indicator.tv-ball-2 {
  --ball-bg: linear-gradient(135deg, #d4a574, #b87333);
  --ball-color: #1a1410;
}
.tv-theme-mechanism .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #f5d5a8, #d4a574, #b87333);
  --ball-color: #1a1410;
  box-shadow: 0 0 24px rgba(245, 184, 107, 0.6) !important;
}

/* Banners */
.tv-theme-mechanism .tv-banner-STRIKE,
.tv-theme-mechanism .tv-banner-TURKEY,
.tv-theme-mechanism .tv-banner-DOUBLE {
  background: linear-gradient(135deg, #d4a574, #b87333) !important;
  color: #1a1410 !important;
  border: 3px double #f5d5a8 !important;
  border-radius: 8px !important;
  font-family: 'Trebuchet MS', sans-serif !important;
  box-shadow: 0 0 30px rgba(245, 184, 107, 0.6) !important;
}
.tv-theme-mechanism .tv-banner-SPARE {
  background: linear-gradient(135deg, #c9853d, #b87333) !important;
  color: #f5d5a8 !important;
  border: 3px double #d4a574 !important;
}
.tv-theme-mechanism .tv-banner-FOUL,
.tv-theme-mechanism .tv-banner-GUTTER {
  background: linear-gradient(135deg, #4a2511, #2a1810) !important;
  color: #c73e1d !important;
  border: 3px double #c73e1d !important;
}

.tv-theme-mechanism .tv-postgame {
  background: linear-gradient(135deg, rgba(26, 20, 16, 0.98), rgba(13, 10, 7, 0.98)) !important;
  border: 3px double var(--brass) !important;
  border-radius: 12px !important;
}

/* q3+: gear-rotate на ball indicator */
.tv-theme-mechanism[data-quality="3"] .tv-ball-indicator,
.tv-theme-mechanism[data-quality="4"] .tv-ball-indicator,
.tv-theme-mechanism[data-quality="5"] .tv-ball-indicator {
  animation: mechanism-gear-turn 12s linear infinite;
}
@keyframes mechanism-gear-turn {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* q4+: steam puffs на header */
.tv-theme-mechanism[data-quality="4"] header::after,
.tv-theme-mechanism[data-quality="5"] header::after {
  content: "";
  position: absolute;
  top: 0; right: 10%;
  width: 20px; height: 20px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.3), transparent 70%);
  border-radius: 50%;
  pointer-events: none;
  animation: mechanism-steam 3s ease-out infinite;
  opacity: 0;
}
@keyframes mechanism-steam {
  0% { transform: translateY(0) scale(0.5); opacity: 0; }
  20% { opacity: 0.5; }
  100% { transform: translateY(-40px) scale(2); opacity: 0; }
}

/* q5: gears вращаются на фоне */
.tv-theme-mechanism[data-quality="5"]::before {
  animation: mechanism-bg-rotate 60s linear infinite;
}
@keyframes mechanism-bg-rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* q5: spring-bounce на row-current */
.tv-theme-mechanism[data-quality="5"] .tv-row-current {
  animation: mechanism-spring 3s ease-in-out infinite;
}
@keyframes mechanism-spring {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(4px); }
}

/* ═══════════════════════════════════════════════════════════════════
   REDUCED MOTION — отключить тяжёлые анимации
   ═══════════════════════════════════════════════════════════════════ */
@media (prefers-reduced-motion: reduce) {
  .tv-theme-leather::before,
  .tv-theme-leather .tv-score-table::after,
  .tv-theme-paper::before,
  .tv-theme-paper .tv-banner,
  .tv-theme-circuit::before,
  .tv-theme-circuit::after,
  .tv-theme-circuit header::after,
  .tv-theme-circuit .tv-row-current,
  .tv-theme-circuit header h1,
  .tv-theme-circuit header h2,
  .tv-theme-mechanism::before,
  .tv-theme-mechanism header::after,
  .tv-theme-mechanism .tv-ball-indicator,
  .tv-theme-mechanism .tv-row-current,
  .tv-theme-mechanism .tv-score-table::after {
    animation: none !important;
  }
}
'''

def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "v5.12.0: 4 новые темы — LEATHER / PAPER / CIRCUIT / MECHANISM" in text:
        print("  = CSS уже есть")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + THEMES_CSS
    if not dry:
        _backup(rel); p.write_text(new_text, encoding="utf-8")
    print("  v tv-extra.css: +4 темы (CSS)")
    return 1, 0, 0

def bump_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.12.0"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.12.0"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.12.0'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.12.0")
            applied += 1
    return (1 if applied else 0), 0, 0

def main(dry):
    print("v5.12.0: +4 новые темы TV")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("TvPanel.tsx: +4 темы в THEMES",      patch_themes),
        ("tv-extra.css: +4 темы CSS",           patch_css),
        ("versions → 5.12.0",                    bump_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\n" + "=" * 60)
        print("  НОВЫЕ ТЕМЫ:")
        print("=" * 60)
        print("  🐄 leather   — Кожа (тёмное дерево + золото)")
        print("  📄 paper     — Бумага (светлое, минимализм)")
        print("  ⚡ circuit   — Микросхемы (зелёный PCB + неон)")
        print("  ⚙️  mechanism — Механизмы (бронза + шестерёнки)")
        print()
        print("Дальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print()
        print("Проверка:")
        print("  /admin → Equipment → Lane Theme → выбор темы")
        print("  /tv/1 → визуально проверить")

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
