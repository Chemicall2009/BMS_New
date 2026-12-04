#!/usr/bin/env python3
"""upgrade_emoji_v4.py — modern UI + event animations."""
import argparse, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "emoji_v4_backups"
BDIR.mkdir(parents=True, exist_ok=True)

ADMIN_COMP = ROOT / "src/modules/Admin/LaneEmojiButton.tsx"
TV_CSS     = ROOT / "src/tv-extra.css"
TV_PANEL   = ROOT / "src/modules/TvPanel/TvPanel.tsx"

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ══════════════════════════════════════════════════════════════════════════
# 1. Modern component
# ══════════════════════════════════════════════════════════════════════════
COMPONENT = r'''import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const EMOJI_CATEGORIES: { name: string; icon: string; items: string[] }[] = [
  { name: "Праздник", icon: "🎉",
    items: ["🎉","🎊","🎈","🎁","🎆","🎇","✨","🌟","🪩","🥳","🎀","🌈","🎂","🎪"] },
  { name: "Победа", icon: "🏆",
    items: ["🏆","🥇","💯","⭐","🏅","👑","💎","🎯","🥈","🥉","🔥","⚡","💥","🚀"] },
  { name: "Реакции", icon: "😎",
    items: ["😎","🤩","😱","😂","🤪","🥰","🙌","👏","💪","🤝","👌","🤞","🫡","🤯"] },
  { name: "Спорт", icon: "🎳",
    items: ["🎳","⚽","🏀","🎾","🏐","🥊","🎿","🏓","🏸","⛳","🏈","🎮","🎸","🦾"] },
  { name: "Еда", icon: "🍕",
    items: ["🍕","🍔","🍟","🥤","🍺","🍿","🍩","🍰","🍦","🍹","🥂","🍷","🍫","🥃"] },
  { name: "Природа", icon: "🌿",
    items: ["🌿","🍀","🌸","🌺","🌻","🌹","🍁","⭐","🌈","☀️","🌙","❄️","☄️","🌊"] },
  { name: "Внимание", icon: "⚠️",
    items: ["⚠️","🚫","❌","❗","🚨","💢","😤","🤮","💀","☠️","🔞","🚷","⚔️","🥶"] },
  { name: "Символы", icon: "💯",
    items: ["💯","💖","💔","💫","♾️","🔱","⚜️","🎖️","🛡️","⚡","❇️","♻️","🔮","🎰"] },
];

const STICKERS: { emoji: string; label: string; bg: string }[] = [
  { emoji: "🏆", label: "WINNER",   bg: "from-amber-500 to-yellow-600"   },
  { emoji: "🔥", label: "ON FIRE",  bg: "from-red-600 to-orange-600"     },
  { emoji: "💯", label: "PERFECT",  bg: "from-emerald-600 to-teal-600"   },
  { emoji: "🎯", label: "BULLSEYE", bg: "from-rose-600 to-pink-600"      },
  { emoji: "👑", label: "KING",     bg: "from-yellow-500 to-amber-600"   },
  { emoji: "💎", label: "LEGEND",   bg: "from-cyan-500 to-blue-600"      },
  { emoji: "⚡", label: "SPEED",    bg: "from-yellow-400 to-orange-500"  },
  { emoji: "🚀", label: "GO!",      bg: "from-indigo-600 to-purple-600"  },
  { emoji: "🥳", label: "PARTY",    bg: "from-fuchsia-600 to-pink-600"   },
  { emoji: "❤️", label: "LOVE",     bg: "from-red-500 to-pink-600"       },
  { emoji: "🍀", label: "LUCKY",    bg: "from-green-600 to-emerald-600"  },
  { emoji: "🎊", label: "YAY!",     bg: "from-violet-600 to-purple-600"  },
  { emoji: "🎳", label: "BOWLING",  bg: "from-blue-600 to-indigo-600"    },
  { emoji: "🥇", label: "GOLD",     bg: "from-amber-400 to-orange-500"   },
  { emoji: "💪", label: "STRONG",   bg: "from-lime-600 to-green-600"     },
  { emoji: "🌟", label: "SHINE",    bg: "from-yellow-400 to-pink-500"    },
  { emoji: "☄️", label: "COMET",    bg: "from-orange-600 to-red-600"     },
  { emoji: "🙌", label: "BRAVO!",   bg: "from-violet-500 to-fuchsia-600" },
  { emoji: "👏", label: "CLAP!",    bg: "from-sky-500 to-cyan-600"       },
  { emoji: "🎸", label: "ROCK!",    bg: "from-slate-700 to-zinc-800"     },
  { emoji: "🏁", label: "FINISH",   bg: "from-zinc-600 to-slate-700"     },
  { emoji: "🪩", label: "DISCO",    bg: "from-purple-600 to-pink-600"    },
  { emoji: "🥂", label: "CHEERS",   bg: "from-amber-500 to-rose-500"     },
  { emoji: "🎆", label: "FIREWORK", bg: "from-pink-600 to-rose-600"      },
  { emoji: "💥", label: "BOOM!",    bg: "from-red-600 to-orange-700"     },
  { emoji: "💖", label: "LOVE IT",  bg: "from-pink-500 to-rose-500"      },
  { emoji: "🥊", label: "FIGHT",    bg: "from-red-700 to-rose-700"       },
  { emoji: "🎪", label: "SHOW",     bg: "from-fuchsia-600 to-violet-600" },
  { emoji: "🎰", label: "JACKPOT",  bg: "from-amber-500 to-red-600"      },
  { emoji: "🛡️", label: "SHIELD",   bg: "from-blue-700 to-cyan-700"      },
  { emoji: "⚜️", label: "ELITE",    bg: "from-yellow-600 to-amber-700"   },
  { emoji: "🔮", label: "MAGIC",    bg: "from-indigo-600 to-violet-600"  },
  { emoji: "🎖️", label: "HONOR",    bg: "from-emerald-600 to-green-700"  },
  { emoji: "⛳", label: "HOLE 1",   bg: "from-green-500 to-emerald-600"  },
  { emoji: "🎮", label: "GAME",     bg: "from-slate-600 to-indigo-700"   },
  { emoji: "🚨", label: "ALERT",    bg: "from-red-600 to-rose-700"       },
];

const TEXT_PRESETS = [
  { text: "СТРАЙК!", icon: "🎳" },
  { text: "СПЭР!", icon: "🎯" },
  { text: "МОЛОДЕЦ!", icon: "👏" },
  { text: "ИГРА НАЧАЛАСЬ", icon: "🎬" },
  { text: "СКОРО ЗАКРЫТИЕ", icon: "⏰" },
  { text: "СПАСИБО!", icon: "🙏" },
  { text: "ДОБРО ПОЖАЛОВАТЬ", icon: "👋" },
  { text: "ПОБЕДА!", icon: "🏆" },
  { text: "КРАСАВА!", icon: "💯" },
  { text: "НЕ СДАВАЙСЯ!", icon: "💪" },
];

const STYLES = ["celebration", "fun", "warning", "default"] as const;
type Style = typeof STYLES[number];

const STYLE_META: Record<Style, { icon: string; label: string; color: string }> = {
  celebration: { icon: "🎉", label: "Праздник", color: "from-amber-500 to-yellow-600" },
  fun:         { icon: "🪩", label: "Весело",   color: "from-fuchsia-600 to-pink-600" },
  warning:     { icon: "⚠️", label: "Внимание", color: "from-rose-600 to-red-600" },
  default:     { icon: "✨", label: "Нейтрально", color: "from-slate-600 to-zinc-700" },
};

const DURATIONS = [2000, 3000, 5000, 8000, 12000, 20000];

type Tab = "emoji" | "sticker" | "text";

export const LaneEmojiButton: React.FC<{ laneId: number }> = ({ laneId }) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("emoji");
  const [sending, setSending] = useState(false);
  const [style, setStyle] = useState<Style>("celebration");
  const [duration, setDuration] = useState(5000);
  const [customText, setCustomText] = useState("");
  const [msg, setMsg] = useState("");
  const [preview, setPreview] = useState<{ kind: "emoji" | "text"; content: string; style: Style } | null>(null);
  const [activeCat, setActiveCat] = useState(0);

  useEffect(() => { if (!open) setPreview(null); }, [open]);

  const send = async (kind: "emoji" | "text", content: string) => {
    if (!content.trim()) return;
    setSending(true); setMsg("");
    try {
      const r = await fetch("/api/system/tv/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lane_id: laneId, kind, content: content.trim(), duration_ms: duration, style }),
      });
      const j = await r.json();
      if (j.ok) { setMsg(`✓ ${content}`); setTimeout(() => setMsg(""), 1500); }
      else setMsg(`✗ ${j.detail || "error"}`);
    } catch (e: any) { setMsg(`✗ ${e.message}`); }
    finally { setSending(false); }
  };

  const sendEmoji   = (e: string) => { setPreview({ kind: "emoji", content: e, style }); send("emoji", e); };
  const sendSticker = (s: typeof STICKERS[0]) => {
    const c = `${s.emoji} ${s.label}`;
    setPreview({ kind: "text", content: c, style });
    send("text", c);
  };
  const sendText = (t: string) => {
    if (!t.trim()) return;
    setPreview({ kind: "text", content: t, style });
    send("text", t);
    setCustomText("");
  };

  return (
    <>
      <button
        onClick={(e) => { e.stopPropagation(); e.preventDefault(); setOpen(true); }}
        className="absolute top-3 right-3 z-30 size-10 rounded-full bg-gradient-to-br from-violet-600 via-fuchsia-600 to-pink-600 hover:from-violet-500 hover:via-fuchsia-500 hover:to-pink-500 text-white shadow-lg shadow-fuchsia-500/40 flex items-center justify-center text-lg transition-all hover:scale-110 active:scale-95 ring-2 ring-white/20"
        title="Эмодзи / стикер / текст на TV"
      >😀</button>

      {open && createPortal(
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg animate-[fadeIn_0.2s]"
             onClick={() => setOpen(false)}>
          <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl overflow-hidden"
               onClick={(e) => e.stopPropagation()}>

            {/* Gradient border wrapper */}
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 rounded-3xl p-[1px]">
              <div className="w-full h-full bg-slate-950 rounded-3xl" />
            </div>

            <div className="relative flex flex-col h-full max-h-[92vh]">
              {/* Header */}
              <div className="flex items-center justify-between px-6 pt-5 pb-3">
                <div>
                  <h3 className="text-white font-black text-2xl tracking-tight">ЭМОДЗИ НА TV</h3>
                  <p className="text-fuchsia-400 font-mono text-xs mt-0.5 uppercase tracking-wider">
                    Дорожка {laneId} • {STYLE_META[style].label}
                  </p>
                </div>
                <button onClick={() => setOpen(false)}
                  className="size-10 rounded-full bg-white/5 hover:bg-white/10 text-white flex items-center justify-center text-lg transition">
                  ✕
                </button>
              </div>

              {/* Tabs */}
              <div className="px-4 pb-3">
                <div className="grid grid-cols-3 gap-1 bg-white/5 p-1 rounded-2xl">
                  {([
                    { id: "emoji" as Tab,   icon: "😀", label: "Эмодзи" },
                    { id: "sticker" as Tab, icon: "🏆", label: "Стикеры" },
                    { id: "text" as Tab,    icon: "✍️", label: "Текст" },
                  ]).map(({ id, icon, label }) => (
                    <button key={id} onClick={() => setTab(id)}
                      className={`py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                        tab === id
                          ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-fuchsia-500/30"
                          : "text-slate-400 hover:text-white hover:bg-white/5"
                      }`}>
                      <span className="text-base">{icon}</span>{label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto px-4 pb-2">

                {/* EMOJI — category pills + grid */}
                {tab === "emoji" && (
                  <div className="space-y-3">
                    <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin">
                      {EMOJI_CATEGORIES.map((c, i) => (
                        <button key={c.name} onClick={() => setActiveCat(i)}
                          className={`shrink-0 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition flex items-center gap-1 ${
                            activeCat === i
                              ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white"
                              : "bg-white/5 text-slate-400 hover:text-white hover:bg-white/10"
                          }`}>
                          <span>{c.icon}</span>{c.name}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1.5">
                      {EMOJI_CATEGORIES[activeCat].items.map(e => (
                        <button key={e} onClick={() => sendEmoji(e)} disabled={sending}
                          className="aspect-square text-3xl rounded-2xl bg-white/[0.03] hover:bg-gradient-to-br hover:from-violet-600/40 hover:to-fuchsia-600/40 active:scale-90 disabled:opacity-30 transition-all flex items-center justify-center ring-1 ring-white/5 hover:ring-violet-500/40">
                          {e}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* STICKERS — modern cards */}
                {tab === "sticker" && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {STICKERS.map((s, i) => (
                      <button key={i} onClick={() => sendSticker(s)} disabled={sending}
                        className={`group relative aspect-[4/3] rounded-2xl overflow-hidden bg-gradient-to-br ${s.bg} p-[1.5px] active:scale-95 disabled:opacity-30 transition-transform`}>
                        <div className="w-full h-full rounded-[14px] bg-slate-950 flex flex-col items-center justify-center gap-1 p-2 group-hover:bg-slate-900/80 transition">
                          <span className="text-4xl group-hover:scale-125 group-hover:rotate-12 transition-transform duration-300">{s.emoji}</span>
                          <span className="text-[9px] font-black uppercase tracking-widest text-white/80 group-hover:text-white transition-colors text-center leading-tight">{s.label}</span>
                        </div>
                        {/* Shine overlay */}
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-transparent via-white/0 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                      </button>
                    ))}
                  </div>
                )}

                {/* TEXT — presets + custom */}
                {tab === "text" && (
                  <div className="space-y-3 py-1">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 px-1">Быстрые надписи</label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {TEXT_PRESETS.map((p, i) => (
                          <button key={i} onClick={() => sendText(p.text)} disabled={sending}
                            className="py-3 px-4 rounded-xl bg-white/5 hover:bg-gradient-to-r hover:from-violet-600/30 hover:to-fuchsia-600/30 text-left text-white font-bold text-sm flex items-center gap-2 ring-1 ring-white/5 hover:ring-violet-500/40 transition-all active:scale-[0.98]">
                            <span className="text-xl">{p.icon}</span>
                            <span className="truncate">{p.text}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 px-1">Свой текст</label>
                      <div className="flex gap-2">
                        <input type="text" value={customText}
                          onChange={(e) => setCustomText(e.target.value.slice(0, 40))}
                          onKeyDown={(e) => e.key === "Enter" && sendText(customText)}
                          placeholder="СТРАЙК! / Молодец! / ..." maxLength={40}
                          className="flex-1 bg-slate-900 border border-violet-500/30 rounded-xl px-4 py-3 text-white font-bold text-base focus:border-violet-500 focus:outline-none ring-1 ring-white/5" />
                        <button onClick={() => sendText(customText)} disabled={sending || !customText.trim()}
                          className="px-6 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-black uppercase text-xs disabled:opacity-30 transition">
                          →
                        </button>
                      </div>
                      <div className="text-[10px] text-slate-600 text-right mt-1">{customText.length}/40</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Style + Duration */}
              <div className="px-4 pt-3 pb-2 border-t border-white/5 space-y-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5 px-1">Стиль анимации</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {STYLES.map(s => {
                      const m = STYLE_META[s];
                      return (
                        <button key={s} onClick={() => setStyle(s)}
                          className={`relative py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex flex-col items-center gap-1 ${
                            style === s
                              ? `bg-gradient-to-r ${m.color} text-white shadow-lg`
                              : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                          }`}>
                          <span className="text-base">{m.icon}</span>
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5 px-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Время показа</label>
                    <span className="text-fuchsia-400 font-mono text-xs font-bold">{(duration/1000).toFixed(1)} сек</span>
                  </div>
                  <div className="grid grid-cols-6 gap-1">
                    {DURATIONS.map(d => (
                      <button key={d} onClick={() => setDuration(d)}
                        className={`py-1.5 rounded-lg text-[10px] font-black transition ${
                          duration === d
                            ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white"
                            : "bg-white/5 text-slate-400 hover:text-white hover:bg-white/10"
                        }`}>
                        {d/1000}с
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Preview + footer */}
              <div className="px-4 pb-4">
                {preview && (
                  <div className="bg-black/60 border border-violet-500/30 rounded-2xl p-3 mb-2 flex items-center gap-3">
                    <div className="text-[9px] font-black uppercase tracking-widest text-slate-500 shrink-0">PREVIEW</div>
                    <div className="flex-1 flex items-center justify-center min-h-[44px]">
                      <div className={`${preview.kind === "text" ? "tv-msg-text" : ""} tv-msg-${preview.style}`}
                           style={{ fontSize: preview.kind === "text" ? "24px" : "36px", lineHeight: 1 }}>
                        {preview.content}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <div className="flex-1 text-sm font-bold text-fuchsia-300 min-h-[20px]">{msg}</div>
                  <button onClick={() => setOpen(false)}
                    className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold uppercase text-xs transition">
                    Закрыть
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
'''

