#!/usr/bin/env python3
"""upgrade_emoji_v3.py — красивый пикер с табами + стикеры + свой текст + duration."""
import argparse, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "emoji_v3_backups"
BDIR.mkdir(parents=True, exist_ok=True)

ADMIN_COMP  = ROOT / "src/modules/Admin/LaneEmojiButton.tsx"
TV_PANEL    = ROOT / "src/modules/TvPanel/TvPanel.tsx"
TV_CSS      = ROOT / "src/tv-extra.css"

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ══════════════════════════════════════════════════════════════════════════
COMPONENT = r'''import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";

const EMOJI_CATEGORIES: Record<string, string[]> = {
  "Праздник":         ["🎉","🎊","🎈","🎁","🎆","✨","🌟","🪩","🥳","🎇","🎀","🌈"],
  "Страйк / Победа":  ["🏆","🥇","💯","⭐","🎳","🏅","👑","💎","🎯","🥈","🥉","🔥"],
  "Реакции":          ["😎","🤩","😱","😂","🤪","🥰","🙌","👏","💪","🤝","👌","🤞"],
  "Спорт / Энергия":  ["⚡","💥","🚀","🦾","🎸","🎮","🏀","⚽","🎾","🏐","🥊","🎿"],
  "Еда / Напитки":    ["🍕","🍔","🍟","🥤","🍺","🍿","🍩","🍰","🍦","🍹","🥂","🍷"],
  "Предупреждения":   ["⚠️","🚫","❌","❗","🚨","💢","🤬","😤","🤮","☠️","💀","🔞"],
};

const STICKER_PRESETS: { emoji: string; label: string }[] = [
  { emoji: "🏆", label: "WINNER" },  { emoji: "🔥", label: "STRIKE!" },
  { emoji: "💯", label: "PERFECT" }, { emoji: "🎯", label: "ON FIRE" },
  { emoji: "👑", label: "KING" },    { emoji: "💎", label: "LEGEND" },
  { emoji: "⚡", label: "SPEED" },   { emoji: "🚀", label: "GO!" },
  { emoji: "🥳", label: "PARTY" },   { emoji: "❤️", label: "LOVE" },
  { emoji: "🍀", label: "LUCKY" },   { emoji: "🎊", label: "YAY!" },
  { emoji: "🎳", label: "BOWLING" }, { emoji: "🥇", label: "GOLD" },
  { emoji: "💪", label: "STRONG" },  { emoji: "🌟", label: "SHINE" },
  { emoji: "☄️", label: "COMET" },   { emoji: "🙌", label: "BRAVO!" },
  { emoji: "👏", label: "CLAP!" },   { emoji: "🎸", label: "ROCK!" },
  { emoji: "🏁", label: "FINISH" },  { emoji: "🪩", label: "DISCO" },
  { emoji: "🥂", label: "CHEERS" },  { emoji: "🎆", label: "FIREWORK" },
  { emoji: "💥", label: "BOOM!" },   { emoji: "🎯", label: "BULLSEYE" },
  { emoji: "💖", label: "LOVE IT" }, { emoji: "🌟", label: "AMAZING" },
  { emoji: "🎉", label: "YAHOO!" },  { emoji: "🏅", label: "MEDAL" },
];

const STYLES = ["celebration", "fun", "warning", "default"] as const;
type Style = typeof STYLES[number];

const STYLE_LABELS: Record<Style, string> = {
  celebration: "🎉 Праздник",
  fun:         "🪩 Весело",
  warning:     "⚠️ Внимание",
  default:     "✨ Нейтр.",
};

const DURATION_MIN = 1000;
const DURATION_MAX = 30000;
const DURATION_DEFAULT = 5000;

type Tab = "emoji" | "sticker" | "text";

export const LaneEmojiButton: React.FC<{ laneId: number }> = ({ laneId }) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("emoji");
  const [sending, setSending] = useState(false);
  const [style, setStyle] = useState<Style>("celebration");
  const [duration, setDuration] = useState(DURATION_DEFAULT);
  const [customText, setCustomText] = useState("");
  const [msg, setMsg] = useState("");
  const [preview, setPreview] = useState<{ kind: "emoji" | "text"; content: string } | null>(null);

  useEffect(() => { if (!open) setPreview(null); }, [open]);

  const send = async (kind: "emoji" | "text", content: string) => {
    if (!content.trim()) return;
    setSending(true); setMsg("");
    try {
      const r = await fetch("/api/system/tv/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lane_id: laneId, kind,
          content: content.trim(),
          duration_ms: duration, style,
        }),
      });
      const j = await r.json();
      if (j.ok) {
        setMsg(`✓ Отправлено: ${content}`);
        setTimeout(() => setMsg(""), 1500);
      } else setMsg(`✗ ${j.detail || "error"}`);
    } catch (e: any) { setMsg(`✗ ${e.message}`); }
    finally { setSending(false); }
  };

  const sendEmoji   = (e: string) => { setPreview({ kind: "emoji", content: e }); send("emoji", e); };
  const sendSticker = (s: { emoji: string; label: string }) => {
    const c = `${s.emoji} ${s.label}`;
    setPreview({ kind: "text", content: c });
    send("text", c);
  };
  const sendText = () => {
    if (!customText.trim()) return;
    setPreview({ kind: "text", content: customText });
    send("text", customText);
    setCustomText("");
  };

  const previewClass = (base: string) =>
    style === "celebration" ? `${base} tv-msg-celebration` :
    style === "warning"     ? `${base} tv-msg-warning` :
    style === "fun"         ? `${base} tv-msg-fun` :
                              `${base} tv-msg-default`;

  return (
    <>
      <button
        onClick={(e) => { e.stopPropagation(); e.preventDefault(); setOpen(true); }}
        className="absolute top-2 right-2 z-30 size-9 rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-lg shadow-violet-500/50 flex items-center justify-center text-lg transition-transform hover:scale-110 active:scale-95"
        title="Эмодзи / стикер / текст на TV"
      >😀</button>

      {open && createPortal(
        <div className="fixed inset-0 z-[300] bg-black/70 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setOpen(false)}>
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-violet-500/30 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
               onClick={(e) => e.stopPropagation()}>

            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <div>
                <h3 className="text-white font-black text-xl uppercase tracking-widest">Эмодзи на TV</h3>
                <p className="text-violet-400 font-mono text-xs mt-0.5">Дорожка {laneId}</p>
              </div>
              <button onClick={() => setOpen(false)}
                className="size-9 rounded-full bg-white/5 hover:bg-white/10 text-white flex items-center justify-center">✕</button>
            </div>

            {/* Tabs */}
            <div className="flex bg-white/5 p-1 m-3 rounded-2xl">
              {(["emoji","sticker","text"] as Tab[]).map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                    tab === t
                      ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg"
                      : "text-slate-400 hover:text-white"
                  }`}>
                  {t === "emoji" ? "😀 Эмодзи" : t === "sticker" ? "🏆 Стикеры" : "✍️ Текст"}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-4 pb-2">
              {tab === "emoji" && (
                <div className="space-y-4">
                  {Object.entries(EMOJI_CATEGORIES).map(([cat, emojis]) => (
                    <div key={cat}>
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 px-1">{cat}</div>
                      <div className="grid grid-cols-8 gap-1.5">
                        {emojis.map(e => (
                          <button key={e} onClick={() => sendEmoji(e)} disabled={sending}
                            className="text-3xl aspect-square rounded-xl bg-white/5 hover:bg-gradient-to-br hover:from-violet-600/60 hover:to-fuchsia-600/60 active:scale-90 disabled:opacity-30 transition-all flex items-center justify-center">
                            {e}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === "sticker" && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {STICKER_PRESETS.map((s, i) => (
                    <button key={i} onClick={() => sendSticker(s)} disabled={sending}
                      className="group aspect-video rounded-2xl bg-gradient-to-br from-white/5 to-white/10 hover:from-violet-600/30 hover:to-fuchsia-600/30 border border-white/10 hover:border-violet-500/50 active:scale-95 disabled:opacity-30 transition-all flex flex-col items-center justify-center gap-1 p-2">
                      <span className="text-4xl group-hover:scale-110 transition-transform">{s.emoji}</span>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 group-hover:text-white">{s.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {tab === "text" && (
                <div className="space-y-3 py-2">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500">Свой текст (макс 40 символов)</label>
                  <div className="flex gap-2">
                    <input type="text" value={customText}
                      onChange={(e) => setCustomText(e.target.value.slice(0, 40))}
                      onKeyDown={(e) => e.key === "Enter" && sendText()}
                      placeholder="СТРАЙК! / Молодец! / ..." maxLength={40}
                      className="flex-1 bg-slate-900 border border-violet-500/30 rounded-xl px-4 py-3 text-white font-bold text-lg focus:border-violet-500 focus:outline-none" />
                    <button onClick={sendText} disabled={sending || !customText.trim()}
                      className="px-6 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-black uppercase text-sm disabled:opacity-30 transition-all">
                      Отправить
                    </button>
                  </div>
                  <div className="text-[10px] text-slate-500 text-right">{customText.length}/40</div>
                </div>
              )}
            </div>

            {/* Style */}
            <div className="px-4 pb-2">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Стиль</label>
              <div className="grid grid-cols-4 gap-1.5">
                {STYLES.map(s => (
                  <button key={s} onClick={() => setStyle(s)}
                    className={`py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      style === s
                        ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg"
                        : "bg-white/5 text-slate-400 hover:bg-white/10"
                    }`}>
                    {STYLE_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>

            {/* Duration */}
            <div className="px-4 pb-2">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Время отображения</label>
                <span className="text-violet-400 font-mono text-xs font-bold">{(duration/1000).toFixed(1)} сек</span>
              </div>
              <input type="range" min={DURATION_MIN} max={DURATION_MAX} step={500}
                value={duration} onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full accent-violet-600" />
              <div className="flex justify-between text-[9px] text-slate-600 mt-0.5">
                <span>1с</span><span>15с</span><span>30с</span>
              </div>
            </div>

            {/* Preview */}
            {preview && (
              <div className="mx-4 mb-2 bg-black/40 border border-white/10 rounded-xl p-3 flex items-center gap-3">
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Preview:</div>
                <div className="flex-1 flex items-center justify-center min-h-[40px]">
                  <div className={preview.kind === "text" ? previewClass("tv-msg-text") : previewClass("")}
                       style={{ fontSize: "32px", lineHeight: 1 }}>
                    {preview.content}
                  </div>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="p-4 border-t border-white/10 flex items-center justify-between gap-2">
              <div className="text-sm font-bold text-violet-300 min-h-[20px] flex-1">{msg}</div>
              <button onClick={() => setOpen(false)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold uppercase text-xs">
                Закрыть
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
'''

