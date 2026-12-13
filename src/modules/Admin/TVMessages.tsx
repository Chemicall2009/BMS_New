import React, { useEffect, useState } from "react";

const API = "/api/system";

const EMOJI_PRESETS = [
  // Celebration
  "🎉", "🎊", "🏆", "🥇", "🥳", "✨", "🎈", "🎁", "🎆", "🌟",
  // Reactions
  "👏", "💪", "🔥", "❤️", "👍", "🤩", "😎", "🙌", "💯", "👑",
  // Bowling
  "🎳", "🎯", "🏅", "🥈", "🥉",
  // Funny
  "😂", "🤣", "😱", "🤯", "🦃", "🍀", "💎", "🪩", "🤪", "🙃",
  // Food & drinks
  "🍕", "🍺", "🍔", "🍟", "🥤", "🍿", "🍩", "🍰",
  // Weather & effects
  "⚡", "🌪️", "❄️", "☀️", "🌈", "💥", "🌟", "☄️",
  // Warnings
  "⚠️", "🚫", "❗", "❌", "🚨",
];

const STICKER_PRESETS = [
  "🏆 WINNER", "🎳 STRIKE!", "🔥 HOT!", "💯 PERFECT",
  "🎯 ON FIRE", "👑 KING", "💎 LEGEND", "⚡ SPEED",
  "🥳 PARTY", "❤️ LOVE", "🍀 LUCKY", "🚀 GO!",
  "🎊 YAY!", "🪩 DISCO", "🥇 GOLD", "🤩 WOW",
];
const TEXT_PRESETS = [
  "МОЛОДЕЦ!", "СТРАЙК!", "СПЭР!", "ИГРА НАЧАЛАСЬ",
  "СКОРО ЗАКРЫТИЕ", "СПАСИБО ЗА ИГРУ!", "ДОБРО ПОЖАЛОВАТЬ!",
  "ПОСЛЕДНИЙ ШАНС", "ОТЛИЧНО!", "КРАСАВА!", "ПОБЕДА!",
  "НОВАЯ ИГРА", "СЧАСТЛИВОЙ ИГРЫ", "НЕ СДАВАЙСЯ",
];
const ANIM_PRESETS = ["popIn", "shake", "flash", "pulse", "spiral"];
const STYLE_PRESETS = ["default", "celebration", "warning", "fun"];
const KINDS = ["emoji", "sticker", "text", "animation"];