# ══════════════════════════════════════════════════════════════════════════
# 2. 12 new animations for events
# ══════════════════════════════════════════════════════════════════════════
CSS_ADD = '''

/* ═══════════════════════════════════════════════════════════════════════════
   v6 — Modern event animations
   ═══════════════════════════════════════════════════════════════════════════ */

/* ─── Particles (confetti rain, sparkles, embers) ─────────────────── */
@keyframes v6ParticleFall {
  0%   { transform: translate3d(0, -20vh, 0) rotate(0deg); opacity: 0; }
  10%  { opacity: 1; }
  90%  { opacity: 1; }
  100% { transform: translate3d(var(--drift, 30px), 120vh, 0) rotate(720deg); opacity: 0; }
}
.v6-particle {
  position: fixed;
  top: 0;
  width: 12px;
  height: 20px;
  border-radius: 3px;
  animation: v6ParticleFall 3.2s linear infinite;
  will-change: transform, opacity;
  pointer-events: none;
}

/* ─── Radial shockwave ─────────────────────────────────────────────── */
@keyframes v6Shockwave {
  0%   { transform: translate(-50%, -50%) scale(0.2); opacity: 1; }
  100% { transform: translate(-50%, -50%) scale(2.8); opacity: 0; }
}
.v6-shockwave {
  position: fixed;
  left: 50%;
  top: 50%;
  width: 60vmin;
  height: 60vmin;
  border-radius: 50%;
  border: 6px solid;
  animation: v6Shockwave 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  pointer-events: none;
}

/* ─── Glow pulse (behind emoji/text) ──────────────────────────────── */
@keyframes v6GlowPulse {
  0%, 100% { transform: scale(0.9); opacity: 0.4; }
  50%      { transform: scale(1.25); opacity: 0.9; }
}
.v6-glow-pulse {
  position: fixed;
  left: 50%;
  top: 50%;
  width: 70vmin;
  height: 70vmin;
  border-radius: 50%;
  background: radial-gradient(circle, currentColor 0%, transparent 65%);
  animation: v6GlowPulse 2s ease-in-out infinite;
  pointer-events: none;
  filter: blur(40px);
}

/* ─── Starburst rays ──────────────────────────────────────────────── */
@keyframes v6RayRotate {
  0%   { transform: translate(-50%, -50%) rotate(0deg) scale(1); }
  100% { transform: translate(-50%, -50%) rotate(180deg) scale(1.5); opacity: 0; }
}
.v6-rays {
  position: fixed;
  left: 50%;
  top: 50%;
  width: 80vmin;
  height: 80vmin;
  animation: v6RayRotate 1.5s ease-out forwards;
  pointer-events: none;
}

/* ─── Text bounce-in ──────────────────────────────────────────────── */
@keyframes v6BounceIn {
  0%   { transform: scale(0) rotate(-10deg); opacity: 0; }
  50%  { transform: scale(1.15) rotate(3deg); opacity: 1; }
  70%  { transform: scale(0.92) rotate(-1deg); }
  100% { transform: scale(1) rotate(0); opacity: 1; }
}
.v6-bounce-in {
  animation: v6BounceIn 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

/* ─── Slide in from bottom ────────────────────────────────────────── */
@keyframes v6SlideUp {
  0%   { transform: translateY(60vh); opacity: 0; }
  100% { transform: translateY(0); opacity: 1; }
}
.v6-slide-up {
  animation: v6SlideUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

/* ─── Rainbow flicker (party) ─────────────────────────────────────── */
@keyframes v6RainbowFlicker {
  0%, 100% { filter: hue-rotate(0deg) brightness(1.2); }
  25%      { filter: hue-rotate(90deg) brightness(1.4); }
  50%      { filter: hue-rotate(180deg) brightness(1.2); }
  75%      { filter: hue-rotate(270deg) brightness(1.4); }
}
.v6-rainbow {
  animation: v6RainbowFlicker 1.5s ease-in-out infinite;
}

/* ─── Light beams (spotlight) ─────────────────────────────────────── */
@keyframes v6Beams {
  0%   { opacity: 0; transform: scaleY(0); }
  40%  { opacity: 1; transform: scaleY(1); }
  100% { opacity: 0; transform: scaleY(1.1); }
}
.v6-beams {
  position: fixed;
  inset: 0;
  background:
    linear-gradient(105deg, transparent 30%, currentColor 32%, transparent 34%),
    linear-gradient(75deg,  transparent 30%, currentColor 32%, transparent 34%),
    linear-gradient(45deg,  transparent 30%, currentColor 32%, transparent 34%);
  opacity: 0;
  animation: v6Beams 1.4s ease-out;
  pointer-events: none;
  mix-blend-mode: screen;
}

/* ─── Flash (camera flash on strike) ──────────────────────────────── */
@keyframes v6Flash {
  0%   { opacity: 0; }
  10%  { opacity: 0.9; }
  100% { opacity: 0; }
}
.v6-flash {
  position: fixed;
  inset: 0;
  background: white;
  animation: v6Flash 0.4s ease-out forwards;
  pointer-events: none;
}

/* ─── Shake (foul / gutter) ──────────────────────────────────────── */
@keyframes v6Shake {
  0%, 100% { transform: translate(0, 0); }
  15%      { transform: translate(-12px, -4px); }
  30%      { transform: translate(10px, 3px); }
  45%      { transform: translate(-8px, -2px); }
  60%      { transform: translate(8px, 2px); }
  75%      { transform: translate(-4px, -1px); }
}
.v6-shake {
  animation: v6Shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) forwards;
}

/* ─── Floating hearts (love / fun) ───────────────────────────────── */
@keyframes v6HeartFloat {
  0%   { transform: translate(0, 0) scale(0.5); opacity: 0; }
  20%  { opacity: 1; }
  100% { transform: translate(var(--hx, 40px), -90vh) scale(1.2); opacity: 0; }
}
.v6-heart {
  position: fixed;
  bottom: 0;
  font-size: 36px;
  animation: v6HeartFloat 2.8s ease-out infinite;
  pointer-events: none;
}

/* ─── Zoom pulse for emoji ───────────────────────────────────────── */
@keyframes v6ZoomPulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.15); }
}
.v6-zoom-pulse {
  animation: v6ZoomPulse 1.2s ease-in-out infinite;
}

/* ─── Particle colors via CSS var ────────────────────────────────── */
.v6-particle-rain   { background: linear-gradient(180deg, #fbbf24, #f59e0b); }
.v6-particle-spark  { background: #a855f7; }
.v6-particle-ember  { background: linear-gradient(180deg, #f97316, #dc2626); }
.v6-particle-confetti {
  width: 10px;
  height: 14px;
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
  border-radius: 2px;
}
'''

