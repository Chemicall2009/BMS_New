#!/usr/bin/env python3
"""v5.6.3: заменить тему retro-8bit на LEGO Classic."""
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


# ── LEGO values для каждого ключа THEMES ──
LEGO_VALUES = {
    "bg":              '"#FFF8E7"',
    "headerBg":        '"#E3000B"',
    "headerText":      '"#FFFFFF"',
    "accent":          '"#FFD500"',
    "accentText":      '"#0057A8"',
    "accentGlow":      '"0 0 25px rgba(255,213,0,0.55)"',
    "cardBg":          '"#FFFFFF"',
    "cardBorder":      '"#1A1A1A"',
    "textPrimary":     '"#1A1A1A"',
    "textSecondary":   '"#5A5A5A"',
    "timerBg":         '"#0057A8"',
    "tickerBg":        '"#1A1A1A"',
    "eventStrike":     '"#E3000B"',
    "eventFoul":       '"#0057A8"',
    "fontFamily":      '"system-ui, \'Segoe UI\', sans-serif"',
}


def patch_tvpanel(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # 1. Найти THEMES["retro-8bit"] и заменить значения
    m = re.search(r'"retro-8bit"\s*:\s*\{', text)
    if not m:
        if '"lego-classic"' in text:
            print("  = lego-classic уже есть")
            return 0, 1, 0
        print("  ! THEMES[\"retro-8bit\"] не найден")
        return 0, 0, 1

    start = m.start()
    brace_start = text.find("{", m.start())
    depth = 0
    i = brace_start
    end = brace_start
    while i < len(text):
        if text[i] == "{": depth += 1
        elif text[i] == "}":
            depth -= 1
            if depth == 0:
                end = i + 1
                break
        i += 1
    old_block = text[start:end]
    print(f"  i найден retro-8bit блок ({len(old_block)} chars)")

    # 2. Разобрать key: value (учитываем кавычки и rgba())
    pairs = re.findall(
        r'(\w+)\s*:\s*("(?:[^"\\]|\\.)*"|\'[^\']*\'|rgba?\([^)]*\)|[\w.-]+)',
        old_block
    )
    print(f"  i ключей в блоке: {len(pairs)} → {[k for k, _ in pairs]}")

    # 3. Собрать новый блок с LEGO значениями
    lines = ['"lego-classic": {']
    for k, v in pairs:
        new_v = LEGO_VALUES.get(k, v)  # неизвестные ключи оставляем как есть
        lines.append(f'      {k}: {new_v},')
    lines.append('    }')
    new_block = "\n".join(lines)

    text = text[:start] + new_block + text[end:]
    applied += 1
    print("  v THEMES: retro-8bit → lego-classic (значения LEGO)")

    # 4. Заменить остатки "retro-8bit" в type unions, комментариях, списках
    remaining = text.count('"retro-8bit"') + text.count("'retro-8bit'")
    if remaining > 0:
        text = text.replace('"retro-8bit"', '"lego-classic"').replace("'retro-8bit'", "'lego-classic'")
        print(f"  v заменено ещё {remaining} упоминаний 'retro-8bit' → 'lego-classic'")

    # 5. Проверка скобок
    if text.count("{") != text.count("}"):
        print(f"  x brace mismatch: {{={text.count('{')} }}={text.count('}')}")
        return 0, 0, 1

    if not dry:
        _backup(rel)
        p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0


# ── LEGO CSS ──
LEGO_CSS = '''

/* ═══════════════════════════════════════════════════════════════════
   LEGO Classic theme (v5.6.3) — замена retro-8bit
   ═══════════════════════════════════════════════════════════════════ */

.tv-theme-lego-classic {
  --lego-red: #E3000B;
  --lego-yellow: #FFD500;
  --lego-blue: #0057A8;
  --lego-green: #00852B;
  --lego-black: #1A1A1A;
  --lego-cream: #FFF8E7;
  background: var(--lego-cream);
  color: var(--lego-black);
  position: relative;
}

/* baseplate studs — фоновый паттерн */
.tv-theme-lego-classic::before {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none;
  background-image:
    radial-gradient(circle at 12px 12px, rgba(0, 0, 0, 0.055) 5px, transparent 6px),
    radial-gradient(circle at 12px 12px, rgba(0, 0, 0, 0.025) 7px, transparent 8px);
  background-size: 30px 30px;
  z-index: 0;
}
.tv-theme-lego-classic > * { position: relative; z-index: 1; }

/* header — красный LEGO brick */
.tv-theme-lego-classic header,
.tv-theme-lego-classic .tv-header {
  background: var(--lego-red) !important;
  color: #fff !important;
  border-bottom: 6px solid var(--lego-black) !important;
  box-shadow: 0 6px 0 rgba(0,0,0,0.15), inset 0 -4px 0 rgba(0,0,0,0.15);
}
.tv-theme-lego-classic header .text-\[10px\],
.tv-theme-lego-classic header .text-xs,
.tv-theme-lego-classic header .text-sm { color: rgba(255,255,255,0.85) !important; }
.tv-theme-lego-classic header .text-3xl,
.tv-theme-lego-classic header .text-2xl { color: #fff !important; }

/* score table — «кирпич» с толстой обводкой */
.tv-theme-lego-classic .tv-score-table {
  background: #FFFFFF;
  border: 4px solid var(--lego-black) !important;
  border-radius: 12px !important;
  box-shadow: 6px 6px 0 var(--lego-black), 0 8px 24px rgba(0,0,0,0.12);
}

.tv-theme-lego-classic .tv-player-head {
  background: var(--lego-yellow) !important;
  color: var(--lego-black) !important;
  border-bottom: 3px solid var(--lego-black) !important;
}
.tv-theme-lego-classic thead tr { background: var(--lego-yellow) !important; }
.tv-theme-lego-classic thead th {
  color: var(--lego-black) !important;
  border-bottom: 3px solid var(--lego-black) !important;
  font-weight: 900 !important;
}

/* текущий игрок — жёлтая подсветка */
.tv-theme-lego-classic .tv-row-current {
  background: #FFF3C4 !important;
  border-left: 6px solid var(--lego-red) !important;
  box-shadow: inset 0 0 0 2px var(--lego-black);
}
.tv-theme-lego-classic .tv-row-current td {
  border-bottom: 2px solid var(--lego-red) !important;
}
.tv-theme-lego-classic tbody td {
  border-bottom: 2px dashed rgba(0,0,0,0.15) !important;
  color: var(--lego-black);
}

/* STRIKE / TURKEY / DOUBLE — красный brick */
.tv-theme-lego-classic .tv-banner-STRIKE,
.tv-theme-lego-classic .tv-banner-TURKEY,
.tv-theme-lego-classic .tv-banner-DOUBLE {
  background: var(--lego-red) !important;
  color: #fff !important;
  border: 4px solid var(--lego-black) !important;
  border-radius: 12px !important;
  box-shadow: 5px 5px 0 var(--lego-black) !important;
  font-weight: 900 !important;
}

/* SPARE / SPLIT_PICKUP — зелёный */
.tv-theme-lego-classic .tv-banner-SPARE,
.tv-theme-lego-classic .tv-banner-SPLIT_PICKUP {
  background: var(--lego-green) !important;
  color: #fff !important;
  border: 4px solid var(--lego-black) !important;
  border-radius: 12px !important;
  box-shadow: 5px 5px 0 var(--lego-black) !important;
}

/* FOUL / GUTTER / MISS — синий */
.tv-theme-lego-classic .tv-banner-FOUL,
.tv-theme-lego-classic .tv-banner-GUTTER,
.tv-theme-lego-classic .tv-banner-MISS {
  background: var(--lego-blue) !important;
  color: #fff !important;
  border: 4px solid var(--lego-black) !important;
  border-radius: 12px !important;
  box-shadow: 5px 5px 0 var(--lego-black) !important;
}

/* timer — синий LEGO блок */
.tv-theme-lego-classic .tv-timer,
.tv-theme-lego-classic [class*="timer"] {
  background: var(--lego-blue);
  color: #fff;
  border: 3px solid var(--lego-black);
  border-radius: 10px;
  box-shadow: 3px 3px 0 var(--lego-black);
  font-weight: 900;
}

/* pin deck — белая площадка с обводкой */
.tv-theme-lego-classic .tv-pin-deck,
.tv-theme-lego-classic [class*="pin-deck"] {
  background: #FFFFFF;
  border: 4px solid var(--lego-black);
  border-radius: 12px;
  box-shadow: 5px 5px 0 var(--lego-black);
  padding: 12px;
}

/* scoreboard — крупный тяжёлый шрифт */
.tv-theme-lego-classic .tv-score-table td,
.tv-theme-lego-classic .tv-score-table th {
  font-weight: 900;
  font-family: "Arial Black", "Segoe UI Black", sans-serif;
}

/* ticker — чёрно-жёлтая лента */
.tv-theme-lego-classic [class*="ticker"] {
  background: var(--lego-black);
  color: var(--lego-yellow);
  border-top: 4px solid var(--lego-yellow);
  font-weight: 800;
}

/* Ball Indicator — LEGO brick style */
.tv-theme-lego-classic .tv-ball-indicator {
  border-width: 3px !important;
  border-radius: 10px !important;
  box-shadow: 4px 4px 0 rgba(0,0,0,0.4) !important;
  font-family: "Arial Black", "Segoe UI Black", sans-serif;
  font-weight: 900 !important;
}
.tv-theme-lego-classic .tv-ball-indicator.tv-ball-1 {
  --ball-bg: var(--lego-yellow); --ball-color: var(--lego-black);
  --ball-border: var(--lego-black);
  --ball-glow: 4px 4px 0 rgba(0,0,0,0.4);
}
.tv-theme-lego-classic .tv-ball-indicator.tv-ball-2 {
  --ball-bg: var(--lego-blue); --ball-color: #fff;
  --ball-border: var(--lego-black);
  --ball-glow: 4px 4px 0 rgba(0,0,0,0.4);
}
.tv-theme-lego-classic .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, var(--lego-red), var(--lego-yellow), var(--lego-green));
  --ball-color: #fff; --ball-border: var(--lego-black);
  --ball-glow: 4px 4px 0 rgba(0,0,0,0.5), 0 0 20px rgba(227,0,11,0.6);
}

/* post-game */
.tv-theme-lego-classic .tv-postgame {
  background: rgba(255,248,231,0.97);
  color: var(--lego-black);
  border: 6px solid var(--lego-black);
  border-radius: 20px;
  box-shadow: 10px 10px 0 rgba(0,0,0,0.3);
}
.tv-theme-lego-classic .tv-postgame .tv-result-card {
  border: 3px solid var(--lego-black);
  border-radius: 12px;
  box-shadow: 4px 4px 0 var(--lego-black);
  background: #fff;
}

/* studs decoration над таблицей */
.tv-theme-lego-classic .tv-score-table::before {
  content: "";
  position: absolute;
  top: -12px; left: 20px; right: 20px;
  height: 8px;
  background:
    radial-gradient(circle at 8px 8px, var(--lego-black) 4px, transparent 5px),
    radial-gradient(circle at 28px 8px, var(--lego-black) 4px, transparent 5px),
    radial-gradient(circle at 48px 8px, var(--lego-black) 4px, transparent 5px),
    radial-gradient(circle at 68px 8px, var(--lego-black) 4px, transparent 5px);
  background-size: 80px 16px;
  background-repeat: repeat-x;
  pointer-events: none;
}
'''


def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "LEGO Classic theme (v5.6.3)" in text:
        print("  = LEGO CSS уже есть")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + LEGO_CSS
    if not dry:
        _backup(rel)
        p.write_text(new_text, encoding="utf-8")
    print("  v +LEGO CSS (v5.6.3)")
    return 1, 0, 0


def patch_admin(dry):
    """Обновить список тем в админке, если он там hardcoded."""
    rel = "src/modules/Admin/AdminPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  = {rel} нет — пропуск")
        return 0, 1, 0
    text = p.read_text(encoding="utf-8")
    if '"retro-8bit"' not in text and "'retro-8bit'" not in text:
        print(f"  = {rel} не содержит 'retro-8bit'")
        return 0, 1, 0
    text = text.replace('"retro-8bit"', '"lego-classic"').replace("'retro-8bit'", "'lego-classic'")
    text = text.replace('"Retro 8-bit"', '"LEGO Classic"').replace('"Retro-8Bit"', '"LEGO Classic"')
    text = text.replace("'Retro 8-bit'", "'LEGO Classic'").replace('"Ретро 8-бит"', '"LEGO Classic"')
    if not dry:
        _backup(rel)
        p.write_text(text, encoding="utf-8")
    print(f"  v AdminPanel: retro-8bit → lego-classic (id + label)")
    return 1, 0, 0


def main(dry):
    print("v5.6.3: замена темы retro-8bit → LEGO Classic")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("TvPanel.tsx: THEMES",        patch_tvpanel),
        ("tv-extra.css: LEGO",         patch_css),
        ("AdminPanel: theme list",     patch_admin),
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
        print("  # Сброс SW: DevTools → Application → Service Workers → Unregister")
        print("  #            Application → Storage → Clear site data")
        print("  #            Ctrl+Shift+R")
        print("  # В админке: Equipment → Lane Theme → выбрать 'LEGO Classic'")


if __name__ == "__main__":
    import sys
    main("--dry-run" in sys.argv)
