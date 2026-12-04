#!/usr/bin/env python3
"""BoWSys - fix phantom theme flashes (theme missing in WS updates)."""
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
# 1. App.tsx — merge fix: preserve theme when absent from update
# ═══════════════════════════════════════════════════════════════════════════
def patch_app_merge(dry):
    rel = "src/App.tsx"
    text = _r(rel)

    if 'BoWSys: preserve theme' in text:
        return _skip("App.tsx merge already patched")

    old = '''          if (type === "STATUS" || type === "GAME_UPDATE") {
            const lane = data?.lane;
            const lid = data?.lane_id ?? lane?.id;
            if (lane && lid) setLanes(prev => ({ ...prev, [lid]: { ...lane, id: lid } }));
            return;
          }'''

    new = '''          if (type === "STATUS" || type === "GAME_UPDATE") {
            const lane = data?.lane;
            const lid = data?.lane_id ?? lane?.id;
            if (lane && lid) setLanes(prev => {
              const old = (prev[lid] as any) || {};
              const merged: any = { ...old, ...lane, id: lid };
              // BoWSys: preserve theme if not present in update (prevents phantom theme flashes)
              if (!("theme" in lane)) {
                merged.theme = (old as any).theme ?? null;
              }
              return { ...prev, [lid]: merged };
            });
            return;
          }'''

    if old not in text:
        return _fail("App.tsx merge anchor not found")

    text = text.replace(old, new, 1)
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("App.tsx: merge preserves theme when absent", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 2. shot_controller._notify — inject theme before broadcast
# ═══════════════════════════════════════════════════════════════════════════
def patch_notify(dry):
    rel = "server/modules/shot_controller.py"
    text = _r(rel)

    if "BoWSys: ensure theme in _notify" in text:
        return _skip("shot_controller._notify already patched")

    old = '''    async def _notify(self, event_type: str, data: Any):
        if isinstance(data, dict) and isinstance(data.get("lane"), dict):
            data = {**data, "lane": lane_to_camel(data["lane"])}
        if self.broadcast_callback:
            try:
                await self.broadcast_callback(event_type, data)
            except Exception as e:
                logger.error("Error in broadcast callback: %s", e)'''

    new = '''    async def _notify(self, event_type: str, data: Any):
        if isinstance(data, dict) and isinstance(data.get("lane"), dict):
            _lane = data["lane"]
            _out = lane_to_camel(_lane)
            # BoWSys: ensure theme in _notify (prevents phantom theme flashes on WS clients)
            if "theme" not in _out:
                _th = None
                if isinstance(_lane, dict) and "theme" in _lane:
                    _th = _lane.get("theme")
                if _th is None:
                    # fallback: state_mgr.lanes[id].theme, then registry
                    try:
                        _lid = _out.get("id")
                        if _lid is None and isinstance(_lane, dict):
                            _lid = _lane.get("id")
                        if _lid is None:
                            for _k, _v in self.state_mgr.lanes.items():
                                if _v is _lane:
                                    _lid = _k
                                    break
                        if _lid is not None:
                            _st = self.state_mgr.lanes.get(int(_lid), {})
                            if isinstance(_st, dict):
                                _th = _st.get("theme")
                            if _th is None:
                                _th = (self.registry_mgr.static_lanes or {}).get(str(_lid), {}).get("theme")
                    except Exception:
                        _th = None
                if _th is not None:
                    _out["theme"] = _th
            data = {**data, "lane": _out}
        if self.broadcast_callback:
            try:
                await self.broadcast_callback(event_type, data)
            except Exception as e:
                logger.error("Error in broadcast callback: %s", e)'''

    if old not in text:
        return _fail("_notify anchor not found")

    text = text.replace(old, new, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("shot_controller._notify: theme injection", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 3. TvPanel — theme-fx uses activeThemeId (not raw tvSettings)
# ═══════════════════════════════════════════════════════════════════════════
def patch_theme_fx(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    text = _r(rel)

    old = '{tvQuality >= 3 && <div className={cn("tv-theme-fx", `tv-theme-fx--${tvSettings.themeId}`)} />}'
    new = '{tvQuality >= 3 && <div className={cn("tv-theme-fx", `tv-theme-fx--${activeThemeId}`)} />}'

    if new in text:
        return _skip("theme-fx already uses activeThemeId")
    if old not in text:
        return _fail("theme-fx anchor not found")

    text = text.replace(old, new, 1)
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("TvPanel: theme-fx → activeThemeId", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 4. TvPanel — stable theme (protect against transient lane.theme=undefined)
# ═══════════════════════════════════════════════════════════════════════════
def patch_stable_theme(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    text = _r(rel)

    if "BoWSys: stable theme" in text:
        return _skip("stable theme already applied")

    old = '''  const activeThemeId = (lane as any)?.theme || tvSettings.themeId || "modern-dark";
  const theme = THEMES[activeThemeId] || THEMES["modern-dark"];'''

    new = '''  // BoWSys: stable theme — protect against transient lane.theme=undefined from partial updates
  const _rawThemeId = (lane as any)?.theme || tvSettings.themeId || "modern-dark";
  const themeRef = React.useRef<string>(_rawThemeId);
  const [activeThemeId, setActiveThemeId] = React.useState<string>(_rawThemeId);
  React.useEffect(() => {
    if (_rawThemeId === activeThemeId) return;
    // Debounce: if theme bounces < 150ms, ignore (prevents phantom flashes)
    const t = setTimeout(() => {
      themeRef.current = _rawThemeId;
      setActiveThemeId(_rawThemeId);
      try { console.log("[TvPanel] theme changed:", _rawThemeId); } catch {}
    }, 150);
    return () => clearTimeout(t);
  }, [_rawThemeId, activeThemeId]);
  const theme = THEMES[activeThemeId] || THEMES["modern-dark"];'''

    if old not in text:
        return _fail("activeThemeId anchor not found")

    text = text.replace(old, new, 1)
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("TvPanel: stable theme (debounce 150ms)", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 5. SW cache + versions → 5.4.2
# ═══════════════════════════════════════════════════════════════════════════
def patch_sw_cache(dry):
    rel = "public/sw.js"
    p = ROOT / rel
    if not p.is_file():
        return _fail(f"{rel} not found")
    text = p.read_text(encoding="utf-8")
    if 'const CACHE = "bowsys-v5.4.2";' in text:
        return _skip("sw.js already 5.4.2")
    new_text = re.sub(r'const\s+CACHE\s*=\s*"bowsys-v[0-9.]+"\s*;',
                      'const CACHE = "bowsys-v5.4.2";', text, count=1)
    if new_text == text:
        return _fail("CACHE line not found")
    if not dry:
        _backup(rel); p.write_text(new_text, encoding="utf-8")
    return _ok("sw.js: CACHE → bowsys-v5.4.2", dry)


def patch_versions(dry):
    applied = 0
    # version.ts
    rel = "src/version.ts"
    text = _r(rel)
    if 'APP_VERSION = "5.4.2"' not in text:
        for old_v in ["5.4.1", "5.4.0", "5.3.2", "5.3.1", "5.3.0", "5.2.0"]:
            if f'APP_VERSION = "{old_v}"' in text:
                text = text.replace(f'APP_VERSION = "{old_v}"', 'APP_VERSION = "5.4.2"', 1)
                if not dry: _backup(rel); _w(rel, text)
                print(f"  {'~' if dry else 'v'} version.ts: {old_v} → 5.4.2")
                applied += 1
                break
    # SERVER_VERSION
    rel2 = "server/api/fastapi_app.py"
    text2 = _r(rel2)
    if 'SERVER_VERSION = "5.4.2"' not in text2:
        m = re.search(r'SERVER_VERSION\s*=\s*"([^"]+)"', text2)
        if m:
            old_v = m.group(1)
            text2 = text2.replace(m.group(0), 'SERVER_VERSION = "5.4.2"', 1)
            if not dry: _backup(rel2); _w(rel2, text2)
            print(f"  {'~' if dry else 'v'} SERVER_VERSION: {old_v} → 5.4.2")
            applied += 1
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════════
PATCHES = [
    ("App.tsx: merge preserves theme",      patch_app_merge),
    ("shot_controller._notify: theme",      patch_notify),
    ("TvPanel: theme-fx activeThemeId",     patch_theme_fx),
    ("TvPanel: stable theme (debounce)",    patch_stable_theme),
    ("sw.js: CACHE v5.4.2",                 patch_sw_cache),
    ("versions: 5.4.2",                     patch_versions),
]


def cmd_apply(dry):
    print("BoWSys - fix phantom theme flashes")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in PATCHES:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\n" + "!" * 72)
        print("ОБЯЗАТЕЛЬНО после vite build — сбрось Service Worker:")
        print("!" * 72)
        print("  DevTools (F12) → Application → Service Workers → Unregister")
        print("  Application → Storage → Clear site data")
        print("  Ctrl+Shift+R")
        print("\nЕсли SW не сбрасывать — браузер отдаст старый bundle, фикс не увидишь.")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. systemctl restart bowsys")
        print("  3. Hard-reload в браузере + сброс SW")
        print("\nПроверка (DevTools Console на /tv/1):")
        print("  · [TvPanel] theme changed: russia   ← только при реальной смене")
        print("  · при каждом броске — НЕ должно быть 'theme changed: kids-cartoon'")
        print("  · на TV при GAME_UPDATE — тема не мигает")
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