# ══════════════════════════════════════════════════════════════════════════
# 3. Event FX hook + render
# ══════════════════════════════════════════════════════════════════════════
EVENT_FX_HOOK = '''
  // v6: event-based FX layer — confetti, shockwave, particles, etc.
  const [eventFx, setEventFx] = React.useState<{ type: string; key: string } | null>(null);
  const eventFxKeyRef = React.useRef<string>("");

  React.useEffect(() => {
    const eb = (lane as any)?.event_banner;
    if (!eb || !eb.triggered_at) return;
    const key = `${eb.type}-${eb.triggered_at}`;
    if (key === eventFxKeyRef.current) return;
    eventFxKeyRef.current = key;
    setEventFx({ type: eb.type, key });
    const t = setTimeout(() => setEventFx(null), 3500);
    return () => clearTimeout(t);
  }, [(lane as any)?.event_banner?.triggered_at]);

  // FX type → animation variant
  const fxFor = (type: string): string => {
    switch (type) {
      case "STRIKE":    return "confetti-shockwave";
      case "SPARE":     return "sparkles";
      case "DOUBLE":    return "confetti-rays";
      case "TRIPLE":    return "embers-bounce";
      case "TURKEY":    return "confetti-rainbow";
      case "QUAD":      return "beams-flash";
      case "FIVE_PLUS": return "confetti-beams";
      case "PERFECT":   return "everything";
      case "FOUL":      return "shake-red";
      case "GUTTER":    return "shake-gray";
      case "SPLIT":     return "sparkles-purple";
      case "MISS":      return "fade";
      default:          return "";
    }
  };
'''

