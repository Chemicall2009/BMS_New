#!/usr/bin/env python3
"""fix_v4_final.py — звуки + bug #1 (from_lane stale) + bug #3 (banner deps)."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "fix_v4_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ══════════════════════════════════════════════════════════════════════════
# FIX #1: session_manager — refresh from_lane после init_lane
# ══════════════════════════════════════════════════════════════════════════
def fix_backend_from_lane(dry):
    h("FIX #1: session_manager.py — refresh from_lane after init_lane")
    p = ROOT / "server/modules/session_manager.py"
    c = p.read_text()
    if "v4: refresh from_lane" in c:
        print("  · already fixed"); return True

    old = '''        # 4. Reset old lane
        self.state_mgr.init_lane(from_id)

        if self.broadcast_callback:
            await self.broadcast_callback("LANE_TRANSFERRED", {"from": from_id, "to": to_id})
            await self.broadcast_callback("STATUS", {"lane_id": from_id, "lane": from_lane})
            await self.broadcast_callback("STATUS", {"lane_id": to_id, "lane": to_lane})
'''
    new = '''        # 4. Reset old lane
        self.state_mgr.init_lane(from_id)

        # v4: refresh from_lane — init_lane создаёт новый dict, старая ссылка stale
        from_lane_fresh = self.state_mgr.lanes.get(from_id) or from_lane

        if self.broadcast_callback:
            await self.broadcast_callback("LANE_TRANSFERRED", {"from": from_id, "to": to_id})
            await self.broadcast_callback("STATUS", {"lane_id": from_id, "lane": from_lane_fresh})
            await self.broadcast_callback("STATUS", {"lane_id": to_id, "lane": to_lane})
'''
    if old not in c:
        print("  ✗ anchor not found"); return False
    if dry:
        print("  → dry-run: from_lane refreshed after init_lane"); return True
    b = backup(p); p.write_text(c.replace(old, new, 1))
    print(f"  ✓ fixed (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
# FIX #3: TvPanel — banner effect deps
# ══════════════════════════════════════════════════════════════════════════
def fix_tvpanel_deps(dry):
    h("FIX #3: TvPanel.tsx — banner effect deps (stuck fix)")
    p = ROOT / "src/modules/TvPanel/TvPanel.tsx"
    c = p.read_text()
    if "v4: banner triggered_at only" in c:
        print("  · already fixed"); return True

    # Match banner effect with [lane] deps
    old = '''        const t = setTimeout(() => setActiveBanner(null), 3000);
        return () => clearTimeout(t);
      }
    }
  }, [lane]);'''
    new = '''        const t = setTimeout(() => setActiveBanner(null), 3000);
        return () => clearTimeout(t);
      }
    }
    // v4: banner triggered_at only — STATUS updates every 500ms otherwise reset timer
  }, [lane?.id, (lane as any)?.event_banner?.triggered_at]);'''

    if old not in c:
        print("  ⚠ exact pattern not found — trying fallback")
        # Fallback: any [lane] in a useEffect with setActiveBanner
        m = re.search(r'(setTimeout\(\(\) => setActiveBanner\(null\),\s*\d+\)[\s\S]{0,200}?\}, \[lane\]\);)', c)
        if not m:
            print("  ✗ fallback also failed"); return False
        old = m.group(1)
        new = old.replace("}, [lane]);", "}, [lane?.id, (lane as any)?.event_banner?.triggered_at]); // v4: banner triggered_at only")

    if dry:
        print("  → dry-run: deps [lane] → [lane?.id, triggered_at]"); return True
    b = backup(p); p.write_text(c.replace(old, new, 1))
    print(f"  ✓ fixed (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
# SOUNDS + App handler (из patch_ui_sounds.py)
# ══════════════════════════════════════════════════════════════════════════
SOUNDS_TS = Path("/home/rog/BoWSys/src/modules/TvPanel/tvSounds.ts")

def ensure_sounds(dry):
    h("SOUNDS: tvSounds.ts + TvPanel integration")
    # Проверяем что patch_ui_sounds.py уже применён
    if SOUNDS_TS.exists() and "tvSounds" in (ROOT / "src/modules/TvPanel/TvPanel.tsx").read_text():
        print("  · already applied (from patch_ui_sounds.py)")
        return True
    print("  ⚠ patch_ui_sounds.py not applied yet")
    print("  → сначала: python3 patch_ui_sounds.py --apply")
    return True

# ══════════════════════════════════════════════════════════════════════════
# App.tsx — LANE_TRANSFERRED handler (explicit)
# ══════════════════════════════════════════════════════════════════════════
def fix_app_lane_transfer(dry):
    h("App.tsx — LANE_TRANSFERRED handler (explicit)")
    p = ROOT / "src/App.tsx"
    c = p.read_text()
    if "LANE_TRANSFERRED" in c:
        print("  · already handled"); return True

    # Insert before "if (type === 'SETTINGS_UPDATE'"
    anchor = 'if (type === "SETTINGS_UPDATE" && data?.settings)'
    idx = c.find(anchor)
    if idx < 0:
        print("  ✗ anchor not found"); return False

    handler = '''// v4: LANE_TRANSFERRED — force-refresh from и to
          if (type === "LANE_TRANSFERRED") {
            const f = Number(data?.from);
            const t = Number(data?.to);
            [f, t].forEach((lid) => {
              if (!isNaN(lid)) {
                fetch(`/api/lanes/${lid}`)
                  .then(r => r.ok ? r.json() : null)
                  .then(j => {
                    if (j?.lane) setLanes(prev => ({ ...prev, [lid]: { ...j.lane, id: lid } }));
                  })
                  .catch(() => {});
              }
            });
            return;
          }
          '''
    c = c[:idx] + handler + c[idx:]
    if dry:
        print("  → dry-run: LANE_TRANSFERRED handler added"); return True
    b = backup(p); p.write_text(c)
    print(f"  ✓ added (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply

    h(f"FIX v4 ({'DRY-RUN' if dry else 'APPLY'})")

    results = []
    results.append(("backend #1", fix_backend_from_lane(dry)))
    results.append(("tvpanel #3", fix_tvpanel_deps(dry)))
    results.append(("app transfer", fix_app_lane_transfer(dry)))
    ensure_sounds(dry)

    h("SUMMARY")
    for name, ok in results:
        print(f"  {'✓' if ok else '✗'} {name}")

    if not dry:
        h("BUILD + RESTART")
        print("  cd /home/rog/BoWSys")
        print("  npm run build")
        print("  sudo systemctl restart bowsys.service")
        print("  # Ctrl+Shift+R в браузере")
    else:
        print("\n  → python3 fix_v4_final.py --apply")

if __name__ == "__main__":
    sys.exit(main())
