#!/usr/bin/env python3
"""v5.7.1: новая тема 'new-year' — Aurora Night (современный новогодний стиль)."""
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


# Новогодние значения — если ключ не в списке, копируется из modern-dark
NY_VALUES = {
    "bg":              '"linear-gradient(160deg, #0a0e1a 0%, #131a2e 55%, #0f172a 100%)"',
    "headerBg":        '"linear-gradient(135deg, rgba(10,14,26,0.95) 0%, rgba(30,41,59,0.95) 100%)"',
    "headerText":      '"#f1f5f9"',
    "accent":          '"#7dd3fc"',
    "accentText":      '"#fbbf24"',
    "accentGlow":      '"0 0 28px rgba(125,211,252,0.55), 0 0 48px rgba(251,191,36,0.2)"',
    "cardBg":          '"rgba(15,23,42,0.85)"',
    "cardBorder":      '"rgba(125,211,252,0.18)"',
    "textPrimary":     '"#f1f5f9"',
    "textSecondary":   '"#94a3b8"',
    "timerBg":         '"rgba(30,41,59,0.9)"',
    "tickerBg":        '"#0f172a"',
    "eventStrike":     '"#fbbf24"',
    "eventFoul":       '"#ef4444"',
    "fontFamily":      '"system-ui, -apple-system, \'Segoe UI\', sans-serif"',
    "tableHeaderBg":   '"rgba(125,211,252,0.08)"',
    "tableRowHover":   '"rgba(125,211,252,0.06)"',
    "tableRowActive":  '"rgba(251,191,36,0.14)"',
}

NY_BLOCK_FALLBACK = '''    "new-year": {
      bg: "linear-gradient(160deg, #0a0e1a 0%, #131a2e 55%, #0f172a 100%)",
      headerBg: "linear-gradient(135deg, rgba(10,14,26,0.95) 0%, rgba(30,41,59,0.95) 100%)",
      headerText: "#f1f5f9",
      accent: "#7dd3fc",
      accentText: "#fbbf24",
      accentGlow: "0 0 28px rgba(125,211,252,0.55), 0 0 48px rgba(251,191,36,0.2)",
      cardBg: "rgba(15,23,42,0.85)",
      cardBorder: "rgba(125,211,252,0.18)",
      textPrimary: "#f1f5f9",
      textSecondary: "#94a3b8",
      timerBg: "rgba(30,41,59,0.9)",
      tickerBg: "#0f172a",
      eventStrike: "#fbbf24",
      eventFoul: "#ef4444",
      fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    },
'''


def find_theme_block(text, theme_id):
    """Найти границы блока `"theme-id": { ... }` (с закрывающей запятой)."""
    m = re.search(rf'"{re.escape(theme_id)}"\s*:\s*\{{', text)
    if not m:
        return None, None, None
    start = m.start()
    bstart = text.find("{", m.start())
    depth = 0
    i = bstart
    end = bstart
    while i < len(text):
        c = text[i]
        if c == "{": depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                end = i + 1
                # захватить запятую + newline
                j = end
                while j < len(text) and text[j] in " \t":
                    j += 1
                if j < len(text) and text[j] == ",":
                    end = j + 1
                if j < len(text) and text[j] in "\r\n":
                    while end < len(text) and text[end] in "\r\n":
                        end += 1
                return start, end, text[start:end]
        i += 1
    return None, None, None


def parse_theme_keys(block):
    """Достать ключи из блока в порядке появления."""
    keys = re.findall(r'(\w+)\s*:\s*', block)
    # Фильтруем служебные
    return [k for k in keys if k not in ("bg",) or True]  # простой вариант — все


def build_ny_block_from(model_block):
    """Собрать блок new-year, сохранив ключи из model-блока."""
    pairs = re.findall(r'(\w+)\s*:\s*("[^"]*"|\'[^\']*\'|[^,\n}]+)', model_block)
    lines = ['    "new-year": {']
    for key, _ in pairs:
        if key in NY_VALUES:
            lines.append(f'      {key}: {NY_VALUES[key]},')
        else:
            # fallback — скопировать из модели
            val_m = re.search(rf'{re.escape(key)}\s*:\s*("[^"]*"|\'[^\']*\'|[^,\n}}]+)', model_block)
            val = val_m.group(1).strip() if val_m else '"inherit"'
            lines.append(f'      {key}: {val},')
    lines.append('    },')
    return "\n".join(lines) + "\n"


