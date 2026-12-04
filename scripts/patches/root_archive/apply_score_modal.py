#!/usr/bin/env python3
"""BoWSys - ScoreEditModal: state + кнопка + render."""
from __future__ import annotations
import argparse, re, shutil, sys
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

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t): (ROOT / rel).write_text(t, encoding="utf-8")
def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


# ─── 1. STATE scoreModal — проверить/заменить на правильную форму ───
def patch_state(dry):
    text = _r(REL)
    if "scoreModal" not in text:
        # Добавить state рядом с adminSubTab
        m = re.search(r'(const\s+\[adminSubTab,\s*setAdminSubTab\]\s*=\s*useState[^;]+;)', text)
        if not m:
            # Fallback: после первого useState в компоненте
            m = re.search(r'(function AdminPanel\([^)]*\)\s*\{[\s\S]{0,800}?const\s+\[[^\]]+\]\s*=\s*useState[^;]+;)', text)
            if not m:
                return _fail("anchor для добавления scoreModal state не найден")
        add = '\n  const [scoreModal, setScoreModal] = useState<{ lane: number; player: number; name: string; rolls: number[] } | null>(null);'
        text = text[:m.end()] + add + text[m.end():]
        print(f"  {'~' if dry else 'v'} state scoreModal добавлен")
        if not dry: _backup(REL); _w(REL, text)
        return 1, 0, 0

    # Уже есть — проверить форму
    m = re.search(r'const\s+\[scoreModal,\s*setScoreModal\]\s*=\s*useState(?:<[^>]+>)?\s*\([^)]*\)', text)
    if not m:
        # Возможно useRef или другой паттерн — пропускаем
        return _skip("scoreModal есть, но форма не определена как useState")
    
    old = m.group(0)
    # Правильная форма?
    if "lane" in old and "player" in old and "rolls" in old:
        return _skip(f"state scoreModal уже правильной формы ({len(old)} символов)")
    
    # Неправильная форма — заменить
    new = 'const [scoreModal, setScoreModal] = useState<{ lane: number; player: number; name: string; rolls: number[] } | null>(null)'
    text = text.replace(old, new, 1)
    if not dry: _backup(REL); _w(REL, text)
    return _ok(f"state scoreModal переписан: {len(old)} → {len(new)}", dry)


# ─── 2. Кнопка «✏️ Модалка» рядом с именем игрока в inline-редакторе ───
OLD_NAME_BLOCK = '<span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{player.name}</span>'

NEW_NAME_BLOCK = '''<span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{player.name}</span>
                            <button
                              onClick={() => setScoreModal({
                                lane: selectedLane.id,
                                player: pIdx,
                                name: player.name,
                                rolls: (player as any).rolls || [],
                              })}
                              className="ml-auto px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider hover:bg-blue-700 active:scale-95 transition-all"
                              title="Открыть удобный редактор"
                            >
                              ✏️ Модалка
                            </button>'''

def patch_button(dry):
    text = _r(REL)
    if 'setScoreModal({\n                                lane: selectedLane.id,' in text or \
       'setScoreModal({ lane: selectedLane.id' in text:
        return _skip("кнопка открытия модалки уже есть")
    
    count = text.count(OLD_NAME_BLOCK)
    print(f"  найдено вхождений OLD_NAME_BLOCK: {count}")
    if count == 0:
        return _fail("anchor '<span>{player.name}</span>' не найден")
    
    # Проверить, что это внутри selectedLane.players.map
    # Ищем контекст вокруг
    idx = text.find(OLD_NAME_BLOCK)
    context_before = text[max(0, idx-300):idx]
    if "selectedLane.players.map" not in context_before:
        # Не тот контекст — ищем ещё
        found = False
        for m in re.finditer(re.escape(OLD_NAME_BLOCK), text):
            ctx = text[max(0, m.start()-400):m.start()]
            if "selectedLane.players.map" in ctx:
                idx = m.start()
                found = True
                break
        if not found:
            return _fail("anchor найден, но не в контексте selectedLane.players.map")
    
    text = text[:idx] + NEW_NAME_BLOCK + text[idx + len(OLD_NAME_BLOCK):]
    if not dry: _backup(REL); _w(REL, text)
    return _ok("кнопка ✏️ Модалка вставлена в заголовок каждого игрока", dry)


# ─── 3. Render <ScoreEditModal /> перед последним </div> ───
RENDER_ANCHOR = '''    </div>
  );
};

// v4: добавь табы в switch:'''

RENDER_NEW = '''      {scoreModal && (
        <ScoreEditModal
          laneId={scoreModal.lane}
          playerIdx={scoreModal.player}
          playerName={scoreModal.name}
          initialRolls={scoreModal.rolls}
          onClose={() => setScoreModal(null)}
          onSaved={() => setScoreModal(null)}
        />
      )}

    </div>
  );
};

// v4: добавь табы в switch:'''

def patch_render(dry):
    text = _r(REL)
    if "<ScoreEditModal" in text:
        return _skip("<ScoreEditModal> уже рендерится в JSX")
    
    if RENDER_ANCHOR not in text:
        return _fail("render anchor не найден (конец файла изменился)")
    
    text = text.replace(RENDER_ANCHOR, RENDER_NEW, 1)
    if not dry: _backup(REL); _w(REL, text)
    return _ok("<ScoreEditModal /> вставлен перед закрывающим </div>", dry)


# ─── 4. Version bump ───
def patch_version(dry):
    rel_v = "src/version.ts"
    text = _r(rel_v)
    if 'APP_VERSION = "5.3.1"' in text:
        return _skip("version.ts уже 5.3.1")
    if 'APP_VERSION = "5.3.0"' in text:
        text = text.replace('APP_VERSION = "5.3.0"', 'APP_VERSION = "5.3.1"', 1)
        if not dry: _backup(rel_v); _w(rel_v, text)
        return _ok("version.ts: 5.3.0 → 5.3.1", dry)
    return _skip(f"version.ts: не 5.3.0, пропускаю bump")


def cmd_apply(dry):
    print("BoWSys - ScoreEditModal (модалка редактирования счёта)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("AdminPanel: state scoreModal",       patch_state),
        ("AdminPanel: кнопка ✏️ Модалка",      patch_button),
        ("AdminPanel: render <ScoreEditModal>", patch_render),
        ("src/version.ts: 5.3.1",              patch_version),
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
        print("  /admin → Дорожки → Дорожка 1 → 'Изменить' (карандаш)")
        print("  Блок 'Редактирование активной сессии и счёта'")
        print("  'Редактирование счёта (Фреймы)' → у каждого игрока кнопка '✏️ Модалка'")
        print("  Клик → открывается модалка со всеми 10 фреймами + live-счёт + итог")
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
