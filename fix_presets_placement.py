#!/usr/bin/env python3
"""Fix: вынести CameraVendorPresets из <select>, вставить перед URL Input."""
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


def fix(dry):
    rel = "src/modules/Equipment/CameraBindingModal.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    # 1. Найти <CameraVendorPresets ... /> — блок для удаления
    m_presets = re.search(
        r'(\n\s*<CameraVendorPresets\b[\s\S]*?/>\s*\n)',
        text
    )
    if not m_presets:
        print("  x <CameraVendorPresets /> не найден"); return 0, 0, 1

    presets_block = m_presets.group(1)
    print(f"  i найден CameraVendorPresets блок ({len(presets_block)} chars)")

    # Проверим, что он внутри <select>
    before_presets = text[:m_presets.start()]
    after_presets = text[m_presets.end():]
    close_select_after = after_presets.find("</select>")
    open_select_before = before_presets.rfind("<select")

    if close_select_after == -1 or open_select_before == -1:
        print("  ! не смогли определить контекст select")
        return 0, 0, 1

    # Расстояние между presets и </select> — если меньше 200 символов, значит внутри select
    gap = close_select_after
    if gap > 200:
        print(f"  ! presets не внутри select (gap до </select> = {gap})")
        # Не уверены — попробуем поискать просто по "inside select"
        # Всё равно продолжим, вырежем и вставим перед URL Input
    else:
        print(f"  i presets внутри <select> (gap до </select> = {gap} символов)")

    # 2. Вырезать блок
    text = text[:m_presets.start()] + text[m_presets.end():]
    print("  v удалён CameraVendorPresets из текущего места")

    # 3. Найти `{/* URL Input */}` — вставить ПЕРЕД ним
    url_comment = "{/* URL Input */}"
    if url_comment not in text:
        # Fallback — поиск по label "URL снимка"
        m_label = re.search(r'\n(\s*)<div[^>]*>\s*\n\s*<label[^>]*>\s*URL снимка', text)
        if not m_label:
            print("  ! не нашли {/* URL Input */} — патч неполный, пришли строки")
            return 0, 0, 1
        insert_pos = m_label.start() + 1
        indent_m = re.match(r'(\s*)', text[insert_pos:])
        indent = indent_m.group(1) if indent_m else "          "
    else:
        insert_pos = text.find(url_comment)
        # Найти начало строки (перед {/* ... */})
        line_start = text.rfind("\n", 0, insert_pos) + 1
        insert_pos = line_start
        indent_m = re.match(r'(\s*)', text[insert_pos:])
        indent = indent_m.group(1) if indent_m else "          "

    # 4. Вставить блок перед URL Input
    new_block = (
        f"{indent}{{/* v5.8.0: Camera presets */}}\n"
        f"{indent}<CameraVendorPresets\n"
        f"{indent}  onChange={{setUrl}}\n"
        f"{indent}  ip={{_ipFromUrl}}\n"
        f"{indent}  user={{username}}\n"
        f"{indent}  pass={{password}}\n"
        f"{indent}  onAuthChange={{setAuthType}}\n"
        f"{indent}/>\n"
        f"\n"
    )
    text = text[:insert_pos] + new_block + text[insert_pos:]
    print(f"  v вставлен CameraVendorPresets перед {{/* URL Input */}} (indent={len(indent)})")

    # 5. Проверка: убедимся что <select>...</select> чист
    select_match = re.search(r'<select[^>]*>[\s\S]*?</select>', text)
    if select_match:
        select_content = select_match.group(0)
        if "CameraVendorPresets" in select_content:
            print("  x CameraVendorPresets всё ещё внутри <select>!")
            return 0, 0, 1
        else:
            print("  v <select> чист — CameraVendorPresets вне его")

    try:
        if text.count("{") != text.count("}"):
            print(f"  ! brace mismatch: {{={text.count('{')} }}={text.count('}')}")
            return 0, 0, 1
    except Exception:
        pass

    if not dry:
        _backup(rel)
        p.write_text(text, encoding="utf-8")
    return 1, 0, 0


def main(dry):
    print("Fix: CameraVendorPresets placement")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("\nОткрой /admin → Equipment → Привязка камеры")
        print("  Селектор «Производитель» должен быть НАД полем URL")
    return 0 if e == 0 else 1


if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