# ─────────────────────────────────────────────────────────────
# ФАЗА 0: проверка
# ─────────────────────────────────────────────────────────────
def check():
    print("> Фаза 0: проверка\n")
    p = ROOT / "src/modules/TvPanel/TvPanel.tsx"
    if not p.is_file():
        print("  x TvPanel.tsx not found"); return
    text = p.read_text(encoding="utf-8")
    has_modern = '"modern-dark"' in text
    has_ny = '"new-year"' in text
    print(f"  THEMES: modern-dark {'v' if has_modern else 'x'} | new-year {'уже есть' if has_ny else 'нет'}")
    # показать ключи modern-dark
    s, e, block = find_theme_block(text, "modern-dark")
    if block:
        keys = re.findall(r'(\w+)\s*:\s*', block)
        print(f"  Ключи modern-dark: {keys}")

    # CSS
    css_p = ROOT / "src/tv-extra.css"
    if css_p.is_file():
        css = css_p.read_text(encoding="utf-8")
        print(f"  CSS: .tv-theme-new-year {'уже есть' if '.tv-theme-new-year' in css else 'нет'}")

    # AdminPanel
    adm = ROOT / "src/modules/Admin/AdminPanel.tsx"
    if adm.is_file():
        at = adm.read_text(encoding="utf-8")
        has_import = bool(re.search(r'import[^\n]*THEMES', at))
        has_modern_adm = '"modern-dark"' in at
        has_lego_adm = '"lego-classic"' in at
        has_ny_adm = '"new-year"' in at
        print(f"\n  AdminPanel: import THEMES={has_import} | modern={has_modern_adm} lego={has_lego_adm} ny={has_ny_adm}")
        if has_lego_adm and not has_ny_adm:
            # показать фрагмент вокруг lego-classic
            idx = at.find('"lego-classic"')
            if idx > 0:
                snippet = at[max(0, idx-120):idx+120].replace("\n", " ⏎ ")
                print(f"  фрагмент: …{snippet}…")
    print()


# ─────────────────────────────────────────────────────────────
# ФАЗА 1: TvPanel.tsx — добавить THEMES["new-year"]
# ─────────────────────────────────────────────────────────────
def patch_theme_object(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if '"new-year"' in text:
        print("  = new-year уже есть в THEMES")
        return 0, 1, 0

    s, e, model_block = find_theme_block(text, "modern-dark")
    if not model_block:
        print("  x не нашли modern-dark для образца"); return 0, 0, 1

    new_block = build_ny_block_from(model_block)
    print(f"  i сгенерирован блок new-year ({len(new_block)} chars)")
    text = text[:e] + new_block + text[e:]

    # проверка скобок
    if text.count("{") != text.count("}"):
        print(f"  x brace mismatch: {{={text.count('{')} }}={text.count('}')}")
        return 0, 0, 1

    if not dry:
        _backup(rel)
        p.write_text(text, encoding="utf-8")
    print("  v THEMES: +new-year")
    return 1, 0, 0


# ─────────────────────────────────────────────────────────────
# ФАЗА 2: AdminPanel — добавить в список тем
# ─────────────────────────────────────────────────────────────
def patch_admin(dry):
    rel = "src/modules/Admin/AdminPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  = {rel} нет — пропуск"); return 0, 1, 0
    text = p.read_text(encoding="utf-8")

    if '"new-year"' in text:
        print("  = new-year уже в AdminPanel")
        return 0, 1, 0

    # Вариант A: импорт THEMES из TvPanel — ничего делать не нужно
    if re.search(r'import[^\n]*THEMES[^\n]*from', text):
        print("  = AdminPanel импортирует THEMES — подхватит автоматом")
        return 0, 1, 0

    # Вариант B: hardcoded список объектов { id: "lego-classic", label: "..." }
    m = re.search(
        r'(\{\s*id\s*:\s*["\']lego-classic["\'][^}]*\},?\s*\n)',
        text
    )
    if m:
        snippet = m.group(1)
        # скопировать формат, заменив id/label
        new_entry = snippet.replace('lego-classic', 'new-year')
        # заменить label / name если есть
        new_entry = re.sub(r'((?:label|name)\s*:\s*)["\'][^"\']*["\']', r'\1"New Year"', new_entry)
        text = text[:m.end()] + new_entry + text[m.end():]
        if not dry:
            _backup(rel); p.write_text(text, encoding="utf-8")
        print("  v AdminPanel: +new-year (object entry)")
        return 1, 0, 0

    # Вариант C: массив строк ["modern-dark", "lego-classic", ...]
    m2 = re.search(r'\[[\s\S]{0,2000}?["\']lego-classic["\'][\s\S]{0,2000}?\]', text)
    if m2:
        # найти запятую после "lego-classic"
        idx = text.find('"lego-classic"', m2.start())
        if idx < 0:
            idx = text.find("'lego-classic'", m2.start())
        end_quote = idx + len('"lego-classic"')
        # вставить ", \"new-year\""
        text = text[:end_quote] + ', "new-year"' + text[end_quote:]
        if not dry:
            _backup(rel); p.write_text(text, encoding="utf-8")
        print("  v AdminPanel: +new-year (string array)")
        return 1, 0, 0

    print("  ! AdminPanel: не нашли формат списка тем — пропуск")
    return 0, 1, 0


