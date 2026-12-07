import React from "react";
import { PLUGIN_THEMES } from "../../themes";

export type BallState = "FIRST" | "SECOND" | "BONUS";

export function detectBallState(lane: any): BallState | null {
  if (!lane) return null;
  if (lane.status === "free") return null;
  if (lane.gameOver || lane.game_over) return null;
  if (!lane.players || lane.players.length === 0) return null;
  const frame = Number(lane.currentFrame ?? lane.current_frame ?? 1);
  const ball = Number(lane.ballInFrame ?? lane.ball_in_frame ?? 1);
  const playerIdx = Number(lane.currentPlayerIndex ?? lane.current_player_idx ?? 0);
  const player = (lane.players || [])[playerIdx] || {};
  const frames: any[] = player.frames || [];
  if (frame === 10) {
    const f10 = frames.find((f: any) => Number(f.frame ?? f.frames) === 10) || frames[9];
    const rolls: number[] = (f10 && (f10.rolls || f10.frame_rolls)) || [];
    if (ball === 3) return "BONUS";
    if (ball === 2 && rolls[0] === 10) return "BONUS";
    if (ball === 1) return "FIRST";
    return "SECOND";
  }
  if (ball === 3) return "BONUS";
  if (ball === 2) return "SECOND";
  return "FIRST";
}

type TargetStatus = "closed" | "miss" | "aim" | "ready";
interface ShotSlot { idx: number; label: string; status: TargetStatus; symbol: string; isBonus: boolean; }

const INDICATOR_ANIM_CSS = `
.tv-bi-slot { transform: translateZ(0); backface-visibility: hidden; }
[data-quality="4"] .tv-bi-aim-float, [data-quality="5"] .tv-bi-aim-float, [data-quality="6"] .tv-bi-aim-float { animation: tvBiFloat 1.6s ease-in-out infinite alternate; }
[data-quality="4"] .tv-bi-aim-hop,   [data-quality="5"] .tv-bi-aim-hop,   [data-quality="6"] .tv-bi-aim-hop   { animation: tvBiHop 1.1s ease-in-out infinite; }
[data-quality="4"] .tv-bi-aim-spin,  [data-quality="5"] .tv-bi-aim-spin,  [data-quality="6"] .tv-bi-aim-spin  { animation: tvBiSpin 4.5s linear infinite; }
[data-quality="4"] .tv-bi-aim-sway,  [data-quality="5"] .tv-bi-aim-sway,  [data-quality="6"] .tv-bi-aim-sway  { animation: tvBiSway 1.8s ease-in-out infinite alternate; }
[data-quality="4"] .tv-bi-aim-pulse, [data-quality="5"] .tv-bi-aim-pulse, [data-quality="6"] .tv-bi-aim-pulse { animation: tvBiPulse 1.3s ease-in-out infinite alternate; }
[data-quality="5"] .tv-bi-closed-glow, [data-quality="6"] .tv-bi-closed-glow { animation: tvBiPulse 2.2s ease-in-out infinite alternate; }
@keyframes tvBiFloat { 0% { transform: translate3d(0, 2px, 0); } 100% { transform: translate3d(0, -4px, 0); } }
@keyframes tvBiHop   { 0%, 100% { transform: translate3d(0, 0, 0); } 45% { transform: translate3d(0, -6px, 0); } }
@keyframes tvBiSpin  { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
@keyframes tvBiSway  { 0% { transform: rotate(-9deg); } 100% { transform: rotate(9deg); } }
@keyframes tvBiPulse { 0% { opacity: 0.82; transform: scale(0.97); } 100% { opacity: 1; transform: scale(1.05); } }
`;

