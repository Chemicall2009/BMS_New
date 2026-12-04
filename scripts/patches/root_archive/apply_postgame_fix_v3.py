#!/usr/bin/env python3
"""BoWSys - fix: SW cache bump + post-game без хардкода bg-slate."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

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


# ═══════════════════════════════════════════════════════════════════════════
# 1. SW cache: bump до v5.4.1
# ═══════════════════════════════════════════════════════════════════════════
def patch_sw_cache(dry):
    rel = "public/sw.js"
    p = ROOT / rel
    if not p.is_file():
        return _fail(f"{rel} not found")
    text = p.read_text(encoding="utf-8")
    old = 'const CACHE = "bowsys-v5.3.0";'
    if 'const CACHE = "bowsys-v5.4.1";' in text:
        return _skip("sw cache already v5.4.1")
    # Гибкий regex
    new_text = re.sub(r'const\s+CACHE\s*=\s*"bowsys-v[0-9.]+"\s*;',
                      'const CACHE = "bowsys-v5.4.1";', text, count=1)
    if new_text == text:
        return _fail("CACHE line not found in sw.js")
    if not dry:
        _backup(rel); p.write_text(new_text, encoding="utf-8")
    return _ok("sw.js: CACHE = bowsys-v5.4.1", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 2. Post-game: убрать bg-slate-950/95 + backdrop-blur-2xl из JSX
# ═══════════════════════════════════════════════════════════════════════════
def patch_postgame_class(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    text = _r(rel)
    
    old = 'className="absolute inset-0 z-[100] bg-slate-950/95 backdrop-blur-2xl flex flex-col items-center justify-center px-4 py-6 overflow-y-auto tv-postgame"'
    new = 'className="absolute inset-0 z-[100] tv-postgame flex flex-col items-center justify-center px-4 py-6 overflow-y-auto"'
    
    if old not in text:
        if 'tv-postgame flex flex-col' in text:
            return _skip("JSX post-game уже без хардкода")
        return _fail("post-game JSX anchor not found")
    text = text.replace(old, new, 1)
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("JSX: убран bg-slate-950/95 + backdrop-blur-2xl", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 3. CSS: базовый .tv-postgame получает фон + blur
# ═══════════════════════════════════════════════════════════════════════════
def patch_css_base(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        return _fail(f"{rel} not found")
    text = p.read_text(encoding="utf-8")
    
    if "/* BoWSys post-game base styles */" in text:
        return _skip("base .tv-postgame already present")
    
    # Базовый стиль — тёмный фон (default для тёмных тем)
    base_css = '''
/* BoWSys post-game base styles */
.tv-postgame {
  background: rgba(2, 6, 23, 0.96);
  backdrop-filter: blur(40px);
  -webkit-backdrop-filter: blur(40px);
}
'''
    # Светлые темы — !important перебивает
    # (уже есть в предыдущих патчах, но добавим на случай если что-то упустили)
    light_themes = '''
/* Light themes override post-game (in case not present) */
.tv-theme-russia .tv-postgame,
.tv-theme-kids-cartoon .tv-postgame,
.tv-theme-labubu .tv-postgame,
.tv-theme-popit .tv-postgame {
  background: rgba(255, 255, 255, 0.96) !important;
  backdrop-filter: blur(30px);
  -webkit-backdrop-filter: blur(30px);
  color: #1A1A1A !important;
}
.tv-theme-minimal-light .tv-postgame,
.tv-theme-pro-league .tv-postgame {
  background: rgba(248, 250, 252, 0.97) !important;
  backdrop-filter: blur(30px);
  -webkit-backdrop-filter: blur(30px);
  color: #0F172A !important;
}
'''
    p.write_text(text.rstrip() + "\n" + base_css + light_themes, encoding="utf-8")
    if not dry:
        _backup(rel)
        p.write_text(text.rstrip() + "\n" + base_css + light_themes, encoding="utf-8")
    return _ok(f"{rel}: +base .tv-postgame + light theme overrides", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 4. Bump version.ts + server_version до 5.4.1
# ═══════════════════════════════════════════════════════════════════════════
def patch_versions(dry):
    applied = 0
    
    # version.ts
    rel = "src/version.ts"
    text = _r(rel)
    if 'APP_VERSION = "5.4.0"' in text:
        text = text.replace('APP_VERSION = "5.4.0"', 'APP_VERSION = "5.4.1"', 1)
        if not dry: _backup(rel); _w(rel, text)
        print(f"  {'~' if dry else 'v'} version.ts: 5.4.0 → 5.4.1")
        applied += 1
    elif 'APP_VERSION = "5.4.1"' in text:
        print(f"  = version.ts already 5.4.1")
    
    # SERVER_VERSION
    rel2 = "server/api/fastapi_app.py"
    text2 = _r(rel2)
    if 'SERVER_VERSION = "5.4.0"' in text2:
        text2 = text2.replace('SERVER_VERSION = "5.4.0"', 'SERVER_VERSION = "5.4.1"', 1)
        if not dry: _backup(rel2); _w(rel2, text2)
        print(f"  {'~' if dry else 'v'} SERVER_VERSION: 5.4.0 → 5.4.1")
        applied += 1
    elif 'SERVER_VERSION = "5.4.1"' in text2:
        print(f"  = SERVER_VERSION already 5.4.1")
    
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════════
def cmd_apply(dry):
    print("BoWSys - SW cache fix + post-game cleanup")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("sw.js: CACHE bump to v5.4.1",       patch_sw_cache),
        ("TvPanel: JSX без bg-slate",         patch_postgame_class),
        ("tv-extra.css: base .tv-postgame",   patch_css_base),
        ("versions: 5.4.0 → 5.4.1",           patch_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    
    if not dry and ta:
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\n" + "!" * 72)
        print("ВАЖНО — ПОСЛЕ vite build СДЕЛАЙ ЭТО В БРАУЗЕРЕ:")
        print("!" * 72)
        print("")
        print("1. Открой DevTools (F12) на /admin")
        print("2. Application → Service Workers → нажми 'Unregister'")
        print("3. Application → Storage → 'Clear site data'")
        print("4. Ctrl+Shift+R (hard reload)")
        print("")
        print("ИЛИ проще: открой /admin в режиме инкогнито — там SW ещё нет")
        print("")
        print("Причина: старый SW (bowsys-v5.3.0) отдавал старый JS-бандл из кеша.")
        print("Новый SW (v5.4.1) должен инвалидировать кеш, но нужен hard-reload.")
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