# ─────────────────────────────────────────────────────────────
# ФАЗА 3: CSS — Aurora Night
# ─────────────────────────────────────────────────────────────
NY_CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   NEW YEAR — "Aurora Night" theme (v5.7.1)
   Современный новогодний стиль: midnight + aurora + snowfall + stars
   ═══════════════════════════════════════════════════════════════════ */

.tv-theme-new-year {
  --ny-ice:   #7dd3fc;
  --ny-snow:  #e2e8f0;
  --ny-gold:  #fbbf24;
  --ny-red:   #ef4444;
  --ny-aurora-green:  #34d399;
  --ny-aurora-purple: #a78bfa;
  --ny-aurora-cyan:   #22d3ee;
  --ny-midnight: #0a0e1a;
  background: linear-gradient(160deg, #0a0e1a 0%, #131a2e 55%, #0f172a 100%);
  color: #f1f5f9;
  position: relative;
}

/* header — aurora gradient */
.tv-theme-new-year header,
.tv-theme-new-year .tv-header {
  background:
    linear-gradient(135deg,
      rgba(10,14,26,0.95) 0%,
      rgba(30,41,59,0.95) 50%,
      rgba(10,14,26,0.95) 100%) !important;
  border-bottom: 2px solid rgba(125,211,252,0.25) !important;
  position: relative;
  overflow: hidden;
}
.tv-theme-new-year header::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(90deg,
    transparent 0%,
    rgba(52,211,153,0.14) 30%,
    rgba(167,139,250,0.18) 50%,
    rgba(34,211,238,0.16) 70%,
    transparent 100%);
  background-size: 200% 100%;
  opacity: 0.9;
}
.tv-theme-new-year header > * { position: relative; z-index: 1; }

/* заголовок с золотым акцентом */
.tv-theme-new-year header .text-3xl,
.tv-theme-new-year header .text-2xl {
  color: var(--ny-gold) !important;
  text-shadow: 0 0 18px rgba(251,191,36,0.35);
}
.tv-theme-new-year header .text-\[10px\] { color: var(--ny-ice) !important; letter-spacing: 0.14em; }

/* score table — «ледяная» карточка */
.tv-theme-new-year .tv-score-table {
  background: rgba(15,23,42,0.85) !important;
  border: 1px solid rgba(125,211,252,0.18) !important;
  border-radius: 20px !important;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-shadow: 0 8px 32px rgba(0,0,0,0.5),
              inset 0 1px 0 rgba(255,255,255,0.04);
}
.tv-theme-new-year thead th {
  color: var(--ny-ice) !important;
  border-bottom: 1px solid rgba(125,211,252,0.2) !important;
  background: rgba(125,211,252,0.05) !important;
  letter-spacing: 0.16em !important;
}
.tv-theme-new-year tbody td {
  border-bottom: 1px solid rgba(255,255,255,0.04) !important;
  color: #e2e8f0;
}
.tv-theme-new-year .tv-row-current {
  background: linear-gradient(90deg,
    rgba(251,191,36,0.10) 0%,
    rgba(125,211,252,0.06) 100%) !important;
  border-left: 3px solid var(--ny-gold) !important;
}
.tv-theme-new-year .tv-player-head {
  background: linear-gradient(90deg,
    rgba(251,191,36,0.14) 0%,
    rgba(125,211,252,0.06) 100%) !important;
  color: var(--ny-gold) !important;
}

