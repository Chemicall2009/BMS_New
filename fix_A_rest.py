#!/usr/bin/env python3
"""fix_A_rest.py — A.2 render + A.3 ticker + A.5 RU stickers."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "a_rest_backups"
BDIR.mkdir(parents=True, exist_ok=True)

ADMIN = ROOT / "src/modules/Admin/AdminPanel.tsx"
TV    = ROOT / "src/modules/TvPanel/TvPanel.tsx"
COMP  = ROOT / "src/modules/Admin/LaneEmojiButton.tsx"

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ══════════════════════════════════════════════════════════════════════════
# A.2: render SystemPanel / TVMessages
# ══════════════════════════════════════════════════════════════════════════
def a2(dry):
    h("A.2: AdminPanel — render SystemPanel + TVMessages")
    c = ADMIN.read_text()

    # Проверяем реальный render (не title)
    has_sys_render = bool(re.search(r'adminSubTab === "system" &&\s*<', c))
    has_tv_render  = bool(re.search(r'adminSubTab === "tv-messages" &&\s*<', c))
    print(f"  system render: {has_sys_render}")
    print(f"  tv-messages render: {has_tv_render}")

    # Imports?
    if "SystemPanel" not in c.split("export const AdminPanel")[0]:
        print("  ⚠ SystemPanel not imported")
    if "TVMessages" not in c.split("export const AdminPanel")[0]:
        print("  ⚠ TVMessages not imported")

    if has_sys_render and has_tv_render and "SystemPanel" in c and "TVMessages" in c:
        print("  · all present"); return True

    # Find anchor: {adminSubTab === "messages" && <motion.div key="messages" ...>...</motion.div>}
    # Simpler — найти последний adminSubTab === "... && <motion
    anchors = re.findall(
        r'(\{[ \t]*adminSubTab\s*===\s*"messages"[^\n]*\}\s*\n)',
        c
    )
    if not anchors:
        # try dashboard/stats/prices/settings — любой, чтобы вставить рядом
        anchors = re.findall(
            r'(\{[ \t]*adminSubTab\s*===\s*"(?:dashboard|stats|prices|settings)"[^\n]*\}\s*\n)',
            c
        )

    if not anchors:
        print("  ✗ no anchor (adminSubTab === ... ) found")
        # Diagnostic
        for i, ln in enumerate(c.splitlines(), 1):
            if 'adminSubTab ===' in ln and '<motion' in ln:
                print(f"    L{i}: {ln.strip()[:120]}")
        return False

    last_anchor = anchors[-1]
    pos = c.rfind(last_anchor) + len(last_anchor)

    sys_block = (
        '          {adminSubTab === "system" && <motion.div key="system" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><SystemPanel /></motion.div>}\n'
        '          {adminSubTab === "tv-messages" && <motion.div key="tvmsg" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><TVMessages /></motion.div>}\n'
    )

    # Imports — add if missing
    imports_needed = []
    head = c.split("export const AdminPanel")[0]
    if "SystemPanel" not in head: imports_needed.append("SystemPanel")
    if "TVMessages" not in head: imports_needed.append("TVMessages")

    if dry:
        print(f"  → dry-run: insert 2 renders after '{last_anchor.strip()[:60]}...'")
        if imports_needed:
            print(f"  → dry-run: add imports: {imports_needed}")
        return True

    b = backup(ADMIN)
    # Add imports
    if imports_needed:
        lines = c.split("\n")
        idx = max(i for i, ln in enumerate(lines) if ln.startswith("import "))
        for mi in reversed(imports_needed):
            lines.insert(idx + 1, f'import {{ {mi} }} from "./{mi}";')
        c = "\n".join(lines)
        # Recompute pos
        pos = c.rfind(last_anchor) + len(last_anchor)

    ADMIN.write_text(c[:pos] + sys_block + c[pos:])
    print(f"  ✓ inserted 2 renders (backup: {b.name})")
    if imports_needed:
        print(f"  ✓ imports added: {imports_needed}")
    return True

# ══════════════════════════════════════════════════════════════════════════
# A.3: TickerBar component + render
# ══════════════════════════════════════════════════════════════════════════
TICKER_COMP = '''import React, { useEffect, useState } from "react";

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
        const forLane = all.filter(m => {
          const l = m.lanes;
          if (l === "all" || l === null || l === undefined) return true;
          if (Array.isArray(l)) return l.includes(laneId) || l.includes(String(laneId));
          if (typeof l === "string") return l.split(",").map((s: string) => s.trim()).includes(String(laneId));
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
'''

def a3(dry):
    h("A.3: TvPanel — TickerBar render")
    c = TV.read_text()

    # Real render check — только <TickerBar в JSX, не theme.tickerBg
    has_render = bool(re.search(r'<TickerBar\s', c))
    print(f"  TickerBar render: {has_render}")
    if has_render:
        print("  · already rendered"); return True

    # Anchor для вставки — после Header, перед Main content
    # Проверим несколько anchors
    anchor_candidates = [
        '{/* v6: Event FX layer */}',
        '{/* ==== v4: TV_MESSAGE overlay ==== */}',
        '<main className=',
        '<main\n',
    ]
    anchor = None
    anchor_pos = None
    for a in anchor_candidates:
        idx = c.find(a)
        if idx >= 0:
            anchor = a
            anchor_pos = idx
            break

    if anchor_pos is None:
        print("  ✗ no suitable anchor for TickerBar render")
        print("  Пришли: grep -n '<main\\|<header\\|Event FX' src/modules/TvPanel/TvPanel.tsx")
        return False

    if dry:
        print(f"  → dry-run: create TickerBar.tsx + insert <TickerBar> before '{anchor[:50]}'")
        return True

    # 1. Create component
    comp_path = ROOT / "src/modules/TvPanel/TickerBar.tsx"
    if not comp_path.exists():
        comp_path.write_text(TICKER_COMP)
        print(f"  ✓ TickerBar.tsx created")

    # 2. Import in TvPanel
    if "from \"./TickerBar\"" not in c:
        lines = c.split("\n")
        idx = max(i for i, ln in enumerate(lines) if ln.startswith("import "))
        lines.insert(idx + 1, 'import { TickerBar } from "./TickerBar";')
        c = "\n".join(lines)
        anchor_pos = c.find(anchor)
        print("  ✓ import added")

    # 3. Insert render
    b = backup(TV)
    ticker_render = f'      <TickerBar laneId={{lane?.id}} theme={{theme}} />\n\n'
    TV.write_text(c[:anchor_pos] + ticker_render + c[anchor_pos:])
    print(f"  ✓ <TickerBar> inserted (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
# A.5: RU stickers (inline — без subprocess)
# ══════════════════════════════════════════════════════════════════════════
RU_STICKERS = '''const STICKERS: { emoji: string; label: string; bg: string }[] = [
  { emoji: "🏆", label: "ПОБЕДИТЕЛЬ",   bg: "from-amber-500 to-yellow-600"   },
  { emoji: "🔥", label: "В ОГНЕ",       bg: "from-red-600 to-orange-600"     },
  { emoji: "💯", label: "ИДЕАЛЬНО",     bg: "from-emerald-600 to-teal-600"   },
  { emoji: "🎯", label: "В ЯБЛОЧКО",    bg: "from-rose-600 to-pink-600"      },
  { emoji: "👑", label: "КОРОЛЬ",       bg: "from-yellow-500 to-amber-600"   },
  { emoji: "💎", label: "ЛЕГЕНДА",      bg: "from-cyan-500 to-blue-600"      },
  { emoji: "⚡", label: "СКОРОСТЬ",     bg: "from-yellow-400 to-orange-500"  },
  { emoji: "🚀", label: "ПОЛЕТЕЛИ",     bg: "from-indigo-600 to-purple-600"  },
  { emoji: "🥳", label: "ТУСОВКА",      bg: "from-fuchsia-600 to-pink-600"   },
  { emoji: "❤️", label: "С ЛЮБОВЬЮ",    bg: "from-red-500 to-pink-600"       },
  { emoji: "🍀", label: "ПОВЕЗЛО",      bg: "from-green-600 to-emerald-600"  },
  { emoji: "🎊", label: "УРА!",         bg: "from-violet-600 to-purple-600"  },
  { emoji: "🎳", label: "БОУЛИНГ",      bg: "from-blue-600 to-indigo-600"    },
  { emoji: "🥇", label: "ЗОЛОТО",       bg: "from-amber-400 to-orange-500"   },
  { emoji: "💪", label: "СИЛА",         bg: "from-lime-600 to-green-600"     },
  { emoji: "🌟", label: "СИЯЙ",         bg: "from-yellow-400 to-pink-500"    },
  { emoji: "☄️", label: "КОМЕТА",       bg: "from-orange-600 to-red-600"     },
  { emoji: "🙌", label: "БРАВО!",       bg: "from-violet-500 to-fuchsia-600" },
  { emoji: "👏", label: "АПЛОДИСМЕНТЫ", bg: "from-sky-500 to-cyan-600"       },
  { emoji: "🎸", label: "РОК!",         bg: "from-slate-700 to-zinc-800"     },
  { emoji: "🏁", label: "ФИНИШ",        bg: "from-zinc-600 to-slate-700"     },
  { emoji: "🪩", label: "ДИСКОТЕКА",    bg: "from-purple-600 to-pink-600"    },
  { emoji: "🥂", label: "ЗА ЗДОРОВЬЕ!", bg: "from-amber-500 to-rose-500"     },
  { emoji: "🎆", label: "ФЕЙЕРВЕРК",    bg: "from-pink-600 to-rose-600"      },
  { emoji: "💥", label: "БУМ!",         bg: "from-red-600 to-orange-700"     },
  { emoji: "💖", label: "ОБОЖАЮ",       bg: "from-pink-500 to-rose-500"      },
  { emoji: "🥊", label: "В БОЙ",        bg: "from-red-700 to-rose-700"       },
  { emoji: "🎪", label: "ШОУ",          bg: "from-fuchsia-600 to-violet-600" },
  { emoji: "🎰", label: "ДЖЕКПОТ",      bg: "from-amber-500 to-red-600"      },
  { emoji: "🛡️", label: "ЩИТ",          bg: "from-blue-700 to-cyan-700"      },
  { emoji: "⚜️", label: "ЭЛИТА",        bg: "from-yellow-600 to-amber-700"   },
  { emoji: "🔮", label: "МАГИЯ",        bg: "from-indigo-600 to-violet-600"  },
  { emoji: "🎖️", label: "ПОЧЁТ",        bg: "from-emerald-600 to-green-700"  },
  { emoji: "⛳", label: "В ЛУНКУ",      bg: "from-green-500 to-emerald-600"  },
  { emoji: "🎮", label: "ИГРА",         bg: "from-slate-600 to-indigo-700"   },
  { emoji: "🚨", label: "ТРЕВОГА",      bg: "from-red-600 to-rose-700"       },
];'''

def a5(dry):
    h("A.5: RU stickers — inline replace")
    c = COMP.read_text()
    if "ПОБЕДИТЕЛЬ" in c:
        print("  · already RU"); return True
    # Find current STICKERS block
    m = re.search(
        r'const\s+STICKERS:\s*\{\s*emoji:\s*string;\s*label:\s*string;\s*bg:\s*string\s*\}\[\]\s*=\s*\[[\s\S]+?\];',
        c
    )
    if not m:
        print("  ✗ STICKERS array not found")
        return False
    if dry:
        print(f"  → dry-run: replace {m.end()-m.start()}B with RU (36 stickers)")
        return True
    b = backup(COMP)
    COMP.write_text(c[:m.start()] + RU_STICKERS + c[m.end():])
    print(f"  ✓ RU stickers applied (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
def build_restart(dry):
    if dry: return True
    h("BUILD + RESTART")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT,
                       capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print("  ✗ BUILD FAILED")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() or "TS" in ln or "Transform" in ln:
                print(f"    {ln.strip()[:160]}")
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

    h(f"FIX A REST  ({'DRY-RUN' if dry else 'APPLY'})")
    results = [
        ("A.2 render",   a2(dry)),
        ("A.3 ticker",   a3(dry)),
        ("A.5 stickers", a5(dry)),
    ]
    h("SUMMARY")
    for n, r in results:
        print(f"  {'✓' if r else '✗'} {n}")

    if all(r for _, r in results):
        if not dry: build_restart(dry)
    else:
        print("\n  ⚠ some failed — build not run")
        return 1

    h("ГОТОВО")
    if not dry:
        print("  → Ctrl+Shift+R в админке и на TV")
        print("  → Система / TV Сообщения / Ticker / RU стикеры")
    return 0

if __name__ == "__main__":
    sys.exit(main())
