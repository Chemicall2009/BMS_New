#!/usr/bin/env python3
"""BoWSys — Индивидуальные темы дорожек + Фикс контраста Post-Game."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

# ═══════════════════════════════════════════════════════════════════════════
# 1. CSS — фикс контраста (Post-Game) и обрезки
# ═══════════════════════════════════════════════════════════════════════════
MARKER = "/* BoWSys post-game contrast fix v4 */"
CSS = r"""

/* BoWSys post-game contrast fix v4 */
.tv-postgame {
  --pg-text: var(--text-primary, #ffffff);
  --pg-accent: var(--accent-text, #fbbf24);
}

/* На светлых темах принудительно делаем текст тёмным */
.tv-theme-russia .tv-postgame,
.tv-theme-kids-cartoon .tv-postgame,
.tv-theme-labubu .tv-postgame,
.tv-theme-popit .tv-postgame {
  color: #1A1A1A !important;
  --pg-text: #1A1A1A;
  --pg-accent: #B45309;
}
.tv-theme-russia .tv-postgame .tv-result-card,
.tv-theme-russia .tv-postgame .tv-result-card td,
.tv-theme-russia .tv-postgame .tv-result-card th,
.tv-theme-russia .tv-postgame .tv-result-card h3,
.tv-theme-russia .tv-postgame .tv-result-card span,
.tv-theme-kids-cartoon .tv-postgame .tv-result-card,
.tv-theme-kids-cartoon .tv-postgame .tv-result-card td,
.tv-theme-kids-cartoon .tv-postgame .tv-result-card th,
.tv-theme-kids-cartoon .tv-postgame .tv-result-card h3,
.tv-theme-kids-cartoon .tv-postgame .tv-result-card span,
.tv-theme-labubu .tv-postgame .tv-result-card,
.tv-theme-labubu .tv-postgame .tv-result-card td,
.tv-theme-labubu .tv-postgame .tv-result-card th,
.tv-theme-labubu .tv-postgame .tv-result-card h3,
.tv-theme-labubu .tv-postgame .tv-result-card span,
.tv-theme-popit .tv-postgame .tv-result-card,
.tv-theme-popit .tv-postgame .tv-result-card td,
.tv-theme-popit .tv-postgame .tv-result-card th,
.tv-theme-popit .tv-postgame .tv-result-card h3,
.tv-theme-popit .tv-postgame .tv-result-card span {
  color: #1A1A1A !important;
}

/* Возвращаем акценты (жёлтый / красный) */
.tv-theme-russia .tv-postgame .tv-result-card .text-amber-300,
.tv-theme-russia .tv-postgame .tv-result-card .text-amber-400,
.tv-theme-russia .tv-postgame .tv-result-card .text-rose-300,
.tv-theme-russia .tv-postgame .tv-result-card .text-rose-400,
.tv-theme-kids-cartoon .tv-postgame .tv-result-card .text-amber-300,
.tv-theme-kids-cartoon .tv-postgame .tv-result-card .text-amber-400,
.tv-theme-kids-cartoon .tv-postgame .tv-result-card .text-rose-300,
.tv-theme-kids-cartoon .tv-postgame .tv-result-card .text-rose-400,
.tv-theme-labubu .tv-postgame .tv-result-card .text-amber-300,
.tv-theme-labubu .tv-postgame .tv-result-card .text-amber-400,
.tv-theme-labubu .tv-postgame .tv-result-card .text-rose-300,
.tv-theme-labubu .tv-postgame .tv-result-card .text-rose-400,
.tv-theme-popit .tv-postgame .tv-result-card .text-amber-300,
.tv-theme-popit .tv-postgame .tv-result-card .text-amber-400,
.tv-theme-popit .tv-postgame .tv-result-card .text-rose-300,
.tv-theme-popit .tv-postgame .tv-result-card .text-rose-400 {
  color: #B45309 !important;
}

/* Убираем обрезку "1..." в таблицах */
.tv-postgame .tv-result-card table {
  table-layout: auto !important;
  width: 100% !important;
}
.tv-postgame .tv-result-card th,
.tv-postgame .tv-result-card td {
  width: auto !important;
  min-width: min-content !important;
  overflow: visible !important;
  text-overflow: clip !important;
  white-space: nowrap !important;
  padding-left: 4px !important;
  padding-right: 4px !important;
}

/* Оставляем обрезку только для имени игрока */
.tv-postgame .tv-result-card td.truncate {
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  max-width: 140px !important;
}

/* Текст в кружках (1, 2, 3) на светлых темах */
.tv-theme-russia .tv-postgame .tv-rank,
.tv-theme-kids-cartoon .tv-postgame .tv-rank,
.tv-theme-labubu .tv-postgame .tv-rank,
.tv-theme-popit .tv-postgame .tv-rank {
  color: #1A1A1A !important;
}
"""

# ═══════════════════════════════════════════════════════════════════════════
# 2. Компонент для выбора темы в карточке дорожки
# ═══════════════════════════════════════════════════════════════════════════
LANE_SELECTOR_TSX = """
export const LaneThemeSelector = ({ laneId, currentTheme, onChange }: { laneId: number, currentTheme: string, onChange: (t: string) => void }) => {
  const themes = [
    "modern-dark", "classic-wood", "neon-night", "minimal-light", "retro-8bit",
    "pro-league", "cosmic", "ocean", "cyber-neon", "royal-gold", "kids-pop",
    "matrix-green", "cartoon-modern", "kids-cartoon", "minecraft", "handoff",
    "russia", "labubu", "popit"
  ];
  return (
    <select
      value={currentTheme || ""}
      onChange={(e) => onChange(e.target.value)}
      className="w-full mt-2 px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-bold uppercase outline-none focus:border-blue-500"
    >
      <option value="">По умолчанию (глобальная)</option>
      {themes.map(t => <option key={t} value={t}>{t.replace(/-/g, " ")}</option>)}
    </select>
  );
};
"""

def _backup(rel: str) -> None:
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _find_first(*names: str) -> Path | None:
    for name in names:
        for base in (ROOT / "src", ROOT / "public", ROOT):
            if not base.exists(): continue
            for p in base.rglob(name):
                s = str(p)
                if any(x in s for x in ("node_modules", "/dist/", "_patch_backups")):
                    continue
                return p
    return None

def patch_css(dry: bool):
    fp = _find_first("tv-extra.css")
    if not fp: return 0
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    if MARKER in text:
        print(f"  = {rel}: CSS фикс v4 уже есть")
        return 0
    if not dry:
        _backup(rel)
        fp.write_text(text.rstrip() + "\n" + CSS, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} {rel}: CSS контрастность v4")
    return 1

def patch_tvpanel(dry: bool):
    fp = _find_first("TvPanel.tsx")
    if not fp: return 0
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    applied = 0

    old_theme = 'const theme = THEMES[tvSettings.themeId] || THEMES["modern-dark"];'
    new_theme = 'const activeThemeId = (lane as any)?.theme || tvSettings.themeId || "modern-dark";\n  const theme = THEMES[activeThemeId] || THEMES["modern-dark"];'
    if old_theme in text:
        text = text.replace(old_theme, new_theme)
        print(f"  {'~' if dry else '✓'} {rel}: берет тему из lane.theme")
        applied += 1

    old_key = 'key={`tv-${tvSettings.themeId}`}'
    new_key = 'key={`tv-${activeThemeId}`}'
    if old_key in text:
        text = text.replace(old_key, new_key)
        print(f"  {'~' if dry else '✓'} {rel}: key обновлен")
        applied += 1

    old_class = '`tv-theme-${tvSettings.themeId}`'
    new_class = '`tv-theme-${activeThemeId}`'
    if old_class in text:
        text = text.replace(old_class, new_class)
        print(f"  {'~' if dry else '✓'} {rel}: класс темы обновлен")
        applied += 1

    if applied and not dry:
        _backup(rel)
        fp.write_text(text, encoding="utf-8")
    return applied

def patch_lane_cards(dry: bool):
    # Ищем файл с картами дорожек (LaneList, AdminPanel, FrontDesk)
    files = []
    for ext in ("*.tsx", "*.ts"):
        for f in (ROOT / "src").rglob(ext):
            s = str(f)
            if any(x in s for x in ("node_modules", "_patch_backups", "TvPanel/")):
                continue
            txt = f.read_text(encoding="utf-8")
            # Признак: есть map по дорожкам и lane.id / lane.name
            if re.search(r'map\(\(?(?:lane|l)\b', txt) and ("lane.name" in txt or "lane.id" in txt or "lane.status" in txt):
                files.append((f, txt))

    if not files:
        print("  ~ Не нашел файл с карточками дорожек (LaneList / AdminPanel).")
        print("    Компонент LaneThemeSelector нужно добавить вручную.")
        return 0

    applied = 0
    for fp, text in files:
        rel = str(fp.relative_to(ROOT))
        if "LaneThemeSelector" in text:
            print(f"  = {rel}: селектор уже есть")
            continue

        # 1. Добавляем компонент в конец файла
        text = text.rstrip() + "\n\n" + LANE_SELECTOR_TSX + "\n"
        applied += 1
        print(f"  {'~' if dry else '✓'} {rel}: добавлен компонент LaneThemeSelector")

        # 2. Вставляем селектор в карточку
        # Ищем паттерн, где выводится имя дорожки, и вставляем после него
        # Типично: <span>Дорожка {lane.id}</span> или <h3>{lane.name}</h3>
        pattern = r'(<[a-z0-9]+[^>]*className="[^"]*(?:title|name|header|status)[^"]*"[^>]*>[\s\S]*?(?:lane\.name|Дорожка\s*\{?lane\.id|Lane\s*\{?lane\.id)[\s\S]*?</[a-z0-9]+>)'
        m = re.search(pattern, text, re.IGNORECASE)
        
        if m:
            insert = f'\n<div className="mt-1"><LaneThemeSelector laneId={{lane.id}} currentTheme={{lane.theme || ""}} onChange={{async (t) => {{ await fetch(`/api/display/lane/${{lane.id}}/theme`, {{ method: "POST", headers: {{ "Content-Type": "application/json" }}, body: JSON.stringify({{ theme: t }}) }}); if (window.location) window.location.reload(); }} }} /></div>'
            text = text[:m.end()] + insert + text[m.end():]
            print(f"  {'~' if dry else '✓'} {rel}: селектор вставлен после названия дорожки")
        else:
            # Если не нашли title, ищем просто "lane.name"
            m2 = re.search(r'\{lane\.name\}', text)
            if m2:
                insert = f'\n<div className="mt-1"><LaneThemeSelector laneId={{lane.id}} currentTheme={{lane.theme || ""}} onChange={{async (t) => {{ await fetch(`/api/display/lane/${{lane.id}}/theme`, {{ method: "POST", headers: {{ "Content-Type": "application/json" }}, body: JSON.stringify({{ theme: t }}) }}); if (window.location) window.location.reload(); }} }} /></div>'
                text = text[:m2.end()] + insert + text[m2.end():]
                print(f"  {'~' if dry else '✓'} {rel}: селектор вставлен после {lane.name}")
            else:
                print(f"  ~ {rel}: не смог автоматически найти место для селектора. Добавь вручную.")
                # Откатываем вставку компонента, если не нашли куда вставить селектор
                text = text.replace(LANE_SELECTOR_TSX, "")
                applied -= 1

        if applied and not dry:
            _backup(rel)
            fp.write_text(text, encoding="utf-8")

    return applied

def cmd_apply(dry: bool) -> int:
    print("BoWSys — Индивидуальные темы + Фикс контраста")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)

    print("\n▶ CSS Контрастность (tv-extra.css)")
    patch_css(dry)

    print("\n▶ TvPanel.tsx (поддержка lane.theme)")
    patch_tvpanel(dry)

    print("\n▶ Админка (LaneThemeSelector)")
    patch_lane_cards(dry)

    print("\n" + "═" * 72)
    if not dry:
        print("\nДальше:")
        print("  1. npx vite build")
        print("  2. /admin → Карточка дорожки → выбор темы")
        print("  3. /tv/1 → Ctrl+Shift+R → тема применится только к этой дорожке")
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
