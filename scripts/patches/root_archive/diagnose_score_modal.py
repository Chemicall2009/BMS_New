#!/usr/bin/env python3
"""Диагностика: ScoreEditModal + edit_player_frame + EFFECT_VARIANTS."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent

def _exists(rel): return (ROOT / rel).is_file()
def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")

print("=" * 72)
print("1. SCORE EDIT MODAL")
print("=" * 72)

if _exists("src/modules/Admin/ScoreEditModal.tsx"):
    print(f"  v ScoreEditModal.tsx существует ({(ROOT / 'src/modules/Admin/ScoreEditModal.tsx').stat().st_size} байт)")
    content = _r("src/modules/Admin/ScoreEditModal.tsx")
    # Проверить ключевые функции
    checks = [
        ("computeFrames", "computeFrames(" in content),
        ("rollLabel", "function rollLabel" in content),
        ("setFrameRoll", "setFrameRoll" in content),
        ("addRoll/removeLastRoll", "addRoll" in content and "removeLastRoll" in content),
        ("сохранение через /rolls", "/players/${playerIdx}/rolls" in content),
        ("экспорт", "export function ScoreEditModal" in content or "export const ScoreEditModal" in content),
    ]
    for name, ok in checks:
        print(f"    {'v' if ok else 'x'} {name}")
else:
    print("  x ScoreEditModal.tsx НЕ существует — будет создан")

print()
print("=" * 72)
print("2. ADMINPANEL — где используется ScoreEditModal")
print("=" * 72)

if _exists("src/modules/Admin/AdminPanel.tsx"):
    ap = _r("src/modules/Admin/AdminPanel.tsx")
    # Импорт
    has_import = "import { ScoreEditModal }" in ap
    print(f"  {'v' if has_import else 'x'} import ScoreEditModal")
    # State
    has_state = "scoreModal" in ap and "setScoreModal" in ap
    print(f"  {'v' if has_state else 'x'} state scoreModal / setScoreModal")
    # Рендер
    has_render = "<ScoreEditModal" in ap
    print(f"  {'v' if has_render else 'x'} <ScoreEditModal ... /> в JSX")
    # Кнопка открытия
    has_trigger = "setScoreModal({ " in ap or "setScoreModal({" in ap
    print(f"  {'v' if has_trigger else 'x'} кнопка открытия (setScoreModal({...}))")
    # Старая форма редактирования
    if "Редактирование счета" in ap:
        idx = ap.find("Редактирование счета")
        line = ap[:idx].count("\n") + 1
        print(f"  ~ 'Редактирование счета' найдено на строке {line}")
    # onEditScore prop в AdminPanel
    has_edit_prop = "onEditScore" in ap
    print(f"  {'v' if has_edit_prop else 'x'} prop onEditScore используется")
else:
    print("  x AdminPanel.tsx не найден")

print()
print("=" * 72)
print("3. APP.TSX — handleEditScore")
print("=" * 72)

if _exists("src/App.tsx"):
    app = _r("src/App.tsx")
    if "handleEditScore" in app:
        idx = app.find("handleEditScore")
        line = app[:idx].count("\n") + 1
        print(f"  v handleEditScore на строке {line}")
        # Что шлёт — /frames или /rolls?
        if "/players/${playerIndex}/frames/" in app or "/players/${playerIndex}/frames/${frameIndex}" in app:
            print(f"    x используется /frames/{frameIndex} — это ломает счёт (заменяет весь rolls)")
        if "/players/${playerIndex}/rolls" in app:
            print(f"    v используется /rolls (правильно)")
    else:
        print("  x handleEditScore не найден")
else:
    print("  x App.tsx не найден")

print()
print("=" * 72)
print("4. FASTAPI — endpoint edit_player_frame")
print("=" * 72)

if _exists("server/api/fastapi_app.py"):
    fa = _r("server/api/fastapi_app.py")
    # Endpoint /frames/{frame_idx}
    if '"/api/lanes/{lane_id}/players/{player_idx}/frames/{frame_idx}"' in fa:
        idx = fa.find('"/api/lanes/{lane_id}/players/{player_idx}/frames/{frame_idx}"')
        line = fa[:idx].count("\n") + 1
        print(f"  v POST /frames/{{frame_idx}} есть (строка {line})")
        # Проверить splice fix
        if "BoWSys: splice frame rolls" in fa:
            print(f"    v splice-фикс применён (правильно)")
        elif 'player["rolls"] = new_rolls' in fa:
            print(f"    x БАГ: player.rolls = new_rolls (заменяет ВЕСЬ массив)")
        else:
            print(f"    ? формат неизвестен — пришли фрагмент")
    else:
        print(f"  x POST /frames/{{frame_idx}} не найден")

    # Endpoint /rolls
    if '"/api/lanes/{lane_id}/players/{player_idx}/rolls"' in fa:
        idx = fa.find('"/api/lanes/{lane_id}/players/{player_idx}/rolls"')
        line = fa[:idx].count("\n") + 1
        print(f"  v PUT /rolls есть (строка {line})")
    else:
        print(f"  x PUT /rolls НЕ найден — нужен для модалки")
else:
    print("  x fastapi_app.py не найден")

print()
print("=" * 72)
print("5. TVPANEL — EFFECT_VARIANTS / ADULT")
print("=" * 72)

if _exists("src/modules/TvPanel/TvPanel.tsx"):
    tv = _r("src/modules/TvPanel/TvPanel.tsx")
    # ADULT_EFFECT_VARIANTS
    if "ADULT_EFFECT_VARIANTS" in tv:
        print(f"  v ADULT_EFFECT_VARIANTS есть")
        # Что в нём?
        m = re.search(r'const ADULT_EFFECT_VARIANTS[^{]*\{([\s\S]*?)\};', tv)
        if m:
            block = m.group(1)
            for event in ["STRIKE", "TURKEY", "QUAD", "PERFECT", "FOUL", "GUTTER", "MISS", "SPLIT"]:
                em = re.search(rf'{event}\s*:\s*\[([^\]]*)\]', block)
                if em:
                    effects = em.group(1).strip()
                    print(f"    {event}: {effects}")
    else:
        print(f"  x ADULT_EFFECT_VARIANTS не найден")
    
    # Есть ли pog/headshot/noscope в обычных EFFECT_VARIANTS?
    print()
    print("  Проверка soft memes в обычных пулах:")
    for meme in ["pog", "headshot", "noscope"]:
        # Искать вне ADULT_EFFECT_VARIANTS блока
        adult_block_start = tv.find("ADULT_EFFECT_VARIANTS")
        adult_block_end = tv.find("};", adult_block_start) + 2 if adult_block_start > 0 else 0
        
        # Ищем в EFFECT_VARIANTS
        ev_start = tv.find("const EFFECT_VARIANTS")
        ev_end = tv.find("};", ev_start) + 2 if ev_start > 0 else 0
        in_regular = meme in tv[ev_start:ev_end] if ev_start > 0 else False
        in_adult = meme in tv[adult_block_start:adult_block_end] if adult_block_start > 0 else False
        print(f"    {meme}: regular={'v' if in_regular else 'x'} adult={'v' if in_adult else 'x'}")
else:
    print("  x TvPanel.tsx не найден")

print()
print("=" * 72)
print("6. Диагностика AdminPanel — где 'Редактирование счета'")
print("=" * 72)

if _exists("src/modules/Admin/AdminPanel.tsx"):
    ap = _r("src/modules/Admin/AdminPanel.tsx")
    # Найти все блоки, где есть "Редактирование"
    for m in re.finditer(r'Редактирование[^\n<]{0,60}', ap):
        line = ap[:m.start()].count("\n") + 1
        print(f"  строка {line}: {m.group(0)!r}")
    
    # Где рендерится редактор фреймов — ищем паттерны
    print()
    print("  Поиск редактора фреймов (input для броска):")
    patterns = [
        (r'frames\[.*?\]\.map', "frames.map (редактор по фреймам)"),
        (r'frameRolls\.map', "frameRolls.map"),
        (r'global_start', "global_start (правильная индексация)"),
        (r'onEditScore', "onEditScore prop"),
        (r'editFrame', "editFrame функция"),
    ]
    for pat, name in patterns:
        if re.search(pat, ap):
            print(f"    v {name}")
    
    # Проверить, есть ли inline input для ввода броска в фрейме
    if re.search(r'<input[^>]*type="number"[^>]*frame', ap, re.IGNORECASE) or \
       re.search(r'frame.*?<input.*?type="number"', ap, re.IGNORECASE | re.DOTALL):
        print(f"    v inline <input type=\"number\"> для фреймов есть")
    else:
        print(f"    x inline <input> для редактирования не найден — возможно уже модалка")

print()
print("=" * 72)
print("ГОТОВО. Пришли ВЕСЬ вывод — соберу точечный патч.")
print("=" * 72)
