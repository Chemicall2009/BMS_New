#!/usr/bin/env python3
"""BoWSys v2 - inline 'Редактирование счета (Фреймы)' → список кнопок → модалка.
   Line-based: находит `{/* Таблица счета */}`, считает баланс <div>/</div>, заменяет блок.
"""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS
REL = "src/modules/Admin/AdminPanel.tsx"

NEW_BLOCK_LINES = '''                {/* Редактирование счёта — через модалку */}
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400">Редактирование счёта</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Откройте удобный редактор — все 10 фреймов, живые пересчёты, быстрое удаление бросков.
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {selectedLane.players.map((player, pIdx) => {
                      const total = getPlayerTotalScore(player);
                      const rollsCount = ((player as any).rolls || []).length;
                      return (
                        <button
                          key={pIdx}
                          onClick={() => setScoreModal({
                            lane: selectedLane.id,
                            player: pIdx,
                            name: player.name,
                            rolls: (player as any).rolls || [],
                          })}
                          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-slate-200 bg-white hover:border-blue-400 hover:shadow-md active:scale-[0.99] transition-all text-left"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="size-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-black text-sm shrink-0">
                              {pIdx + 1}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-black text-slate-900 uppercase italic truncate">{player.name}</div>
                              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                Счёт: {total} · Бросков: {rollsCount}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xl font-black text-blue-600 tabular-nums">{total}</span>
                            <MaterialIcon name="edit" className="text-blue-500" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>'''.split("\n")


def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def find_block_range(lines):
    """Найти (start_idx, end_idx) блока 'Таблица счета' по балансу div.
    start_idx = строка с '{/* Таблица счета */}' (или с {..., если комментария нет)
    end_idx = строка с соответствующим закрывающим </div>.
    """
    # 1. Найти start
    start = None
    for i, line in enumerate(lines):
        if "Редактирование счета (Фреймы)" in line:
            # Найти открывающий <div> выше (обычно 2 строки выше)
            for j in range(i, max(i - 6, 0), -1):
                if re.search(r'<div\b', lines[j]):
                    # Ещё выше может быть комментарий {/* Таблица счета */}
                    if j > 0 and "{/* Таблица счета */}" in lines[j - 1]:
                        start = j - 1  # начинаем с комментария
                    else:
                        start = j
                    break
            break

    if start is None:
        return None, None

    # 2. От start идти вниз, считать баланс div
    depth = 0
    open_line = None
    for i in range(start, len(lines)):
        line = lines[i]
        # Пропустить строки внутри строковых литералов (упрощённо)
        opens = len(re.findall(r'<div\b', line))
        closes = len(re.findall(r'</div>', line))
        # Self-closing <div ... />
        self_closes = len(re.findall(r'<div\b[^>]*/>', line))
        opens -= self_closes

        if open_line is None and opens > 0:
            open_line = i
            depth = opens - closes
        elif open_line is not None:
            depth += opens - closes

        if open_line is not None and depth == 0:
            return start, i
    return start, None


def cmd_apply(dry):
    print("BoWSys v2 - Редактирование счёта через модалку")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)

    p = ROOT / REL
    if not p.is_file():
        print(f"  x {REL} not found"); return 1

    text = p.read_text(encoding="utf-8")

    # Уже заменено?
    if "Редактирование счёта</h4>" in text:
        print("  = уже заменено на кнопки-модалки")
        return 0
    if "setScoreModal({" in text and "Счёт: {total} · Бросков:" in text:
        print("  = новая форма уже на месте")
        return 0

    lines = text.split("\n")
    start, end = find_block_range(lines)

    if start is None:
        print("  x 'Редактирование счета (Фреймы)' не найден")
        return 1
    if end is None:
        print("  x не смог найти конец блока (баланс div не сошёлся)")
        print(f"    start на строке {start+1}, но end не найден")
        # Показать 20 строк от start для диагностики
        for k in range(start, min(start + 20, len(lines))):
            print(f"    {k+1}: {lines[k][:100]}")
        return 1

    print(f"  Найден блок: строки {start+1}..{end+1} ({end-start+1} строк)")
    print(f"    начало: {lines[start].strip()[:70]!r}")
    print(f"    конец:  {lines[end].strip()[:70]!r}")

    # Проверка: блок содержит то, что ожидаем
    block_text = "\n".join(lines[start:end+1])
    has_frames = "Редактирование счета (Фреймы)" in block_text
    has_inputs = 'type="number"' in block_text
    has_players_map = "selectedLane.players.map" in block_text
    print(f"  Содержит:")
    print(f"    {'v' if has_frames else 'x'} 'Редактирование счета (Фреймы)'")
    print(f"    {'v' if has_inputs else 'x'} inline <input type=\"number\">")
    print(f"    {'v' if has_players_map else 'x'} selectedLane.players.map")

    if not (has_frames and has_inputs):
        print("  ! блок не похож на inline-редактор, отменяю")
        return 1

    # Замена
    new_lines = lines[:start] + NEW_BLOCK_LINES + lines[end + 1:]
    new_text = "\n".join(new_lines)

    # Post-check
    print(f"\n  Post-check (новый текст):")
    checks = [
        ("Редактирование счёта</h4>", "Редактирование счёта</h4>" in new_text),
        ("кнопка с setScoreModal", "setScoreModal({" in new_text and "selectedLane.id" in new_text),
        ("нет inline 'type=\"number\"' в этом блоке", 'type="number"' not in new_text[start//4:start+400] if start else True),
        ("нет 'onEditScore(selectedLane.id, pIdx'", "onEditScore(selectedLane.id, pIdx" not in new_text),
        ("MaterialIcon edit", 'MaterialIcon name="edit"' in new_text),
    ]
    for name, ok in checks:
        print(f"    {'v' if ok else 'x'} {name}")

    if not dry:
        _backup(REL)
        p.write_text(new_text, encoding="utf-8")
        print(f"\n  v {REL} записан")
        print(f"  Backup: {BACKUP_DIR}")

        # Version bump
        rel_v = ROOT / "src/version.ts"
        if rel_v.is_file():
            vt = rel_v.read_text()
            for old_v in ["5.3.1", "5.3.0", "5.2.0"]:
                if f'APP_VERSION = "{old_v}"' in vt:
                    vt = vt.replace(f'APP_VERSION = "{old_v}"', 'APP_VERSION = "5.3.2"', 1)
                    _backup("src/version.ts")
                    rel_v.write_text(vt)
                    print(f"  v version.ts: {old_v} → 5.3.2")
                    break
    else:
        print(f"\n  ~ DRY-RUN: {REL} не изменён")

    print("\n" + "=" * 72)
    print("Dal'she:")
    print("  1. npx vite build")
    print("  2. systemctl restart bowsys")
    print("\nПроверка:")
    print("  /admin → Дорожки → Дорожка 1 → изменить")
    print("  'Редактирование активной сессии и счёта'")
    print("  Блок 'Редактирование счёта' — список игроков с кнопками")
    print("  Клик по игроку → открывается модалка со всеми 10 фреймами")
    return 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    print(f"Otkat iz: {latest}")
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
