#!/usr/bin/env python3
"""BoWSys - fix LaneToneSelector (точные замены по подстрокам, без regex)."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS
REL = "src/modules/Admin/AdminPanel.tsx"

# ── Точная старая JSX-строка (из grep) ──
OLD_JSX = '<div className="mt-2"><LaneToneSelector laneId={lane.id} currentTone={(lane as any).tone} onChange={async (t) => { await setLaneTone(lane.id, t); }} /></div>'
NEW_JSX = '<div className="mt-2"><LaneToneSelector laneId={lane.id} currentTone={(lane as any).tone} /></div>'

# ── Новая self-contained функция (с prompt для 18+) ──
NEW_FUNC = '''function LaneToneSelector({ laneId, currentTone }: {
  laneId: number;
  currentTone?: string;
}) {
  const tone = currentTone || "standard";
  const [busy, setBusy] = React.useState(false);

  const apply = async (newTone: string, password?: string) => {
    setBusy(true);
    try {
      const r = await fetch(`/api/lanes/${laneId}/tone`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tone: newTone, password }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j?.detail || `HTTP ${r.status}`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleChange = async (newTone: string) => {
    if (newTone === tone) return;
    if (newTone === "adult") {
      const pwd = window.prompt("Пароль для режима 18+:", "");
      if (pwd === null) return;
      try { await apply(newTone, pwd); }
      catch (e: any) { alert("Ошибка: " + (e?.message || "неверный пароль")); }
    } else {
      try { await apply(newTone); }
      catch (e: any) { alert("Ошибка: " + (e?.message || "сеть")); }
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
        Режим
      </span>
      <select
        value={tone}
        onChange={(e) => handleChange(e.target.value)}
        disabled={busy}
        className="flex-1 min-w-0 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold outline-none focus:border-blue-500 cursor-pointer disabled:opacity-50"
      >
        <option value="standard">Стандарт</option>
        <option value="kids">Детский</option>
        <option value="adult">18+</option>
      </select>
    </div>
  );
}'''


def find_function_end(text: str, start: int) -> int:
    """Найти конец `function LaneToneSelector(...) {...}`. Возвращает индекс после `}`."""
    # Найти первую { после "function LaneToneSelector"
    i = text.find("{", start)
    if i < 0:
        return -1
    depth = 1
    i += 1
    in_str = None
    escape = False
    while i < len(text) and depth > 0:
        c = text[i]
        if escape:
            escape = False; i += 1; continue
        if c == '\\':
            escape = True; i += 1; continue
        if in_str:
            if c == in_str: in_str = None
            i += 1; continue
        if c in '"\'':
            in_str = c; i += 1; continue
        if c == '{': depth += 1
        elif c == '}': depth -= 1
        i += 1
    return i if depth == 0 else -1


def cmd_apply(dry):
    p = ROOT / REL
    if not p.is_file():
        print(f"  x {REL} not found"); return 1
    text = p.read_text(encoding="utf-8")
    original = text
    applied = 0

    # ─── 1. Заменить функцию LaneToneSelector ───
    m = re.search(r'function LaneToneSelector\s*\(\s*\{[^}]*onChange[^}]*\}', text)
    if m:
        print(f"  найдена старая функция LaneToneSelector (с onChange props) на pos {m.start()}")
        # Найти начало строки "function"
        line_start = text.rfind("\n", 0, m.start()) + 1
        # Найти конец функции (с учётом вложенности)
        func_end = find_function_end(text, m.start())
        if func_end < 0:
            print(f"  x не нашёл конец функции")
            return 1
        # Включить trailing newlines
        while func_end < len(text) and text[func_end] in "\n\r":
            func_end += 1
        old_len = func_end - line_start
        text = text[:line_start] + NEW_FUNC + "\n" + text[func_end:]
        print(f"  v заменил функцию: {old_len} → {len(NEW_FUNC)+1} символов")
        applied += 1
    else:
        # Может уже новый — с "currentTone }:"
        if "const [busy, setBusy] = React.useState(false);" in text and "prompt(\"Пароль для режима 18+" in text:
            print(f"  = функция уже новая (self-contained)")
        else:
            print(f"  ~ функция LaneToneSelector не найдена в известной форме")

    # ─── 2. Заменить JSX ───
    if OLD_JSX in text:
        text = text.replace(OLD_JSX, NEW_JSX, 1)
        print(f"  v JSX заменён: убрано onChange (len {len(OLD_JSX)}→{len(NEW_JSX)})")
        applied += 1
    elif NEW_JSX in text:
        print(f"  = JSX уже новый (без onChange)")
    else:
        # Ищем любой <LaneToneSelector ... onChange=... />
        m2 = re.search(r'<LaneToneSelector[^>]*?onChange=\{[^{}]*\{[^{}]*\}[^{}]*\}[^>]*?/>', text)
        if m2:
            old_tag = m2.group(0)
            new_tag = '<LaneToneSelector laneId={lane.id} currentTone={(lane as any).tone} />'
            text = text.replace(old_tag, new_tag, 1)
            print(f"  v JSX заменён (flexible): {len(old_tag)}→{len(new_tag)}")
            applied += 1
        else:
            print(f"  ~ JSX с onChange не найден (возможно уже без него)")

    # ─── 3. Финальная проверка ───
    print()
    print("─── Post-check ───")
    if "onChange={async (t) => { await setLaneTone" in text:
        print("  x старый onChange ВСЁ ЕЩЁ присутствует")
    else:
        print("  v старого onChange нет")
    if "window.prompt(\"Пароль для режима 18+" in text:
        print("  v prompt для 18+ присутствует в функции")
    else:
        print("  x prompt НЕ найден")
    if "const [busy, setBusy] = React.useState(false);" in text:
        print("  v useState для busy есть")
    # Проверим, что setLaneTone (async helper) не объявлен — он не нужен
    if "async function setLaneTone" in text:
        print("  ~ старая async function setLaneTone всё ещё есть (можно удалить, не критично)")

    if applied > 0:
        if not dry:
            dst = BACKUP_DIR / REL
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, dst)
            p.write_text(text, encoding="utf-8")
            print(f"\n  v {REL} записан")
            print(f"  Backup: {BACKUP_DIR}")
        else:
            print(f"\n  ~ DRY-RUN: {REL} не изменён")
    else:
        print(f"\n  = изменений нет")

    if not dry:
        print("\nDal'she: npx vite build && systemctl restart bowsys")
    return 0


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