export const TVMessages: React.FC = () => {
  const [lane, setLane] = useState<number | null>(null);
  const [kind, setKind] = useState<string>("emoji");
  const [content, setContent] = useState<string>("🎉");
  const [duration, setDuration] = useState<number>(3000);
  const [style, setStyle] = useState<string>("celebration");
  const [busy, setBusy] = useState<boolean>(false);
  const [msg, setMsg] = useState<string>("");
  const [history, setHistory] = useState<any[]>([]);

  const send = async () => {
    if (!content.trim()) { setMsg("✗ пусто"); return; }
    setBusy(true);
    try {
      const r = await fetch(`${API}/tv/message`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lane_id: lane, kind, content, duration_ms: duration, style }),
      });
      const j = await r.json();
      setMsg(j.ok ? `✓ ${kind}='${content}' → ${lane ? `lane ${lane}` : "все"}` : `✗ ${j.detail || "ошибка"}`);
      loadHistory();
    } catch (e: any) { setMsg(`✗ ${e.message}`); }
    setBusy(false);
  };

  const loadHistory = async () => {
    try { const r = await fetch(`${API}/tv/messages?limit=15`); if (r.ok) setHistory((await r.json()).messages || []); } catch {}
  };
  useEffect(() => { loadHistory(); const t = setInterval(loadHistory, 5000); return () => clearInterval(t); }, []);

  const preset = kind === "text" ? TEXT_PRESETS : kind === "sticker" ? STICKER_PRESETS : kind === "animation" ? ANIM_PRESETS : EMOJI_PRESETS;

  return (
    <div className="p-6 space-y-4 text-slate-200">
      <h2 className="text-2xl font-black uppercase tracking-wider">Сообщения на TV</h2>
      {msg && <div className="p-3 bg-blue-500/10 border border-blue-400/30 rounded text-sm">{msg}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
          <h3 className="text-lg font-bold uppercase tracking-widest text-violet-300">Дорожка</h3>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setLane(null)} className={`px-4 py-2 rounded font-bold ${lane === null ? "bg-violet-600" : "bg-slate-700 hover:bg-slate-600"}`}>Все</button>
            {[1,2,3,4,5,6,7,8].map(n => (
              <button key={n} onClick={() => setLane(n)} className={`px-4 py-2 rounded font-bold ${lane === n ? "bg-violet-600" : "bg-slate-700 hover:bg-slate-600"}`}>{n}</button>
            ))}
          </div>
        </section>

        <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
          <h3 className="text-lg font-bold uppercase tracking-widest text-violet-300">Тип / Стиль</h3>
          <div className="flex flex-wrap gap-2">
            {KINDS.map(k => (
              <button key={k} onClick={() => { setKind(k); setContent(k === "text" ? TEXT_PRESETS[0] : k === "sticker" ? STICKER_PRESETS[0] : k === "animation" ? ANIM_PRESETS[0] : EMOJI_PRESETS[0]); }}
                className={`px-3 py-1.5 rounded font-bold uppercase text-sm ${kind === k ? "bg-violet-600" : "bg-slate-700 hover:bg-slate-600"}`}>{k}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {STYLE_PRESETS.map(s => (
              <button key={s} onClick={() => setStyle(s)} className={`px-3 py-1.5 rounded font-bold uppercase text-sm ${style === s ? "bg-cyan-600" : "bg-slate-700 hover:bg-slate-600"}`}>{s}</button>
            ))}
          </div>
        </section>
      </div>

      <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
        <h3 className="text-lg font-bold uppercase tracking-widest text-violet-300">Содержимое</h3>
        <div className="flex flex-wrap gap-1">
          {preset.map(p => (<button key={p} onClick={() => setContent(p)} className="text-2xl p-2 rounded hover:bg-violet-600/40 transition">{p}</button>))}
        </div>
        <input type="text" value={content} onChange={e => setContent(e.target.value)}
          className="bg-slate-800 border border-white/10 rounded px-3 py-2 w-full font-mono text-lg" />
        <div className="flex items-center gap-3">
          <label className="text-sm uppercase tracking-wider text-slate-400">Длительность</label>
          <input type="range" min={1000} max={15000} step={500} value={duration}
            onChange={e => setDuration(Number(e.target.value))} className="flex-1" />
          <span className="tabular-nums font-bold">{duration} ms</span>
        </div>
        <button onClick={send} disabled={busy}
          className="px-6 py-3 bg-violet-600 hover:bg-violet-500 rounded-xl font-black uppercase disabled:opacity-50">
          {busy ? "Отправка..." : "Отправить на TV"}
        </button>
      </section>

      <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
        <h3 className="text-lg font-bold uppercase tracking-widest text-violet-300">История</h3>
        {history.length === 0 ? <div className="text-slate-500 text-sm">пусто</div> : (
          <ul className="space-y-1 text-sm">
            {history.slice().reverse().map(m => (
              <li key={m.id} className="flex gap-3 items-center">
                <span className="text-xs tabular-nums text-slate-500">{new Date(m.ts*1000).toLocaleTimeString()}</span>
                <span className="text-slate-400">{m.lane_id ? `L${m.lane_id}` : "ALL"}</span>
                <span className="text-violet-400">{m.kind}</span>
                <span className="font-mono">{m.content}</span>
                <span className="text-slate-500">{m.duration_ms}ms</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
