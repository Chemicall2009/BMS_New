#!/usr/bin/env python3
"""v5.12.0-fix: +4 темы — клонирует modern-dark, меняет ID. CSS отдельно."""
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

def fix_themes(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    NEW_IDS = ["leather", "paper", "circuit", "mechanism"]

    # Проверка — уже есть все 4?
    missing = [t for t in NEW_IDS if f'"{t}"' not in text]
    if not missing:
        print("  = все 4 темы уже есть")
        return 0, 1, 0

    # 1. Найти начало THEMES с учётом Record<...>
    m_start = re.search(r'const\s+THEMES\s*:[^=]*=\s*\{', text)
    if not m_start:
        print("  ! 'const THEMES... = {' не найден")
        return 0, 0, 1

    # 2. Найти закрывающую { по балансу скобок
    start = text.find('{', m_start.start())
    depth = 0
    end = start
    for i in range(start, len(text)):
        if text[i] == '{':
            depth += 1
        elif text[i] == '}':
            depth -= 1
            if depth == 0:
                end = i
                break

    if depth != 0:
        print(f"  ! не закрылась THEMES (depth={depth})")
        return 0, 0, 1

    # 3. Найти блок "modern-dark": { ... } — образец
    # Ищем от '"modern-dark"' до соответствующего закрытия { по балансу
    m_md = re.search(r'"modern-dark"\s*:\s*\{', text)
    if not m_md:
        print("  ! 'modern-dark' объект не найден")
        return 0, 0, 1

    md_brace_open = text.find('{', m_md.end() - 1)
    depth2 = 0
    md_end = md_brace_open
    for i in range(md_brace_open, len(text)):
        if text[i] == '{':
            depth2 += 1
        elif text[i] == '}':
            depth2 -= 1
            if depth2 == 0:
                md_end = i + 1
                break

    if depth2 != 0:
        print("  ! не закрылся modern-dark блок")
        return 0, 0, 1

    # Извлечь содержимое modern-dark (без внешних { })
    md_content = text[md_brace_open + 1: md_end - 1]
    print(f"  i modern-dark блок: {len(md_content)} символов")

    # 4. Собрать блоки новых тем — клон modern-dark с заменой ID
    new_blocks = []
    for tid in missing:
        block = f'\n  "{tid}": {{{md_content}}},'
        new_blocks.append(block)
        print(f"  i +{tid}")

    # 5. Вставить перед закрывающей THEMES } (end)
    inject = "\n" + "\n".join(b.lstrip('\n') for b in new_blocks) + "\n"
    text = text[:end] + inject + text[end:]

    # 6. Проверить баланс
    if text.count('{') != text.count('}'):
        print(f"  ! brace mismatch: {text.count('{')} vs {text.count('}')}")
        return 0, 0, 1

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print(f"  v THEMES: +{len(missing)} тем (клон modern-dark, CSS переопределяет)")
    return (1 if missing else 0), 0, 0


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
    print("v5.12.0-fix: +4 темы (клон modern-dark + CSS)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("TvPanel.tsx: +4 темы (клон)",  fix_themes),
        ("versions → 5.12.0",             bump_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("\nЧто теперь:")
        print("  THEMES содержит leather/paper/circuit/mechanism")
        print("  CSS .tv-theme-leather и т.д. переопределяет стили")
        print("  /admin → Equipment → Lane Theme → выбор")


if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
