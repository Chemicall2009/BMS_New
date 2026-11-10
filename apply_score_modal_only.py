#!/usr/bin/env python3
"""BoWSys - заменить inline 'Редактирование счета (Фреймы)' на кнопки → модалка."""
from __future__ import annotations
import argparse, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS
REL = "src/modules/Admin/AdminPanel.tsx"

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

# ── Точный старый блок (из sed -n 2046,2085p) ───────────────────────────
OLD_BLOCK = '''                {/* Таблица счета */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400">Редактирование счета (Фреймы)</h4>
                  <div className="overflow-x-auto pb-4">
                    <div className="min-w-[800px] space-y-6">
                      {selectedLane.players.map((player, pIdx) => (
                        <div key={pIdx} className="space-y-2">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{player.name}</span>
                          </div>
                          <div className="grid grid-cols-10 gap-1">
                            {player.frames.map((frame, fIdx) => (
                              <div key={fIdx} className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
                                <div className="bg-slate-50 text-[9px] font-bold text-center py-1 border-b border-slate-100 text-slate-400">
                                  {fIdx + 1}
                                </div>
                                <div className="grid grid-cols-2 h-10">
                                  <input 
                                    type="number"
                                    min="0"
                                    max="10"
                                    className="w-full h-full text-center text-xs font-bold border-r border-slate-100 outline-none focus:bg-blue-50"
                                    value={frame[0] ?? ""}
                                    onChange={(e) => onEditScore(selectedLane.id, pIdx, fIdx, 0, parseInt(e.target.value) || 0)}
                                  />
                                  <input 
                                    type="number"
                                    min="0"
                                    max="10"
                                    className="w-full h-full text-center text-xs font-bold outline-none focus:bg-blue-50"
                                    value={frame[1] ?? ""}
                                    onChange={(e) => onEditScore(selectedLane.id, pIdx, fIdx, 1, parseInt(e.target.value) || 0)}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>'''

NEW_BLOCK = '''                {/* Редактирование счёта — через модалку */}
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
                </div>'''


def patch_replace(dry):
    p = ROOT / REL
    text = p.read_text(encoding="utf-8")

    if "Редактирование счёта" in text and "setScoreModal({\n                            lane: selectedLane.id," in text:
        print("  = уже заменено на кнопки-модалки")
        return 0, 1, 0

    if "Редактирование счёта</h4>" in text:
        print("  = новая форма уже на месте")
        return 0, 1, 0

    if OLD_BLOCK not in text:
        print("  x OLD_BLOCK не найден — пришли sed -n '2040,2090p'")
        # Показать что есть
        idx = text.find('Редактирование счета (Фреймы)')
        if idx > 0:
            line = text[:idx].count("\n") + 1
            print(f"  'Редактирование счета (Фреймы)' есть на строке {line}")
        return 0, 0, 1

    if 'type="number"' in text and 'onEditScore(selectedLane.id, pIdx' in text:
        pass  # старые inline-inputs есть — ожидаемо

    text = text.replace(OLD_BLOCK, NEW_BLOCK, 1)

    # Post-check: новые маркеры
    checks = [
        ("кнопка 'Открыть модалку'", 'setScoreModal({' in text and 'selectedLane.id' in text),
        ("MaterialIcon edit", 'MaterialIcon name="edit"' in text),
        ("нет старых onEditScore", 'onEditScore(selectedLane.id' not in text),
        ("нет заголовка '(Фреймы)'", 'Редактирование счета (Фреймы)' not in text),
    ]
    print("  Post-check:")
    for name, ok in checks:
        print(f"    {'v' if ok else 'x'} {name}")

    if not dry:
        _backup(REL)
        p.write_text(text, encoding="utf-8")
        print(f"\n  v {REL} записан")
    else:
        print(f"\n  ~ DRY-RUN: {REL} не изменён")

    return 1, 0, 0


def patch_version(dry):
    rel_v = "src/version.ts"
    p = ROOT / rel_v
    if not p.is_file(): return 0, 0, 0
    text = p.read_text(encoding="utf-8")
    if 'APP_VERSION = "5.3.2"' in text:
        return 0, 1, 0
    if 'APP_VERSION = "5.3.1"' in text:
        text = text.replace('APP_VERSION = "5.3.1"', 'APP_VERSION = "5.3.2"', 1)
        if not dry:
            _backup(rel_v); p.write_text(text, encoding="utf-8")
        print(f"  {'~' if dry else 'v'} version.ts: 5.3.1 → 5.3.2")
        return 1, 0, 0
    if 'APP_VERSION = "5.3.0"' in text:
        text = text.replace('APP_VERSION = "5.3.0"', 'APP_VERSION = "5.3.2"', 1)
        if not dry:
            _backup(rel_v); p.write_text(text, encoding="utf-8")
        print(f"  {'~' if dry else 'v'} version.ts: 5.3.0 → 5.3.2")
        return 1, 0, 0
    return 0, 1, 0


def cmd_apply(dry):
    print("BoWSys - Редактирование счёта только через модалку")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("AdminPanel: inline → кнопки-модалки", patch_replace),
        ("src/version.ts: bump", patch_version),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. systemctl restart bowsys")
        print("\nПроверка:")
        print("  /admin → Дорожки → Дорожка 1 → изменить")
        print("  'Редактирование активной сессии и счёта'")
        print("  Блок 'Редактирование счёта' — список игроков с кнопками")
        print("  Клик по игроку → открывается модалка со всеми 10 фреймами")
    return 1 if te else 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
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
