#!/usr/bin/env python3
"""BoWSys - fix stuck banners/stickers/emojis (TvPanel + shot_controller + fastapi)."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

TV = "src/modules/TvPanel/TvPanel.tsx"
SC = "server/modules/shot_controller.py"
FA = "server/api/fastapi_app.py"
V  = "src/version.ts"
SW = "public/sw.js"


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
# 1. TvPanel: reset tvMsg on lane change (fix stuck emoji/stickers)
# ═══════════════════════════════════════════════════════════════════════════
def patch_tvmsg_reset(dry):
    text = _r(TV)
    if "v5: reset tvMsg state on lane change" in text:
        return _skip("tvMsg reset already present")
    anchor = "  const { tvSettings } = settings;"
    if anchor not in text:
        return _fail("'const { tvSettings } = settings;' anchor not found")
    add = '''  // v5: reset tvMsg state on lane change (prevents stuck emoji messages)
  React.useEffect(() => {
    setTvMsg(null);
    if (tvTimerRef.current) { clearTimeout(tvTimerRef.current); tvTimerRef.current = null; }
    try { tvSeenRef.current.clear(); } catch {}
    tvLastTs.current = Date.now() / 1000;
  }, [lane?.id]);

'''
    text = text.replace(anchor, add + anchor, 1)
    if not dry:
        _backup(TV); _w(TV, text)
    return _ok("TvPanel: tvMsg reset on lane change", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 2. TvPanel: safety timeouts for banner + tvMsg
# ═══════════════════════════════════════════════════════════════════════════
def patch_safety_timeouts(dry):
    text = _r(TV)
    if "v5: safety — banner and tvMsg" in text:
        return _skip("safety timeouts already present")
    anchor = "  // Score bump animation"
    if anchor not in text:
        return _fail("'// Score bump animation' anchor not found")
    add = '''  // v5: safety — banner and tvMsg never live longer than max (prevents stuck overlays)
  React.useEffect(() => {
    if (!activeBanner) return;
    const _t = setTimeout(() => { setActiveBanner(null); lastBannerKeyRef.current = ""; }, 40000);
    return () => clearTimeout(_t);
  }, [activeBanner?.key]);

  React.useEffect(() => {
    if (!tvMsg) return;
    const _t = setTimeout(() => setTvMsg(null), 35000);
    return () => clearTimeout(_t);
  }, [tvMsg]);

'''
    text = text.replace(anchor, add + anchor, 1)
    if not dry:
        _backup(TV); _w(TV, text)
    return _ok("TvPanel: banner+tvMsg safety timeouts", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 3. shot_controller._start_new_game — reset stickers + event_banner
# ═══════════════════════════════════════════════════════════════════════════
def patch_start_new_game(dry):
    text = _r(SC)
    old_players = '''        for p in lane.get("players", []):
            p["rolls"] = []
            p["frames"] = []
            p["total_score"] = 0'''
    new_players = '''        for p in lane.get("players", []):
            p["rolls"] = []
            p["frames"] = []
            p["total_score"] = 0
            p["stickers"] = []
            p.pop("foul_rolls", None)'''
    
    if new_players in text:
        return _skip("_start_new_game stickers reset already")
    
    if old_players not in text:
        return _fail("_start_new_game players loop not found")
    
    text = text.replace(old_players, new_players, 1)
    
    # event_banner clear
    old_ib = '        lane["intermission_started_at"] = None'
    if old_ib in text and 'lane["event_banner"] = None' not in text[:text.find(old_ib)+500]:
        text = text.replace(old_ib, old_ib + '\n        lane["event_banner"] = None', 1)
    
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(SC); _w(SC, text)
    return _ok("shot_controller._start_new_game: stickers + banner reset", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 4. shot_controller._handle_bd1_trip — clear old event_banner on new shot
# ═══════════════════════════════════════════════════════════════════════════
def patch_bd1_clear_banner(dry):
    text = _r(SC)
    if "v5: clear event_banner" in text or ('lane["event_banner"] = None' in text and 'BD1' in text[:text.find('lane["event_banner"] = None')][-200:]):
        return _skip("BD1 clears banner already")
    old = 'lane["_shot_processing"] = True\n        lane["shot_state"] = ShotStatus.BD1_WAIT'
    if old not in text:
        return _fail("BD1 handler anchor not found")
    new = old + '\n        # v5: clear event_banner from previous shot so it does not stick\n        lane["event_banner"] = None'
    text = text.replace(old, new, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(SC); _w(SC, text)
    return _ok("shot_controller: BD1 clears old event_banner", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 5. fastapi._manual_shot_impl — game_over reset stickers
# ═══════════════════════════════════════════════════════════════════════════
def patch_manual_shot(dry):
    text = _r(FA)
    old = '''            for _p in lane.get("players", []):
                _p["rolls"] = []
                _p["frames"] = []
                _p["total_score"] = 0'''
    new = '''            for _p in lane.get("players", []):
                _p["rolls"] = []
                _p["frames"] = []
                _p["total_score"] = 0
                _p["stickers"] = []
                _p.pop("foul_rolls", None)'''
    if new in text:
        return _skip("manual_shot stickers reset already")
    if old not in text:
        return _fail("manual_shot players loop not found")
    text = text.replace(old, new, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(FA); _w(FA, text)
    return _ok("fastapi._manual_shot_impl: stickers reset on new game", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 6. Versions 5.4.3 + SW cache
# ═══════════════════════════════════════════════════════════════════════════
def patch_versions(dry):
    applied = 0
    # version.ts
    text = _r(V)
    if 'APP_VERSION = "5.4.3"' not in text:
        for old in ["5.4.2", "5.4.1", "5.4.0", "5.3.2", "5.3.1", "5.3.0", "5.2.0"]:
            if f'APP_VERSION = "{old}"' in text:
                text = text.replace(f'APP_VERSION = "{old}"', 'APP_VERSION = "5.4.3"', 1)
                if not dry: _backup(V); _w(V, text)
                print(f"  {'~' if dry else 'v'} version.ts: {old} → 5.4.3")
                applied += 1
                break
    # SERVER_VERSION
    fa_text = _r(FA)
    if 'SERVER_VERSION = "5.4.3"' not in fa_text:
        m = re.search(r'SERVER_VERSION\s*=\s*"([^"]+)"', fa_text)
        if m:
            old = m.group(1)
            fa_text = fa_text.replace(m.group(0), 'SERVER_VERSION = "5.4.3"', 1)
            if not dry: _backup(FA); _w(FA, fa_text)
            print(f"  {'~' if dry else 'v'} SERVER_VERSION: {old} → 5.4.3")
            applied += 1
    # SW cache
    sw_text = _r(SW)
    if 'bowsys-v5.4.3' not in sw_text:
        new_sw = re.sub(r'bwosys-v[0-9.]+|bowsys-v[0-9.]+', 'bowsys-v5.4.3', sw_text, count=1)
        if new_sw != sw_text:
            if not dry: _backup(SW); _w(SW, new_sw)
            print(f"  {'~' if dry else 'v'} sw.js: CACHE → bowsys-v5.4.3")
            applied += 1
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════════
PATCHES = [
    ("TvPanel: tvMsg reset on lane change",       patch_tvmsg_reset),
    ("TvPanel: safety timeouts banner+tvMsg",     patch_safety_timeouts),
    ("shot_controller._start_new_game cleanup",   patch_start_new_game),
    ("shot_controller: BD1 clears banner",        patch_bd1_clear_banner),
    ("fastapi._manual_shot_impl: stickers reset", patch_manual_shot),
    ("versions + SW → 5.4.3",                     patch_versions),
]


def cmd_apply(dry):
    print("BoWSys - fix stuck banners/stickers/emojis")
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
        import subprocess
        for f in [SC, FA]:
            r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{f}').read())"],
                              cwd=str(ROOT), capture_output=True, text=True)
            print(f"  {'v' if r.returncode == 0 else 'x'} {f}: syntax")
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\n" + "!" * 72)
        print("ОБЯЗАТЕЛЬНО после vite build — сброс Service Worker:")
        print("  DevTools (F12) → Application → Service Workers → Unregister")
        print("  Application → Storage → Clear site data")
        print("  Ctrl+Shift+R")
        print("!" * 72)
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. systemctl restart bowsys")
        print("  3. Сброс SW в браузере")
        print("\nПроверка:")
        print("  · 5-10 бросков подряд — баннер каждый раз появляется и исчезает через 3с")
        print("  · переключение дорожки 1↔2 — TV_MESSAGE не висит")
        print("  · новая игра после GAME_OVER — стикеры (🏆 лидер) очищаются")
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
