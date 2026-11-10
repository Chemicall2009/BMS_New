#!/usr/bin/env python3
"""BoWSys — TvPanel: 10-й фрейм (fix отступов через regex)."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS


def _backup(rel: str) -> None:
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def _find_tvpanel() -> Path | None:
    for p in (ROOT / "src").rglob("TvPanel.tsx"):
        s = str(p)
        if "node_modules" in s or "_patch_backups" in s:
            continue
        return p
    return None


# ─── P1: isFirstFoul…cumScore → formatRoll + cumScore из frame ─────────
P1_RE = re.compile(
    r'(?P<indent>^[ \t]*)const isFirstFoul\s+=.*\n'
    r'[ \t]*const isSecondFoul\s+=.*\n'
    r'(?:[ \t]*const isThirdFoul\s+=.*\n)?'
    r'\n'
    r'[ \t]*const frameSum\s+=.*\n'
    r'[ \t]*const isStrike\s+=.*\n'
    r'[ \t]*const isSpare\s+=.*\n'
    r'\n'
    r'[ \t]*const cumScore = calcPlayerScore\(\{\n'
    r'[ \t]*\.\.\.player,\n'
    r'[ \t]*frames: \(player\.frames \|\| \[\]\)\.slice\(0, fIdx \+ 1\)\n'
    r'[ \t]*\}\);',
    re.MULTILINE,
)

P1_NEW = """// BoWSys: корректная разметка броска (X, /, -, F, число)
const formatRoll = (idx: number): { text: string; foul: boolean } => {
  const roll = frameRolls[idx];
  const isFoul = globalStart >= 0 && foulRolls.includes(globalStart + idx);
  if (isFoul) return { text: "F", foul: true };
  if (roll === 0) return { text: "-", foul: false };
  if (roll === 10) return { text: "X", foul: false };
  if (idx > 0) {
    const prev = frameRolls[idx - 1];
    if (prev !== 10 && prev + roll === 10) return { text: "/", foul: false };
  }
  return { text: String(roll), foul: false };
};

// cum score берём из фрейма (game_rules уже посчитал cumulative_score)
let cumScore: number | null = null;
if (frame && typeof frame === "object") {
  const f = frame as any;
  if (f.completed) {
    if (typeof f.cumulative_score === "number") cumScore = f.cumulative_score;
    else if (typeof f.score === "number") cumScore = f.score;
  }
}"""


# ─── P2: рендер 2 броска → рендер всех (X, /, -, F, 3-й) ───────────────
P2_RE = re.compile(
    r'(?P<indent>^[ \t]*)\{\(frameRolls \|\| \[\]\)\.length > 0 \? \(\n'
    r'[ \t]*<>\n'
    r'[ \t]*<span className=\{isFirstFoul \? "text-rose-400 font-black" : undefined\}>\n'
    r'[ \t]*\{isFirstFoul \? "F" : \(isStrike \? "X" : frameRolls\[0\]\)\}\n'
    r'[ \t]*</span>\n'
    r'[ \t]*\{\(frameRolls \|\| \[\]\)\.length > 1 && \(\n'
    r'[ \t]*<span className=\{isSecondFoul \? "text-rose-400 font-black" : undefined\}>\n'
    r'[ \t]*\{isSecondFoul \? "F" : \(isSpare \? "/" : frameRolls\[1\]\)\}\n'
    r'[ \t]*</span>\n'
    r'[ \t]*\)\}\n'
    r'[ \t]*</>\n'
    r'[ \t]*\) : \(\n'
    r'[ \t]*<span className="opacity-20">—</span>\n'
    r'[ \t]*\)\}',
    re.MULTILINE,
)

P2_NEW = """{(frameRolls || []).length > 0 ? (
  <>
    {frameRolls.map((_: number, rIdx: number) => {
      const r = formatRoll(rIdx);
      return (
        <span key={rIdx} className={r.foul ? "text-rose-400 font-black" : undefined}>
          {r.text}
        </span>
      );
    })}
  </>
) : (
  <span className="opacity-20">—</span>
)}"""


def _apply_preserve_indent(text: str, regex: re.Pattern, new_raw: str) -> tuple[str, bool]:
    m = regex.search(text)
    if not m:
        return text, False
    indent = m.group('indent')
    lines = new_raw.split('\n')
    indented = '\n'.join(indent + line if line else '' for line in lines)
    return text[:m.start()] + indented + text[m.end():], True


def patch_tvpanel(dry: bool) -> tuple[int, int, int]:
    fp = _find_tvpanel()
    if not fp:
        print("  ✗ TvPanel.tsx не найден")
        return 0, 0, 1
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    applied = skipped = errors = 0

    # ── P1 ──
    if "// BoWSys: корректная разметка броска" in text:
        print("  = P1: formatRoll уже есть")
        skipped += 1
    else:
        new_text, ok = _apply_preserve_indent(text, P1_RE, P1_NEW)
        if ok:
            text = new_text
            print(f"  {'~' if dry else '✓'} P1: formatRoll + cumScore из frame")
            applied += 1
        else:
            print("  ✗ P1: паттерн не найден")
            print("    ищи в файле: 'const isFirstFoul  = globalStart'")
            errors += 1

    # ── P2 ──
    if "{frameRolls.map((_: number, rIdx: number) => {" in text:
        print("  = P2: рендер всех бросков уже есть")
        skipped += 1
    else:
        new_text, ok = _apply_preserve_indent(text, P2_RE, P2_NEW)
        if ok:
            text = new_text
            print(f"  {'~' if dry else '✓'} P2: рендер всех бросков")
            applied += 1
        else:
            print("  ✗ P2: паттерн не найден")
            errors += 1

    # ── P3 ──
    if '{cumScore !== null ? cumScore : ""}' in text:
        print("  = P3: cumScore !== null уже есть")
        skipped += 1
    elif '{frame ? cumScore : ""}' in text:
        text = text.replace('{frame ? cumScore : ""}', '{cumScore !== null ? cumScore : ""}', 1)
        print(f"  {'~' if dry else '✓'} P3: cum только для completed")
        applied += 1
    else:
        print("  ✗ P3: ни старый, ни новый вариант не найден")
        errors += 1

    if applied and not dry:
        _backup(rel)
        fp.write_text(text, encoding="utf-8")
    return applied, skipped, errors


def cmd_apply(dry: bool) -> int:
    print("BoWSys — TvPanel: 10-й фрейм")
    print(f"Корень: {ROOT}")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)
    print("\n▶ TvPanel.tsx")
    a, s, e = patch_tvpanel(dry)
    print("\n" + "═" * 72)
    print(f"Итого: ✓ {a} применено · = {s} уже было · ✗ {e} ошибок")
    if not dry and a:
        print(f"\nБэкап: {BACKUP_DIR}")
        print(f"Откат:  python3 {Path(__file__).name} --revert")
        print("\nДальше: npx vite build && Ctrl+Shift+R на /tv/1")
    return 1 if e else 0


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
    n = 0
    for fp in latest.rglob("*"):
        if not fp.is_file():
            continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  ↺ {rel}")
        n += 1
    print(f"\nОткачено: {n}")
    return 0


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