/* pin deck — ледяная площадка */
.tv-theme-new-year .tv-pin-deck {
  background: rgba(15,23,42,0.7);
  border: 1px solid rgba(125,211,252,0.15);
  border-radius: 14px;
  box-shadow: inset 0 0 30px rgba(125,211,252,0.06);
}

/* timer */
.tv-theme-new-year .tv-timer {
  background: rgba(30,41,59,0.9);
  border: 1px solid rgba(125,211,252,0.25);
  color: var(--ny-ice);
  box-shadow: 0 0 20px rgba(125,211,252,0.15);
}

/* ticker */
.tv-theme-new-year [class*="ticker"] {
  background: rgba(10,14,26,0.95);
  color: var(--ny-ice);
  border-top: 1px solid rgba(125,211,252,0.2);
}

/* ─── Ball indicator ─── */
.tv-theme-new-year .tv-ball-indicator {
  border: 1px solid rgba(125,211,252,0.3) !important;
  border-radius: 10px !important;
  backdrop-filter: blur(8px);
}
.tv-theme-new-year .tv-ball-indicator.tv-ball-1 {
  --ball-bg: rgba(30,41,59,0.9);
  --ball-color: var(--ny-ice);
  --ball-border: rgba(125,211,252,0.4);
  --ball-glow: 0 0 20px rgba(125,211,252,0.35);
}
.tv-theme-new-year .tv-ball-indicator.tv-ball-2 {
  --ball-bg: rgba(30,41,59,0.9);
  --ball-color: var(--ny-gold);
  --ball-border: rgba(251,191,36,0.5);
  --ball-glow: 0 0 20px rgba(251,191,36,0.35);
}
.tv-theme-new-year .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, rgba(52,211,153,0.3), rgba(251,191,36,0.3), rgba(239,68,68,0.3));
  --ball-color: #fff;
  --ball-border: rgba(251,191,36,0.6);
  --ball-glow: 0 0 24px rgba(251,191,36,0.5), 0 0 40px rgba(239,68,68,0.3);
}

/* ─── Banners ─── */
.tv-theme-new-year .tv-banner-STRIKE,
.tv-theme-new-year .tv-banner-TURKEY,
.tv-theme-new-year .tv-banner-DOUBLE {
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%) !important;
  color: #0a0e1a !important;
  border: 2px solid rgba(255,255,255,0.4) !important;
  border-radius: 16px !important;
  text-shadow: 0 1px 2px rgba(255,255,255,0.3);
  box-shadow: 0 0 40px rgba(251,191,36,0.55), 0 8px 24px rgba(0,0,0,0.4) !important;
}
.tv-theme-new-year .tv-banner-SPARE,
.tv-theme-new-year .tv-banner-SPLIT_PICKUP {
  background: linear-gradient(135deg, #34d399 0%, #22d3ee 100%) !important;
  color: #0a0e1a !important;
  border-radius: 16px !important;
  box-shadow: 0 0 30px rgba(52,211,153,0.4), 0 8px 20px rgba(0,0,0,0.4) !important;
}
.tv-theme-new-year .tv-banner-FOUL,
.tv-theme-new-year .tv-banner-GUTTER,
.tv-theme-new-year .tv-banner-MISS {
  background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%) !important;
  color: #fff !important;
  border-radius: 16px !important;
  box-shadow: 0 0 30px rgba(239,68,68,0.4), 0 8px 20px rgba(0,0,0,0.4) !important;
}

/* ─── post-game ─── */
.tv-theme-new-year .tv-postgame {
  background: linear-gradient(160deg, rgba(10,14,26,0.97), rgba(15,23,42,0.97)) !important;
  border: 1px solid rgba(125,211,252,0.25);
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.6);
}
.tv-theme-new-year .tv-postgame .tv-result-card {
  background: rgba(30,41,59,0.6);
  border: 1px solid rgba(125,211,252,0.15);
  border-radius: 16px;
}

/* ═══════════════════════════════════════════════════════════════════
   NEW YEAR — quality levels 1..5
   ═══════════════════════════════════════════════════════════════════ */

/* ─── Q1: чисто, без эффектов ─── */
.tv-theme-new-year[data-quality="1"]::before,
.tv-theme-new-year[data-quality="1"]::after,
.tv-theme-new-year[data-quality="1"] header::before { display: none !important; }
.tv-theme-new-year[data-quality="1"] * { animation: none !important; }

