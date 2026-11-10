#!/usr/bin/env python3
"""BoWSys — TvPanel self-contained WS для FOUL-событий.

Проблема: window.__bowsys_ws нигде не выставляется (проверено: undefined).
TvPanel после прошлого патча читает его, получает undefined и молча выходит —
FOUL_WARNING/FOUL_COUNTDOWN не обрабатываются, отсчёт на ТВ не тикает по WS.

Решение: TvPanel открывает СВОЙ WS только для FOUL events. Reconnect включён.
Не зависит от window.__bowsys_ws и других компонентов.
"""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS


def _backup(rel: str) -> None:
    src = ROOT / rel
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def _find_tvpanel() -> Path | None:
    for p in (ROOT / "src").rglob("TvPanel.tsx"):
        s = str(p)
        if "node_modules" in s or "_patch_backups" in s:
            continue
        return p
    return None


# Точный блок из предыдущего патча (apply_foul_tv_patch.py)
OLD_BLOCK = '''  // WS: FOUL_WARNING / FOUL_COUNTDOWN (drift-safe от server remaining_sec)
  React.useEffect(() => {
    const ws = (window as any).__bowsys_ws;
    if (!ws || !lane?.id) return;
    const handler = (ev: MessageEvent) => {
      try {
        const d = JSON.parse(ev.data);
        if (!d?.data || Number(d.data.lane_id) !== Number(lane.id)) return;
        if (d.type === "FOUL_WARNING") {
          const deadline = Number(d.data.deadline) || (Date.now() / 1000 + Number(d.data.window_sec || 5));
          setFoulLeft(Math.max(0, Math.ceil(deadline - Date.now() / 1000)));
        } else if (d.type === "FOUL_COUNTDOWN") {
          setFoulLeft(Math.max(0, Math.ceil(Number(d.data.remaining_sec) || 0)));
        }
      } catch {}
    };
    ws.addEventListener("message", handler);
    return () => ws.removeEventListener("message", handler);
  }, [lane?.id]);
'''

NEW_BLOCK = '''  // BoWSys self-contained WS for FOUL (не зависит от window.__bowsys_ws)
  React.useEffect(() => {
    if (!lane?.id) return;
    let ws: WebSocket | null = null;
    let cancelled = false;
    let retry = 1000;
    const open = () => {
      if (cancelled) return;
      const proto = location.protocol === "https:" ? "wss:" : "ws:";
      try {
        ws = new WebSocket(`${proto}//${location.host}/ws`);
      } catch {
        setTimeout(open, retry);
        retry = Math.min(retry * 2, 30000);
        return;
      }
      ws.onopen = () => {
        retry = 1000;
        try { ws!.send(JSON.stringify({ type: "subscribe", lane_id: lane.id, role: "display" })); } catch {}
      };
      ws.onmessage = (ev) => {
        try {
          const d = JSON.parse(ev.data);
          if (!d?.data || Number(d.data.lane_id) !== Number(lane.id)) return;
          if (d.type === "FOUL_WARNING") {
            const deadline = Number(d.data.deadline) || (Date.now() / 1000 + Number(d.data.window_sec || 5));
            setFoulLeft(Math.max(0, Math.ceil(deadline - Date.now() / 1000)));
          } else if (d.type === "FOUL_COUNTDOWN") {
            setFoulLeft(Math.max(0, Math.ceil(Number(d.data.remaining_sec) || 0)));
          }
        } catch {}
      };
      ws.onclose = () => {
        if (cancelled) return;
        setTimeout(open, retry);
        retry = Math.min(retry * 2, 30000);
      };
      ws.onerror = () => { try { ws?.close(); } catch {} };
    };
    open();
    return () => {
      cancelled = true;
      try { ws?.close(); } catch {}
    };
  }, [lane?.id]);
'''

# Регекс-fallback, если OLD_BLOCK не совпал 1-в-1 (пробелы/переводы строк отличаются)
OLD_REGEX = re.compile(
    r'  // WS: FOUL_WARNING / FOUL_COUNTDOWN[^\n]*\n'
    r'  React\.useEffect\(\(\) => \{\n'
    r'    const ws = \(window as any\)\.__bowsys_ws;.*?'
    r'\n  \}, \[lane\?\.id\]\);\n',
    re.DOTALL,
)


def patch_tvpanel(dry: bool) -> tuple[int, int, int]:
    fp = _find_tvpanel()
    if not fp:
        print("  ✗ TvPanel.tsx не найден в src/")
        return 0, 0, 1
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")

    if "// BoWSys self-contained WS for FOUL" in text:
        print(f"  = {rel}: уже self-contained WS")
        return 0, 1, 0

    if OLD_BLOCK in text:
        new_text = text.replace(OLD_BLOCK, NEW_BLOCK, 1)
        method = "exact"
    else:
        new_text, n = OLD_REGEX.subn(NEW_BLOCK, text, count=1)
        if n == 0:
            print(f"  ✗ {rel}: старый блок не найден (проверь вручную)")
            print(f"    ищи: 'const ws = (window as any).__bowsys_ws'")
            return 0, 0, 1
        method = "regex"

    if not dry:
        _backup(rel)
        fp.write_text(new_text, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} {rel}: self-contained WS ({method})")
    return 1, 0, 0


def scan_readers() -> None:
    """Информация: кто ещё читает window.__bowsys_ws."""
    readers = []
    for ext in ("*.ts", "*.tsx"):
        for f in (ROOT / "src").rglob(ext):
            s = str(f)
            if "node_modules" in s or "_patch_backups" in s:
                continue
            txt = f.read_text(encoding="utf-8")
            if "__bowsys_ws" in txt:
                rel = str(f.relative_to(ROOT))
                n = txt.count("__bowsys_ws")
                readers.append((rel, n))
    if readers:
        print("\n⚠ Другие компоненты, читающие window.__bowsys_ws:")
        for rel, n in readers:
            print(f"    {rel}  ({n}×)")
        print("  Если им тоже нужен WS — патчим отдельно (создание WS в App/hook).")
    else:
        print("\n  ✓ __bowsys_ws в src/ больше нигде не используется")


def cmd_apply(dry: bool) -> int:
    print("BoWSys — TvPanel self-contained WS for FOUL")
    print(f"Корень: {ROOT}")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)
    print("\n▶ TvPanel.tsx")
    a, s, e = patch_tvpanel(dry)
    print("\n" + "═" * 72)
    print(f"Итого: ✓ {a} применено · = {s} уже было · ✗ {e} ошибок")
    scan_readers()
    if not dry and a:
        print(f"\nБэкап: {BACKUP_DIR}")
        print(f"Откат:  python3 {Path(__file__).name} --revert")
        print("\nДальше:")
        print("  1. npx vite build")
        print("  2. Перезагрузить /tv/1 (Ctrl+Shift+R)")
        print("  3. Заступ на дорожке 1 — на ТВ должен появиться отсчёт")
    return 1 if e else 0


def cmd_revert() -> int:
    if not BACKUP_DIR.parent.is_dir():
        print(f"✗ Нет каталога {BACKUP_DIR.parent}")
        return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands:
        print("✗ Бэкапов нет")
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
    print(f"\nОткачено: {n} файлов")
    return 0


def main() -> int:
    p = argparse.ArgumentParser(description="BoWSys: TvPanel self-contained WS for FOUL")
    p.add_argument("--dry-run", action="store_true", help="только показать")
    p.add_argument("--revert", action="store_true", help="откатить последний патч")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