EVENT_FX_RENDER = '''
      {/* v6: Event FX layer */}
      {eventFx && (() => {
        const variant = fxFor(eventFx.type);
        const hasConfetti = variant.includes("confetti") || variant === "everything";
        const hasShock    = variant.includes("shockwave") || variant === "everything";
        const hasSparkles = variant.includes("sparkles");
        const hasEmbers   = variant.includes("embers");
        const hasFlash    = variant.includes("flash") || variant === "everything";
        const hasBeams    = variant.includes("beams");
        const isShake     = variant.includes("shake");
        const isRainbow   = variant.includes("rainbow");
        const colorMap: Record<string, string> = {
          STRIKE: "#fbbf24", SPARE: "#38bdf8", TURKEY: "#fb923c",
          DOUBLE: "#fbbf24", TRIPLE: "#fb923c", QUAD: "#ef4444",
          FIVE_PLUS: "#fbbf24", PERFECT: "#fef08a", FOUL: "#f43f5e",
          GUTTER: "#94a3b8", SPLIT: "#a855f7", MISS: "#64748b",
        };
        const color = colorMap[eventFx.type] || "#ffffff";
        const confettiItems = Array.from({ length: 32 });
        return (
          <div className="fixed inset-0 z-[190] pointer-events-none overflow-hidden" style={{ color }}>
            {hasFlash && <div className="v6-flash" />}
            {hasBeams && <div className="v6-beams" />}
            {hasConfetti && confettiItems.map((_, i) => (
              <div key={`c${i}`}
                className={`v6-particle ${i % 3 === 0 ? "v6-particle-confetti" : i % 3 === 1 ? "v6-particle-rain" : "v6-particle-spark"}`}
                style={{
                  left: `${(i * 3.1) % 100}%`,
                  animationDelay: `${(i * 0.045) % 1.2}s`,
                  animationDuration: `${2.4 + (i % 5) * 0.4}s`,
                  "--drift": `${(i % 2 === 0 ? 1 : -1) * (20 + i * 2)}px`,
                } as React.CSSProperties} />
            ))}
            {hasSparkles && Array.from({ length: 16 }).map((_, i) => (
              <div key={`s${i}`} className="v6-particle v6-particle-spark"
                style={{
                  left: `${Math.random() * 100}%`,
                  width: 8, height: 8, borderRadius: "50%",
                  animationDelay: `${Math.random()}s`,
                  animationDuration: `${2 + Math.random() * 1.5}s`,
                  background: color,
                } as React.CSSProperties} />
            ))}
            {hasEmbers && Array.from({ length: 20 }).map((_, i) => (
              <div key={`e${i}`} className="v6-particle v6-particle-ember"
                style={{
                  left: `${(i * 5) % 100}%`,
                  width: 6, height: 10, borderRadius: "50%",
                  animationDelay: `${(i * 0.06) % 1}s`,
                  animationDuration: `${1.8 + (i % 3) * 0.5}s`,
                  filter: "blur(0.5px)",
                } as React.CSSProperties} />
            ))}
            {hasShock && (
              <>
                <div className="v6-shockwave" style={{ borderColor: color, animationDelay: "0s" }} />
                <div className="v6-shockwave" style={{ borderColor: color, animationDelay: "0.2s" }} />
                <div className="v6-shockwave" style={{ borderColor: color, animationDelay: "0.4s" }} />
              </>
            )}
            {isShake && <div className={`fixed inset-0 ${eventFx.type === "FOUL" ? "v6-shake" : ""}`} style={{ background: `${color}10` }} />}
            {isRainbow && <div className="v6-glow-pulse v6-rainbow" style={{ color }} />}
          </div>
        );
      })()}
'''