/* ─── Q2: статичные звёзды + снежинки-паттерн ─── */
.tv-theme-new-year[data-quality="2"]::before,
.tv-theme-new-year[data-quality="3"]::before,
.tv-theme-new-year[data-quality="4"]::before,
.tv-theme-new-year[data-quality="5"]::before {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none; z-index: 0;
  background-image:
    radial-gradient(1.5px 1.5px at 12% 15%, #fff, transparent 2px),
    radial-gradient(1px 1px at 28% 42%, #e2e8f0, transparent 2px),
    radial-gradient(2px 2px at 44% 22%, #fff, transparent 3px),
    radial-gradient(1px 1px at 62% 65%, #7dd3fc, transparent 2px),
    radial-gradient(1.5px 1.5px at 78% 30%, #fbbf24, transparent 2px),
    radial-gradient(1px 1px at 88% 78%, #fff, transparent 2px),
    radial-gradient(1.5px 1.5px at 22% 88%, #e2e8f0, transparent 2px),
    radial-gradient(1px 1px at 55% 92%, #fff, transparent 2px);
  background-size: 100% 100%;
  background-repeat: no-repeat;
  opacity: 0.55;
}

/* ─── Q3: + мерцание звёзд + aurora статика ─── */
.tv-theme-new-year[data-quality="3"]::before,
.tv-theme-new-year[data-quality="4"]::before,
.tv-theme-new-year[data-quality="5"]::before {
  animation: ny-star-twinkle calc(var(--fx-speed, 1) * 3.5s) ease-in-out infinite;
}

/* ─── Q4: + aurora sweep + снег ─── */
.tv-theme-new-year[data-quality="4"] header::before,
.tv-theme-new-year[data-quality="5"] header::before {
  animation: ny-aurora-sweep calc(var(--fx-speed, 1) * 8s) ease-in-out infinite;
}
.tv-theme-new-year[data-quality="4"]::after,
.tv-theme-new-year[data-quality="5"]::after {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none; z-index: 1;
  background-image:
    radial-gradient(circle 4px at 10% 0%,   #fff, transparent 5px),
    radial-gradient(circle 3px at 25% 0%,   #e2e8f0, transparent 4px),
    radial-gradient(circle 5px at 40% 0%,   #fff, transparent 6px),
    radial-gradient(circle 3px at 55% 0%,   #7dd3fc, transparent 4px),
    radial-gradient(circle 4px at 70% 0%,   #fff, transparent 5px),
    radial-gradient(circle 3px at 82% 0%,   #e2e8f0, transparent 4px),
    radial-gradient(circle 5px at 92% 0%,   #fff, transparent 6px);
  background-size: 100% 100%;
  background-repeat: no-repeat;
  animation: ny-snow-fall calc(var(--fx-speed, 1) * 12s) linear infinite;
}
.tv-theme-new-year[data-quality="4"] .tv-score-table,
.tv-theme-new-year[data-quality="5"] .tv-score-table {
  box-shadow: 0 8px 32px rgba(0,0,0,0.5),
              0 0 30px rgba(125,211,252,0.15),
              inset 0 1px 0 rgba(255,255,255,0.04);
}

/* ─── Q5: + золотые фейерверки на BONUS + sparkle на STRIKE + glow ─── */
.tv-theme-new-year[data-quality="5"] header .text-3xl,
.tv-theme-new-year[data-quality="5"] header .text-2xl {
  animation: ny-gift-bob calc(var(--fx-speed, 1) * 3s) ease-in-out infinite;
}
.tv-theme-new-year[data-quality="5"] .tv-ball-indicator.tv-ball-1 {
  animation: ny-sparkle-glow calc(var(--fx-speed, 1) * 2.4s) ease-in-out infinite;
}
.tv-theme-new-year[data-quality="5"]:has(.tv-ball-bonus)::before,
.tv-theme-new-year[data-quality="5"]:has(.tv-banner-STRIKE)::before {
  background-image:
    radial-gradient(circle at 15% 30%, #fbbf24 5px, transparent 6px),
    radial-gradient(circle at 25% 65%, #f59e0b 7px, transparent 8px),
    radial-gradient(circle at 40% 20%, #fbbf24 6px, transparent 7px),
    radial-gradient(circle at 60% 70%, #34d399 6px, transparent 7px),
    radial-gradient(circle at 75% 35%, #7dd3fc 5px, transparent 6px),
    radial-gradient(circle at 90% 55%, #fbbf24 7px, transparent 8px),
    radial-gradient(circle at 35% 85%, #ef4444 5px, transparent 6px),
    radial-gradient(circle at 80% 90%, #a78bfa 5px, transparent 6px);
  animation: ny-fireworks 1.6s ease-out;
  opacity: 1;
}
.tv-theme-new-year[data-quality="5"]:has(.tv-ball-bonus) .tv-score-table,
.tv-theme-new-year[data-quality="5"]:has(.tv-banner-STRIKE) .tv-score-table {
  animation: ny-frost-glow calc(var(--fx-speed, 1) * 2s) ease-out;
}
.tv-theme-new-year[data-quality="5"] .tv-pin-deck {
  box-shadow: inset 0 0 30px rgba(125,211,252,0.1),
              0 0 20px rgba(125,211,252,0.15);
}
.tv-theme-new-year[data-quality="5"] .tv-row-current {
  animation: ny-row-sparkle calc(var(--fx-speed, 1) * 3s) ease-in-out infinite;
}

/* ─── KEYFRAMES ─── */
@keyframes ny-star-twinkle {
  0%, 100% { opacity: 0.4; }
  50%      { opacity: 0.9; }
}

@keyframes ny-snow-fall {
  0%   { transform: translateY(-5vh);  opacity: 0; }
  5%   { opacity: 0.9; }
  95%  { opacity: 0.9; }
  100% { transform: translateY(105vh); opacity: 0; }
}

@keyframes ny-aurora-sweep {
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

@keyframes ny-frost-glow {
  0%   { box-shadow: 0 8px 32px rgba(0,0,0,0.5), 0 0 0 rgba(251,191,36,0); }
  40%  { box-shadow: 0 8px 32px rgba(0,0,0,0.5), 0 0 60px rgba(251,191,36,0.6); }
  100% { box-shadow: 0 8px 32px rgba(0,0,0,0.5), 0 0 30px rgba(125,211,252,0.15); }
}

@keyframes ny-sparkle-glow {
  0%, 100% { filter: brightness(1)   drop-shadow(0 0 6px rgba(125,211,252,0.4)); }
  50%      { filter: brightness(1.2) drop-shadow(0 0 16px rgba(251,191,36,0.7)); }
}

@keyframes ny-fireworks {
  0%   { transform: scale(0.3); opacity: 0; }
  15%  { opacity: 1; }
  60%  { transform: scale(1.15); opacity: 1; }
  100% { transform: scale(1.4);  opacity: 0; }
}

@keyframes ny-gift-bob {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-3px); }
}

@keyframes ny-row-sparkle {
  0%, 100% { box-shadow: inset 0 0 0 rgba(251,191,36,0); }
  50%      { box-shadow: inset 0 0 24px rgba(251,191,36,0.15); }
}

/* prefers-reduced-motion */
@media (prefers-reduced-motion: reduce) {
  .tv-theme-new-year *,
  .tv-theme-new-year::before,
  .tv-theme-new-year::after {
    animation: none !important;
  }
}
'''


def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if ".tv-theme-new-year" in text:
        print("  = CSS .tv-theme-new-year уже есть")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + NY_CSS
    if not dry:
        _backup(rel)
        p.write_text(new_text, encoding="utf-8")
    print("  v +CSS new-year (base + 5 уровней + 7 keyframes)")
    return 1, 0, 0


def bump_version(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.7.1"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.7.1"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.7.1'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.7.1")
            applied += 1
    return (1 if applied else 0), 0, 0


def main(dry):
    print("v5.7.1: NEW YEAR theme — Aurora Night")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("=" * 72)
    check()
    print("=" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("TvPanel.tsx: THEMES",           patch_theme_object),
        ("AdminPanel: список тем",        patch_admin),
        ("tv-extra.css: Aurora Night",    patch_css),
        ("versions → 5.7.1",               bump_version),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {s} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("\nПроверка:")
        print("  /admin → Equipment → Lane Theme → New Year")
        print("  /admin → Equipment → Timers → Quality 1..5")
        print("  /tv/1 — наслаждайся aurora night 🎄")


if __name__ == "__main__":
    import sys
    main("--dry-run" in sys.argv)
