#!/usr/bin/env python3
"""tv_v4_patch.py — TvPanel polls /api/system/tv/messages every 800ms."""
import argparse, json, re, shutil, sys
from datetime import datetime
from pathlib import Path

def ts(): return datetime.now().strftime("%Y%m%d-%H%M%S")
def read(p): return p.read_text(encoding="utf-8")
def write(p, c): p.write_text(c, encoding="utf-8")
def backup(p, bdir):
    bdir.mkdir(parents=True, exist_ok=True)
    b = bdir / (p.name + ".bak." + ts()); shutil.copy2(p, b); return b

HOOK = '''
// ==== v4: TV_MESSAGE polling (emoji/sticker/text/animation from admin) ====
const [tvMsg, setTvMsg] = React.useState<{ kind: string; content: string; style: string } | null>(null);
const tvLastTs = React.useRef<number>(Date.now() / 1000);
const tvTimerRef = React.useRef<any>(null);
React.useEffect(() => {
  if (!lane?.id) return;
  const poll = async () => {
    try {
      const r = await fetch(`/api/system/tv/messages?lane=${lane.id}&since=${tvLastTs.current}`);
      if (!r.ok) return;
      const j = await r.json();
      for (const m of j.messages || []) {
        tvLastTs.current = Math.max(tvLastTs.current, m.ts);
        setTvMsg({ kind: m.kind, content: m.content, style: m.style });
        if (tvTimerRef.current) clearTimeout(tvTimerRef.current);
        tvTimerRef.current = setTimeout(() => setTvMsg(null), m.duration_ms || 3000);
      }
    } catch {}
  };
  poll();
  const t = setInterval(poll, 800);
  return () => { clearInterval(t); if (tvTimerRef.current) clearTimeout(tvTimerRef.current); };
}, [lane?.id]);
// ==== end TV_MESSAGE polling ====
'''

RENDER = '''
{/* ==== v4: TV_MESSAGE overlay ==== */}
{tvMsg && (
  <div className="fixed inset-0 z-[200] pointer-events-none flex items-center justify-center">
    <div className={`${
      tvMsg.style === "celebration" ? "drop-shadow-[0_0_80px_rgba(251,191,36,0.9)]" :
      tvMsg.style === "warning"     ? "drop-shadow-[0_0_80px_rgba(248,113,113,0.9)]" :
      tvMsg.style === "fun"         ? "drop-shadow-[0_0_80px_rgba(139,92,246,0.9)]" :
                                      "drop-shadow-[0_0_50px_rgba(255,255,255,0.7)]"
    } animate-[popIn_0.3s_ease-out]`}>
      {tvMsg.kind === "text" ? (
        <div className="font-black uppercase tracking-tighter text-center text-white"
             style={{ fontSize: "clamp(64px, 14vw, 180px)" }}>{tvMsg.content}</div>
      ) : tvMsg.kind === "animation" ? (
        <div style={{ fontSize: "clamp(120px, 28vw, 340px)" }}>✨</div>
      ) : (
        <div style={{ fontSize: "clamp(120px, 30vw, 400px)", lineHeight: 1 }}>{tvMsg.content}</div>
      )}
    </div>
  </div>
)}
'''

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default="/home/rog/BoWSys")
    ap.add_argument("--apply", action="store_true")
    a = ap.parse_args()
    root = Path(a.root).resolve()
    dry = not a.apply
    bdir = root / "runtime" / "tv_v4_backups"

    print("═" * 72)
    print(f"  {'DRY-RUN' if dry else 'APPLY'}  TvPanel: TV_MESSAGE polling")
    print("═" * 72)

    p = root / "src/modules/TvPanel/TvPanel.tsx"
    if not p.exists(): print("✗ not found"); return 1
    c = read(p)
    if "TV_MESSAGE polling" in c:
        print("  ✓ already patched"); return 0

    m = re.search(r'(export const TvPanel\s*=\s*\(\{[^}]+\}[^)]*\)\s*=>\s*\{)', c)
    if not m: print("✗ TvPanel signature not found"); return 1
    c = c[:m.end()] + HOOK + c[m.end():]

    m2 = re.search(r'(</div>\s*\);\s*\}\s*;?\s*)$', c, re.DOTALL)
    if not m2: print("✗ end of component not matched"); return 1
    c = c[:m2.start()] + RENDER + c[m2.start():]

    if dry:
        print("  → dry-run: hook + render will be inserted")
        return 0
    b = backup(p, bdir); write(p, c)
    print(f"  ✓ patched (backup: {b.name})")
    print("\n  NEXT: npm run build && sudo systemctl restart bowsys.service")
    return 0

if __name__ == "__main__":
    sys.exit(main())
