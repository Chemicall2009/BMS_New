#!/usr/bin/env python3
"""Fix v2: useEffect loop + motion.div → plain div."""
from __future__ import annotations
import re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def fix_useEffect(dry):
    rel = "src/modules/Equipment/FirmwarePanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    old_refresh = '''  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/firmware/status");
      if (r.ok) {
        const j = await r.json();
        setStatus(j);
        if (!password && j.settings?.otaPassword) setPassword(j.settings.otaPassword);
      }
    } catch {}
  }, [password]);'''

    new_refresh = '''  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/firmware/status");
      if (r.ok) {
        const j = await r.json();
        setStatus(j);
      }
    } catch (e) { console.warn("[FirmwarePanel] refresh failed:", e); }
  }, []);'''

    if old_refresh in text:
        text = text.replace(old_refresh, new_refresh, 1)
        print("  v refresh: remove password dep, no setPassword inside")
        applied += 1
    else:
        print("  ! old_refresh not found")

    old_effect = '''  useEffect(() => {
    refresh();
    const isFlashing = status && Object.values(status.progress).some((p: any) => p.state === "running");
    const t = setInterval(refresh, isFlashing ? 1000 : 3000);
    return () => clearInterval(t);
  }, [refresh, status]);'''

    new_effect = '''  // Initial password load (once)
  useEffect(() => {
    fetch("/api/firmware/status")
      .then(r => r.ok ? r.json() : null)
      .then(j => { if (j?.settings?.otaPassword) setPassword(j.settings.otaPassword); })
      .catch(() => {});
  }, []);

  // Poll every 2s (no loop)
  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 2000);
    return () => clearInterval(t);
  }, [refresh]);'''

    if old_effect in text:
        text = text.replace(old_effect, new_effect, 1)
        print("  v useEffect: fix infinite loop")
        applied += 1
    else:
        print("  ! old_effect not found")

    if applied > 0 and not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0

def fix_render_block(dry):
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # Try full pattern
    pattern = re.compile(
        r'\{activeSubTab === "firmware" && \(\s*\n\s*<motion\.div\s+key="firmware"[^>]*>\s*\n\s*<FirmwarePanel\s*/>\s*\n\s*</motion\.div>\s*\n\s*\)\}',
        re.MULTILINE
    )
    m = pattern.search(text)
    if m:
        text = text[:m.start()] + '{activeSubTab === "firmware" && (\n            <FirmwarePanel />\n          )}' + text[m.end():]
        print("  v firmware render: motion.div → plain div")
        applied += 1
    else:
        # Try simpler
        pattern2 = re.compile(
            r'\{activeSubTab === "firmware"[^}]*<motion\.div[\s\S]*?</motion\.div>[\s\S]*?\}\)',
            re.MULTILINE
        )
        m2 = pattern2.search(text)
        if m2:
            text = text[:m2.start()] + '{activeSubTab === "firmware" && (\n            <FirmwarePanel />\n          )}' + text[m2.end():]
            print("  v firmware render: fallback replace")
            applied += 1
        else:
            print("  ! motion.div block not found — уже plain div?")

    if applied > 0 and not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0

def main(dry):
    print("Fix v2: FirmwarePanel useEffect + render block")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("FirmwarePanel: useEffect loop fix", fix_useEffect),
        ("EquipmentPanel: motion.div → div",  fix_render_block),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . x {te} oshibok")
    if not dry and ta > 0:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
    return 0 if te == 0 else 1

if __name__ == "__main__":
    sys.exit(main("--dry-run" in sys.argv))