export function BallIndicator({ lane, themeId }: { lane: any; themeId?: string }) {
  const state = detectBallState(lane);
  if (!state) return null;

  const resolvedThemeId = themeId || (lane as any)?.theme || "modern-dark";
  const themeCfg = PLUGIN_THEMES[resolvedThemeId]?.ballIndicator || {};
  const style = themeCfg.style || ((themeCfg as any).custom ? "custom" : "biathlon");

  const frame = Number(lane.currentFrame ?? lane.current_frame ?? 1);
  const ball = Number(lane.ballInFrame ?? lane.ball_in_frame ?? 1);
  const playerIdx = Number(lane.currentPlayerIndex ?? lane.current_player_idx ?? 0);
  const player = (lane.players || [])[playerIdx] || {};
  const frames: any[] = Array.isArray(player.frames) ? player.frames : [];
  const curFrameObj = frames[Math.max(0, Math.min(9, frame - 1))] || {};
  const rolls: number[] = Array.isArray(curFrameObj) ? curFrameObj
    : Array.isArray(curFrameObj.rolls) ? curFrameObj.rolls
    : Array.isArray(curFrameObj.frame_rolls) ? curFrameObj.frame_rolls : [];
  const globalStart = typeof curFrameObj?.global_start === "number" ? curFrameObj.global_start : -1;
  const foulRolls: number[] = Array.isArray(player.foul_rolls) ? player.foul_rolls : [];

  const is10th = frame === 10;
  const hasBonusSlot = is10th && (ball === 3 || (rolls.length >= 2 && (rolls[0] === 10 || (rolls[0] + (rolls[1] ?? 0)) >= 10)));
  const totalTargets = hasBonusSlot ? 3 : 2;

  const slots: ShotSlot[] = [];
  for (let i = 0; i < totalTargets; i++) {
    const isBonus = i === 2;
    const numLabel = isBonus ? "★" : String(i + 1);
    const hasRoll = i < rolls.length;
    const isFoul = hasRoll && globalStart >= 0 && foulRolls.includes(globalStart + i);
    if (hasRoll) {
      const val = Number(rolls[i] ?? 0);
      if (isFoul) slots.push({ idx: i, label: numLabel, status: "miss", symbol: "F", isBonus });
      else if (val === 0) slots.push({ idx: i, label: numLabel, status: "miss", symbol: "-", isBonus });
      else if (val === 10) slots.push({ idx: i, label: numLabel, status: "closed", symbol: "X", isBonus });
      else if (i > 0 && Number(rolls[i - 1] ?? 0) !== 10 && Number(rolls[i - 1] ?? 0) + val === 10)
        slots.push({ idx: i, label: numLabel, status: "closed", symbol: "/", isBonus });
      else slots.push({ idx: i, label: numLabel, status: "closed", symbol: String(val), isBonus });
    } else if (i === ball - 1) {
      slots.push({ idx: i, label: numLabel, status: "aim", symbol: numLabel, isBonus });
    } else {
      slots.push({ idx: i, label: numLabel, status: "ready", symbol: numLabel, isBonus });
    }
  }

  const caption = state === "BONUS" ? "БОНУСНЫЙ ШАР" : state === "SECOND" ? "2-Й БРОСОК" : "1-Й БРОСОК";

  const renderWrapper = (
    boxCls: string,
    tagText: string,
    tagCls: string,
    captionCls: string,
    renderSlot: (t: ShotSlot) => React.ReactNode
  ) => (
    <div className={`inline-flex items-center gap-3 px-3.5 py-1.5 border-2 select-none ${boxCls}`} data-ball={state} data-indicator-style={style}>
      <style dangerouslySetInnerHTML={{ __html: INDICATOR_ANIM_CSS }} />
      <div className="flex items-center gap-2.5">{slots.map(renderSlot)}</div>
      <div className="text-left leading-tight">
        <div className={`text-[9px] font-black uppercase tracking-[0.2em] ${tagCls}`}>{tagText} {frame}/10</div>
        <div className={`text-xs font-black uppercase tracking-wider mt-0.5 ${captionCls}`}>{caption}</div>
      </div>
    </div>
  );

  // 1. МАРИО — Грибы (Super Mushroom / 1-UP / Poison)
  if (style === "mario-blocks") {
    return renderWrapper("rounded-2xl bg-[#b91c1c]/95 border-[#facc15]", "🍄 WORLD", "text-[#fef08a]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const cap = m ? "#57534e" : c ? (t.isBonus ? "#facc15" : "#16a34a") : a ? "#ef4444" : "#991b1b";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <path d="M6 23 C6 10, 38 10, 38 23 C38 27, 32 28, 22 28 C12 28, 6 27, 6 23 Z" fill={cap} stroke="#fff" strokeWidth="2" />
            <circle cx="14" cy="18" r="3.2" fill="#fff" />
            <circle cx="22" cy="14" r="3.6" fill="#fff" />
            <circle cx="30" cy="18" r="3.2" fill="#fff" />
            <rect x="14" y="27" width="16" height="11" rx="4" fill="#fef3c7" stroke="#78350f" strokeWidth="1.8" />
            <text x="22" y="35.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#451a03">{c && t.symbol === "X" ? "★" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 2. АВАТАР — Медузы-семена Древа Душ Эйвы
  if (style === "pandora-seeds") {
    return renderWrapper("rounded-full bg-gradient-to-r from-[#03152b]/95 via-[#072242]/95 to-[#160e33]/95 border-cyan-400/70", "🌿 ЭЙВА", "text-cyan-300", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const fill = m ? "rgba(159,18,57,0.85)" : c ? (t.isBonus ? "rgba(110,231,183,0.95)" : "rgba(34,211,238,0.95)") : a ? "rgba(139,92,246,0.9)" : "rgba(14,116,144,0.45)";
      const stroke = m ? "#fb7185" : c ? "#ecfeff" : a ? "#67e8f9" : "#38bdf8";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-11 flex items-center justify-center ${a ? "tv-bi-aim-float" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 44 48" className="w-full h-full">
            <path d="M8 20 C8 9, 36 9, 36 20 C36 24, 29 25, 22 25 C15 25, 8 24, 8 20 Z" fill={fill} stroke={stroke} strokeWidth="1.8" />
            <path d="M13 25 Q11 35 14 44 M19 25 Q18 37 20 46 M25 25 Q26 37 24 46 M31 25 Q33 35 30 44" fill="none" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
            <text x="22" y="19" textAnchor="middle" fontSize="10" fontWeight="900" fill={c ? "#041830" : "#fff"}>{c && t.symbol === "X" ? "💠" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 3. КИБЕР-САМУРАЙ — Катаны и печати с кандзи 一 / 二 / 龍
  if (style === "cyber-katanas") {
    const kanji: Record<string, string> = { "1": "一", "2": "二", "★": "龍" };
    return renderWrapper("rounded-none bg-[#0e0718]/95 border-rose-500", "🥷 ДОДЗЁ", "text-cyan-300", "text-rose-100", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const sym = (a || t.status === "ready") ? (kanji[t.symbol] || t.symbol) : t.symbol;
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 -skew-x-12 flex items-center justify-center border-2 font-black ${
          c ? "bg-gradient-to-br from-rose-600 to-cyan-400 border-white text-slate-950 tv-bi-closed-glow"
          : m ? "bg-zinc-950 border-rose-700 text-rose-400"
          : a ? "bg-[#3f0d24] border-cyan-300 text-cyan-200 tv-bi-aim-pulse"
          : "bg-zinc-950 border-rose-900/70 text-rose-300/50"}`}>
          {c && <span className="absolute inset-x-[-4px] top-1/2 h-[2.5px] bg-white -rotate-45 pointer-events-none" />}
          <span className="relative z-10 skew-x-12 text-sm leading-none">{sym}</span>
        </div>
      );
    });
  }

  // 4. УБИТЬ БИЛЛА — Жёлто-чёрные клинки Хаттори Ханзо
  if (style === "killbill-katana") {
    return renderWrapper("rounded-none bg-[#09090b]/95 border-[#facc15]", "⚔️ HANZO", "text-[#facc15]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 -skew-x-12 flex items-center justify-center border-2 font-black ${
          c ? "bg-[#facc15] border-[#dc2626] text-[#09090b] tv-bi-closed-glow"
          : m ? "bg-[#450a0a] border-[#dc2626] text-rose-300"
          : a ? "bg-[#dc2626] border-[#facc15] text-white tv-bi-aim-pulse"
          : "bg-zinc-900 border-zinc-700 text-zinc-400"}`}>
          {c && <span className="absolute inset-x-[-4px] top-1/2 h-[3px] bg-[#dc2626] -rotate-45 pointer-events-none" />}
          <span className="relative z-10 skew-x-12 text-sm leading-none">{c ? (t.symbol === "X" ? "⚔️" : t.symbol) : m ? "🩸" : a ? "⚡" : t.symbol}</span>
        </div>
      );
    });
  }

  // 5. САКУРА — Японские фонарики-тётин
  if (style === "japan-lanterns") {
    return renderWrapper("rounded-full bg-[#240f2c]/95 border-pink-400", "⛩️ ФУДЗИ", "text-pink-200", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-11 flex flex-col items-center justify-center ${a ? "tv-bi-aim-sway" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <span className="w-[2px] h-1 bg-amber-300/70" />
          <svg viewBox="0 0 40 40" className="w-9 h-9">
            <rect x="8" y="6.5" width="24" height="27" rx="10" fill={m ? "#3f1d2e" : c ? "#f43f5e" : a ? "#db2777" : "#1a0b24"} stroke="#fbcfe8" strokeWidth="1.8" />
            <line x1="11" y1="12" x2="29" y2="12" stroke="#fde68a" strokeWidth="1.2" opacity="0.7" />
            <line x1="11" y1="28" x2="29" y2="28" stroke="#fde68a" strokeWidth="1.2" opacity="0.7" />
            <text x="20" y="24" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">{c ? (t.symbol === "X" ? "🌸" : t.symbol) : m ? "🍃" : a ? "🏮" : t.symbol}</text>
          </svg>
          <span className="w-[2px] h-1.5 bg-rose-400/70" />
        </div>
      );
    });
  }

  // 6. MINECRAFT — Воксельные блоки (Изумруд / Алмаз / Обсидиан)
  if (style === "minecraft-blocks") {
    return renderWrapper("rounded-none bg-[#292524]/95 border-4 border-[#65a30d] font-mono", "⛏️ CRAFT", "text-[#67e8f9]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 rounded-none flex items-center justify-center border-[3px] font-black ${
          c ? "bg-[#0e7490] border-[#22d3ee] text-white tv-bi-closed-glow"
          : m ? "bg-stone-900 border-stone-700 text-stone-400"
          : a ? "bg-[#365314] border-[#a3e635] text-[#facc15] tv-bi-aim-hop"
          : "bg-[#1c1917] border-[#57534e] text-stone-400"}`}>
          <span className="absolute inset-0 opacity-25 pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.35) 1px, transparent 1px)", backgroundSize: "8px 8px" }} />
          <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "💎" : t.symbol) : m ? "🧱" : a ? "⛏️" : t.symbol}</span>
        </div>
      );
    });
  }

  // 7. LEGO — Детали конструктора со штырьками (Studs)
  if (style === "lego-bricks") {
    return renderWrapper("rounded-md bg-[#E3000B] border-[3px] border-[#1A1A1A]", "🧱 BUILD", "text-[#FFD500]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-9 mt-1 rounded-sm flex items-center justify-center border-2 font-black ${
          c ? "bg-[#FFD500] border-[#1A1A1A] text-[#1A1A1A] tv-bi-closed-glow"
          : m ? "bg-[#4A4A4A] border-[#1A1A1A] text-white"
          : a ? "bg-[#0057A8] border-[#FFD500] text-white tv-bi-aim-hop"
          : "bg-[#FFF8E7] border-[#1A1A1A]/60 text-[#1A1A1A]/60"}`}>
          <span className="absolute -top-1.5 inset-x-1.5 flex justify-between pointer-events-none">
            <span className="w-2 h-1.5 rounded-t-sm bg-[#FFD500] border border-[#1A1A1A]" />
            <span className="w-2 h-1.5 rounded-t-sm bg-[#FFD500] border border-[#1A1A1A]" />
          </span>
          <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🧱" : t.symbol) : m ? "🔩" : a ? "👷" : t.symbol}</span>
        </div>
      );
    });
  }

  // 8. PAC-MAN — SVG Пакман с открытым ртом, вишенки и призрак
  if (style === "pacman-maze") {
    return renderWrapper("rounded-xl bg-black/95 border-2 border-[#2563eb] font-mono", "🟡 STAGE", "text-[#60a5fa]", "text-[#facc15]", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 flex items-center justify-center ${a ? "tv-bi-aim-pulse" : c ? "tv-bi-closed-glow" : "opacity-70"}`}>
          {a ? (
            <svg viewBox="0 0 40 40" className="w-9 h-9">
              <path d="M20 20 L36 11 A18 18 0 1 0 36 29 Z" fill="#facc15" stroke="#fff" strokeWidth="1.5" />
              <circle cx="20" cy="10" r="2" fill="#0f172a" />
            </svg>
          ) : (
            <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 font-black ${
              c ? "bg-[#2563eb]/35 border-[#facc15] text-[#facc15]"
              : m ? "bg-rose-950 border-rose-500 text-rose-300"
              : "bg-black border-[#2563eb]/60 text-[#fde047]"}`}>
              <span className="text-sm leading-none">{c ? (t.symbol === "X" ? "🍒" : t.symbol) : m ? "👻" : "•"}</span>
            </div>
          )}
        </div>
      );
    });
  }

  // 9. РЕТРО 8-БИТ — Пиксельные сердца HP
  if (style === "retro-hearts") {
    return renderWrapper("rounded-none bg-black/95 border-2 border-[#4ade80] font-mono", "👾 1-UP", "text-[#4ade80]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const fill = m ? "#f43f5e" : c ? "#4ade80" : a ? "#facc15" : "#14532d";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <path d="M8 10 h8 v4 h8 v-4 h8 v8 h-4 v4 h-4 v4 h-8 v-4 h-4 v-4 h-4 z" fill={fill} stroke="#052e16" strokeWidth="1.5" />
            <rect x="10" y="12" width="3" height="3" fill="#fff" opacity="0.6" />
            <text x="20" y="21" textAnchor="middle" fontSize="9" fontWeight="900" fill={c || a ? "#052e16" : "#fff"}>{c && t.symbol === "X" ? "★" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 10. ПОП-ИТ — Радужные силиконовые пупырки
  if (style === "popit-bubbles") {
    const grads = ["from-rose-500 to-amber-400", "from-cyan-400 to-fuchsia-500", "from-emerald-400 to-yellow-300"];
    return renderWrapper("rounded-full bg-[#17143b]/95 border-2 border-[#facc15]", "🫧 POP-IT", "text-[#facc15]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black ${
          c ? `bg-gradient-to-br ${grads[t.idx % 3]} border-white text-slate-950 shadow-[inset_0_3px_6px_rgba(0,0,0,0.5)] tv-bi-closed-glow`
          : m ? "bg-slate-900 border-slate-600 text-slate-400"
          : a ? "bg-[#38bdf8] border-white text-slate-950 tv-bi-aim-hop"
          : "bg-[#252159] border-[#38bdf8]/50 text-[#7dd3fc]"}`}>
          <span className="absolute top-1 left-1.5 w-2.5 h-1.5 rounded-full bg-white/50 blur-[1px] pointer-events-none" />
          <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🫧" : t.symbol) : m ? "💨" : a ? "🎈" : t.symbol}</span>
        </div>
      );
    });
  }

  // 11. ФИКСИКИ И МЕХАНИЗМ — Многозубые SVG-шестерёнки
  if (style === "fixies-gears") {
    const isSteam = resolvedThemeId === "mechanism";
    return renderWrapper(`rounded-full ${isSteam ? "bg-[#1a1206]/95 border-amber-500" : "bg-[#431407]/95 border-[#fb923c]"} border-2`, isSteam ? "⚙️ STEAM" : "⚙️ ТЫДЫЩ", "text-[#fdba74]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const fill = m ? "#292524" : c ? "#f59e0b" : a ? (isSteam ? "#b45309" : "#0284c7") : "#1c1917";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 flex items-center justify-center ${c ? "tv-bi-closed-glow" : a ? "" : "opacity-70"}`}>
          <svg viewBox="0 0 44 44" className={`w-full h-full ${a ? "tv-bi-aim-spin" : ""}`}>
            <g fill={fill} stroke="#fef3c7" strokeWidth="1.4">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <rect key={deg} x="19.5" y="2" width="5" height="7" rx="1.5" transform={`rotate(${deg} 22 22)`} />
              ))}
              <circle cx="22" cy="22" r="13" />
            </g>
            <circle cx="22" cy="22" r="5" fill="#0c0a09" opacity="0.55" />
          </svg>
          <span className={`absolute inset-0 z-10 flex items-center justify-center text-sm font-black leading-none ${c ? "text-[#1c1917]" : "text-white"} ${a ? "tv-bi-aim-spin [animation-direction:reverse]" : ""}`}>{c ? (t.symbol === "X" ? (isSteam ? "⚙️" : "💡") : t.symbol) : m ? "🔩" : a ? "🔧" : t.symbol}</span>
        </div>
      );
    });
  }

  // 12. ТАНКИ WOT — Бронебойные снаряды с медным пояском
  if (style === "wot-shells") {
    return renderWrapper("rounded-lg bg-[#141a11]/95 border-2 border-[#65a30d] font-mono", "🪖 ЗАЛП", "text-[#a3e635]", "text-[#fb923c]", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const fill = m ? "#27272a" : c ? "#ea580c" : a ? "#4d7c0f" : "#1a2216";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-9 h-11 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 40 44" className="w-full h-full">
            <path d="M14 40 V16 C14 7 26 7 26 16 V40 Z" fill={fill} stroke={c ? "#fde047" : "#a3e635"} strokeWidth="1.8" />
            <rect x="14" y="30" width="12" height="4" fill="#b45309" />
            <line x1="17" y1="12" x2="17" y2="26" stroke="#fff" strokeWidth="1.2" opacity="0.4" />
            <text x="20" y="26" textAnchor="middle" fontSize="9" fontWeight="900" fill={c ? "#fff" : a ? "#fef08a" : "#d9f99d"}>{c ? (t.symbol === "X" ? "💥" : t.symbol) : m ? "🛡️" : a ? "🎯" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 13. МИЛИТАРИ — Тактический радар с лучом локатора
  if (style === "military-radar") {
    return renderWrapper("rounded-lg bg-[#1a2216]/95 border-2 border-[#84cc16] font-mono", "🪖 РУБЕЖ", "text-[#a3e635]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black overflow-hidden ${
          c ? "bg-[#4d7c0f] border-[#bef264] text-[#f7fee7] tv-bi-closed-glow"
          : m ? "bg-zinc-950 border-rose-600 text-rose-400"
          : a ? "bg-[#3f6212] border-[#a3e635] text-[#fef08a]"
          : "bg-[#0e120b] border-[#65a30d]/45 text-[#a3e635]/50"}`}>
          {a && <span className="absolute inset-0 rounded-full pointer-events-none tv-bi-aim-spin" style={{ background: "conic-gradient(from 0deg, rgba(163,230,53,0.55), transparent 80deg)" }} />}
          {a && <span className="absolute inset-x-1 top-1/2 h-[1px] bg-[#bef264]/50 pointer-events-none" />}
          {a && <span className="absolute inset-y-1 left-1/2 w-[1px] bg-[#bef264]/50 pointer-events-none" />}
          <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🎖️" : t.symbol) : m ? "💨" : a ? "🎯" : t.symbol}</span>
        </div>
      );
    });
  }

  // 14. МАТРИЦА — Зелёные терминальные ячейки кода
  if (style === "matrix-code") {
    return renderWrapper("rounded-none bg-[#010804]/95 border-2 border-emerald-400 font-mono", "💊 NODE", "text-emerald-400", "text-emerald-100", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 rounded-none flex items-center justify-center border font-black overflow-hidden ${
          c ? "bg-emerald-500/30 border-emerald-300 text-emerald-100 tv-bi-closed-glow"
          : m ? "bg-rose-950/80 border-red-600 text-red-400"
          : a ? "bg-emerald-400/20 border-emerald-300 text-[#6ee7b7] tv-bi-aim-pulse"
          : "bg-black border-emerald-800 text-emerald-600"}`}>
          {a && <span className="absolute inset-x-0 h-[2px] bg-emerald-300/60 tv-bi-aim-float pointer-events-none" style={{ top: "30%" }} />}
          <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "💊" : t.symbol) : m ? "00" : a ? "01" : t.symbol}</span>
        </div>
      );
    });
  }

  // 15. КИБЕР-НЕОН / КИБЕРПАНК / ТОКИО 2088 / МИКРОСХЕМА / АЙТИ ОФИС — Неоновый визор
  if (style === "cyber-hud") {
    const isIt = resolvedThemeId === "it-office";
    const isCircuit = resolvedThemeId === "circuit";
    const isTokyo = resolvedThemeId === "tokyo-drift-2088";
    const tag = isIt ? "💻 GIT" : isCircuit ? "🔌 PCB" : isTokyo ? "🌆 2088" : "⚡ HUD";
    return renderWrapper(`rounded-lg ${isIt ? "bg-[#04120b]/95 border-emerald-400" : "bg-[#050818]/95 border-cyan-400"} border-2 font-mono`, tag, isIt ? "text-emerald-300" : "text-cyan-300", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 rounded flex items-center justify-center border-2 font-black ${
          c ? (isIt ? "bg-emerald-500/30 border-emerald-300 text-emerald-100 tv-bi-closed-glow" : "bg-cyan-500/30 border-cyan-300 text-cyan-100 tv-bi-closed-glow")
          : m ? "bg-rose-950/70 border-rose-500 text-rose-300"
          : a ? "bg-fuchsia-500/25 border-amber-300 text-white tv-bi-aim-pulse"
          : "bg-slate-950 border-cyan-500/35 text-cyan-400/50"}`}>
          <span className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-current opacity-70 pointer-events-none" />
          <span className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-current opacity-70 pointer-events-none" />
          <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? (isIt ? "✅" : "⚡") : t.symbol) : m ? (isIt ? "🐛" : "💨") : a ? (isIt ? "⌨️" : "🎯") : t.symbol}</span>
        </div>
      );
    });
  }

  // 16. GTA 6 — 5-конечные звёзды розыска Vice City
  if (style === "gta-wanted") {
    return renderWrapper("rounded-xl bg-gradient-to-r from-[#190826]/95 via-[#3b0d4c]/95 to-[#082f49]/95 border-2 border-[#ff2a85]", "🌴 VICE", "text-[#00f0ff]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const fill = m ? "#4c0519" : c ? "#facc15" : a ? "#00f0ff" : "#1e1b4b";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-pulse" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          {a && <span className="absolute -top-0.5 inset-x-2 h-1 rounded-full bg-gradient-to-r from-red-500 to-blue-500 animate-pulse pointer-events-none" />}
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <polygon points="22,4 27,16 40,16 30,24 34,37 22,29 10,37 14,24 4,16 17,16" fill={fill} stroke={c ? "#fff" : "#ff2a85"} strokeWidth="1.8" />
            <text x="22" y="24" textAnchor="middle" fontSize="9" fontWeight="900" fill={c ? "#1e1b4b" : "#fff"}>{c ? (t.symbol === "X" ? "⭐" : t.symbol) : m ? "🚓" : a ? "🚨" : "☆"}</text>
          </svg>
        </div>
      );
    });
  }

  // 17. JDM ДРИФТ и НИТРО ГОНЩИК — Спидометры RPM со стрелкой
  if (style === "jdm-tachometer") {
    const isNitro = resolvedThemeId === "nitro-racer";
    return renderWrapper("rounded-full bg-[#090d16]/95 border-2 border-[#ef4444] font-mono", isNitro ? "🏎️ NITRO" : "🏎️ RPM", "text-[#f87171]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-pulse" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <circle cx="22" cy="22" r="18" fill={c ? "#991b1b" : "#0f172a"} stroke={c ? "#fde047" : a ? "#38bdf8" : "#ef4444"} strokeWidth="2.5" />
            <path d="M33 9 A18 18 0 0 1 40 22" fill="none" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="22" y1="22" x2={c ? "33" : a ? "29" : "12"} y2={c ? "13" : a ? "11" : "15"} stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="22" cy="22" r="2.5" fill="#fde047" />
            <text x="22" y="35" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff">{c ? (t.symbol === "X" ? "🔥" : t.symbol) : m ? "💨" : a ? (isNitro ? "🏁" : "🏎️") : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 18. КОСМОС — Планета Сатурн с орбитальным кольцом
  if (style === "cosmic-orbits") {
    return renderWrapper("rounded-full bg-[#05081a]/95 border-2 border-[#818cf8]/75", "🚀 ОРБИТА", "text-[#a5b4fc]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-float" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 46 44" className="w-full h-full">
            <ellipse cx="23" cy="22" rx="20" ry="7" fill="none" stroke="#a5b4fc" strokeWidth="1.4" opacity="0.6" transform="rotate(-14 23 22)" />
            <circle cx="23" cy="22" r="12" fill={m ? "#3f1d2e" : c ? "#818cf8" : a ? "#4f46e5" : "#1e1b4b"} stroke="#e0e7ff" strokeWidth="1.6" />
            {a && <circle cx="40" cy="14" r="2.2" fill="#e0e7ff" />}
            <text x="23" y="26" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff">{c ? (t.symbol === "X" ? "🌟" : t.symbol) : m ? "☄️" : a ? "🪐" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 19. ОКЕАН — Морские жемчужины в раковине
  if (style === "ocean-pearls") {
    return renderWrapper("rounded-full bg-[#083344]/95 border-2 border-[#22d3ee]/75", "🌊 ВОЛНА", "text-[#67e8f9]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black ${
          c ? "bg-gradient-to-br from-[#06b6d4] to-[#2dd4bf] border-white text-slate-950 tv-bi-closed-glow"
          : m ? "bg-[#042f2e] border-rose-400/70 text-rose-200"
          : a ? "bg-[#155e75] border-[#67e8f9] text-[#ecfeff] tv-bi-aim-float"
          : "bg-[#062836] border-cyan-500/35 text-cyan-200/45"}`}>
          <span className="absolute top-1 left-1.5 w-2 h-1.5 rounded-full bg-white/50 blur-[1px] pointer-events-none" />
          <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🦪" : t.symbol) : m ? "🌊" : a ? "🫧" : t.symbol}</span>
        </div>
      );
    });
  }

  // 20. ПРИНЦ ПЕРСИИ — Песочные часы Вавилона
  if (style === "persia-hourglass") {
    return renderWrapper("rounded-xl bg-[#231206]/95 border-2 border-[#f59e0b]/80", "⏳ ПЕСКИ", "text-[#2dd4bf]", "text-[#fef3c7]", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-11 flex items-center justify-center ${a ? "tv-bi-aim-sway" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 40 44" className="w-full h-full">
            <line x1="8" y1="5" x2="32" y2="5" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="8" y1="39" x2="32" y2="39" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
            <polygon points="10,6.5 30,6.5 20,22 30,37.5 10,37.5 20,22" fill={m ? "#451a03" : c ? "#0d9488" : a ? "#d97706" : "#291507"} stroke="#fde047" strokeWidth="1.8" />
            {a && <line x1="20" y1="21" x2="20" y2="31" stroke="#fde047" strokeWidth="1.5" strokeDasharray="2 2" />}
            <text x="20" y="15.5" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fef3c7">{c ? (t.symbol === "X" ? "🗡️" : t.symbol) : m ? "🌪️" : a ? "⏳" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 21. ДРАКОНИЙ КУЗНЕЦ и MORTAL KOMBAT — Языки пламени и медальоны Дракона
  if (style === "dragon-flame" || style === "mk-dragon") {
    const isMk = style === "mk-dragon";
    return renderWrapper(`rounded-xl ${isMk ? "bg-[#140404]/95 border-[#f59e0b]" : "bg-[#140b06]/95 border-orange-500"} border-2`, isMk ? "🐉 ROUND" : "🐉 FORGE", isMk ? "text-[#f59e0b]" : "text-emerald-300", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black ${
          c ? "bg-gradient-to-br from-[#f59e0b] via-[#dc2626] to-[#7f1d1d] border-[#fde047] text-white tv-bi-closed-glow"
          : m ? "bg-black border-rose-800 text-rose-500"
          : a ? "bg-black border-[#ef4444] text-[#fde047] tv-bi-aim-pulse"
          : "bg-zinc-950 border-amber-900/60 text-amber-500/50"}`}>
          <span className="absolute inset-1 rounded-full border border-amber-500/30 pointer-events-none" />
          <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? (isMk ? "🐉" : "🔥") : t.symbol) : m ? "💀" : a ? (isMk ? "🔥" : "⚒️") : t.symbol}</span>
        </div>
      );
    });
  }

  // 22. ФУТБОЛ и АРЕНА — Спортивные мячи (Футбольный / Американский футбол)
  if (style === "football-scoreboard" || style === "handoff-yards") {
    const isHandoff = style === "handoff-yards";
    return renderWrapper(`rounded-xl ${isHandoff ? "bg-[#064E3B]/95 border-[#FBBF24]" : "bg-[#051f0c]/95 border-[#00e676]"} border-2`, isHandoff ? "🏈 DOWN" : "⚽ ТАЙМ", isHandoff ? "text-[#FCD34D]" : "text-[#86efac]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 ${isHandoff ? "rounded-lg" : "rounded-full"} flex items-center justify-center border-2 font-black overflow-hidden ${
          c ? "bg-gradient-to-br from-[#00e676] to-[#15803d] border-white text-slate-950 tv-bi-closed-glow"
          : m ? "bg-amber-950 border-amber-400 text-amber-300"
          : a ? "bg-white/20 border-white text-white tv-bi-aim-hop"
          : "bg-[#041408] border-emerald-500/40 text-emerald-200/50"}`}>
          {isHandoff ? (
            <>
              <span className="absolute inset-y-0 left-1 w-[1.5px] bg-white/30 pointer-events-none" />
              <span className="absolute inset-y-0 right-1 w-[1.5px] bg-white/30 pointer-events-none" />
            </>
          ) : (
            <span className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)", backgroundSize: "6px 6px" }} />
          )}
          <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? (isHandoff ? "🔥" : "🏆") : t.symbol) : m ? (isHandoff ? "🚩" : "🟨") : a ? (isHandoff ? "🏈" : "⚽") : t.symbol}</span>
        </div>
      );
    });
  }

  // 23. БРИЛЛИАНТЫ — Огранённые алмазы SVG
  if (style === "diamond-sparkle") {
    return renderWrapper("rounded-full bg-[#150818]/95 border-2 border-pink-500", "💎 LUXE", "text-amber-300", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-10 flex items-center justify-center ${a ? "tv-bi-aim-pulse" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 44 40" className="w-full h-full">
            <polygon points="11,4 33,4 42,15 22,37 2,15" fill={m ? "#27272a" : c ? "#ec4899" : a ? "#9d174d" : "#1f0a16"} stroke="#fde047" strokeWidth="2" />
            <path d="M2 15 H42 M11 4 L17 15 L22 37 M33 4 L27 15 L22 37 M17 15 H27" stroke="#fff" strokeWidth="1" opacity="0.55" fill="none" />
            <text x="22" y="13" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff">{c ? (t.symbol === "X" ? "💎" : t.symbol) : m ? "🌸" : a ? "✨" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 24. ЗОЛОТО VIP / ПЕРГАМЕНТ / КОЖА VIP — Короны и гербовые щиты
  if (style === "royal-crest") {
    const isPaper = resolvedThemeId === "paper";
    const isLeather = resolvedThemeId === "leather";
    const label = isPaper ? "📜 СВИТОК" : isLeather ? "🥃 КЛУБ" : "👑 VIP";
    return renderWrapper(`rounded-xl ${isPaper ? "bg-[#fffbf5]/95 border-[#b45309]" : isLeather ? "bg-[#291c12]/95 border-[#c8944a]" : "bg-[#1a1206]/95 border-[#fbbf24]"} border-2`, label, isPaper ? "text-[#991b1b]" : "text-[#fde047]", isPaper ? "text-[#1c1917]" : "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 rounded-b-2xl rounded-t-md flex items-center justify-center border-2 font-black ${
          c ? "bg-gradient-to-br from-[#fbbf24] to-[#b45309] border-[#fef3c7] text-white tv-bi-closed-glow"
          : m ? "bg-stone-800 border-stone-600 text-stone-400"
          : a ? "bg-amber-500/25 border-amber-300 text-amber-200 tv-bi-aim-pulse"
          : isPaper ? "bg-[#f5efe6] border-[#c2a878] text-[#78350f]/60" : "bg-black/50 border-amber-500/35 text-amber-200/50"}`}>
          <span className="absolute inset-x-2 top-1 h-[1.5px] bg-current opacity-30 pointer-events-none" />
          <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? (isPaper ? "🏅" : isLeather ? "🥃" : "👑") : t.symbol) : m ? "🍂" : a ? (isPaper ? "✒️" : "💎") : t.symbol}</span>
        </div>
      );
    });
  }

  // 25. НОВЫЙ ГОД — Ёлочные шары с золотым колпачком
  if (style === "newyear-ornaments") {
    return renderWrapper("rounded-full bg-[#09152b]/95 border-2 border-[#fbbf24]", "🎅 НГ", "text-[#fde047]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative flex flex-col items-center pt-1 ${a ? "tv-bi-aim-sway" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <span className="w-2 h-1.5 rounded-t-sm bg-[#fde047] border border-[#b45309] -mb-[2px] z-10" />
          <div className={`relative w-9 h-9 rounded-full flex items-center justify-center border-2 font-black ${
            c ? "bg-gradient-to-br from-[#fbbf24] to-[#dc2626] border-white text-white"
            : m ? "bg-slate-900 border-sky-700 text-sky-300"
            : a ? "bg-[#0284c7] border-[#fde047] text-white"
            : "bg-[#060b19] border-sky-400/40 text-sky-200/50"}`}>
            <span className="absolute top-1 left-1.5 w-2 h-1.5 rounded-full bg-white/40 blur-[1px] pointer-events-none" />
            <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🎄" : t.symbol) : m ? "⛄" : a ? "❄️" : t.symbol}</span>
          </div>
        </div>
      );
    });
  }

  // 26. ЛАБУБУ — Силуэт с длинными заячьими ушками
  if (resolvedThemeId === "labubu") {
    return renderWrapper("rounded-full bg-[#23120b]/95 border-2 border-[#34d399]", "🧸 PLUSH", "text-[#6ee7b7]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const fill = m ? "#292524" : c ? "#34d399" : a ? "#f472b6" : "#3b2216";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-11 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 40 44" className="w-full h-full">
            <path d="M13 18 C7 6 13 1 16 8 C17 11 17 14 18 17 Z" fill={fill} stroke="#fef3c7" strokeWidth="1.5" />
            <path d="M27 18 C33 6 27 1 24 8 C23 11 23 14 22 17 Z" fill={fill} stroke="#fef3c7" strokeWidth="1.5" />
            <circle cx="20" cy="28" r="12" fill={fill} stroke="#fef3c7" strokeWidth="1.6" />
            <path d="M14 31 Q20 36 26 31" fill="none" stroke="#1f130d" strokeWidth="1.6" strokeLinecap="round" />
            <text x="20" y="27" textAnchor="middle" fontSize="8.5" fontWeight="900" fill={c ? "#1f130d" : "#fef3c7"}>{c ? (t.symbol === "X" ? "🧸" : t.symbol) : m ? "🍂" : a ? "💖" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27. КОЛОБОК — Румяные колобки с глазками и улыбкой
  if (style === "kolobok-buns") {
    return renderWrapper("rounded-full bg-[#78350f]/95 border-2 border-[#fde047]", "🥯 СКАЗКА", "text-[#fde047]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black ${
          c ? "bg-gradient-to-br from-[#fde047] to-[#d97706] border-[#fffbeb] text-[#451a03] tv-bi-closed-glow"
          : m ? "bg-[#451a03] border-[#92400e] text-[#fde68a]"
          : a ? "bg-[#15803d] border-[#fef08a] text-white tv-bi-aim-hop"
          : "bg-[#2d1206] border-[#f59e0b]/35 text-[#fde68a]/55"}`}>
          <span className="absolute top-1 left-1.5 w-2 h-1.5 rounded-full bg-white/40 blur-[1px] pointer-events-none" />
          <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🥯" : t.symbol) : m ? "🦊" : a ? "🌾" : t.symbol}</span>
        </div>
      );
    });
  }

  // 27a. ПИВНОЙ ПАБ — Стеклянная пивная кружка с пенной шапкой
  if (style === "beer-mug") {
    return renderWrapper("rounded-xl bg-[#241305]/95 border-2 border-amber-500", "🍺 PUB", "text-amber-300", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const beerFill = m ? "#292524" : c ? "#f59e0b" : a ? "#d97706" : "#451a03";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-sway" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <path d="M29 14 H35 A4 4 0 0 1 39 18 V28 A4 4 0 0 1 35 32 H29" fill="none" stroke="#fde047" strokeWidth="2.4" />
            <rect x="8" y="11" width="21" height="27" rx="3" fill={beerFill} stroke="#fde047" strokeWidth="1.8" />
            <path d="M7 11 C7 7, 13 6, 15 9 C17 6, 22 6, 24 9 C26 6, 30 7, 30 11 Z" fill={m ? "#78716c" : "#fffbeb"} />
            <text x="18.5" y="29" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">{c && t.symbol === "X" ? "🍺" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27b. КУБАНЬ — Золотой подсолнух с лепестками и семечками
  if (style === "kuban-sunflowers") {
    return renderWrapper("rounded-full bg-[#0c4a6e]/95 border-2 border-[#fbbf24]", "🌻 КУБАНЬ", "text-[#fde047]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const petal = m ? "#57534e" : c ? "#fde047" : a ? "#f59e0b" : "#92400e";
      return (
        <div key={t.idx} className="tv-bi-slot relative w-11 h-11 flex items-center justify-center">
          <svg viewBox="0 0 44 44" className={`w-full h-full ${a ? "tv-bi-aim-spin" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
            <circle cx="22" cy="22" r="16" fill="none" stroke={petal} strokeWidth="6" strokeDasharray="4.5 3.8" />
            <circle cx="22" cy="22" r="11.5" fill={m ? "#1c1917" : "#451a03"} stroke="#fbbf24" strokeWidth="1.8" />
          </svg>
          <span className="absolute text-xs font-black text-[#fde047] leading-none">{c && t.symbol === "X" ? "🌻" : t.symbol}</span>
        </div>
      );
    });
  }

  // 27c. РОССИЯ — 5-конечная звезда в цветах триколора
  if (style === "russia-stars") {
    return renderWrapper("rounded-full bg-[#0039A6]/95 border-2 border-white", "🇷🇺 РУСЬ", "text-white", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const fill = m ? "#1e293b" : c ? "#D52B1E" : a ? "#ffffff" : "#002766";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-pulse" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <polygon points="22,3 27.5,15 41,16.5 31,25.5 33.8,39 22,32.2 10.2,39 13,25.5 3,16.5 16.5,15" fill={fill} stroke={a ? "#D52B1E" : "#ffffff"} strokeWidth="2" />
            <text x="22" y="25.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={a ? "#0039A6" : "#fff"}>{t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27d. ЗОХАН — Зеркальный диско-шар с сеткой бликов
  if (style === "zohan-disco") {
    return renderWrapper("rounded-full bg-gradient-to-r from-[#0284c7]/95 to-[#831843]/95 border-2 border-[#fde047]", "🪩 DISCO", "text-[#fde047]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className="tv-bi-slot relative w-11 h-11 flex items-center justify-center">
          <svg viewBox="0 0 44 44" className={`w-full h-full ${a ? "tv-bi-aim-spin" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
            <line x1="22" y1="1" x2="22" y2="7" stroke="#fde047" strokeWidth="2" />
            <circle cx="22" cy="23" r="15.5" fill={m ? "#1e1b4b" : c ? "#ec4899" : a ? "#06b6d4" : "#0c4a6e"} stroke="#fde047" strokeWidth="2" />
            <ellipse cx="22" cy="23" rx="8" ry="15.5" fill="none" stroke="#fff" strokeWidth="1" opacity="0.45" />
            <line x1="6.5" y1="23" x2="37.5" y2="23" stroke="#fff" strokeWidth="1" opacity="0.45" />
          </svg>
          <span className="absolute mt-1 text-xs font-black text-white leading-none">{c && t.symbol === "X" ? "🪩" : t.symbol}</span>
        </div>
      );
    });
  }

  // 27e. ЕДИНОРОГИ — Золотой рог единорога со звёздным сиянием
  if (style === "unicorn-stars") {
    return renderWrapper("rounded-full bg-white/95 border-2 border-fuchsia-500", "🦄 РАДУГА", "text-fuchsia-600", "text-slate-900", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-11 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 40 44" className="w-full h-full">
            <polygon points="20,3 31,37 9,37" fill={m ? "#cbd5e1" : c ? "#ec4899" : a ? "#facc15" : "#f9a8d4"} stroke="#9333ea" strokeWidth="1.8" />
            <line x1="15" y1="18" x2="27" y2="22" stroke="#fff" strokeWidth="1.6" />
            <line x1="12" y1="28" x2="29" y2="32" stroke="#fff" strokeWidth="1.6" />
            <text x="20" y="34" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={a ? "#1e1b4b" : "#fff"}>{c && t.symbol === "X" ? "🦄" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27f. МУЛЬТ-АРТ — Зубчатое комикс-облачко «БАБАХ!»
  if (style === "comic-boom") {
    return renderWrapper("rounded-2xl bg-white/95 border-2 border-[#FF3D7F]", "🎨 ART", "text-[#FF3D7F]", "text-[#2A1B3D]", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const fill = m ? "#e2e8f0" : c ? "#FF3D7F" : a ? "#facc15" : "#fff1f2";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-70"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <polygon points="22,2 27,10 37,7 34,17 42,22 34,27 37,37 27,34 22,42 17,34 7,37 10,27 2,22 10,17 7,7 17,10" fill={fill} stroke="#2A1B3D" strokeWidth="1.8" />
            <text x="22" y="25.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={c ? "#fff" : "#2A1B3D"}>{c && t.symbol === "X" ? "💥" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27g. МУЛЬТИКИ — Плюшевый мишка с круглыми ушками
  if (style === "teddy-ears") {
    return renderWrapper("rounded-full bg-white/95 border-2 border-[#F59E0B]", "🐻 МУЛЬТ", "text-[#EA580C]", "text-[#451A03]", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const fill = m ? "#e5e7eb" : c ? "#F59E0B" : a ? "#7DD3FC" : "#FEF3C7";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-70"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <circle cx="11" cy="12" r="5.5" fill={fill} stroke="#78350F" strokeWidth="1.8" />
            <circle cx="33" cy="12" r="5.5" fill={fill} stroke="#78350F" strokeWidth="1.8" />
            <circle cx="22" cy="24" r="14" fill={fill} stroke="#78350F" strokeWidth="2" />
            <text x="22" y="28" textAnchor="middle" fontSize="10" fontWeight="900" fill="#451A03">{c && t.symbol === "X" ? "🐻" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27h. КОЖА VIP — Гранёный стакан рокс с янтарным виски и льдом
  if (style === "leather-whiskey") {
    return renderWrapper("rounded-xl bg-[#291c12]/95 border-2 border-[#c8944a]", "🥃 КЛУБ", "text-[#e6c27a]", "text-[#f5e6cf]", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-11 flex items-center justify-center ${a ? "tv-bi-aim-sway" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 40 44" className="w-full h-full">
            <polygon points="7,8 33,8 30,38 10,38" fill="rgba(255,255,255,0.06)" stroke="#e6c27a" strokeWidth="2" />
            <polygon points="9,18 31,18 29,36 11,36" fill={m ? "#292524" : c ? "#d97706" : a ? "#b45309" : "#451a03"} />
            <rect x="13" y="20" width="7" height="7" rx="1.5" fill="rgba(255,255,255,0.35)" transform="rotate(-12 16 23)" />
            <text x="20" y="31" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">{c && t.symbol === "X" ? "🥃" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27i. ПЕРГАМЕНТ — Сургучная печать на свитке
  if (style === "paper-seals") {
    return renderWrapper("rounded-xl bg-[#fffbf5]/95 border-2 border-[#b45309]", "📜 АРХИВ", "text-[#991b1b]", "text-[#1c1917]", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const wax = m ? "#78716c" : c ? "#991b1b" : a ? "#d97706" : "#d6d3d1";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-pulse" : c ? "tv-bi-closed-glow" : "opacity-70"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <circle cx="22" cy="22" r="16.5" fill={wax} stroke="#fde68a" strokeWidth="2.5" strokeDasharray="4 2" />
            <circle cx="22" cy="22" r="12" fill="none" stroke="#fef3c7" strokeWidth="1.4" />
            <text x="22" y="25.5" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">{c && t.symbol === "X" ? "🏅" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27j. ЗОЛОТО VIP — Королевская корона с самоцветами
  if (style === "royal-crowns") {
    return renderWrapper("rounded-full bg-[#1a1206]/95 border-2 border-[#fbbf24]", "👑 VIP", "text-[#fde047]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const gold = m ? "#44403c" : c ? "#fbbf24" : a ? "#f59e0b" : "#451a03";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-10 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 44 40" className="w-full h-full">
            <polygon points="5,33 5,13 14,22 22,8 30,22 39,13 39,33" fill={gold} stroke="#fef3c7" strokeWidth="1.8" strokeLinejoin="round" />
            <circle cx="22" cy="6" r="2.2" fill="#ef4444" />
            <text x="22" y="29" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={c ? "#1c1206" : "#fff"}>{c && t.symbol === "X" ? "👑" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27f. МУЛЬТ-АРТ — Зубчатое комикс-облачко «БАБАХ!»
  if (style === "comic-boom") {
    return renderWrapper("rounded-2xl bg-white/95 border-2 border-[#FF3D7F]", "🎨 ART", "text-[#FF3D7F]", "text-[#2A1B3D]", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const fill = m ? "#e2e8f0" : c ? "#FF3D7F" : a ? "#facc15" : "#fff1f2";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-70"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <polygon points="22,2 27,10 37,7 34,17 42,22 34,27 37,37 27,34 22,42 17,34 7,37 10,27 2,22 10,17 7,7 17,10" fill={fill} stroke="#2A1B3D" strokeWidth="1.8" />
            <text x="22" y="25.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={c ? "#fff" : "#2A1B3D"}>{c && t.symbol === "X" ? "💥" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27g. МУЛЬТИКИ — Плюшевый мишка с круглыми ушками
  if (style === "teddy-ears") {
    return renderWrapper("rounded-full bg-white/95 border-2 border-[#F59E0B]", "🐻 МУЛЬТ", "text-[#EA580C]", "text-[#451A03]", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const fill = m ? "#e5e7eb" : c ? "#F59E0B" : a ? "#7DD3FC" : "#FEF3C7";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-70"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <circle cx="11" cy="12" r="5.5" fill={fill} stroke="#78350F" strokeWidth="1.8" />
            <circle cx="33" cy="12" r="5.5" fill={fill} stroke="#78350F" strokeWidth="1.8" />
            <circle cx="22" cy="24" r="14" fill={fill} stroke="#78350F" strokeWidth="2" />
            <text x="22" y="28" textAnchor="middle" fontSize="10" fontWeight="900" fill="#451A03">{c && t.symbol === "X" ? "🐻" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27h. КОЖА VIP — Гранёный стакан рокс с янтарным виски и льдом
  if (style === "leather-whiskey") {
    return renderWrapper("rounded-xl bg-[#291c12]/95 border-2 border-[#c8944a]", "🥃 КЛУБ", "text-[#e6c27a]", "text-[#f5e6cf]", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-11 flex items-center justify-center ${a ? "tv-bi-aim-sway" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 40 44" className="w-full h-full">
            <polygon points="7,8 33,8 30,38 10,38" fill="rgba(255,255,255,0.06)" stroke="#e6c27a" strokeWidth="2" />
            <polygon points="9,18 31,18 29,36 11,36" fill={m ? "#292524" : c ? "#d97706" : a ? "#b45309" : "#451a03"} />
            <rect x="13" y="20" width="7" height="7" rx="1.5" fill="rgba(255,255,255,0.35)" transform="rotate(-12 16 23)" />
            <text x="20" y="31" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">{c && t.symbol === "X" ? "🥃" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27i. ПЕРГАМЕНТ — Сургучная печать на свитке
  if (style === "paper-seals") {
    return renderWrapper("rounded-xl bg-[#fffbf5]/95 border-2 border-[#b45309]", "📜 АРХИВ", "text-[#991b1b]", "text-[#1c1917]", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const wax = m ? "#78716c" : c ? "#991b1b" : a ? "#d97706" : "#d6d3d1";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-pulse" : c ? "tv-bi-closed-glow" : "opacity-70"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <circle cx="22" cy="22" r="16.5" fill={wax} stroke="#fde68a" strokeWidth="2.5" strokeDasharray="4 2" />
            <circle cx="22" cy="22" r="12" fill="none" stroke="#fef3c7" strokeWidth="1.4" />
            <text x="22" y="25.5" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">{c && t.symbol === "X" ? "🏅" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27j. ЗОЛОТО VIP — Королевская корона с самоцветами
  if (style === "royal-crowns") {
    return renderWrapper("rounded-full bg-[#1a1206]/95 border-2 border-[#fbbf24]", "👑 VIP", "text-[#fde047]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const gold = m ? "#44403c" : c ? "#fbbf24" : a ? "#f59e0b" : "#451a03";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-10 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 44 40" className="w-full h-full">
            <polygon points="5,33 5,13 14,22 22,8 30,22 39,13 39,33" fill={gold} stroke="#fef3c7" strokeWidth="1.8" strokeLinejoin="round" />
            <circle cx="22" cy="6" r="2.2" fill="#ef4444" />
            <text x="22" y="29" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={c ? "#1c1206" : "#fff"}>{c && t.symbol === "X" ? "👑" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27k. ПРО-ЛИГА — Чемпионский Кубок с ручками и постаментом
  if (style === "proleague-trophy") {
    return renderWrapper("rounded-xl bg-[#0f172a]/95 border-2 border-[#e11d48]", "🏆 PRO", "text-[#fb7185]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const cup = m ? "#334155" : c ? "#fbbf24" : a ? "#e11d48" : "#1e293b";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-pulse" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <path d="M12 10 H6 V16 A6 6 0 0 0 12 22 M32 10 H38 V16 A6 6 0 0 1 32 22" fill="none" stroke="#fde047" strokeWidth="2" />
            <path d="M12 7 H32 V17 A10 10 0 0 1 12 17 Z" fill={cup} stroke="#fff" strokeWidth="1.8" />
            <rect x="19" y="27" width="6" height="6" fill="#fde047" />
            <rect x="13" y="33" width="18" height="4.5" rx="1.5" fill="#e11d48" stroke="#fff" strokeWidth="1.2" />
            <text x="22" y="20" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={c ? "#0f172a" : "#fff"}>{t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27l. НИТРО ГОНЩИК — Баллон закиси азота N2O с вентилем
  if (style === "nitro-bottles") {
    return renderWrapper("rounded-xl bg-[#120808]/95 border-2 border-orange-500 font-mono", "🏎️ NITRO", "text-orange-400", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const tank = m ? "#27272a" : c ? "#ea580c" : a ? "#dc2626" : "#1c1917";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-9 h-11 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 36 44" className="w-full h-full">
            <rect x="15" y="2" width="6" height="4" rx="1" fill="#fde047" />
            <rect x="12" y="6" width="12" height="3" rx="1" fill="#94a3b8" />
            <rect x="9" y="9" width="18" height="31" rx="7" fill={tank} stroke="#fdba74" strokeWidth="1.8" />
            <text x="18" y="28" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">{c && t.symbol === "X" ? "🔥" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27m. АЙТИ ОФИС — Ветка Git-коммитов с узлами CI/CD
  if (style === "it-commits") {
    return renderWrapper("rounded-xl bg-[#04120b]/95 border-2 border-emerald-400 font-mono", "💻 GIT", "text-emerald-300", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const fill = m ? "#450a0a" : c ? "#10b981" : a ? "#f59e0b" : "#064e3b";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-10 flex items-center justify-center ${a ? "tv-bi-aim-pulse" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 44 40" className="w-full h-full">
            <line x1="2" y1="20" x2="42" y2="20" stroke="#34d399" strokeWidth="2.5" />
            <circle cx="22" cy="20" r="13" fill={fill} stroke="#fde047" strokeWidth="2" />
            <text x="22" y="24" textAnchor="middle" fontSize="10" fontWeight="900" fill={c || a ? "#04120b" : "#fff"}>{c && t.symbol === "X" ? "✓" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27n. МИКРОСХЕМА — Микрочип SMD с контактными ножками
  if (style === "circuit-chips") {
    return renderWrapper("rounded-lg bg-[#0a1230]/95 border-2 border-cyan-400 font-mono", "🔌 PCB", "text-cyan-300", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const chip = m ? "#1e1b4b" : c ? "#06b6d4" : a ? "#d946ef" : "#0f172a";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-pulse" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <path d="M14 3 V8 M22 3 V8 M30 3 V8 M14 36 V41 M22 36 V41 M30 36 V41 M3 14 H8 M3 22 H8 M3 30 H8 M36 14 H41 M36 22 H41 M36 30 H41" stroke="#fde047" strokeWidth="2" />
            <rect x="8" y="8" width="28" height="28" rx="4" fill={chip} stroke="#67e8f9" strokeWidth="2" />
            <text x="22" y="26" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={c ? "#04120b" : "#fff"}>{c && t.symbol === "X" ? "⚡" : t.symbol}</text>
          </svg>
        </div>
      );
    });
  }

  // 27o. ТОКИО 2088 — Киберпанк-визор со скобками и неоновым ядром
  if (style === "tokyo-visor") {
    return renderWrapper("rounded-none bg-[#0d061c]/95 border-2 border-fuchsia-500 font-mono", "🌆 2088", "text-cyan-300", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 flex items-center justify-center border-2 font-black ${
          c ? "bg-gradient-to-br from-fuchsia-500 to-cyan-400 border-white text-slate-950 tv-bi-closed-glow"
          : m ? "bg-slate-950 border-fuchsia-950 text-fuchsia-400"
          : a ? "bg-[#2e1065] border-cyan-300 text-cyan-200 tv-bi-aim-pulse"
          : "bg-[#070410] border-cyan-500/40 text-cyan-200/55"}`}>
          <span className="absolute top-0.5 left-0.5 w-1.5 h-1.5 border-t-2 border-l-2 border-amber-300" />
          <span className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 border-b-2 border-r-2 border-amber-300" />
          <span className="text-sm leading-none">{c ? (t.symbol === "X" ? "⚡" : t.symbol) : m ? "💨" : a ? "🎯" : t.symbol}</span>
        </div>
      );
    });
  }

  // 27p. ФУТУРАМА 3000 — Капсулы пневмопочты Межпланетного экспресса
  if (style === "futurama-tubes") {
    return renderWrapper("rounded-2xl bg-[#030b17]/95 border-2 border-[#00f0ff] shadow-[0_0_20px_rgba(0,240,255,0.28)] font-mono", "🚀 EXPRESS", "text-[#00f0ff]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const core = m ? "#4c0519" : c ? "#a3e635" : a ? "#00f0ff" : "#082f49";
      const cap = m ? "#fb7185" : c ? "#ffffff" : a ? "#ef4444" : "#0e7490";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-float" : c ? "tv-bi-closed-glow" : "opacity-65"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <rect x="11" y="4" width="22" height="36" rx="11" fill={core} stroke="#67e8f9" strokeWidth="2" />
            <path d="M11 11 H33 V8 A6 6 0 0 0 27 4 H17 A6 6 0 0 0 11 8 Z" fill={cap} />
            <path d="M11 33 H33 V36 A6 6 0 0 1 27 40 H17 A6 6 0 0 1 11 36 Z" fill={cap} />
            <line x1="15" y1="13" x2="15" y2="31" stroke="#fff" strokeWidth="1.5" opacity="0.55" strokeLinecap="round" />
            <text x="22" y="25.5" textAnchor="middle" fontSize="10" fontWeight="900" fill={c || a ? "#030b17" : "#e0f2fe"}>
              {c ? (t.symbol === "X" ? "💥" : t.symbol) : m ? "🛸" : t.isBonus ? "⚡" : t.idx === 0 ? "🚀" : "🧪"}
            </text>
          </svg>
        </div>
      );
    });
  }

  // 27q. СИМПСОНЫ — Фирменные пончики Гомера с розовой глазурью и посыпкой
  if (style === "simpsons-donuts") {
    return renderWrapper("rounded-full bg-[#051630]/95 border-[3px] border-[#ffd90f] shadow-[0_0_20px_rgba(255,217,15,0.32)]", "🍩 DONUTS", "text-[#ffd90f]", "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      const icing = m ? "#0284c7" : c ? "#ff5ca8" : a ? "#ffd90f" : "#1e3a8a";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-11 h-11 flex items-center justify-center ${a ? "tv-bi-aim-hop" : c ? "tv-bi-closed-glow" : "opacity-70"}`}>
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <circle cx="22" cy="22" r="18" fill="#d97706" stroke="#0f172a" strokeWidth="2.2" />
            <path d="M6 21 C6 11, 38 11, 38 21 C38 25, 34 24, 31 26 C28 28, 25 25, 22 27 C19 29, 16 25, 13 27 C10 28, 6 25, 6 21 Z" fill={icing} />
            <circle cx="22" cy="22" r="5.5" fill="#051630" stroke="#0f172a" strokeWidth="2" />
            <rect x="13" y="13" width="3.2" height="1.5" rx="0.7" fill="#38bdf8" transform="rotate(-25 14 13)" />
            <rect x="27" y="12" width="3.2" height="1.5" rx="0.7" fill="#ffffff" transform="rotate(20 28 12)" />
            <rect x="29" y="19" width="3.2" height="1.5" rx="0.7" fill="#a3e635" transform="rotate(-35 30 19)" />
            <rect x="11" y="19" width="3.2" height="1.5" rx="0.7" fill="#fde047" transform="rotate(30 12 19)" />
            <text x="22" y="36.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff" stroke="#0f172a" strokeWidth="0.6">
              {c ? (t.symbol === "X" ? "✨" : t.symbol) : m ? "☁️" : t.isBonus ? "☢️" : t.idx === 0 ? "1" : "2"}
            </text>
          </svg>
        </div>
      );
    });
  }

  // 28. ОСТАЛЬНЫЕ СТИЛИ (Россия, Кубань, Зохан, Единороги, Мульт-арт, Мультики, Пивной Паб, Про-лига)
  const themedStyles: Record<string, {
    frameBg: string; frameBorder: string; closedCls: string; missCls: string; aimCls: string; readyCls: string;
    closedIcon: string; missIcon: string; aimIcon: string; bonusIcon: string; label: string; labelColor: string; shape: string; textDark?: boolean;
  }> = {
    "russia-stars": {
      frameBg: "bg-[#0039A6]/95", frameBorder: "border-white",
      closedCls: "bg-gradient-to-br from-white via-[#0039A6] to-[#D52B1E] border-white text-white tv-bi-closed-glow",
      missCls: "bg-[#0f172a] border-[#0039A6] text-[#93c5fd]",
      aimCls: "bg-[#D52B1E] border-white text-white tv-bi-aim-pulse",
      readyCls: "bg-[#001f5c] border-white/35 text-white/55",
      closedIcon: "⭐", missIcon: "🐻", aimIcon: "🇷🇺", bonusIcon: "👑", label: "🇷🇺 РУСЬ", labelColor: "text-white", shape: "rounded-full",
    },
    "kuban-sunflowers": {
      frameBg: "bg-[#0c4a6e]/95", frameBorder: "border-[#fbbf24]",
      closedCls: "bg-gradient-to-br from-[#f59e0b] to-[#be123c] border-[#fde047] text-white tv-bi-closed-glow",
      missCls: "bg-slate-900 border-slate-700 text-slate-300",
      aimCls: "bg-[#0369a1] border-[#fde047] text-[#fde047] tv-bi-aim-pulse",
      readyCls: "bg-[#082f49] border-[#38bdf8]/45 text-sky-200/65",
      closedIcon: "🌻", missIcon: "💨", aimIcon: "☀️", bonusIcon: "👑", label: "🌻 КУБАНЬ", labelColor: "text-[#fde047]", shape: "rounded-full",
    },
    "zohan-disco": {
      frameBg: "bg-gradient-to-r from-[#0284c7]/95 to-[#831843]/95", frameBorder: "border-[#fde047]",
      closedCls: "bg-gradient-to-br from-[#ec4899] to-[#facc15] border-white text-slate-950 tv-bi-closed-glow",
      missCls: "bg-slate-950 border-pink-900 text-pink-400",
      aimCls: "bg-[#831843] border-[#fde047] text-[#fde047] tv-bi-aim-sway",
      readyCls: "bg-[#0c4a6e] border-[#38bdf8]/45 text-[#bae6fd]/60",
      closedIcon: "🪩", missIcon: "🥤", aimIcon: "✂️", bonusIcon: "👑", label: "🪩 DISCO", labelColor: "text-[#fde047]", shape: "rounded-full",
    },
    "kids-stars": {
      frameBg: "bg-white/95", frameBorder: "border-fuchsia-500",
      closedCls: "bg-gradient-to-br from-fuchsia-500 to-amber-400 border-white text-white tv-bi-closed-glow",
      missCls: "bg-slate-100 border-slate-300 text-slate-500",
      aimCls: "bg-amber-300 border-fuchsia-600 text-slate-950 tv-bi-aim-hop",
      readyCls: "bg-pink-50 border-pink-300 text-pink-400",
      closedIcon: resolvedThemeId === "cartoon-modern" ? "💥" : resolvedThemeId === "kids-cartoon" ? "🐻" : "🦄",
      missIcon: "☁️",
      aimIcon: resolvedThemeId === "cartoon-modern" ? "🎨" : "⭐",
      bonusIcon: "👑",
      label: resolvedThemeId === "cartoon-modern" ? "🎨 ART" : "🦄 MAGIC",
      labelColor: "text-fuchsia-600",
      shape: "rounded-full",
      textDark: true,
    },
    "proleague-broadcast": {
      frameBg: resolvedThemeId === "beer-pub" ? "bg-[#241305]/95" : "bg-[#0f172a]/95",
      frameBorder: resolvedThemeId === "beer-pub" ? "border-amber-500" : "border-[#e11d48]",
      closedCls: resolvedThemeId === "beer-pub" ? "bg-gradient-to-br from-amber-600 to-emerald-600 border-amber-300 text-white tv-bi-closed-glow" : "bg-gradient-to-br from-[#e11d48] to-[#f59e0b] border-white text-white tv-bi-closed-glow",
      missCls: "bg-slate-800 border-slate-600 text-slate-400",
      aimCls: resolvedThemeId === "beer-pub" ? "bg-amber-900 border-emerald-400 text-emerald-300 tv-bi-aim-pulse" : "bg-[#e11d48]/30 border-[#fb7185] text-white tv-bi-aim-pulse",
      readyCls: "bg-slate-900 border-slate-700 text-slate-500",
      closedIcon: resolvedThemeId === "beer-pub" ? "🍺" : "🥇",
      missIcon: resolvedThemeId === "beer-pub" ? "💨" : "📉",
      aimIcon: "🎯",
      bonusIcon: resolvedThemeId === "beer-pub" ? "🍻" : "🏆",
      label: resolvedThemeId === "beer-pub" ? "🍺 PUB" : "🏆 PRO",
      labelColor: resolvedThemeId === "beer-pub" ? "text-amber-300" : "text-[#fb7185]",
      shape: "rounded-xl",
    },
  };
  const ts = themedStyles[style];
  if (ts) {
    return renderWrapper(`rounded-xl ${ts.frameBg} ${ts.frameBorder}`, ts.label, ts.labelColor, ts.textDark ? "text-slate-900" : "text-white", (t) => {
      const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
      return (
        <div key={t.idx} className={`tv-bi-slot relative w-10 h-10 ${ts.shape} flex items-center justify-center border-2 font-black ${
          c ? ts.closedCls : m ? ts.missCls : a ? ts.aimCls : ts.readyCls}`}>
          <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? (t.isBonus ? ts.bonusIcon : ts.closedIcon) : t.symbol) : m ? ts.missIcon : a ? ts.aimIcon : t.symbol}</span>
        </div>
      );
    });
  }

  // CUSTOM: универсальный обработчик настроек ballIndicator.custom прямо из файла темы
  if (style === "custom" && (themeCfg as any).custom) {
    const cCfg = (themeCfg as any).custom;
    return renderWrapper(
      `${cCfg.shape || "rounded-2xl"} ${cCfg.frameBg || "bg-slate-950/90"} ${cCfg.frameBorder || "border-white/20"}`,
      cCfg.label || "🎯 ФРЕЙМ",
      cCfg.labelColor || "text-slate-300",
      state === "BONUS" ? "text-amber-300" : state === "SECOND" ? "text-cyan-300" : "text-white",
      (t) => {
        const isClosed = t.status === "closed";
        const isMiss = t.status === "miss";
        const isAim = t.status === "aim";
        const slotCls = isClosed
          ? (cCfg.closedCls || "bg-emerald-400 border-white text-slate-950 tv-bi-closed-glow")
          : isMiss
          ? (cCfg.missCls || "bg-rose-950 border-rose-500 text-rose-300")
          : isAim
          ? (cCfg.aimCls || "bg-amber-400 border-white text-slate-950 tv-bi-aim-pulse")
          : t.isBonus
          ? (cCfg.bonusCls || cCfg.readyCls || "bg-purple-950/70 border-purple-400/50 text-purple-200")
          : (cCfg.readyCls || "bg-slate-900 border-slate-700 text-slate-400 opacity-75");

        const perBallIcon = t.isBonus
          ? (cCfg.bonusIcon || "★")
          : t.idx === 0
          ? (cCfg.ball1Icon || cCfg.aimIcon)
          : (cCfg.ball2Icon || cCfg.aimIcon);

        const displaySym = isClosed
          ? (t.symbol === "X" ? (t.isBonus ? (cCfg.bonusIcon || cCfg.closedIcon || "X") : (cCfg.closedIcon || "X")) : t.symbol)
          : isMiss
          ? (cCfg.missIcon || t.symbol)
          : (perBallIcon || t.symbol);

        return (
          <div
            key={t.idx}
            className={`tv-bi-slot relative w-10 h-10 ${cCfg.shape || "rounded-xl"} flex items-center justify-center border-2 font-black ${
              isAim && !String(cCfg.aimCls || "").includes("animate-") ? "tv-bi-aim-pulse" : ""
            } ${isClosed && !String(cCfg.closedCls || "").includes("tv-bi-") ? "tv-bi-closed-glow" : ""} ${slotCls}`}
          >
            <span className="relative z-10 text-sm leading-none">{displaySym}</span>
          </div>
        );
      }
    );
  }

  // BIATHLON: классическая мишенная установка (по умолчанию)
  return renderWrapper(`rounded-2xl ${themeCfg.frameBg || "bg-slate-950/90"} ${themeCfg.frameBorder || "border-white/20"}`, "🎯 ФРЕЙМ", "text-slate-400", state === "BONUS" ? "text-amber-300" : state === "SECOND" ? "text-cyan-300" : "text-white", (t) => {
    const isClosed = t.status === "closed", isMiss = t.status === "miss", isAim = t.status === "aim";
    return (
      <div key={t.idx} className={`tv-bi-slot relative size-9 rounded-full flex items-center justify-center border-2 ${
        isClosed ? "bg-white border-emerald-400 text-slate-950 tv-bi-closed-glow"
        : isMiss ? "bg-zinc-950 border-rose-500 text-rose-400"
        : isAim ? "bg-zinc-950 border-amber-400 text-amber-300 tv-bi-aim-pulse"
        : "bg-zinc-950 border-slate-500/70 text-slate-400 opacity-75"}`}>
        {!isClosed && <span className={`absolute inset-1 rounded-full border pointer-events-none ${isAim ? "border-amber-400/50" : isMiss ? "border-rose-500/40" : "border-white/20"}`} />}
        <span className={`relative z-10 font-black tabular-nums leading-none ${isClosed ? "text-base" : "text-xs"}`}>{t.symbol}</span>
      </div>
    );
  });
}

export default BallIndicator;