CSS_APPEND = '''

/* ═══════════════════════════════════════════════════════════════════════════
   v5.1 — TV text/sticker: pill background + glow
   ═══════════════════════════════════════════════════════════════════════════ */
.tv-msg-text {
  padding: 0.15em 0.4em;
  border-radius: 0.35em;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 4px solid rgba(255, 255, 255, 0.15);
  box-shadow:
    0 0 80px rgba(255, 255, 255, 0.25),
    inset 0 0 40px rgba(255, 255, 255, 0.08);
  /* Gradient text — already defined */
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: -0.04em;
  text-align: center;
  background-image: linear-gradient(90deg,
    #fbbf24 0%, #f472b6 25%, #8b5cf6 50%, #38bdf8 75%, #fbbf24 100%);
  background-size: 300% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: tvMsgGradient 4s linear infinite;
}
'''

# ══════════════════════════════════════════════════════════════════════════
def step1(dry):
    h("STEP 1: LaneEmojiButton.tsx — rewrite")
    if dry:
        print(f"  → dry-run: rewrite ({len(COMPONENT)} B)")
        return True
    b = backup(ADMIN_COMP) if ADMIN_COMP.exists() else None
    ADMIN_COMP.parent.mkdir(parents=True, exist_ok=True)
    ADMIN_COMP.write_text(COMPONENT)
    print(f"  ✓ written ({len(COMPONENT)} B, backup: {b.name if b else 'none'})")
    return True

