#!/usr/bin/env python3
"""fix_lane_emoji_v2.py — создаёт LaneEmojiButton.tsx + инъекция (fix предыдущего бага)."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "lane_emoji_v2_backups"
BDIR.mkdir(parents=True, exist_ok=True)

ADMIN = ROOT / "src/modules/Admin/AdminPanel.tsx"
COMP  = ROOT / "src/modules/Admin/LaneEmojiButton.tsx"

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

COMPONENT = '''import React, { useState } from "react";
import { createPortal } from "react-dom";

const QUICK = [
  "🎉","🔥","⭐","🏆","💯","👑","🎳","❤️",
  "🚀","👏","💪","🎯","🥳","✨","🎊","😎",
];

const STYLES = ["celebration", "fun", "warning", "default"] as const;
type Style = typeof STYLES[number];

interface Props {
  laneId: number;
}

export const LaneEmojiButton: React.FC<Props> = ({ laneId }) => {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [style, setStyle] = useState<Style>("celebration");
  const [msg, setMsg] = useState<string>("");

  const send = async (content: string) => {
    setSending(true);
    setMsg("");
    try {
      const r = await fetch("/api/system/tv/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lane_id: laneId,
          kind: "emoji",
          content,
          duration_ms: 5000,
          style,
        }),
      });
      const j = await r.json();
      if (j.ok) {
        setMsg(`✓ ${content}`);
        setTimeout(() => setMsg(""), 1200);
      } else {
        setMsg(`✗ ${j.detail || "error"}`);
      }
    } catch (e: any) {
      setMsg(`✗ ${e.message}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          setOpen(true);
        }}
        className="absolute top-2 right-2 z-30 size-9 rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-lg shadow-violet-500/50 flex items-center justify-center text-lg transition-transform hover:scale-110 active:scale-95"
        title="Отправить эмодзи на TV этой дорожки"
      >
        😀
      </button>

      {open && createPortal(
        <div
          className="fixed inset-0 z-[300] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-slate-900 border border-violet-500/40 rounded-2xl p-6 w-full max-w-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-white font-black text-lg uppercase tracking-wider">
                Эмодзи на TV
              </h3>
              <span className="text-violet-400 font-mono text-sm">
                Дорожка {laneId}
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Клик = отправить. Окно закроется автоматически.
            </p>

            <div className="grid grid-cols-4 gap-1 mb-4 bg-slate-800 p-1 rounded-lg">
              {STYLES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStyle(s)}
                  className={`py-1.5 rounded text-[11px] font-black uppercase tracking-wider transition ${
                    style === s
                      ? "bg-violet-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-8 gap-1">
              {QUICK.map((e) => (
                <button
                  key={e}
                  onClick={() => send(e)}
                  disabled={sending}
                  className="text-3xl p-2 rounded-lg hover:bg-violet-600/40 disabled:opacity-30 transition active:scale-90"
                >
                  {e}
                </button>
              ))}
            </div>

            {msg && (
              <div className="mt-3 text-sm text-center font-bold text-violet-300">
                {msg}
              </div>
            )}

            <button
              onClick={() => setOpen(false)}
              className="w-full mt-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-bold uppercase text-sm"
            >
              Закрыть
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
'''

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply

    h(f"FIX LANE EMOJI v2  ({'DRY-RUN' if dry else 'APPLY'})")

    if not ADMIN.exists():
        print(f"  ✗ {ADMIN} not found"); return 1

    # ─── 1. Check component exists ───────────────────────────────────────
    h("STEP 1: LaneEmojiButton.tsx")
    if COMP.exists():
        print(f"  · already exists ({COMP.stat().st_size} B)")
        comp_ok = True
    else:
        if dry:
            print(f"  → dry-run: create {COMP.relative_to(ROOT)}")
        else:
            COMP.write_text(COMPONENT)
            print(f"  ✓ created ({len(COMPONENT)} B)")
        comp_ok = True

    # ─── 2. AdminPanel — check import & injection ────────────────────────
    h("STEP 2: AdminPanel.tsx")
    c = ADMIN.read_text()

    has_import = "LaneEmojiButton" in c
    has_usage = re.search(r'<LaneEmojiButton\s+laneId=', c) is not None

    print(f"  import:  {'✓' if has_import else '✗'}")
    print(f"  usage:   {'✓' if has_usage else '✗'}")

    need_import = not has_import
    need_injection = not has_usage

    if need_import:
        # Add import after last import line
        lines = c.split("\n")
        idx = max(i for i, ln in enumerate(lines) if ln.startswith("import "))
        lines.insert(idx + 1, 'import { LaneEmojiButton } from "./LaneEmojiButton";')
        c = "\n".join(lines)
        print("  + import added")

    if need_injection:
        # Find card anchor: `<div ... key={lane.id} ... >` NOT <button>
        lines = c.split("\n")
        target_line = None
        target_var = None
        for i, ln in enumerate(lines):
            if "key={lane.id}" not in ln and "key={l.id}" not in ln:
                continue
            # Check it's a div (opening line or previous line)
            prev = lines[i-1].strip() if i > 0 else ""
            same = ln.strip()
            is_div = (
                prev.startswith("<div") or prev.startswith("<motion.div")
                or same.startswith("<div") or same.startswith("<motion.div")
            )
            # Skip buttons
            is_button = (
                prev.startswith("<button") or same.startswith("<button")
                or prev.startswith("<motion.button") or same.startswith("<motion.button")
            )
            if is_div and not is_button:
                target_line = i
                target_var = "lane" if "lane.id" in ln else "l"
                break

        if target_line is None:
            print("  ✗ no lane card <div key={lane.id}> found")
            return 1

        # Find closing `>` of the opening tag
        close_idx = target_line
        for j in range(target_line, min(target_line + 25, len(lines))):
            if lines[j].rstrip().endswith(">"):
                close_idx = j
                break
        else:
            print(f"  ✗ closing '>' not found within 25 lines of L{target_line+1}")
            return 1

        indent = lines[target_line][:len(lines[target_line]) - len(lines[target_line].lstrip())]
        # Opening tag indent is same as `key=` line's indent MINUS 2 (because key={} is inside tag)
        # Use the <div line indent
        open_tag_indent = lines[target_line-1][:len(lines[target_line-1]) - len(lines[target_line-1].lstrip())] if target_line > 0 else indent
        # Button indent should be +2 from opening tag
        btn_indent = open_tag_indent + "  "

        button = f'{btn_indent}<LaneEmojiButton laneId={{{target_var}.id}} />'

        if button.strip() in [l.strip() for l in lines[close_idx:close_idx+3]]:
            print("  · button already present")
        else:
            lines.insert(close_idx + 1, button)
            c = "\n".join(lines)
            print(f"  + button injected at L{close_idx+2} (after `>` on L{close_idx+1})")

    # ─── 3. Balance ──────────────────────────────────────────────────────
    h("STEP 3: sanity")
    if c.count("{") != c.count("}"):
        print(f"  ✗ braces: {{={c.count('{')} }}={c.count('}')}")
        return 1
    if c.count("(") != c.count(")"):
        print(f"  ✗ parens: (={c.count('(')} )={c.count(')')}")
        return 1
    print("  ✓ balanced")

    if dry:
        h("DRY-RUN — no changes written")
        print("  → python3 fix_lane_emoji_v2.py --apply")
        return 0

    # ─── 4. Write ────────────────────────────────────────────────────────
    h("STEP 4: write AdminPanel.tsx")
    b = backup(ADMIN)
    ADMIN.write_text(c)
    print(f"  ✓ backup: {b.name}")

    # ─── 5. Build ────────────────────────────────────────────────────────
    h("STEP 5: npm run build")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT,
                       capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print("  ✗ BUILD FAILED")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() or "TS" in ln or "Cannot" in ln:
                print(f"    {ln.strip()[:150]}")
        print(f"\n  → auto-rollback from {b.name}")
        shutil.copy2(b, ADMIN)
        print("  ✓ AdminPanel rolled back")
        if COMP.exists():
            COMP.unlink()
            print("  ✓ LaneEmojiButton.tsx removed")
        r2 = subprocess.run(["npm", "run", "build"], cwd=ROOT,
                            capture_output=True, text=True, timeout=300)
        print(f"  {'✓ original builds OK' if r2.returncode == 0 else '✗ original broken too'}")
        return 1

    for ln in (r.stdout + r.stderr).splitlines():
        if "index-" in ln and ".js" in ln:
            print(f"  {ln.strip()}")
    print("  ✓ build OK")

    # ─── 6. Restart ──────────────────────────────────────────────────────
    h("STEP 6: restart")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print("  ⚠ restart manually")
    else:
        import time; time.sleep(2)
        print("  ✓ restarted")

    h("ГОТОВО")
    print("  → Ctrl+Shift+R в админке")
    print("  → Панель дорожек → на каждой карточке должна быть 😀 в правом верхнем углу")
    print(f"\n  Если что-то не так — откат:")
    print(f"    cp {b} src/modules/Admin/AdminPanel.tsx")
    print(f"    rm src/modules/Admin/LaneEmojiButton.tsx")
    return 0

if __name__ == "__main__":
    sys.exit(main())
