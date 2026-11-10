#!/usr/bin/env python3
"""BoWSys — добавить 5 тем в AdminPanel.tsx (инлайн-массив в JSX)."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

# Старый инлайн-массив (12 тем)
OLD_ARRAY = '["modern-dark", "classic-wood", "neon-night", "minimal-light", "retro-8bit", "pro-league", "cosmic", "ocean", "cyber-neon", "royal-gold", "kids-pop", "matrix-green"]'
# Новый — 19 тем (+cartoon-modern, kids-cartoon, minecraft, handoff, russia, labubu, popit)
NEW_ARRAY = '["modern-dark", "classic-wood", "neon-night", "minimal-light", "retro-8bit", "pro-league", "cosmic", "ocean", "cyber-neon", "royal-gold", "kids-pop", "matrix-green", "cartoon-modern", "kids-cartoon", "minecraft", "handoff", "russia", "labubu", "popit"]'

OLD_LABEL = "Тема оформления (12 вариантов)"
NEW_LABEL = "Тема оформления (19 вариантов)"


def _backup(rel: str) -> None:
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def _find_admin_panel() -> Path | None:
    p = ROOT / "src" / "modules" / "Admin" / "AdminPanel.tsx"
    if p.is_file():
        return p
    for f in (ROOT / "src").rglob("AdminPanel.tsx"):
        s = str(f)
        if "node_modules" in s or "_patch_backups" in s:
            continue
        return f
    return None


def patch(dry: bool) -> int:
    fp = _find_admin_panel()
    if not fp:
        print("  ✗ AdminPanel.tsx не найден")
        return 1
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    applied = 0

    # 1. Массив тем
    if NEW_ARRAY in text:
        print("  = массив уже расширен (19 тем)")
    elif OLD_ARRAY in text:
        text = text.replace(OLD_ARRAY, NEW_ARRAY, 1)
        print(f"  {'~' if dry else '✓'} массив тем: 12 → 19 (добавлены minecraft, handoff, russia, labubu, popit, cartoon-modern, kids-cartoon)")
        applied += 1
    else:
        # Может быть уже частично пропатчен — ищем по подстроке
        m = re.search(
            r'\[(?:"(?:modern-dark|matrix-green|classic-wood)"[^\]]*)\]',
            text,
        )
        if m:
            old_arr = m.group(0)
            # Уже содержит 5 новых?
            if all(t in old_arr for t in ["minecraft", "handoff", "russia", "labubu", "popit"]):
                print("  = массив уже содержит 5 новых тем")
            else:
                # Восстанавливаем недостающие
                existing = re.findall(r'"([a-z0-9-]+)"', old_arr)
                all_themes = [
                    "modern-dark", "classic-wood", "neon-night", "minimal-light",
                    "retro-8bit", "pro-league", "cosmic", "ocean", "cyber-neon",
                    "royal-gold", "kids-pop", "matrix-green",
                    "cartoon-modern", "kids-cartoon",
                    "minecraft", "handoff", "russia", "labubu", "popit",
                ]
                # Добавляем недостающие, сохраняя порядок
                for t in all_themes:
                    if t not in existing:
                        existing.append(t)
                new_arr = '[' + ', '.join(f'"{t}"' for t in existing) + ']'
                text = text.replace(old_arr, new_arr, 1)
                print(f"  {'~' if dry else '✓'} массив тем: восстановлены недостающие (итого {len(existing)})")
                applied += 1
        else:
            print("  ✗ массив тем не найден в AdminPanel.tsx")
            print("    Пришли:")
            print(f"    grep -n 'modern-dark\\|classic-wood\\|matrix-green' {rel}")
            return 1

    # 2. Заголовок "(12 вариантов)" → "(19 вариантов)"
    if NEW_LABEL in text:
        print("  = заголовок уже '(19 вариантов)'")
    elif OLD_LABEL in text:
        text = text.replace(OLD_LABEL, NEW_LABEL, 1)
        print(f"  {'~' if dry else '✓'} заголовок: '(12 вариантов)' → '(19 вариантов)'")
        applied += 1
    else:
        # Может быть "12 вариантов" без скобок, или уже другой
        m2 = re.search(r'Тема оформления \((\d+) вариант', text)
        if m2:
            n = int(m2.group(1))
            if n != 19:
                text = text.replace(m2.group(0), f"Тема оформления (19 вариант", 1)
                print(f"  {'~' if dry else '✓'} заголовок: '(\\{n} вариант' → '(19 вариант'")
                applied += 1

    if applied and not dry:
        _backup(rel)
        fp.write_text(text, encoding="utf-8")

    return 0


def cmd_apply(dry: bool) -> int:
    print("BoWSys — AdminPanel: +5 тем в инлайн-массив")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)
    rc = patch(dry)
    print("─" * 72)
    if rc == 0 and not dry:
        print("\nДальше:")
        print("  1. npx vite build")
        print("  2. /admin → Ctrl+Shift+R")
        print("  3. Открыть 'Настройки ТВ-панелей' — должно быть 19 кнопок тем")
    return rc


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
