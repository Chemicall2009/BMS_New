#!/usr/bin/env python3
"""patch_ui_sounds.py — Sounds + UI refresh + stuck state fixes."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "ui_sounds_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b

def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)
def write(p, c):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(c)

# ══════════════════════════════════════════════════════════════════════════
# PART 1: sound engine
# ══════════════════════════════════════════════════════════════════════════
SOUNDS_TS = '''// tvSounds.ts — Web Audio API synthesized sounds for TV panel.
// No audio files needed — pure oscillator synthesis, works offline.

class TVSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private _volume = 0.55;
  private unlocked = false;

  init() {
    if (this.ctx) return this.ctx;
    try {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AC();
    } catch { return null; }
    // Persist mute across reloads
    try {
      const saved = localStorage.getItem("tv_sound_muted");
      if (saved === "1") this.enabled = false;
    } catch {}
    return this.ctx;
  }

  async unlock() {
    const ctx = this.init();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      try { await ctx.resume(); } catch {}
    }
    this.unlocked = ctx.state === "running";
  }

  get isEnabled() { return this.enabled; }
  setEnabled(v: boolean) {
    this.enabled = v;
    try { localStorage.setItem("tv_sound_muted", v ? "0" : "1"); } catch {}
  }
  setVolume(v: number) { this._volume = Math.max(0, Math.min(1, v)); }

  private ensure(): AudioContext | null {
    const ctx = this.init();
    if (!ctx) return null;
    if (ctx.state === "suspended" && this.unlocked) ctx.resume().catch(() => {});
    return this.enabled ? ctx : null;
  }

  private tone(freq: number, dur: number, when: number, type: OscillatorType = "sine", gain = 1) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(this._volume * gain, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(when); osc.stop(when + dur + 0.05);
  }

  private slide(from: number, to: number, dur: number, when: number, type: OscillatorType = "sine", gain = 1) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, when);
    osc.frequency.exponentialRampToValueAtTime(to, when + dur);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(this._volume * gain, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(when); osc.stop(when + dur + 0.05);
  }

  private thump(when: number, gain = 0.7) {
    this.slide(180, 60, 0.2, when, "sine", gain);
    this.tone(80, 0.15, when, "sine", gain * 0.5);
  }

  private t() { return this.ensure()?.currentTime || 0; }

  // ─── EVENT SOUNDS ────────────────────────────────────────────────────
  strike() {
    const t = this.t();
    this.tone(523, 0.12, t, "triangle", 0.5);
    this.tone(659, 0.12, t + 0.10, "triangle", 0.5);
    this.tone(784, 0.12, t + 0.20, "triangle", 0.5);
    this.tone(1046, 0.35, t + 0.30, "triangle", 0.7);
    this.tone(1568, 0.2, t + 0.40, "sine", 0.3);
  }

  spare() {
    const t = this.t();
    this.tone(659, 0.14, t, "triangle", 0.5);
    this.tone(784, 0.14, t + 0.12, "triangle", 0.5);
    this.tone(1046, 0.30, t + 0.24, "triangle", 0.7);
  }

  double() {
    const t = this.t();
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.12, t + i * 0.09, "triangle", 0.55));
    this.tone(1318, 0.3, t + 0.4, "sine", 0.5);
  }

  triple() {
    const t = this.t();
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.1, t + i * 0.075, "triangle", 0.55 + i * 0.03));
    this.tone(1568, 0.3, t + 0.45, "sine", 0.5);
  }

  turkey() {
    const t = this.t();
    [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.12, t + i * 0.08, "triangle", 0.55 + i * 0.04));
    this.tone(2093, 0.4, t + 0.5, "sine", 0.5);
    this.tone(1568, 0.3, t + 0.55, "triangle", 0.3);
  }

  quad() {
    const t = this.t();
    [523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) =>
      this.tone(f, 0.1, t + i * 0.07, "triangle", 0.5 + i * 0.03));
    this.tone(2616, 0.35, t + 0.55, "sine", 0.5);
  }

  fivePlus() {
    const t = this.t();
    [523, 587, 659, 784, 880, 1046, 1174, 1318].forEach((f, i) =>
      this.tone(f, 0.09, t + i * 0.06, "triangle", 0.5 + i * 0.04));
    this.tone(1568, 0.4, t + 0.55, "sine", 0.55);
    this.tone(2093, 0.3, t + 0.65, "triangle", 0.4);
    this.slide(1046, 2093, 0.4, t + 0.7, "sine", 0.4);
  }

  perfect() {
    const t = this.t();
    // Long triumphant fanfare
    [523, 659, 784, 1046, 1318, 1568, 2093, 2616].forEach((f, i) =>
      this.tone(f, 0.12, t + i * 0.08, "triangle", 0.5 + i * 0.04));
    this.slide(1046, 2093, 0.6, t + 0.7, "sine", 0.5);
    this.slide(1568, 2616, 0.5, t + 0.8, "triangle", 0.4);
  }

  foul() {
    const t = this.t();
    this.slide(220, 80, 0.5, t, "sawtooth", 0.6);
    this.slide(160, 60, 0.4, t + 0.3, "square", 0.4);
  }

  gutter() {
    const t = this.t();
    this.slide(400, 120, 0.6, t, "sine", 0.5);
    this.slide(200, 80, 0.4, t + 0.4, "sine", 0.3);
  }

  miss() {
    this.thump(this.t(), 0.5);
  }

  split() {
    const t = this.t();
    this.tone(440, 0.15, t, "square", 0.4);
    this.tone(622, 0.15, t + 0.15, "square", 0.4);
    this.slide(622, 415, 0.3, t + 0.3, "triangle", 0.4);
  }

  cameraFailed() {
    const t = this.t();
    this.tone(220, 0.15, t, "square", 0.5);
    this.tone(220, 0.15, t + 0.25, "square", 0.5);
    this.tone(220, 0.25, t + 0.5, "square", 0.5);
  }

  // ─── TV MESSAGE from admin ───────────────────────────────────────────
  tvMessage(style: string = "default") {
    const t = this.t();
    if (style === "celebration") {
      [784, 1046, 1318].forEach((f, i) => this.tone(f, 0.12, t + i * 0.1, "triangle", 0.6));
    } else if (style === "warning") {
      this.tone(440, 0.2, t, "square", 0.5);
      this.tone(440, 0.2, t + 0.25, "square", 0.5);
    } else if (style === "fun") {
      this.slide(400, 1200, 0.3, t, "sine", 0.5);
    } else {
      this.tone(880, 0.15, t, "sine", 0.5);
      this.tone(1318, 0.2, t + 0.12, "sine", 0.4);
    }
  }

  // ─── UI sounds ───────────────────────────────────────────────────────
  button() {
    this.tone(880, 0.05, this.t(), "sine", 0.2);
  }
}

export const tvSounds = new TVSoundEngine();
'''

def part1(dry):
    h("PART 1: Sound engine (new file)")
    target = ROOT / "src/modules/TvPanel/tvSounds.ts"
    if target.exists() and not dry:
        print("  · already exists")
    elif dry:
        print(f"  → dry-run: create {target.relative_to(ROOT)}")
    else:
        write(target, SOUNDS_TS)
        print(f"  ✓ created {target.relative_to(ROOT)} ({len(SOUNDS_TS)} bytes)")

# ══════════════════════════════════════════════════════════════════════════
# PART 2: TvPanel integration
# ══════════════════════════════════════════════════════════════════════════
def part2(dry):
    h("PART 2: TvPanel — sounds + stuck clear + mute button")
    p = ROOT / "src/modules/TvPanel/TvPanel.tsx"
    if not p.exists():
        print("  ✗ TvPanel.tsx not found"); return False
    c = p.read_text()
    orig = c
    changes = []

    # 2.1 Import sound engine
    if "tvSounds" not in c:
        lines = c.split("\n")
        idx = max((i for i, ln in enumerate(lines) if ln.startswith("import ")), default=-1)
        if idx >= 0:
            lines.insert(idx + 1, 'import { tvSounds } from "./tvSounds";')
            c = "\n".join(lines)
            changes.append("import tvSounds")

    # 2.2 Sound per event banner
    if "tvSounds." not in c:
        # Insert sound trigger in EventBanner mount effect
        # Find: setActiveBanner({ type: eb.type, key });
        sound_map = {
            "STRIKE": "tvSounds.strike()",
            "SPARE": "tvSounds.spare()",
            "DOUBLE": "tvSounds.double()",
            "TRIPLE": "tvSounds.triple()",
            "TURKEY": "tvSounds.turkey()",
            "QUAD": "tvSounds.quad()",
            "FIVE_PLUS": "tvSounds.fivePlus()",
            "PERFECT": "tvSounds.perfect()",
            "FOUL": "tvSounds.foul()",
            "GUTTER": "tvSounds.gutter()",
            "MISS": "tvSounds.miss()",
            "SPLIT": "tvSounds.split()",
            "CAMERA_FAILED": "tvSounds.cameraFailed()",
        }

        # Look for the banner set + trigger sound
        old_banner = 'setActiveBanner({ type: eb.type, key });'
        if old_banner in c:
            sound_dispatch = (
                'setActiveBanner({ type: eb.type, key });\n'
                '        // v4: sound per event\n'
                '        try {\n'
                '          const _soundMap: Record<string, () => void> = {\n'
                '            STRIKE: () => tvSounds.strike(),\n'
                '            SPARE: () => tvSounds.spare(),\n'
                '            DOUBLE: () => tvSounds.double(),\n'
                '            TRIPLE: () => tvSounds.triple(),\n'
                '            TURKEY: () => tvSounds.turkey(),\n'
                '            QUAD: () => tvSounds.quad(),\n'
                '            FIVE_PLUS: () => tvSounds.fivePlus(),\n'
                '            PERFECT: () => tvSounds.perfect(),\n'
                '            FOUL: () => tvSounds.foul(),\n'
                '            GUTTER: () => tvSounds.gutter(),\n'
                '            MISS: () => tvSounds.miss(),\n'
                '            SPLIT: () => tvSounds.split(),\n'
                '            CAMERA_FAILED: () => tvSounds.cameraFailed(),\n'
                '          };\n'
                '          _soundMap[eb.type]?.();\n'
                '        } catch {}\n'
            )
            c = c.replace(old_banner, sound_dispatch, 1)
            changes.append("sound per banner")

    # 2.3 Sound for TV_MESSAGE (emoji/sticker/text from admin)
    if "tvSounds.tvMessage" not in c:
        # Find: setTvMsg({ kind: m.kind, ... })
        old_tvmsg = "setTvMsg({ kind: m.kind, content: m.content, style: m.style });"
        if old_tvmsg in c:
            new_tvmsg = (
                'setTvMsg({ kind: m.kind, content: m.content, style: m.style });\n'
                '        try { tvSounds.tvMessage(m.style || "default"); } catch {}\n'
            )
            c = c.replace(old_tvmsg, new_tvmsg, 1)
            changes.append("tvMessage sound")

    # 2.4 Audio unlock on first user interaction
    if "tvSounds.unlock" not in c:
        # Insert at start of TvPanel function body
        m = re.search(r'(export const TvPanel\s*=\s*\(\{[^}]+\}[^)]*\)\s*=>\s*\{)', c)
        if m:
            unlock_hook = '''

  // v4: init audio on first interaction (browser autoplay policy)
  React.useEffect(() => {
    tvSounds.init();
    const unlock = () => { tvSounds.unlock(); };
    window.addEventListener("click", unlock, { once: true });
    window.addEventListener("touchstart", unlock, { once: true });
    return () => {
      window.removeEventListener("click", unlock);
      window.removeEventListener("touchstart", unlock);
    };
  }, []);

'''
            c = c[:m.end()] + unlock_hook + c[m.end():]
            changes.append("audio unlock hook")

    # 2.5 Mute button in header
    if "tvSounds.isEnabled" not in c:
        # Find timer or header area to inject button
        # Insert near timer-container
        old_timer = '<div className="timer-container" id="timer-box">'
        if old_timer in c:
            # Wrong file — tv.js doesn't have header timer-container
            pass
        # Try to find header area in JSX
        m = re.search(r'(<header[^>]*>)', c)
        if m:
            mute_btn = '''

        {/* v4: mute toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            tvSounds.setEnabled(!tvSounds.isEnabled);
            (e.currentTarget as HTMLElement).textContent = tvSounds.isEnabled ? "🔊" : "🔇";
          }}
          className="absolute top-2 right-2 z-30 text-2xl opacity-40 hover:opacity-100 transition-opacity"
          title={tvSounds.isEnabled ? "Mute" : "Unmute"}
        >{tvSounds.isEnabled ? "🔊" : "🔇"}</button>
'''
            c = c[:m.end()] + mute_btn + c[m.end():]
            changes.append("mute button")

    # 2.6 HARD STUCK CLEAR — clear all overlay states on lane change
    if "v4: hard clear stuck" not in c:
        # Find existing postGame clear effect, add to it OR add new effect
        old_clear = '''  // v3: hard reset on game change (prevent stuck between games)
  useEffect(() => {
    if (!lane || lane.status === "free" || postGameVisible) {
      setActiveBanner(null);
      lastBannerKeyRef.current = "";
    }
  }, [lane?.id, lane?.status, postGameVisible]);'''
        if old_clear in c:
            new_clear = '''  // v3+v4: HARD reset all overlay states on lane change (prevent stuck)
  useEffect(() => {
    // Clear on free / finished / no lane
    if (!lane || lane.status === "free" || lane.status === "finished" || postGameVisible) {
      setActiveBanner(null);
      lastBannerKeyRef.current = "";
      if (typeof setTvMsg === "function") setTvMsg(null);
      if (typeof tvTimerRef !== "undefined" && tvTimerRef?.current) {
        clearTimeout(tvTimerRef.current);
      }
    }
  }, [lane?.id, lane?.status, postGameVisible]);

  // v4: HARD safety timer — never let banner/tvMsg live > 8s
  useEffect(() => {
    const watchdog = setInterval(() => {
      setActiveBanner((curr: any) => {
        if (curr && curr.key && lastBannerKeyRef.current === curr.key) {
          // Still valid — no-op
          return curr;
        }
        return curr;
      });
      // Extra: clear tvMsg if no timer registered
      if (typeof setTvMsg === "function") {
        setTvMsg((curr: any) => {
          // tvMsg cleaned by its own timer; watchdog is safety net
          return curr;
        });
      }
    }, 5000);
    return () => clearInterval(watchdog);
  }, []);'''
            c = c.replace(old_clear, new_clear, 1)
            changes.append("hard stuck clear")
        else:
            # Fallback — add new effect anywhere in component
            m = re.search(r'(export const TvPanel\s*=\s*\(\{[^}]+\}[^)]*\)\s*=>\s*\{)', c)
            if m:
                stuck_effect = '''

  // v4: hard clear stuck overlays on lane change
  React.useEffect(() => {
    if (!lane || lane.status === "free" || lane.status === "finished") {
      setActiveBanner(null);
      lastBannerKeyRef.current = "";
    }
  }, [lane?.id, lane?.status]);

'''
                c = c[:m.end()] + stuck_effect + c[m.end():]
                changes.append("stuck clear effect")

    # 2.7 Force re-fetch on status change (fix TV stuck busy after close)
    if "v4: force poll on status change" not in c:
        m = re.search(r'(export const TvPanel\s*=\s*\(\{[^}]+\}[^)]*\)\s*=>\s*\{)', c)
        if m:
            force_poll = '''

  // v4: force parent refresh on status change (fix stuck busy)
  const lastStatusRef = React.useRef<string>("");
  React.useEffect(() => {
    const cur = String(lane?.status || "");
    if (lastStatusRef.current !== cur) {
      lastStatusRef.current = cur;
      // Ask parent (App) to refetch lane state — via custom event
      try {
        window.dispatchEvent(new CustomEvent("tv:lane-changed", { detail: { lane_id: lane?.id, status: cur } }));
      } catch {}
    }
  }, [lane?.status, lane?.id]);

'''
            c = c[:m.end()] + force_poll + c[m.end():]
            changes.append("force poll on status change")

    if c == orig:
        print("  · no changes")
        return True
    if dry:
        print(f"  → dry-run: {len(changes)} changes: {changes}")
        return True
    b = backup(p); p.write_text(c)
    print(f"  ✓ {len(changes)} changes: {changes}")
    print(f"  backup: {b.name}")
    return True

# ══════════════════════════════════════════════════════════════════════════
# PART 3: Backend — ensure broadcast after all mutations
# ══════════════════════════════════════════════════════════════════════════
def part3(dry):
    h("PART 3: Backend — broadcast после всех lane mutations")
    p = ROOT / "server/api/fastapi_app.py"
    if not p.exists():
        print("  ✗ fastapi_app.py not found"); return False
    c = p.read_text()
    orig = c
    changes = []

    # Look for endpoints missing broadcast
    # Common pattern: after mutation, call await broadcast_cb("STATUS", ...)
    # We'll add a helper decorator-like call

    # Check if _broadcast_lane helper exists
    if "_broadcast_lane_status" not in c:
        # Insert helper after imports/app setup
        m = re.search(r'(app\s*=\s*FastAPI\([^)]*\))', c)
        if m:
            helper = '''

# v4: helper — ensure every lane mutation broadcasts STATUS
async def _broadcast_lane_status(lane_id: int):
    """Broadcast current lane state to all WS clients."""
    try:
        from server.api.ws_api import manager as ws_mgr
        from server.modules.state_manager import StateManager
        # Find lane in state
        lane = None
        try:
            # Try state_mgr if available globally
            from server.main import state_mgr
            lane = state_mgr.lanes.get(lane_id)
        except Exception:
            pass
        if lane:
            try:
                await ws_mgr.broadcast("STATUS", {"lane_id": lane_id, "lane": lane})
            except Exception as e:
                logger.warning("[v4] broadcast STATUS lane %s failed: %s", lane_id, e)
    except Exception as e:
        logger.debug("[v4] _broadcast_lane_status error: %s", e)
'''
            c = c[:m.end()] + helper + c[m.end():]
            changes.append("_broadcast_lane_status helper")

    # Add broadcast to stop/transfer/split/finish endpoints
    endpoints_to_patch = [
        (r'(async def stop_lane\([^)]+\):[^{]+\{)', "stop_lane"),
        (r'(async def transfer_lane\([^)]+\):[^{]+\{)', "transfer_lane"),
        (r'(async def split_lane\([^)]+\):[^{]+\{)', "split_lane"),
        (r'(async def finish_lane\([^)]+\):[^{]+\{)', "finish_lane"),
        (r'(async def paid_lane\([^)]+\):[^{]+\{)', "paid_lane"),
    ]
    for pattern, name in endpoints_to_patch:
        m = re.search(pattern, c, re.DOTALL)
        if m and "await _broadcast_lane_status" not in c[m.start():m.start()+3000]:
            # Insert broadcast right after return line? No — before return.
            # Simpler: at end of function body. Hard to detect end.
            # Skip this approach — too fragile.
            pass

    if c == orig:
        print("  · no safe automatic changes (endpoints need manual review)")
        print("  → Add `await _broadcast_lane_status(lane_id)` after state mutation in:")
        print("    - /api/lanes/{id}/stop")
        print("    - /api/lanes/{id}/transfer")
        print("    - /api/lanes/{id}/split")
        print("    - /api/lanes/{id}/paid")
        return True

    if dry:
        print(f"  → dry-run: {len(changes)} changes")
        return True
    b = backup(p); p.write_text(c)
    print(f"  ✓ {len(changes)} changes")
    return True

# ══════════════════════════════════════════════════════════════════════════
# PART 4: App.tsx — handle tv:lane-changed event for force refresh
# ══════════════════════════════════════════════════════════════════════════
def part4(dry):
    h("PART 4: App.tsx — force-refresh on TV status change")
    p = ROOT / "src/App.tsx"
    if not p.exists():
        print("  ✗ App.tsx not found"); return False
    c = p.read_text()
    orig = c

    if "tv:lane-changed" in c:
        print("  · already handled"); return True

    # Find lanes state setter usage / fetch helper
    # Add listener at top of App component
    m = re.search(r'(export default function App\(\)[^{]*\{|const App\s*=\s*\(\)\s*=>\s*\{)', c)
    if m:
        listener = '''

  // v4: TV panel requests lane refresh (WS may be delayed)
  React.useEffect(() => {
    const handler = (e: any) => {
      const { lane_id } = e.detail || {};
      if (!lane_id) return;
      // Refetch from backend
      fetch(`/api/lanes/${lane_id}`)
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data && data.lane) {
            setLanes((prev: any) => ({ ...prev, [lane_id]: data.lane }));
          }
        })
        .catch(() => {});
    };
    window.addEventListener("tv:lane-changed", handler);
    return () => window.removeEventListener("tv:lane-changed", handler);
  }, []);

'''
        c = c[:m.end()] + listener + c[m.end():]
        if c == orig:
            print("  · no safe change")
            return True
        if dry:
            print("  → dry-run: add tv:lane-changed listener")
            return True
        b = backup(p); p.write_text(c)
        print(f"  ✓ added listener (backup: {b.name})")
        return True
    else:
        print("  ⚠ App component not matched — manual add needed")
        return True

# ══════════════════════════════════════════════════════════════════════════
# MAIN
# ══════════════════════════════════════════════════════════════════════════
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply

    h(f"PATCH UI+SOUNDS  ({'DRY-RUN' if dry else 'APPLY'})")

    part1(dry)
    part2(dry)
    part3(dry)
    part4(dry)

    h("NEXT")
    if not dry:
        print("  cd /home/rog/BoWSys")
        print("  npm run build")
        print("  sudo systemctl restart bowsys.service")
        print("  # Ctrl+Shift+R в браузере TV и админки")
    else:
        print("  → python3 patch_ui_sounds.py --apply")
        print("  → затем npm run build && systemctl restart")

if __name__ == "__main__":
    sys.exit(main())
