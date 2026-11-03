#!/usr/bin/env python3
"""add_lane_emoji_button.py — 😀 button on each lane card."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "lane_emoji_backups"
BDIR.mkdir(parents=True, exist_ok=True)

ADMIN = ROOT / "src/modules/Admin/AdminPanel.tsx"
COMP  = ROOT / "src/modules/Admin/LaneEmojiButton.tsx"

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ══════════════════════════════════════════════════════════════════════════
# 1. Component
# ══════════════════════════════════════════════════════════════════════════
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
  /** Optional — показать кнопку только для этих статусов. По умолчанию все. */
  onlyForStatuses?: string[];
}

export const LaneEmojiButton: React.FC<Props> = ({ laneId, onlyForStatuses }) => {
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
      {/* Floating button */}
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

      {/* Modal picker */}
      {open && createPortal(
        <div
          className="fixed inset-0 z-[300] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]"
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

            {/* Style selector */}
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

            {/* Emoji grid */}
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

            {/* Status */}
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

def write_component():
    h("STEP 1: create LaneEmojiButton.tsx")
    if COMP.exists():
        print("  · exists, overwriting")
    COMP.parent.mkdir(parents=True, exist_ok=True)
    COMP.write_text(COMPONENT)
    print(f"  ✓ {COMP.relative_to(ROOT)} ({len(COMPONENT)} B)")

# ══════════════════════════════════════════════════════════════════════════
# 2. Patch AdminPanel — add import
# ══════════════════════════════════════════════════════════════════════════
def patch_import(c):
    if "LaneEmojiButton" in c:
        return c, "already imported"
    # Find last import line
    lines = c.split("\n")
    idx = max(i for i, ln in enumerate(lines) if ln.startswith("import "))
    lines.insert(idx + 1, 'import { LaneEmojiButton } from "./LaneEmojiButton";')
    return "\n".join(lines), "import added"

# ══════════════════════════════════════════════════════════════════════════
# 3. Inject button on lane card via anchor
# ══════════════════════════════════════════════════════════════════════════
def find_lane_card_anchors(c):
    """Return list of (line_index, var_name, indent) for line cards."""
    lines = c.split("\n")
    anchors = []
    # Patterns: key={lane.id}, key={l.id}, key={laneId}, key={lane.id + something}
    pats = [
        re.compile(r'key=\{lane\.id\}'),
        re.compile(r'key=\{l\.id\}'),
        re.compile(r'key=\{laneId\}'),
    ]
    for i, ln in enumerate(lines):
        for pat in pats:
            if pat.search(ln):
                # indent = leading whitespace
                indent = ln[:len(ln) - len(ln.lstrip())]
                var = "lane" if "lane.id" in ln else ("l" if "l.id" in ln else "laneId")
                anchors.append((i, var, indent))
                break
    return lines, anchors

def find_closing_bracket_line(lines, start_idx):
    """From opening tag line, find line that ends with '>' (closes opening tag)."""
    for i in range(start_idx, min(start_idx + 20, len(lines))):
        stripped = lines[i].rstrip()
        if stripped.endswith(">"):
            return i
    return start_idx  # fallback — single line

def inject_button(c, var_name, anchor_line_idx, lines):
    """Inject <LaneEmojiButton> right after the card opening tag."""
    close_idx = find_closing_bracket_line(lines, anchor_line_idx)
    opening_indent = lines[anchor_line_idx][:len(lines[anchor_line_idx]) - len(lines[anchor_line_idx].lstrip())]

    # Determine lane id expression
    lane_expr = f"{var_name}.id" if var_name in ("lane", "l") else var_name

    button_line = f'{opening_indent}  <LaneEmojiButton laneId={{{lane_expr}}} />'

    # Check if already there
    if "LaneEmojiButton" in "\n".join(lines[close_idx:close_idx+3]):
        return "\n".join(lines), "already injected"

    lines.insert(close_idx + 1, button_line)
    return "\n".join(lines), f"injected into {var_name}.id at L{close_idx+1}"

# ══════════════════════════════════════════════════════════════════════════
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply

    h(f"ADD LANE EMOJI BUTTON ({'DRY-RUN' if dry else 'APPLY'})")

    if not ADMIN.exists():
        print(f"  ✗ {ADMIN} not found"); return 1

    c = ADMIN.read_text()

    # ─── 1. Import ───────────────────────────────────────────────────────
    h("STEP 1: import")
    c, imp_status = patch_import(c)
    print(f"  {'✓' if imp_status == 'import added' else '·'} {imp_status}")

    # ─── 2. Diagnostic — find lane cards ─────────────────────────────────
    h("STEP 2: Diagnostic — find lane card")
    lines, anchors = find_lane_card_anchors(c)

    if not anchors:
        print("  ✗ no `key={lane.id}` / `key={l.id}` / `key={laneId}` found")
        print("\n  Возможные причины:")
        print("    - lane cards используют другой паттерн")
        print("    - cards рендерятся через отдельный компонент (LaneCard.tsx)")
        print("\n  Пришли:")
        print("    grep -n 'key={' src/modules/Admin/AdminPanel.tsx | head -20")
        print("    grep -n 'lanes.*map\\|Object.values(lanes)' src/modules/Admin/AdminPanel.tsx")
        return 1

    print(f"  Found {len(anchors)} candidate(s):")
    for idx, var, indent in anchors[:10]:
        snippet = lines[idx].strip()[:80]
        print(f"    L{idx+1}: var={var} indent={len(indent)}: {snippet}")

    # Pick the one inside adminSubTab === "lanes" block (closest after that line)
    lanes_start = None
    for i, ln in enumerate(lines):
        if 'adminSubTab === "lanes"' in ln and "&&" in ln:
            lanes_start = i
            break

    chosen = None
    if lanes_start is not None:
        for idx, var, indent in anchors:
            if idx > lanes_start:
                chosen = (idx, var, indent)
                break

    if not chosen:
        chosen = anchors[0]
        print(f"  ⚠ no 'lanes' subtab found — using first anchor")

    print(f"\n  → will inject into: L{chosen[0]+1} (var={chosen[1]})")

    # ─── 3. Inject ───────────────────────────────────────────────────────
    h("STEP 3: inject button")
    c, inj_status = inject_button(c, chosen[1], chosen[0], lines)
    print(f"  {'✓' if 'injected' in inj_status else '·'} {inj_status}")

    # ─── 4. Balance check ────────────────────────────────────────────────
    h("STEP 4: sanity")
    if c.count("{") != c.count("}"):
        print(f"  ✗ braces unbalanced: {{ = {c.count('{')}, }} = {c.count('}')}")
        return 1
    if c.count("(") != c.count(")"):
        print(f"  ✗ parens unbalanced: ( = {c.count('(')}, ) = {c.count(')')}")
        return 1
    print("  ✓ balanced")

    if dry:
        h("DRY-RUN — no changes written")
        print("  → python3 add_lane_emoji_button.py --apply")
        return 0

    # ─── 5. Write + build ────────────────────────────────────────────────
    b = backup(ADMIN)
    ADMIN.write_text(c)
    print(f"\n  ✓ AdminPanel.tsx written (backup: {b.name})")

    h("STEP 5: npm run build")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT,
                       capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print("  ✗ BUILD FAILED")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() or "TS" in ln or "Transform" in ln:
                print(f"    {ln.strip()[:140]}")
        print(f"\n  → auto-rollback AdminPanel from {b.name}")
        shutil.copy2(b, ADMIN)
        print("  ✓ restored — build original to confirm")
        r2 = subprocess.run(["npm", "run", "build"], cwd=ROOT,
                            capture_output=True, text=True, timeout=300)
        print(f"  {'✓ original builds OK' if r2.returncode == 0 else '✗ original also fails'}")
        return 1

    for ln in (r.stdout + r.stderr).splitlines():
        if "index-" in ln and ".js" in ln:
            print(f"  {ln.strip()}")
    print("  ✓ build OK")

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
    print("  → На карточках дорожек должна появиться кнопка 😀 в правом верхнем углу")
    print("  → Клик → пикер → клик на эмодзи → летит на TV этой дорожки")
    return 0

if __name__ == "__main__":
    sys.exit(main())
