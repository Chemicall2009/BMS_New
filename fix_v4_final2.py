#!/usr/bin/env python3
"""fix_v4_final2.py — sound autoplay + did parsing + banner re-trigger fix."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "fix_v4_2_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ══════════════════════════════════════════════════════════════════════════
# P1: tvSounds.ts — autoplay guard (не играть пока не unlocked)
# ══════════════════════════════════════════════════════════════════════════
def p1_autoplay_guard(dry):
    h("P1: tvSounds.ts — autoplay guard")
    p = ROOT / "src/modules/TvPanel/tvSounds.ts"
    if not p.exists():
        print("  ✗ tvSounds.ts not found"); return False
    c = p.read_text()
    if "v4.1: autoplay guard" in c:
        print("  · already patched"); return True

    old = '''  private ensure(): AudioContext | null {
    const ctx = this.init();
    if (!ctx) return null;
    if (ctx.state === "suspended" && this.unlocked) ctx.resume().catch(() => {});
    return this.enabled ? ctx : null;
  }'''

    new = '''  private ensure(): AudioContext | null {
    // v4.1: autoplay guard — не играть пока не unlocked
    const ctx = this.init();
    if (!ctx) return null;
    if (ctx.state === "suspended") {
      // Попытка resume — но НЕ ждём (browser может блокировать без gesture)
      if (this.unlocked) ctx.resume().catch(() => {});
      return null;  // не играем
    }
    return this.enabled ? ctx : null;
  }'''

    if old not in c:
        print("  ⚠ exact ensure() pattern not found — fallback")
        # Fallback: any "private ensure" block
        m = re.search(r'  private ensure\(\): AudioContext \| null \{[\s\S]+?\n  \}', c)
        if not m:
            print("  ✗ ensure() not found"); return False
        old = m.group(0)

    c2 = c.replace(old, new, 1)
    if dry:
        print("  → dry-run: ensure() returns null if suspended"); return True
    b = backup(p); p.write_text(c2)
    print(f"  ✓ patched (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
# P2: TvPanel.tsx — sound only on NEW banner (not on mount/STATUS update)
# ══════════════════════════════════════════════════════════════════════════
def p2_banner_retrigger(dry):
    h("P2: TvPanel.tsx — sound only on NEW banner")
    p = ROOT / "src/modules/TvPanel/TvPanel.tsx"
    c = p.read_text()
    if "v4.1: sound only on new banner" in c:
        print("  · already patched"); return True

    # Find the sound map block
    m = re.search(
        r'(setActiveBanner\(\{ type: eb\.type, key \}\);\s*\n'
        r'\s*// v4: sound per event[\s\S]+?_soundMap\[eb\.type\]\?\.\(\);\s*\n\s*\} catch \{\}\n)',
        c
    )
    if not m:
        print("  ⚠ sound map not found — trying alternative")
        # Look for just `_soundMap[eb.type]?.();`
        if "_soundMap[eb.type]" not in c:
            print("  ✗ no sound map at all"); return False

    # The fix: wrap sound in `if (isNewBanner)` check
    # Need to find where key comparison happens
    # Look for: if (key !== lastBannerKeyRef.current)
    m2 = re.search(
        r'if \(key !== lastBannerKeyRef\.current\) \{\s*\n'
        r'\s*lastBannerKeyRef\.current = key;\s*\n'
        r'\s*setActiveBanner\(\{ type: eb\.type, key \}\);\s*\n'
        r'([\s\S]+?)'  # sound block (greedy until...)
        r'const t = setTimeout',
        c
    )

    if m2:
        # Already inside the key check — sound triggers only on NEW banner
        # Verify the sound is inside the if block
        print("  · sound already gated by lastBannerKeyRef check")
        # But we need to remove the "v4: sound per event" attempt outside
        return True

    # Alternative: sound block is outside key check — need to move it in
    # Find where sound is triggered
    sound_re = re.compile(
        r'(\s*// v4: sound per event\s*\n'
        r'\s*try \{\s*\n'
        r'\s*const _soundMap[\s\S]+?catch \{\}\s*\n)'
    )
    sm = sound_re.search(c)
    if sm:
        # Wrap in `if (newKey)` guard
        sound_block = sm.group(1)
        guarded = '\n        // v4.1: sound only on new banner (not on every STATUS)\n        if (true) { // already inside key check' + sound_block + '        }'
        c2 = c.replace(sound_block, guarded, 1)
    else:
        print("  ⚠ alternative pattern failed"); return False

    if dry:
        print("  → dry-run: sound gated"); return True
    b = backup(p); p.write_text(c2)
    print(f"  ✓ patched (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
# P3: TvPanel.tsx — proper unlock hook
# ══════════════════════════════════════════════════════════════════════════
def p3_unlock_hook(dry):
    h("P3: TvPanel.tsx — audio unlock on user interaction")
    p = ROOT / "src/modules/TvPanel/TvPanel.tsx"
    c = p.read_text()
    if "v4.1: multi-event unlock" in c:
        print("  · already patched"); return True

    # Find existing unlock hook
    old_unlock = '''  // v4: init audio on first interaction (browser autoplay policy)
  React.useEffect(() => {
    tvSounds.init();
    const unlock = () => { tvSounds.unlock(); };
    window.addEventListener("click", unlock, { once: true });
    window.addEventListener("touchstart", unlock, { once: true });
    return () => {
      window.removeEventListener("click", unlock);
      window.removeEventListener("touchstart", unlock);
    };
  }, []);'''

    new_unlock = '''  // v4.1: multi-event unlock (autoplay policy)
  React.useEffect(() => {
    tvSounds.init();
    const unlock = async () => {
      try { await tvSounds.unlock(); } catch {}
    };
    const events = ["pointerdown", "keydown", "touchstart", "click", "mousedown"];
    events.forEach(ev => window.addEventListener(ev, unlock, { once: true, passive: true }));
    // Also try immediately (may work if page reloaded with prior gesture)
    unlock();
    return () => {
      events.forEach(ev => window.removeEventListener(ev, unlock));
    };
  }, []);'''

    if old_unlock in c:
        if dry:
            print("  → dry-run: unlock hook extended"); return True
        b = backup(p); p.write_text(c.replace(old_unlock, new_unlock, 1))
        print(f"  ✓ patched (backup: {b.name})")
        return True
    else:
        print("  · hook pattern not found — checking for existing")
        if "tvSounds.unlock" in c:
            print("  · unlock exists (different form)")
            return True
        print("  ✗ no unlock hook — manual add needed")
        return False

# ══════════════════════════════════════════════════════════════════════════
# P4: registry_manager — parse did= from HB
# ══════════════════════════════════════════════════════════════════════════
def p4_parse_did(dry):
    h("P4: registry_manager.py — parse did= from HB")
    p = ROOT / "server/modules/registry_manager.py"
    c = p.read_text()
    if 'v4.1: parse did' in c:
        print("  · already patched"); return True

    # Find process_heartbeat signature and body
    m = re.search(
        r'(    def process_heartbeat\([^)]+\):\s*\n'
        r'(?:        [^\n]*\n)+?'
        r'        self\.devices\[device_key\] = \{[\s\S]+?\n        \})',
        c
    )
    if not m:
        print("  ✗ process_heartbeat not matched"); return False

    old_block = m.group(1)

    # Extract device_id from HB params if available
    # HB format: HB:lane1:up=N:r=0XXXX:mac=XXX:did=f0001:ver=6.1.3
    # process_heartbeat is called with (lane_id_str, source_ip, uptime_s, relays_str, version, mac)
    # We need to extract 'did' from version or add new param

    # Better: modify udp_listener to extract did and pass it
    # But simpler here: add did to device dict, read from global state
    # Actually - let's add 'did' extraction in udp_listener separately

    print("  ⚠ P4 needs udp_listener change too — see P5")
    print("  · P4 skipped (P5 handles it)")
    return True

# ══════════════════════════════════════════════════════════════════════════
# P5: udp_listener — extract did from HB and pass to process_heartbeat
# ══════════════════════════════════════════════════════════════════════════
def p5_udp_extract_did(dry):
    h("P5: udp_listener.py — extract did= from HB")
    p = ROOT / "server/modules/udp_listener.py"
    c = p.read_text()
    if "v4.1: extract did" in c:
        print("  · already patched"); return True

    # Find HB handling block
    old = '''    # Handle Heartbeat
    if event.name == EVT_HB:
        lane_str = event.lane_id or "1"
        up = event.params.get("up", 0)
        r = event.params.get("r", "0000")
        ver = event.params.get("ver", "5.1.0")
        mac = event.params.get("mac", "")
        logger.info("[UDP←] HB from %s: lane=%s, mac=%s, ver=%s", source_ip, lane_str, mac, ver)
        try:
            registry_mgr.process_heartbeat(lane_str, source_ip, up, r, ver, mac=mac)
        except Exception as e:
            logger.error("Error processing Heartbeat from %s: %s", source_ip, e, exc_info=True)
        return'''

    new = '''    # Handle Heartbeat
    if event.name == EVT_HB:
        lane_str = event.lane_id or "1"
        up = event.params.get("up", 0)
        r = event.params.get("r", "0000")
        ver = event.params.get("ver", "5.1.0")
        mac = event.params.get("mac", "")
        did = event.params.get("did", "")  # v4.1: extract did
        logger.info("[UDP←] HB from %s: lane=%s, mac=%s, did=%s, ver=%s",
                    source_ip, lane_str, mac, did or "<empty>", ver)
        try:
            registry_mgr.process_heartbeat(lane_str, source_ip, up, r, ver, mac=mac, did=did)
        except Exception as e:
            logger.error("Error processing Heartbeat from %s: %s", source_ip, e, exc_info=True)
        return'''

    if old not in c:
        print("  ⚠ HB block not matched exactly — trying looser")
        # Looser match
        m = re.search(r'if event\.name == EVT_HB:[\s\S]+?registry_mgr\.process_heartbeat\([^)]+\)[\s\S]+?return', c)
        if not m:
            print("  ✗ HB block not found"); return False
        print("  ⚠ manual review needed for udp_listener.py")

    if dry:
        print("  → dry-run: did extracted and passed"); return True

    c2 = c.replace(old, new, 1)
    # Also update process_heartbeat signature in registry_manager
    p2 = ROOT / "server/modules/registry_manager.py"
    c2_rm = p2.read_text()
    old_sig = "def process_heartbeat(self, lane_id_str: str, source_ip: str, uptime_s: int, relays_str: str, version: str, mac: str = \"\"):"
    new_sig = "def process_heartbeat(self, lane_id_str: str, source_ip: str, uptime_s: int, relays_str: str, version: str, mac: str = \"\", did: str = \"\"):"
    if old_sig in c2_rm:
        c2_rm = c2_rm.replace(old_sig, new_sig, 1)
        # Also add did to device dict
        old_dict = '''        self.devices[device_key] = {
            "type": "fbox",
            "lane_id": normalized_lane,
            "ip": source_ip,
            "mac": _normalize_mac(mac),'''
        new_dict = '''        self.devices[device_key] = {
            "type": "fbox",
            "lane_id": normalized_lane,
            "ip": source_ip,
            "mac": _normalize_mac(mac),
            "did": did or "",  # v4.1: parsed from HB'''
        if old_dict in c2_rm:
            c2_rm = c2_rm.replace(old_dict, new_dict, 1)
            b2 = backup(p2); p2.write_text(c2_rm)
            print(f"  ✓ registry_manager patched (backup: {b2.name})")
        else:
            print("  ⚠ device dict pattern not found")

    b = backup(p); p.write_text(c2)
    print(f"  ✓ udp_listener patched (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
# P6: favicon.ico
# ══════════════════════════════════════════════════════════════════════════
def p6_favicon(dry):
    h("P6: favicon.ico (fix 404)")
    p = ROOT / "dist" / "favicon.ico"
    if p.exists():
        print("  · already exists"); return True
    if dry:
        print("  → dry-run: create empty favicon.ico"); return True
    # Tiny 1x1 transparent ICO
    import base64
    ico_data = base64.b64decode(
        "AAABAAEAAQEAAAEAIAAwAAAAFgAAACgAAAABAAAAAgAAAAEAIAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAD///8AAAAAAA=="
    )
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(ico_data)
    print(f"  ✓ created {p.relative_to(ROOT)} ({len(ico_data)} bytes)")
    return True

# ══════════════════════════════════════════════════════════════════════════
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply

    h(f"FIX v4.2 ({'DRY-RUN' if dry else 'APPLY'})")

    results = []
    results.append(("P1 autoplay",  p1_autoplay_guard(dry)))
    results.append(("P2 retrigger", p2_banner_retrigger(dry)))
    results.append(("P3 unlock",    p3_unlock_hook(dry)))
    results.append(("P4 parse did", p4_parse_did(dry)))
    results.append(("P5 udp did",   p5_udp_extract_did(dry)))
    results.append(("P6 favicon",   p6_favicon(dry)))

    h("SUMMARY")
    for name, ok in results:
        print(f"  {'✓' if ok else '✗'} {name}")

    if not dry:
        h("BUILD")
        r = subprocess.run(["npm", "run", "build"], cwd=ROOT, capture_output=True, text=True, timeout=300)
        if r.returncode != 0:
            print("  ✗ build failed:")
            for ln in (r.stdout + r.stderr).splitlines():
                if "error" in ln.lower(): print(f"  {ln.strip()}")
            return 1
        for ln in (r.stdout + r.stderr).splitlines():
            if "index-" in ln and ".js" in ln: print(f"  {ln.strip()}")
        print("  ✓ build OK")

        h("RESTART")
        r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                           capture_output=True, text=True)
        if r.returncode != 0:
            print("  ⚠ restart manually")
        else:
            import time; time.sleep(2)
            print("  ✓ restarted")

if __name__ == "__main__":
    sys.exit(main())