# ══════════════════════════════════════════════════════════════════════════
def step1(dry):
    h("STEP 1: LaneEmojiButton.tsx — modern rewrite")
    if dry: print(f"  → dry-run: rewrite ({len(COMPONENT)} B)"); return True
    b = backup(ADMIN_COMP) if ADMIN_COMP.exists() else None
    ADMIN_COMP.parent.mkdir(parents=True, exist_ok=True)
    ADMIN_COMP.write_text(COMPONENT)
    print(f"  ✓ written ({len(COMPONENT)} B, backup: {b.name if b else 'none'})")
    return True

def step2(dry):
    h("STEP 2: tv-extra.css — 12 event animations")
    if not TV_CSS.exists():
        if dry: print("  → dry-run: create"); return True
        TV_CSS.write_text(CSS_ADD); print("  ✓ created"); return True
    c = TV_CSS.read_text()
    if "v6 — Modern event animations" in c:
        print("  · already present"); return True
    if dry: print(f"  → dry-run: append {len(CSS_ADD)} B"); return True
    backup(TV_CSS)
    TV_CSS.write_text(c + CSS_ADD)
    print(f"  ✓ appended ({len(CSS_ADD)} B)")
    return True

def step3(dry):
    h("STEP 3: TvPanel.tsx — event FX hook + render")
    if not TV_PANEL.exists(): print("  ✗ not found"); return False
    c = TV_PANEL.read_text()
    if "v6: Event FX layer" in c:
        print("  · already present"); return True

    # Inject hook after `export const TvPanel = ({ lane, settings }: ...) => {`
    import re
    # v4.1: correct regex — matches multi-line signature with ({...}: {...}) => {
    m = re.search(r'(export const TvPanel\s*=\s*\([^)]*\)\s*=>\s*\{)', c)
    if not m:
        print("  ✗ TvPanel signature not found")
        # Diagnostic
        for i, ln in enumerate(c.splitlines(), 1):
            if "TvPanel" in ln and "export" in ln:
                print(f"    L{i}: {ln.strip()[:120]}")
        return False

    # Inject hook after the first useState block (find "const [postGameSecondsLeft" or similar)
    # Simplest: insert right after signature
    c2 = c[:m.end()] + EVENT_FX_HOOK + c[m.end():]

    # Inject render before the closing `</div>` of root
    # Find last `</div>` before `);` at end
    # Look for `      </main>` or similar — use marker `{/* Header */}`
    # Better: inject BEFORE the main return's first <div> — but that's tricky
    # Use anchor: first occurrence of `{/* ==== v4: TV_MESSAGE overlay ==== */}`
    # v4.1: try multiple anchors for render injection
    injected = False
    for anchor in [
        "{/* ==== v4: TV_MESSAGE overlay ==== */}",
        "{/* v4: TV_MESSAGE overlay */}",
        "{tvMsg && (",
        "{postGameVisible &&",
    ]:
        if anchor in c2:
            c2 = c2.replace(anchor, EVENT_FX_RENDER + "\n" + anchor, 1)
            print(f"  · injected before anchor: {anchor[:50]}")
            injected = True
            break
    if not injected:
        print("  ✗ no suitable anchor for render injection")
        # Diagnostic
        for i, ln in enumerate(c2.splitlines(), 1):
            if "tvMsg" in ln or "postGameVisible" in ln:
                print(f"    L{i}: {ln.strip()[:100]}")
        return False

    if c2.count("{") != c2.count("}"):
        print(f"  ✗ braces unbalanced after inject: {{={c2.count('{')} }}={c2.count('}')}")
        return False

    if dry: print("  → dry-run: hook + render injected"); return True
    backup(TV_PANEL)
    TV_PANEL.write_text(c2)
    print("  ✓ hook + render injected")
    return True

def step4_build(dry):
    if dry: return True
    h("STEP 4: build + restart")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT, capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print("  ✗ BUILD FAILED:")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() or "TS" in ln or "Transform" in ln:
                print(f"    {ln.strip()[:150]}")
        print("\n  → откат всего:")
        print(f"    cp {BDIR}/*.bak.* src/")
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
    h(f"UPGRADE EMOJI v4 ({'DRY-RUN' if dry else 'APPLY'})")
    ok = all([step1(dry), step2(dry), step3(dry)])
    if ok: ok = step4_build(dry)
    h("ГОТОВО" if ok else "FAILED")
    if ok and not dry:
        print("  → Ctrl+Shift+R")
        print("  → Карточка дорожки → 😀")
        print("  → 3 таба (72 emoji / 36 sticker / text presets)")
        print("  → 4 стиля, 6 durations, preview")
        print("  → На TV: confetti/shockwave/embers/beams/flash/rainbow на STRIKE, SPARE, FOUL, TURKEY и т.д.")
    return 0 if ok else 1

if __name__ == "__main__":
    sys.exit(main())
