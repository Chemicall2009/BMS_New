#!/usr/bin/env python3
"""BoWSys — TvPanel: один WS на оба блока (FOUL + TV_MESSAGE).

Проблема: window.__bowsys_ws никем не выставляется (grep = undefined).
TvPanel имеет ДВА блока, читающих его:
  • // v8: WS-instant TV_MESSAGE       (строка ~1235) — сломан, но есть polling
  • // WS: FOUL_WARNING / FOUL_COUNTDOWN (строка ~1291) — сломан, фола на ТВ нет

Решение:
  1. FOUL-блок заменяется расширенной версией — свой WS + подписка на FOUL и TV_MESSAGE
  2. TV_MESSAGE-блок заменяется комментарием (его работа в WS из п.1)
  3. Один WS на TvPanel, reconnect с экспоненциальным backoff
"""
from __future__ import annotations
import argparse, shutil, sys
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


# ─── FOUL: что сейчас в файле (добавлено apply_foul_tv_patch.py) ───────
FOUL_OLD = """  // WS: FOUL_WARNING / FOUL_COUNTDOWN (drift-safe от server remaining_sec)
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
"""

# ─── FOUL: новая версия (self-contained WS + FOUL + TV_MESSAGE) ────────
FOUL_NEW = """  // BoWSys self-contained WS: FOUL + TV_MESSAGE (не зависит от window.__bowsys_ws)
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
        setTimeout(open, retry); retry = Math.min(retry * 2, 30000); return;
      }
      ws.onopen = () => {
        retry = 1000;
        try { ws!.send(JSON.stringify({ type: "subscribe", lane_id: lane.id, role: "display" })); } catch {}
      };
      ws.onmessage = (ev) => {
        try {
          const d = JSON.parse(ev.data);
          // FOUL events (for this lane)
          if (d?.data && Number(d.data.lane_id) === Number(lane.id)) {
            if (d.type === "FOUL_WARNING") {
              const deadline = Number(d.data.deadline) || (Date.now() / 1000 + Number(d.data.window_sec || 5));
              setFoulLeft(Math.max(0, Math.ceil(deadline - Date.now() / 1000)));
            } else if (d.type === "FOUL_COUNTDOWN") {
              setFoulLeft(Math.max(0, Math.ceil(Number(d.data.remaining_sec) || 0)));
            }
          }
          // TV_MESSAGE (any lane or this lane)
          if (d?.type === "TV_MESSAGE" && d?.data) {
            const m = d.data;
            if (m.lane_id == null || Number(m.lane_id) === Number(lane.id)) {
              if (tvLastTs.current < Number(m.ts || 0)) tvLastTs.current = Number(m.ts || 0);
              showTvMsg(m);
            }
          }
        } catch {}
      };
      ws.onclose = () => {
        ws = null;
        if (cancelled) return;
        setTimeout(open, retry); retry = Math.min(retry * 2, 30000);
      };
      ws.onerror = () => { try { ws?.close(); } catch {} };
    };
    open();
    return () => {
      cancelled = true;
      try { ws?.close(); } catch {}
    };
  }, [lane?.id]);
"""

# ─── TV_MESSAGE: что сейчас в файле (оригинал) ─────────────────────────
TVMSG_OLD = """  // v8: WS-instant TV_MESSAGE
  React.useEffect(() => {
    const ws = (window as any).__bowsys_ws;
    if (!ws) return;
    const handler = (ev: MessageEvent) => {
      try {
        const d = JSON.parse(ev.data);
        if (d?.type === "TV_MESSAGE" && d?.data) {
          const m = d.data;
          if (m.lane_id == null || Number(m.lane_id) === Number(lane?.id)) {
            if (tvLastTs.current < Number(m.ts || 0)) tvLastTs.current = Number(m.ts || 0);
            showTvMsg(m);
          }
        }
      } catch {}
    };
    ws.addEventListener("message", handler);
    return () => ws.removeEventListener("message", handler);
  }, [lane?.id]);
"""

TVMSG_NEW = """  // TV_MESSAGE: обрабатывается в self-contained WS в FOUL-блоке выше
"""


def patch_tvpanel(dry: bool) -> tuple[int, int, int]:
    fp = _find_tvpanel()
    if not fp:
        print("  ✗ TvPanel.tsx не найден в src/")
        return 0, 0, 1
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    applied = skipped = errors = 0

    # 1. FOUL блок
    if "BoWSys self-contained WS: FOUL + TV_MESSAGE" in text:
        print("  = FOUL блок уже self-contained (FOUL + TV_MESSAGE)")
        skipped += 1
    elif FOUL_OLD in text:
        text = text.replace(FOUL_OLD, FOUL_NEW, 1)
        print(f"  {'~' if dry else '✓'} FOUL блок → self-contained WS (+ TV_MESSAGE)")
        applied += 1
    else:
        print("  ✗ FOUL блок: точная подстрока не найдена")
        print("    ищи: '// WS: FOUL_WARNING / FOUL_COUNTDOWN'")
        errors += 1

    # 2. TV_MESSAGE блок (заменяется комментарием — его работа в п.1)
    if "TV_MESSAGE: обрабатывается в self-contained WS" in text:
        print("  = TV_MESSAGE блок уже заменён комментарием")
        skipped += 1
    elif TVMSG_OLD in text:
        text = text.replace(TVMSG_OLD, TVMSG_NEW, 1)
        print(f"  {'~' if dry else '✓'} TV_MESSAGE блок → комментарий (внутри FOUL WS)")
        applied += 1
    else:
        print("  ✗ TV_MESSAGE блок: точная подстрока не найдена")
        print("    ищи: '// v8: WS-instant TV_MESSAGE'")
        errors += 1

    if applied and not dry:
        _backup(rel)
        fp.write_text(text, encoding="utf-8")
    return applied, skipped, errors


def scan_window_ws() -> None:
    """Кто ещё читает/пишет window.__bowsys_ws."""
    print()
    for ext in ("*.ts", "*.tsx"):
        for f in (ROOT / "src").rglob(ext):
            s = str(f)
            if "node_modules" in s or "_patch_backups" in s:
                continue
            txt = f.read_text(encoding="utf-8")
            if "__bowsys_ws" in txt:
                rel = str(f.relative_to(ROOT))
                print(f"  ⚠ {rel}: {txt.count('__bowsys_ws')}× __bowsys_ws")


def cmd_apply(dry: bool) -> int:
    print("BoWSys — TvPanel: один WS на FOUL + TV_MESSAGE")
    print(f"Корень: {ROOT}")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)
    print("\n▶ TvPanel.tsx")
    a, s, e = patch_tvpanel(dry)
    print("\n" + "═" * 72)
    print(f"Итого: ✓ {a} применено · = {s} уже было · ✗ {e} ошибок")
    scan_window_ws()
    if not dry and a:
        print(f"\nБэкап: {BACKUP_DIR}")
        print(f"Откат:  python3 {Path(__file__).name} --revert")
        print("\nДальше:")
        print("  1. npx vite build")
        print("  2. Ctrl+Shift+R на /tv/1 (сброс кеша бандла)")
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
    p = argparse.ArgumentParser(description="BoWSys: TvPanel shared WS (FOUL + TV_MESSAGE)")
    p.add_argument("--dry-run", action="store_true", help="только показать")
    p.add_argument("--revert", action="store_true", help="откатить последний патч")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
