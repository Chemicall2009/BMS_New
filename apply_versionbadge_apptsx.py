#!/usr/bin/env python3
"""BoWSys - VersionBadge в App.tsx (только на /admin)."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _find(name):
    for base in (ROOT / "src", ROOT):
        for p in base.rglob(name):
            s = str(p)
            if "node_modules" in s or "_patch_backups" in s or "/dist/" in s:
                continue
            return p
    return None

def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


# 1. Обновить VersionBadge — рендерится только на /admin
BADGE_NEW = '''import React, { useState, useEffect } from "react";
import { APP_VERSION, FBOX_MIN_VERSION } from "../../version";

export function VersionBadge() {
  const [path, setPath] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : ""
  );
  const [srv, setSrv] = useState<any>(null);
  const [err, setErr] = useState(false);

  // Отслеживаем смену пути (react-router / pushState)
  useEffect(() => {
    const tick = () => {
      if (window.location.pathname !== path) setPath(window.location.pathname);
    };
    const t = setInterval(tick, 500);
    window.addEventListener("popstate", tick);
    return () => { clearInterval(t); window.removeEventListener("popstate", tick); };
  }, [path]);

  useEffect(() => {
    if (!path.startsWith("/admin")) return;
    fetch("/api/version")
      .then(r => r.json())
      .then(d => setSrv(d))
      .catch(() => setErr(true));
  }, [path]);

  if (!path.startsWith("/admin")) return null;

  const serverV = srv?.server || (err ? "offline" : "…");
  const mismatched = srv?.server && srv.server !== APP_VERSION;

  return (
    <div className="fixed bottom-2 right-2 z-40 select-none">
      <div
        className={
          "px-2.5 py-1 rounded-full text-[10px] font-mono flex items-center gap-2 shadow-lg backdrop-blur-sm border " +
          (mismatched
            ? "bg-rose-900/85 border-rose-400/60 text-rose-100"
            : "bg-slate-900/85 border-white/15 text-slate-200")
        }
        title={
          mismatched
            ? `Расхождение версий: сервер v${srv.server}, админка v${APP_VERSION}. Пересоберите фронт.`
            : `Сервер: v${serverV} · Админка: v${APP_VERSION} · FBox min: v${FBOX_MIN_VERSION}`
        }
      >
        <span
          className={
            "inline-block size-1.5 rounded-full " +
            (err ? "bg-rose-500" : srv ? "bg-emerald-400" : "bg-amber-400 animate-pulse")
          }
        />
        <span>server <b className="text-emerald-300">v{serverV}</b></span>
        <span className="opacity-40">·</span>
        <span>admin <b className="text-sky-300">v{APP_VERSION}</b></span>
        {mismatched && <span className="text-rose-300 font-black">MISMATCH</span>}
      </div>
    </div>
  );
}
'''

def patch_badge(dry):
    fp = _find("VersionBadge.tsx")
    if not fp:
        return _fail("VersionBadge.tsx not found")
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    if "// Отслеживаем смену пути" in text:
        return _skip(f"{rel}: уже обновлён")
    if not dry:
        _backup(rel); fp.write_text(BADGE_NEW, encoding="utf-8")
    return _ok(f"{rel}: обновлён (только /admin)", dry)


# 2. Импорт и рендер в App.tsx
def patch_app_import(dry):
    fp = _find("App.tsx")
    if not fp: return _fail("App.tsx not found")
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    if "VersionBadge" in text:
        return _skip(f"{rel}: VersionBadge уже импортирован")
    # Импорт после последнего import
    imps = list(re.finditer(r'^import[^\n]*\n', text, re.MULTILINE))
    if not imps: return _fail(f"{rel}: no imports found")
    last = imps[-1]
    imp_line = 'import { VersionBadge } from "./modules/Admin/VersionBadge";\n'
    text = text[:last.end()] + imp_line + text[last.end():]
    if not dry: _backup(rel); fp.write_text(text, encoding="utf-8")
    return _ok(f"{rel}: +import VersionBadge", dry)


def patch_app_render(dry):
    fp = _find("App.tsx")
    if not fp: return _fail("App.tsx not found")
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")
    if "<VersionBadge" in text:
        return _skip(f"{rel}: <VersionBadge /> уже рендерится")

    # Ищем return ( основного компонента App — самый верхний return с <>
    # Обычно: return (\n    <>\n ... </>\n  );  или  return <div ...
    # Пробуем после "return (" → вставляем перед первым элементом
    m = re.search(r'(return\s*\(\s*\n\s*)(<>|<[a-zA-Z])', text)
    if not m:
        return _fail(f"{rel}: не нашёл 'return (' основного компонента")
    insert_pos = m.start(2)
    badge = "<VersionBadge />\n      "
    text = text[:insert_pos] + badge + text[insert_pos:]
    if not dry: _backup(rel); fp.write_text(text, encoding="utf-8")
    return _ok(f"{rel}: +<VersionBadge />", dry)


def cmd_apply(dry):
    print("BoWSys - VersionBadge in App.tsx")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("VersionBadge.tsx: рендер только /admin", patch_badge),
        ("App.tsx: импорт",                         patch_app_import),
        ("App.tsx: рендер",                         patch_app_render),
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
        print("  2. /admin — версия в правом нижнем углу")
        print("  3. /tv/1 — версии НЕ видно (проверка фильтра по path)")
    return 1 if te else 0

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