def step2(dry):
    h("STEP 2: tv-extra.css — add pill background")
    if not TV_CSS.exists():
        if dry: print("  → dry-run: create tv-extra.css"); return True
        TV_CSS.write_text(CSS_APPEND); print(f"  ✓ created"); return True
    c = TV_CSS.read_text()
    if "v5.1 — TV text/sticker" in c:
        print("  · already appended"); return True
    if dry:
        print("  → dry-run: append pill CSS (~30 lines)"); return True
    backup(TV_CSS)
    TV_CSS.write_text(c + CSS_APPEND)
    print(f"  ✓ appended to tv-extra.css")
    return True

def step3(dry):
    h("STEP 3: TvPanel.tsx — use tv-msg-text for kind=text")
    if not TV_PANEL.exists(): print("  ✗ not found"); return False
    c = TV_PANEL.read_text()

    # Look for the text render block
    old = 'className="font-black uppercase tracking-tighter text-center text-white"'
    if old not in c:
        if 'className="tv-msg-text"' in c:
            print("  · already using tv-msg-text"); return True
        print("  ⚠ 'font-black uppercase...' className not found")
        # diagnostic
        for i, ln in enumerate(c.splitlines(), 1):
            if "tvMsg.kind" in ln and "text" in ln:
                print(f"    L{i}: {ln.strip()[:100]}")
        return False

    if dry:
        print("  → dry-run: replace className → tv-msg-text"); return True
    backup(TV_PANEL)
    TV_PANEL.write_text(c.replace(old, 'className="tv-msg-text"', 1))
    print("  ✓ className replaced")
    return True

