import React, { useState, useEffect, useRef } from "react";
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

const send = async (kind: "emoji" | "text", content: string) => {
    if (!content.trim() || sending) return;
    setSending(true);
    setMsg("");
    const ac = new AbortController();
    const to = setTimeout(() => ac.abort(), 5000);
    try {
      const r = await fetch("/api/system/tv/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lane_id: laneId,
          kind,
          content: content.trim(),
          duration_ms: duration,
          style,
        }),
        signal: ac.signal,
      });
      if (r.ok) {
        setMsg(`✓ ${content}`);
        setTimeout(() => setMsg((m) => (m.startsWith("✓") ? "" : m)), 2000);
      } else {
        const j = await r.json().catch(() => ({}));
        const detail = j?.detail || j?.message || `HTTP ${r.status}`;
        setMsg(`✗ ${detail}`);
        setTimeout(() => setMsg((m) => (m.startsWith("✗") ? "" : m)), 4000);
      }
    } catch (e: any) {
      const detail = e?.name === "AbortError" ? "таймаут 5с" : (e?.message || "сеть");
      setMsg(`✗ ${detail}`);
      setTimeout(() => setMsg((m) => (m.startsWith("✗") ? "" : m)), 4000);
    } finally {
      clearTimeout(to);
      setSending(false);
    }
  };

  const sendEmoji   = (e: string) => { send("emoji", e); };
  const sendSticker = (s: typeof STICKERS[0]) => {
    const c = `${s.emoji} ${s.label}`;
    send("text", c);
  };
  const sendText = (t: string) => {
    if (!t.trim()) return;
    send("text", t);
    setCustomText("");
  };

  return (
    <>
      <button
        onClick={(e) => { e.stopPropagation(); e.preventDefault(); setOpen(true); }}
        className="size-8 rounded-full bg-slate-900 hover:bg-slate-800 text-white shadow-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 shrink-0"
        title="Реакции — эмодзи, стикеры и текст на ТВ"
      >
        <span className="material-symbols-outlined text-base">mood</span>
        Реакции
      </button>

      {open && createPortal(
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg animate-[fadeIn_0.2s]"
             onClick={() => { if (!sending && !msg.startsWith("✗")) setOpen(false); }}>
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

              {msg && (
                    <div className={`mx-4 mb-2 px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 ${
                      msg.startsWith("✗")
                        ? "bg-rose-500/15 text-rose-300 border border-rose-500/40"
                        : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40"
                    }`}>
                      <span className="text-base">{msg.startsWith("✗") ? "⚠" : "✓"}</span>
                      <span className="truncate">{msg.replace(/^[✓✗]\s*/, "")}</span>
                    </div>
                  )}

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
