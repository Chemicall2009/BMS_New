#!/usr/bin/env python3
"""fix_block_A.py — A.1 reopen + A.2 menu render + A.3 ticker + A.5 RU stickers."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "block_a_backups"
BDIR.mkdir(parents=True, exist_ok=True)

API    = ROOT / "server/api/fastapi_app.py"
ADMIN  = ROOT / "src/modules/Admin/AdminPanel.tsx"
TV     = ROOT / "src/modules/TvPanel/TvPanel.tsx"
STICKER_SCRIPT = ROOT / "stickers_ru.py"

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ══════════════════════════════════════════════════════════════════════════
# A.1: reopen endpoint
# ══════════════════════════════════════════════════════════════════════════
REOPEN_ENDPOINT = '''
    # ═══════════════════════════════════════════════════════════════════════
    # A.1: POST /api/lanes/{lane_id}/reopen — restore previous game state
    # ═══════════════════════════════════════════════════════════════════════
    @app.post("/api/lanes/{lane_id}/reopen")
    async def reopen_lane(
        lane_id: int,
        state_mgr: StateManager = Depends(get_state_mgr),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        if lane_id not in state_mgr.lanes:
            raise HTTPException(status_code=404, detail=f"Lane {lane_id} not found")

        lane = state_mgr.lanes[lane_id]
        lg = lane.get("last_game")
        if not lg or not isinstance(lg, dict):
            raise HTTPException(status_code=400, detail="No previous game to reopen")

        # Validate that last_game has required fields
        if "players" not in lg or not isinstance(lg["players"], list) or not lg["players"]:
            raise HTTPException(status_code=400, detail="Previous game has no players")

        # Copy back from last_game (exclude last_game itself to prevent recursion)
        fields = ["mode", "players", "current_player_idx", "current_frame",
                  "ball_in_frame", "time_left_min", "duration_min",
                  "game_count_left", "game_count_played", "owed_minutes",
                  "tariff", "payment_type", "is_paid", "standing_pins",
                  "shot_state", "pins", "last_shot", "event_banner",
                  "game_results", "tournament_ranking"]
        for f in fields:
            if f in lg:
                import copy as _copy
                lane[f] = _copy.deepcopy(lg[f])
            else:
                lane.pop(f, None)

        lane["status"] = "busy"
        lane["game_over"] = False
        lane["intermission_started_at"] = 0
        import time as _t
        lane["_last_time_tick"] = _t.time()
        lane["_start_time"] = _t.time()
        lane.pop("expired_at", None)

        # Power on the lane's F-Box (if bound)
        fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if fbox_ip:
            udp_sender.power_on(fbox_ip)

        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane})
        logger.info("Lane %d: REOPENED previous game (players=%d)",
                    lane_id, len(lane.get("players", [])))
        return {"success": True, "lane_id": lane_id, "lane": lane}
'''

def a1_reopen(dry):
    h("A.1: POST /api/lanes/{id}/reopen")
    if not API.exists():
        print("  ✗ fastapi_app.py not found"); return False
    c = API.read_text()
    if "reopen_lane" in c:
        print("  · already exists"); return True

    # Find the /stop endpoint — insert reopen AFTER it
    m = re.search(
        r'(@app\.post\("/api/lanes/\{lane_id\}/stop"\)\s*\n'
        r'async def stop_game\([\s\S]+?return\s+\{[^}]+\}\s*\n)',
        c
    )
    if not m:
        print("  ✗ /stop anchor not found")
        return False

    if dry:
        print(f"  → dry-run: insert reopen ({len(REOPEN_ENDPOINT)} B) after /stop")
        return True

    backup(API)
    API.write_text(c[:m.end()] + REOPEN_ENDPOINT + c[m.end():])
    print(f"  ✓ inserted ({len(REOPEN_ENDPOINT)} B)")

    # Syntax check
    r = subprocess.run([sys.executable, "-m", "py_compile", str(API)],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print(f"  ✗ syntax error: {r.stderr[:200]}")
        return False
    print("  ✓ py_compile OK")
    return True

# ══════════════════════════════════════════════════════════════════════════
# A.2: render SystemPanel + TVMessages in AdminPanel
# ══════════════════════════════════════════════════════════════════════════
def a2_menu_render(dry):
    h("A.2: render SystemPanel + TVMessages in AdminPanel")
    c = ADMIN.read_text()

    if '<SystemPanel />' in c and '<TVMessages />' in c:
        print("  · already rendered"); return True

    # Find the last existing {adminSubTab === "messages" && ...} block
    m = re.search(
        r'(\{adminSubTab === "messages" && <motion\.div key="messages"[^}]+\}[^\n]+\}\s*\n)',
        c
    )
    if not m:
        print("  ✗ 'messages' render anchor not found")
        # Diagnostic
        for i, ln in enumerate(c.splitlines(), 1):
            if 'adminSubTab === "messages"' in ln:
                print(f"    L{i}: {ln.strip()[:120]}")
        return False

    insert = (
        '          {adminSubTab === "system" && <motion.div key="system" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><SystemPanel /></motion.div>}\n'
        '          {adminSubTab === "tv-messages" && <motion.div key="tvmsg" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><TVMessages /></motion.div>}\n'
    )

    if dry:
        print("  → dry-run: insert 2 renders after 'messages' block")
        return True

    backup(ADMIN)
    ADMIN.write_text(c[:m.end()] + insert + c[m.end():])
    print("  ✓ inserted 2 renders")

    # Check imports exist
    c2 = ADMIN.read_text()
    missing_imports = []
    if "from \"./SystemPanel\"" not in c2 and "from './SystemPanel'" not in c2:
        missing_imports.append("SystemPanel")
    if "from \"./TVMessages\"" not in c2 and "from './TVMessages'" not in c2:
        missing_imports.append("TVMessages")

    if missing_imports:
        print(f"  ⚠ missing imports: {missing_imports}")
        print("  → adding imports")
        lines = c2.split("\n")
        idx = max(i for i, ln in enumerate(lines) if ln.startswith("import "))
        for mi in reversed(missing_imports):
            lines.insert(idx + 1, f'import {{ {mi} }} from "./{mi}";')
        ADMIN.write_text("\n".join(lines))
        print(f"  ✓ imports added: {missing_imports}")
    else:
        print("  · imports OK")
    return True

# ══════════════════════════════════════════════════════════════════════════
# A.3: ticker render in TvPanel
# ══════════════════════════════════════════════════════════════════════════
def a3_ticker(dry):
    h("A.3: ticker render in TvPanel")
    c = TV.read_text()
    if ("ticker-marquee" in c) or ("tickerBar" in c) or ("tv-ticker-bar" in c):
        print("  · already rendered"); return True

    # Detect existing ticker render
    has_render = re.search(r'(marquee|ticker-marquee|tv-ticker|бегущ)', c, re.IGNORECASE)
    if has_render:
        print(f"  · ticker render exists (found: {has_render.group(0)})")
        # verify it actually renders messages
        if 'tvMsg' not in c and 'messages' not in c.lower():
            print("  ⚠ ticker exists but NO message data — need to inject")
        return True

    # Find the footer area to inject ticker BEFORE closing </div>
    # Search for last block: `</footer>` or `{/* v4: TV_MESSAGE overlay */}`
    # Use the anchor from existing overlay
    anchor = "{/* ==== v4: TV_MESSAGE overlay ==== */}"
    if anchor not in c:
        print("  ✗ no safe anchor (v4 overlay) for ticker injection")
        return False

    # Fetch messages via API in useEffect + render at top
    ticker_block = '''
      {/* A.3: Ticker — lane messages from /api/messages */}
      <TickerBar laneId={lane?.id} theme={theme} />

'''

    if dry:
        print("  → dry-run: insert <TickerBar> + create TickerBar component")
        return True

    # Insert render
    backup(TV)
    TV.write_text(c.replace(anchor, ticker_block + anchor, 1))
    print("  ✓ TickerBar render inserted")

    # Create TickerBar component
    comp = ROOT / "src/modules/TvPanel/TickerBar.tsx"
    if not comp.exists():
        comp.write_text('''import React, { useEffect, useState } from "react";

interface Msg { id: number; text: string; lanes: any; severity: string; expires_at: number; }

export const TickerBar: React.FC<{ laneId?: number; theme: any }> = ({ laneId, theme }) => {
  const [msgs, setMsgs] = useState<Msg[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const r = await fetch("/api/messages");
        if (!r.ok) return;
        const d = await r.json();
        const now = Date.now() / 1000;
        const all: Msg[] = (d.messages || []).filter((m: Msg) => m.expires_at > now);
        // Filter by lane
        const forLane = all.filter(m => {
          const l = m.lanes;
          if (l === "all" || l === null || l === undefined) return true;
          if (Array.isArray(l)) return l.includes(laneId) || l.includes(String(laneId));
          if (typeof l === "string") return l.split(",").map(s=>s.trim()).includes(String(laneId));
          return false;
        });
        setMsgs(forLane);
      } catch {}
    };
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [laneId]);

  if (msgs.length === 0) return null;
  const text = msgs.map(m => m.text).join("   •   ");

  return (
    <div className={`px-8 py-2 flex items-center relative z-20 overflow-hidden ${theme?.tickerBg || "bg-slate-900"}`}>
      <div className="overflow-hidden w-full">
        <div
          className={`text-sm font-black uppercase tracking-[0.2em] whitespace-nowrap inline-block ${theme?.tickerText || "text-white"}`}
          style={{ animation: "tv-marquee 25s linear infinite" }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};
''')
        print(f"  ✓ TickerBar.tsx created ({comp.stat().st_size} B)")

    # Add import in TvPanel
    c2 = TV.read_text()
    if "TickerBar" not in c2.split("\n")[0:30].__str__():
        lines = c2.split("\n")
        idx = max(i for i, ln in enumerate(lines) if ln.startswith("import "))
        lines.insert(idx + 1, 'import { TickerBar } from "./TickerBar";')
        TV.write_text("\n".join(lines))
        print("  ✓ TickerBar import added")

    return True

# ══════════════════════════════════════════════════════════════════════════
# A.5: stickers RU (invoke)
# ══════════════════════════════════════════════════════════════════════════
def a5_stickers(dry):
    h("A.5: RU stickers")
    c = (ROOT / "src/modules/Admin/LaneEmojiButton.tsx").read_text()
    if "ПОБЕДИТЕЛЬ" in c:
        print("  · already RU"); return True
    if not STICKER_SCRIPT.exists():
        print("  ✗ stickers_ru.py not found"); return False
    if dry:
        print("  → dry-run: run stickers_ru.py --apply")
        return True
    r = subprocess.run([sys.executable, str(STICKER_SCRIPT), "--apply"],
                       cwd=ROOT, capture_output=True, text=True, timeout=300)
    print(r.stdout[-500:] if r.stdout else "")
    if r.returncode != 0:
        print(f"  ✗ {r.stderr[-200:]}")
        return False
    print("  ✓ RU stickers applied")
    return True

# ══════════════════════════════════════════════════════════════════════════
def build_restart(dry):
    if dry: return True
    h("BUILD + RESTART")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT, capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print("  ✗ BUILD FAILED")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() or "TS" in ln or "Transform" in ln:
                print(f"    {ln.strip()[:150]}")
        return False
    for ln in (r.stdout + r.stderr).splitlines():
        if "index-" in ln and ".js" in ln: print(f"  {ln.strip()}")
    print("  ✓ build OK")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                       capture_output=True, text=True)
    if r.returncode != 0: print("  ⚠ restart manually")
    else:
        import time; time.sleep(2); print("  ✓ restarted")
    return True

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply

    h(f"FIX BLOCK A  ({'DRY-RUN' if dry else 'APPLY'})")
    results = [
        ("A.1 reopen",   a1_reopen(dry)),
        ("A.2 menu",     a2_menu_render(dry)),
        ("A.3 ticker",   a3_ticker(dry)),
        ("A.5 stickers", a5_stickers(dry)),
    ]
    h("SUMMARY")
    for n, r in results:
        print(f"  {'✓' if r else '✗'} {n}")

    if all(r for _, r in results):
        if not dry: build_restart(dry)
    else:
        print("\n  ⚠ some tasks failed — build not run")
        return 1

    h("ГОТОВО")
    if not dry:
        print("  → Ctrl+Shift+R в админке")
        print("  → Проверь: Повтор / Система / TV Сообщения / Ticker / RU стикеры")
    return 0

if __name__ == "__main__":
    sys.exit(main())