def step4_build_restart(dry):
    if dry: return True
    h("STEP 4: build + restart")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT, capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print("  ✗ BUILD FAILED")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() or "TS" in ln or "Cannot" in ln:
                print(f"    {ln.strip()[:150]}")
        print("\n  → rollback all:")
        print(f"    cp {BDIR}/LaneEmojiButton.tsx.bak.* {ADMIN_COMP}")
        print(f"    cp {BDIR}/TvPanel.tsx.bak.* {TV_PANEL}")
        print(f"    cp {BDIR}/tv-extra.css.bak.* {TV_CSS}")
        return False
    for ln in (r.stdout + r.stderr).splitlines():
        if "index-" in ln and ".js" in ln: print(f"  {ln.strip()}")
    print("  ✓ build OK")

    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"], capture_output=True, text=True)
    if r.returncode != 0:
        print("  ⚠ restart manually")
    else:
        import time; time.sleep(2); print("  ✓ restarted")
    return True

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply

    h(f"UPGRADE EMOJI v3 ({'DRY-RUN' if dry else 'APPLY'})")
    ok = all([step1(dry), step2(dry), step3(dry)])
    if ok: step4_build_restart(dry)

    h("ГОТОВО" if ok else "FAILED")
    if ok and not dry:
        print("  → Ctrl+Shift+R в админке")
        print("  → Панель дорожек → карточка → 😀")
        print("  → 3 таба, 6 категорий emoji, 30 стикеров, свой текст, slider 1-30с, preview")

if __name__ == "__main__":
    sys.exit(main())
