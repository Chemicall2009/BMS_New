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

export function BallIndicator({ lane, themeId }: { lane: any; themeId?: string }) {
  const state = detectBallState(lane);
  if (!state) return null;

  const resolvedThemeId = themeId || (lane as any)?.theme || "modern-dark";
  const themeCfg = PLUGIN_THEMES[resolvedThemeId]?.ballIndicator || {};
  const style = themeCfg.style || "biathlon";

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

  // 1. PANDORA SEEDS (Аватар): биолюминесцентные медузы Эйвы с щупальцами
  if (style === "pandora-seeds") {
    return (
      <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#03152b]/95 via-[#072242]/95 to-[#160e33]/95 border border-cyan-400/60 select-none"
        data-ball={state} data-indicator-style="pandora-seeds">
        <div className="flex items-center gap-2.5">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-11 flex items-center justify-center transition-all duration-300 ${a ? "scale-110 animate-pulse" : c ? "scale-105" : "opacity-65"}`}>
                <svg viewBox="0 0 44 48" className="absolute inset-0 w-full h-full overflow-visible">
                  <path d="M8 20 C8 9, 36 9, 36 20 C36 24, 29 25, 22 25 C15 25, 8 24, 8 20 Z"
                    fill={m ? "rgba(159,18,57,0.8)" : c ? (t.isBonus ? "rgba(110,231,183,0.95)" : "rgba(34,211,238,0.95)") : a ? "rgba(139,92,246,0.9)" : "rgba(14,116,144,0.45)"}
                    stroke={m ? "#fb7185" : c ? "#ecfeff" : a ? "#67e8f9" : "#38bdf8"} strokeWidth="1.6" />
                  <path d="M13 25 Q11 35 14 44 M19 25 Q18 37 20 46 M25 25 Q26 37 24 46 M31 25 Q33 35 30 44"
                    fill="none" stroke={m ? "#fb7185" : c ? "#a5f3fc" : a ? "#c084fc" : "#38bdf8"} strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <span className={`relative z-10 -mt-2 font-black tabular-nums leading-none ${c ? "text-slate-950 text-sm" : "text-white text-xs"}`}>
                  {c && t.symbol === "X" ? (t.isBonus ? "🐉" : "💠") : t.symbol}
                </span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight pr-1">
          <div className="text-[9px] font-black uppercase tracking-[0.22em] text-cyan-300">🌿 ЭЙВА • {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 2. CYBER KATANAS (Кибер-самурай): скошенные печати сёгуна с кандзи 一 / 二 / 龍 и разрезом катаны
  if (style === "cyber-katanas") {
    const kanjiMap: Record<string, string> = { "1": "一", "2": "二", "★": "龍" };
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-none bg-[#0e0718]/95 border-2 border-rose-500 select-none"
        data-ball={state} data-indicator-style="cyber-katanas">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            const disp = (a || t.status === "ready") ? (kanjiMap[t.symbol] || t.symbol) : t.symbol;
            return (
              <div key={t.idx} className={`relative w-10 h-10 flex items-center justify-center -skew-x-12 border-2 font-black transition-all duration-300 ${
                c ? "bg-gradient-to-br from-rose-600 to-cyan-400 border-white text-slate-950 scale-105"
                : m ? "bg-zinc-950 border-rose-700 text-rose-400"
                : a ? "bg-[#3f0d24] border-cyan-300 text-cyan-200 animate-pulse"
                : "bg-zinc-950 border-rose-900/70 text-rose-300/50"}`}>
                {c && <span className="absolute inset-x-[-4px] top-1/2 h-[2.5px] bg-white -rotate-45 pointer-events-none" />}
                <span className="relative z-10 skew-x-12 text-sm leading-none">{disp}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-300">🥷 ДОДЗЁ • {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-rose-200 mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 3. KILLBILL KATANA (Убить Билла): жёлто-чёрные клинки Хаттори Ханзо с алым разрезом
  if (style === "killbill-katana") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-none bg-[#09090b]/95 border-2 border-[#facc15] select-none"
        data-ball={state} data-indicator-style="killbill-katana">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 flex items-center justify-center -skew-x-12 border-2 font-black transition-all duration-300 ${
                c ? "bg-[#facc15] border-[#dc2626] text-[#09090b] scale-105"
                : m ? "bg-[#450a0a] border-[#dc2626] text-rose-300"
                : a ? "bg-[#dc2626] border-[#facc15] text-white animate-pulse"
                : "bg-zinc-900 border-zinc-700 text-zinc-400"}`}>
                {c && <span className="absolute inset-x-[-4px] top-1/2 h-[3px] bg-[#dc2626] -rotate-45 pointer-events-none" />}
                <span className="relative z-10 skew-x-12 text-sm leading-none">{c ? (t.symbol === "X" ? (t.isBonus ? "🐉" : "⚔️") : t.symbol) : m ? "🩸" : a ? "🎯" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#facc15]">⚔️ HANZO • {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 4. JAPAN LANTERNS (Сакура): подвесные бумажные фонарики-тётин с кисточкой
  if (style === "japan-lanterns") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#1a0b24]/95 border-2 border-pink-400 select-none"
        data-ball={state} data-indicator-style="japan-lanterns">
        <div className="flex items-center gap-2.5">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className="relative flex flex-col items-center">
                <span className="w-[2px] h-1.5 bg-amber-300/70" />
                <div className={`relative w-9 h-9 rounded-2xl flex items-center justify-center border-2 font-black transition-all duration-300 ${
                  c ? "bg-gradient-to-b from-rose-500 to-pink-600 border-amber-200 text-white scale-105"
                  : m ? "bg-slate-900 border-rose-800 text-rose-400"
                  : a ? "bg-pink-400/30 border-pink-200 text-pink-100 animate-pulse"
                  : "bg-[#1a0b24] border-pink-500/40 text-pink-200/50"}`}>
                  <span className="absolute inset-x-1 top-1 h-[1.5px] bg-amber-200/50 pointer-events-none" />
                  <span className="absolute inset-x-1 bottom-1 h-[1.5px] bg-amber-200/50 pointer-events-none" />
                  <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🏮" : t.symbol) : m ? "🍃" : a ? "🌸" : t.symbol}</span>
                </div>
                <span className="w-[2px] h-1.5 bg-rose-400/70" />
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-pink-300">⛩️ ФУДЗИ • {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 5. MARIO BLOCKS (Марио): золотые ?-блоки с заклёпками по углам
  if (style === "mario-blocks") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-[#1a0f00]/95 border-2 border-[#facc15] select-none"
        data-ball={state} data-indicator-style="mario-blocks">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-md flex items-center justify-center border-[3px] font-black transition-all duration-300 ${
                c ? "bg-[#fde047] border-white text-[#9a3412] scale-105"
                : m ? "bg-stone-800 border-stone-950 text-stone-300"
                : a ? "bg-[#facc15] border-[#0f172a] text-[#0f172a] animate-bounce"
                : "bg-[#d97706] border-[#78350f] text-[#fef08a]"}`}>
                <span className="absolute top-0.5 left-0.5 w-1 h-1 bg-black/40 rounded-[1px] pointer-events-none" />
                <span className="absolute top-0.5 right-0.5 w-1 h-1 bg-black/40 rounded-[1px] pointer-events-none" />
                <span className="absolute bottom-0.5 left-0.5 w-1 h-1 bg-black/40 rounded-[1px] pointer-events-none" />
                <span className="absolute bottom-0.5 right-0.5 w-1 h-1 bg-black/40 rounded-[1px] pointer-events-none" />
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? (t.isBonus ? "⭐" : "🪙") : t.symbol) : m ? "🐢" : a ? "?" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#facc15]">🍄 WORLD {frame}-10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 6. MINECRAFT BLOCKS (Minecraft): пиксельные рудные блоки (изумруд / алмаз / обсидиан)
  if (style === "minecraft-blocks") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-none bg-[#1c1917]/95 border-2 border-[#57534e] select-none"
        data-ball={state} data-indicator-style="minecraft-blocks">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-none flex items-center justify-center border-[3px] font-black transition-all duration-300 ${
                c ? "bg-[#0e7490] border-[#22d3ee] text-white scale-105"
                : m ? "bg-stone-900 border-stone-700 text-stone-400"
                : a ? "bg-[#365314] border-[#a3e635] text-[#facc15] animate-pulse"
                : "bg-[#1c1917] border-[#57534e] text-stone-400"}`}>
                <span className="absolute inset-0 opacity-25 pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.35) 1px, transparent 1px)", backgroundSize: "8px 8px" }} />
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "💎" : t.symbol) : m ? "🧱" : a ? "⛏️" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#a3e635]">⛏️ LVL {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 7. LEGO BRICKS (LEGO): кубики конструктора с 4 объёмными штырьками (studs)
  if (style === "lego-bricks") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-md bg-[#E3000B]/95 border-2 border-[#1A1A1A] select-none"
        data-ball={state} data-indicator-style="lego-bricks">
        <div className="flex items-end gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className="relative flex flex-col items-center">
                <div className="flex gap-1 -mb-[2px] z-10">
                  <span className="w-2 h-1.5 rounded-t-sm bg-[#FFD500] border border-[#1A1A1A]" />
                  <span className="w-2 h-1.5 rounded-t-sm bg-[#FFD500] border border-[#1A1A1A]" />
                </div>
                <div className={`relative w-10 h-9 rounded-sm flex items-center justify-center border-2 font-black transition-all duration-300 ${
                  c ? "bg-[#FFD500] border-[#1A1A1A] text-[#1A1A1A] scale-105"
                  : m ? "bg-[#4A4A4A] border-[#1A1A1A] text-white"
                  : a ? "bg-[#0057A8] border-[#FFD500] text-white animate-pulse"
                  : "bg-[#FFF8E7] border-[#1A1A1A]/60 text-[#1A1A1A]/60"}`}>
                  <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🧱" : t.symbol) : m ? "🔩" : a ? "👷" : t.symbol}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#FFD500]">🧱 BUILD {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 8. PACMAN MAZE (Pac-Man): лабиринт с точками, Пакманом 😮, вишенками 🍒 и призраком 👻
  if (style === "pacman-maze") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-black/95 border-2 border-[#2563eb] select-none"
        data-ball={state} data-indicator-style="pacman-maze">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-9 h-9 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? "bg-[#2563eb]/35 border-[#facc15] text-[#facc15] scale-105"
                : m ? "bg-rose-950 border-rose-500 text-rose-300"
                : a ? "bg-[#facc15] border-white text-black animate-pulse"
                : "bg-black border-[#2563eb]/50 text-[#fde047]"}`}>
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🍒" : t.symbol) : m ? "👻" : a ? "😮" : "•"}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#facc15]">🟡 STAGE {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-[#60a5fa] mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 9. RETRO HEARTS (Ретро 8-Бит): 8-битные сердца HP и 1-UP
  if (style === "retro-hearts") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-none bg-black/95 border-2 border-[#4ade80] font-mono select-none"
        data-ball={state} data-indicator-style="retro-hearts">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-9 h-9 rounded-none flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? "bg-[#4ade80]/25 border-[#4ade80] text-[#4ade80] scale-105"
                : m ? "bg-[#1a0505] border-[#f43f5e] text-[#f43f5e]"
                : a ? "bg-[#facc15]/25 border-[#facc15] text-[#facc15] animate-pulse"
                : "bg-zinc-950 border-[#4ade80]/35 text-[#4ade80]/55"}`}>
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "❤️" : t.symbol) : m ? "💔" : a ? "👾" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#4ade80]">👾 1-UP • {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 10. POPIT BUBBLES (Поп-Ит): силиконовые пупырки с эффектом вдавливания при броске
  if (style === "popit-bubbles") {
    const colors = ["from-rose-500 to-amber-400", "from-cyan-400 to-fuchsia-500", "from-emerald-400 to-yellow-300"];
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-2xl bg-[#252159]/95 border-2 border-[#38bdf8] select-none"
        data-ball={state} data-indicator-style="popit-bubbles">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? `bg-gradient-to-br ${colors[t.idx % 3]} border-white text-slate-950 scale-95 shadow-[inset_0_3px_6px_rgba(0,0,0,0.5)]`
                : m ? "bg-slate-900 border-slate-600 text-slate-400 scale-95"
                : a ? "bg-[#38bdf8] border-white text-slate-950 scale-110 animate-bounce"
                : "bg-[#252159] border-[#38bdf8]/50 text-[#7dd3fc]"}`}>
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🫧" : t.symbol) : m ? "💨" : a ? "🎈" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#7dd3fc]">🫧 POP-IT • {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 11. FIXIES GEARS (Фиксики и Механизм): шестерёнки Помогатора с зубцами и вращением
  if (style === "fixies-gears") {
    const isSteampunk = resolvedThemeId === "mechanism";
    return (
      <div className={`inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full ${isSteampunk ? "bg-[#1a1206]/95 border-amber-500" : "bg-[#431407]/95 border-[#fb923c]"} border-2 select-none`}
        data-ball={state} data-indicator-style="fixies-gears">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-full flex items-center justify-center border-2 border-dashed font-black transition-all duration-300 ${
                c ? "bg-gradient-to-br from-[#ea580c] to-[#facc15] border-white text-[#1c1917] scale-105"
                : m ? "bg-stone-900 border-stone-600 text-stone-400"
                : a ? (isSteampunk ? "bg-[#78350f] border-amber-300 text-amber-200 animate-spin [animation-duration:3s]" : "bg-[#0284c7] border-[#7dd3fc] text-white animate-spin [animation-duration:3s]")
                : "bg-black/50 border-amber-500/40 text-amber-200/55"}`}>
                <span className={`relative z-10 text-sm leading-none ${a ? "animate-spin [animation-duration:3s] [animation-direction:reverse]" : ""}`}>{c ? (t.symbol === "X" ? (isSteampunk ? "⚙️" : "💡") : t.symbol) : m ? "🔩" : a ? "🔧" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className={`text-[9px] font-black uppercase tracking-[0.2em] ${isSteampunk ? "text-amber-300" : "text-[#fdba74]"}`}>{isSteampunk ? "⚙️ STEAM" : "⚙️ ТЫДЫЩ"} • {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 12. WOT SHELLS (Танки WoT): вертикальные танковые снаряды с боеголовкой
  if (style === "wot-shells") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-[#141a11]/95 border-2 border-[#f97316] font-mono select-none"
        data-ball={state} data-indicator-style="wot-shells">
        <div className="flex items-end gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-9 h-11 rounded-t-full rounded-b-sm flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? "bg-gradient-to-t from-[#65a30d] to-[#f97316] border-[#fde047] text-white scale-105"
                : m ? "bg-zinc-900 border-slate-600 text-slate-400"
                : a ? "bg-[#3f6212] border-[#bef264] text-[#fef08a] animate-pulse"
                : "bg-[#1a2216] border-[#65a30d]/45 text-lime-200/50"}`}>
                <span className="absolute inset-x-1 bottom-1 h-[2px] bg-black/30 pointer-events-none" />
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "💥" : t.symbol) : m ? "🛡️" : a ? "🎯" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#fb923c]">🪖 ЗАЛП {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-[#ecfccb] mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 13. MILITARY RADAR (Милитари): круглый тактический радар с перекрестием прицела
  if (style === "military-radar") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-[#1a2216]/95 border-2 border-[#65a30d] font-mono select-none"
        data-ball={state} data-indicator-style="military-radar">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300 overflow-hidden ${
                c ? "bg-[#4d7c0f] border-[#bef264] text-[#f7fee7] scale-105"
                : m ? "bg-zinc-950 border-rose-600 text-rose-400"
                : a ? "bg-[#3f6212] border-[#a3e635] text-[#fef08a] animate-pulse"
                : "bg-[#0e120b] border-[#65a30d]/45 text-[#a3e635]/50"}`}>
                {a && <span className="absolute inset-x-1 top-1/2 h-[1.5px] bg-[#bef264]/70 pointer-events-none" />}
                {a && <span className="absolute inset-y-1 left-1/2 w-[1.5px] bg-[#bef264]/70 pointer-events-none" />}
                {a && <span className="absolute inset-1 rounded-full border border-[#a3e635]/40 pointer-events-none" />}
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🎖️" : t.symbol) : m ? "💨" : a ? "🎯" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#a3e635]">🪖 РУБЕЖ {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-[#f7fee7] mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 14. MATRIX CODE (Матрица): ячейки цифрового терминала [01] / [10]
  if (style === "matrix-code") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-none bg-black/95 border-2 border-emerald-500 font-mono select-none"
        data-ball={state} data-indicator-style="matrix-code">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-none flex items-center justify-center border font-black transition-all duration-300 overflow-hidden ${
                c ? "bg-emerald-500/30 border-emerald-300 text-emerald-100 scale-105"
                : m ? "bg-rose-950/80 border-rose-500 text-rose-400"
                : a ? "bg-emerald-400/20 border-emerald-300 text-[#6ee7b7] animate-pulse"
                : "bg-black border-emerald-800 text-emerald-600"}`}>
                {a && <span className="absolute inset-x-0 h-[2px] bg-emerald-300/60 animate-pulse pointer-events-none" style={{ top: "30%" }} />}
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "💊" : t.symbol) : m ? "00" : a ? "01" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-300">💊 NODE {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-emerald-100 mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 15. CYBER HUD (Кибер-неон / Киберпанк / Токио 2088 / Айти Офис / Микросхема): тактический визор со скобками
  if (style === "cyber-hud") {
    const isIt = resolvedThemeId === "it-office";
    const isCircuit = resolvedThemeId === "circuit";
    const isTokyo = resolvedThemeId === "tokyo-drift-2088";
    const tag = isIt ? "💻 GIT" : isCircuit ? "🔌 PCB" : isTokyo ? "🌆 2088" : "⚡ HUD";
    return (
      <div className={`inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg ${isIt ? "bg-[#04120b]/95 border-emerald-400" : "bg-[#050818]/95 border-cyan-400"} border-2 font-mono select-none`}
        data-ball={state} data-indicator-style="cyber-hud">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? (isIt ? "bg-emerald-500/30 border-emerald-300 text-emerald-100 scale-105" : "bg-cyan-500/30 border-cyan-300 text-cyan-100 scale-105")
                : m ? "bg-rose-950/70 border-rose-500 text-rose-300"
                : a ? "bg-fuchsia-500/25 border-amber-300 text-white animate-pulse"
                : "bg-slate-950 border-cyan-500/35 text-cyan-400/50"}`}>
                <span className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-current opacity-70 pointer-events-none" />
                <span className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-current opacity-70 pointer-events-none" />
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? (isIt ? "✅" : "⚡") : t.symbol) : m ? (isIt ? "🐛" : "💨") : a ? (isIt ? "⌨️" : "🎯") : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className={`text-[9px] font-black uppercase tracking-[0.2em] ${isIt ? "text-emerald-300" : "text-cyan-300"}`}>{tag} • {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 16. GTA WANTED (GTA 6): звёзды розыска Vice City с красно-синим проблеском
  if (style === "gta-wanted") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#12002e]/95 to-[#2e0018]/95 border-2 border-[#ff2a85] select-none"
        data-ball={state} data-indicator-style="gta-wanted">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-lg flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? "bg-gradient-to-br from-[#ff2a85] to-[#00f0ff] border-white text-slate-950 scale-105"
                : m ? "bg-rose-950 border-rose-500 text-rose-300"
                : a ? "bg-[#00f0ff]/25 border-[#00f0ff] text-[#00f0ff] animate-pulse"
                : "bg-black/60 border-fuchsia-500/40 text-fuchsia-300/45"}`}>
                {a && <span className="absolute -top-1 inset-x-1 h-1 rounded-full bg-gradient-to-r from-red-500 to-blue-500 animate-pulse pointer-events-none" />}
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "⭐" : t.symbol) : m ? "🚓" : a ? "🚨" : "☆"}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#00f0ff]">🌴 VICE • {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-[#ff2a85] mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 17. JDM TACHOMETER (JDM Дрифт / Нитро Гонщик): циферблаты тахометра RPM с красной зоной
  if (style === "jdm-tachometer") {
    const isNitro = resolvedThemeId === "nitro-racer";
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#090d16]/95 border-2 border-[#ef4444] select-none"
        data-ball={state} data-indicator-style="jdm-tachometer">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-full flex items-center justify-center border-[3px] font-black transition-all duration-300 ${
                c ? "bg-gradient-to-tr from-[#ef4444] to-[#f97316] border-[#fde047] text-white scale-105"
                : m ? "bg-zinc-900 border-slate-600 text-slate-400"
                : a ? "bg-[#38bdf8]/25 border-[#38bdf8] text-[#e0f2fe] animate-pulse"
                : "bg-slate-950 border-red-900/70 text-red-400/50"}`}>
                <svg viewBox="0 0 40 40" className="absolute inset-0 w-full h-full pointer-events-none">
                  <path d="M 31 9 A 15 15 0 0 1 35 20" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
                  {a && <line x1="20" y1="20" x2="30" y2="11" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />}
                </svg>
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🔥" : t.symbol) : m ? "💨" : a ? (isNitro ? "🏁" : "🏎️") : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#f87171]">🏎️ {isNitro ? "NITRO" : "RPM"} {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 18. COSMIC ORBITS (Космос): планеты на орбитах с кольцом Сатурна
  if (style === "cosmic-orbits") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#090d24]/95 border-2 border-indigo-400 select-none"
        data-ball={state} data-indicator-style="cosmic-orbits">
        <div className="flex items-center gap-2.5">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? "bg-gradient-to-br from-[#6366f1] to-[#c084fc] border-[#e0e7ff] text-white scale-105"
                : m ? "bg-slate-950 border-rose-500/70 text-rose-300"
                : a ? "bg-[#312e81] border-[#a5b4fc] text-[#e0e7ff] animate-pulse"
                : "bg-[#090d24] border-indigo-500/35 text-indigo-300/45"}`}>
                <span className="absolute inset-[-4px] rounded-full border border-indigo-300/30 -rotate-12 scale-y-50 pointer-events-none" />
                {a && <span className="absolute -top-1 left-1/2 w-1.5 h-1.5 rounded-full bg-[#e0e7ff] animate-ping pointer-events-none" />}
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🌟" : t.symbol) : m ? "☄️" : a ? "🪐" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-indigo-300">🚀 ОРБИТА {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 19. OCEAN PEARLS (Океан): морские жемчужины в раковинах
  if (style === "ocean-pearls") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#062836]/95 border-2 border-cyan-400 select-none"
        data-ball={state} data-indicator-style="ocean-pearls">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? "bg-gradient-to-br from-[#06b6d4] to-[#2dd4bf] border-white text-slate-950 scale-105"
                : m ? "bg-[#042f2e] border-rose-400/70 text-rose-200"
                : a ? "bg-[#155e75] border-[#67e8f9] text-[#ecfeff] animate-pulse"
                : "bg-[#062836] border-cyan-500/35 text-cyan-200/45"}`}>
                <span className="absolute top-1 left-1.5 w-2 h-1.5 rounded-full bg-white/50 blur-[1px] pointer-events-none" />
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🦪" : t.symbol) : m ? "🌊" : a ? "🫧" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-300">🌊 ВОЛНА {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 20. PERSIA HOURGLASS (Принц Персии): золотые ромбы Песков Времени (rotate-45)
  if (style === "persia-hourglass") {
    return (
      <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-lg bg-[#1a0d04]/95 border-2 border-amber-500 select-none"
        data-ball={state} data-indicator-style="persia-hourglass">
        <div className="flex items-center gap-3">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-9 h-9 rounded-md rotate-45 flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? "bg-gradient-to-br from-[#f59e0b] to-[#0d9488] border-[#fef3c7] text-white scale-105"
                : m ? "bg-[#3d210b] border-rose-500/70 text-rose-300"
                : a ? "bg-[#0d9488]/35 border-[#2dd4bf] text-[#fef3c7] animate-pulse"
                : "bg-[#1a0d04] border-amber-500/40 text-amber-200/45"}`}>
                <span className="relative z-10 -rotate-45 text-sm leading-none">{c ? (t.symbol === "X" ? "🗡️" : t.symbol) : m ? "🌪️" : a ? "⏳" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#2dd4bf]">⏳ ПЕСКИ {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-amber-100 mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 21. DRAGON FLAME (Драконий Кузнец): раскалённые щиты дракона
  if (style === "dragon-flame") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#140b06]/95 border-2 border-orange-500 select-none"
        data-ball={state} data-indicator-style="dragon-flame">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-b-2xl rounded-t-md flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? "bg-gradient-to-br from-orange-600 to-emerald-500 border-emerald-200 text-white scale-105"
                : m ? "bg-stone-950 border-orange-950 text-orange-400"
                : a ? "bg-[#431407] border-emerald-300 text-emerald-200 animate-pulse"
                : "bg-[#0c0a09] border-orange-500/40 text-orange-200/50"}`}>
                <span className="absolute inset-x-2 top-1 h-[1.5px] bg-emerald-300/40 pointer-events-none" />
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🔥" : t.symbol) : m ? "💨" : a ? "⚒️" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-300">🐉 FORGE {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-orange-100 mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 22. MK DRAGON (Mortal Kombat): боевые медальоны турнира Смертельной Битвы
  if (style === "mk-dragon") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-black/95 border-2 border-[#dc2626] select-none"
        data-ball={state} data-indicator-style="mk-dragon">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? "bg-gradient-to-br from-[#f59e0b] via-[#dc2626] to-[#7f1d1d] border-[#fde047] text-white scale-105"
                : m ? "bg-black border-rose-800 text-rose-500"
                : a ? "bg-black border-[#ef4444] text-[#fde047] animate-pulse"
                : "bg-zinc-950 border-amber-900/60 text-amber-500/50"}`}>
                <span className="absolute inset-1 rounded-full border border-amber-500/30 pointer-events-none" />
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🐉" : t.symbol) : m ? "💀" : a ? "🔥" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#fde047]">🐉 ROUND {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-rose-200 mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 23. FOOTBALL SCOREBOARD (Футбол): табло стадиона с мячами и карточками
  if (style === "football-scoreboard") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-[#041408]/95 border-2 border-[#00e676] select-none"
        data-ball={state} data-indicator-style="football-scoreboard">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300 overflow-hidden ${
                c ? "bg-gradient-to-br from-[#00e676] to-[#15803d] border-white text-slate-950 scale-105"
                : m ? "bg-amber-950 border-amber-400 text-amber-300"
                : a ? "bg-white/20 border-white text-white animate-pulse"
                : "bg-[#041408] border-emerald-500/40 text-emerald-200/50"}`}>
                <span className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)", backgroundSize: "6px 6px" }} />
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🏆" : t.symbol) : m ? "🟨" : a ? "⚽" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#00e676]">⚽ ТАЙМ {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 24. HANDOFF YARDS (Арена): ярдовая разметка американского футбола
  if (style === "handoff-yards") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-[#064E3B]/95 border-2 border-[#FBBF24] select-none"
        data-ball={state} data-indicator-style="handoff-yards">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-lg flex items-center justify-center border-2 font-black transition-all duration-300 overflow-hidden ${
                c ? "bg-[#FBBF24] border-white text-[#064E3B] scale-105"
                : m ? "bg-rose-950 border-rose-500 text-rose-300"
                : a ? "bg-[#DC2626] border-white text-white animate-pulse"
                : "bg-[#04392b] border-[#FBBF24]/35 text-[#FEF3C7]/50"}`}>
                <span className="absolute inset-y-0 left-1 w-[1.5px] bg-white/30 pointer-events-none" />
                <span className="absolute inset-y-0 right-1 w-[1.5px] bg-white/30 pointer-events-none" />
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🔥" : t.symbol) : m ? "🚩" : a ? "🏈" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#FCD34D]">🏈 DOWN {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 25. DIAMOND SPARKLE (Бриллианты): огранённые алмазные ромбы с внутренними гранями
  if (style === "diamond-sparkle") {
    return (
      <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-xl bg-[#150818]/95 border-2 border-pink-500 select-none"
        data-ball={state} data-indicator-style="diamond-sparkle">
        <div className="flex items-center gap-3">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-9 h-9 rounded-sm rotate-45 flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? "bg-gradient-to-br from-pink-500 to-amber-300 border-white text-slate-950 scale-105"
                : m ? "bg-stone-950 border-pink-900 text-pink-400"
                : a ? "bg-[#831843] border-amber-300 text-amber-200 animate-pulse"
                : "bg-[#0d0510] border-pink-500/40 text-pink-200/50"}`}>
                <svg viewBox="0 0 36 36" className="absolute inset-0 w-full h-full pointer-events-none opacity-50">
                  <path d="M0 12 L36 12 M12 0 L18 12 L24 0 M18 12 L18 36" stroke="white" strokeWidth="1" fill="none" />
                </svg>
                <span className="relative z-10 -rotate-45 text-sm leading-none">{c ? (t.symbol === "X" ? "💎" : t.symbol) : m ? "🌸" : a ? "✨" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-amber-300">💎 LUXE • {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 26. ROYAL CREST (Золото VIP / Пергамент / Кожа VIP): гербовые щиты и печати
  if (style === "royal-crest") {
    const isPaper = resolvedThemeId === "paper";
    const isLeather = resolvedThemeId === "leather";
    const label = isPaper ? "📜 СВИТОК" : isLeather ? "🥃 КЛУБ" : "👑 VIP";
    return (
      <div className={`inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl ${isPaper ? "bg-[#fffbf5]/95 border-[#b45309]" : isLeather ? "bg-[#291c12]/95 border-[#c8944a]" : "bg-[#1a1206]/95 border-[#fbbf24]"} border-2 select-none`}
        data-ball={state} data-indicator-style="royal-crest">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 rounded-b-2xl rounded-t-md flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? "bg-gradient-to-br from-[#fbbf24] to-[#b45309] border-[#fef3c7] text-white scale-105"
                : m ? "bg-stone-800 border-stone-600 text-stone-400"
                : a ? "bg-amber-500/25 border-amber-300 text-amber-200 animate-pulse"
                : isPaper ? "bg-[#f5efe6] border-[#c2a878] text-[#78350f]/60" : "bg-black/50 border-amber-500/35 text-amber-200/50"}`}>
                <span className="absolute inset-x-2 top-1 h-[1.5px] bg-current opacity-30 pointer-events-none" />
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? (isPaper ? "🏅" : isLeather ? "🥃" : "👑") : t.symbol) : m ? "🍂" : a ? (isPaper ? "✒️" : "💎") : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className={`text-[9px] font-black uppercase tracking-[0.2em] ${isPaper ? "text-[#991b1b]" : "text-[#fde047]"}`}>{label} • {frame}/10</div>
          <div className={`text-xs font-black uppercase tracking-wider mt-0.5 ${isPaper ? "text-[#1c1917]" : "text-white"}`}>{caption}</div>
        </div>
      </div>
    );
  }

  // 27. NEWYEAR ORNAMENTS (Новый год): ёлочные шары с золотым колпачком сверху
  if (style === "newyear-ornaments") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#09152b]/95 border-2 border-[#fbbf24] select-none"
        data-ball={state} data-indicator-style="newyear-ornaments">
        <div className="flex items-end gap-2.5">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className="relative flex flex-col items-center">
                <span className="w-2 h-1.5 rounded-t-sm bg-[#fde047] border border-[#b45309] -mb-[2px] z-10" />
                <div className={`relative w-9 h-9 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300 ${
                  c ? "bg-gradient-to-br from-[#fbbf24] to-[#dc2626] border-white text-white scale-105"
                  : m ? "bg-slate-900 border-sky-700 text-sky-300"
                  : a ? "bg-[#0284c7] border-[#fde047] text-white animate-pulse"
                  : "bg-[#060b19] border-sky-400/40 text-sky-200/50"}`}>
                  <span className="absolute top-1 left-1.5 w-2 h-1.5 rounded-full bg-white/40 blur-[1px] pointer-events-none" />
                  <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? "🎄" : t.symbol) : m ? "⛄" : a ? "❄️" : t.symbol}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#fde047]">🎅 НГ • {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // 28. THEMED PILLS & BADGES (Россия, Кубань, Зохан, Колобок, Лабубу, Мультики, Единороги, Мульт-арт, Пивной Паб, Про-лига)
  const themedStyles: Record<string, {
    frameBg: string; frameBorder: string; closedCls: string; missCls: string; aimCls: string; readyCls: string;
    closedIcon: string; missIcon: string; aimIcon: string; bonusIcon: string; label: string; labelColor: string; shape: string; textDark?: boolean;
  }> = {
    "russia-stars": {
      frameBg: "bg-[#0039A6]/95", frameBorder: "border-white",
      closedCls: "bg-gradient-to-br from-white via-[#0039A6] to-[#D52B1E] border-white text-white scale-105",
      missCls: "bg-[#0f172a] border-[#0039A6] text-[#93c5fd]",
      aimCls: "bg-[#D52B1E] border-white text-white animate-pulse",
      readyCls: "bg-[#001f5c] border-white/35 text-white/55",
      closedIcon: "⭐", missIcon: "🐻", aimIcon: "🇷🇺", bonusIcon: "👑", label: "🇷🇺 РУСЬ", labelColor: "text-white", shape: "rounded-full",
    },
    "kuban-sunflowers": {
      frameBg: "bg-[#0c4a6e]/95", frameBorder: "border-[#fbbf24]",
      closedCls: "bg-gradient-to-br from-[#f59e0b] to-[#be123c] border-[#fde047] text-white scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-300",
      aimCls: "bg-[#0369a1] border-[#fde047] text-[#fde047] animate-pulse",
      readyCls: "bg-[#082f49] border-[#38bdf8]/45 text-sky-200/65",
      closedIcon: "🌻", missIcon: "💨", aimIcon: "☀️", bonusIcon: "👑", label: "🌻 КУБАНЬ", labelColor: "text-[#fde047]", shape: "rounded-full",
    },
    "zohan-disco": {
      frameBg: "bg-gradient-to-r from-[#0284c7]/95 to-[#831843]/95", frameBorder: "border-[#fde047]",
      closedCls: "bg-gradient-to-br from-[#ec4899] to-[#facc15] border-white text-slate-950 scale-105",
      missCls: "bg-slate-950 border-pink-900 text-pink-400",
      aimCls: "bg-[#831843] border-[#fde047] text-[#fde047] animate-pulse",
      readyCls: "bg-[#0c4a6e] border-[#38bdf8]/45 text-[#bae6fd]/60",
      closedIcon: "🪩", missIcon: "🥤", aimIcon: "✂️", bonusIcon: "👑", label: "🪩 DISCO", labelColor: "text-[#fde047]", shape: "rounded-full",
    },
    "kolobok-buns": {
      frameBg: "bg-[#78350f]/95", frameBorder: "border-[#fde047]",
      closedCls: "bg-gradient-to-br from-[#fde047] to-[#d97706] border-[#fffbeb] text-[#451a03] scale-105",
      missCls: "bg-[#451a03] border-[#92400e] text-[#fde68a]",
      aimCls: "bg-[#15803d] border-[#fef08a] text-white animate-pulse",
      readyCls: "bg-[#2d1206] border-[#f59e0b]/35 text-[#fde68a]/55",
      closedIcon: "🥯", missIcon: "🦊", aimIcon: "🌾", bonusIcon: "👑", label: "🥯 СКАЗКА", labelColor: "text-[#fde047]", shape: "rounded-full",
    },
    "kids-stars": {
      frameBg: resolvedThemeId === "labubu" ? "bg-[#23120b]/95" : "bg-white/95",
      frameBorder: resolvedThemeId === "labubu" ? "border-[#34d399]" : "border-fuchsia-500",
      closedCls: "bg-gradient-to-br from-fuchsia-500 to-amber-400 border-white text-white scale-105",
      missCls: "bg-slate-100 border-slate-300 text-slate-500",
      aimCls: "bg-amber-300 border-fuchsia-600 text-slate-950 animate-bounce",
      readyCls: resolvedThemeId === "labubu" ? "bg-[#1a0f08] border-[#e6b88a]/35 text-[#f3cfa8]/55" : "bg-pink-50 border-pink-300 text-pink-400",
      closedIcon: resolvedThemeId === "labubu" ? "🧸" : resolvedThemeId === "cartoon-modern" ? "💥" : resolvedThemeId === "kids-cartoon" ? "🐻" : "🦄",
      missIcon: resolvedThemeId === "labubu" ? "🍂" : "☁️",
      aimIcon: resolvedThemeId === "labubu" ? "💖" : resolvedThemeId === "cartoon-modern" ? "🎨" : "⭐",
      bonusIcon: "👑",
      label: resolvedThemeId === "labubu" ? "🧸 PLUSH" : resolvedThemeId === "cartoon-modern" ? "🎨 ART" : "🦄 MAGIC",
      labelColor: resolvedThemeId === "labubu" ? "text-[#6ee7b7]" : "text-fuchsia-600",
      shape: "rounded-full",
      textDark: resolvedThemeId !== "labubu",
    },
    "proleague-broadcast": {
      frameBg: resolvedThemeId === "beer-pub" ? "bg-[#241305]/95" : "bg-[#0f172a]/95",
      frameBorder: resolvedThemeId === "beer-pub" ? "border-amber-500" : "border-[#e11d48]",
      closedCls: resolvedThemeId === "beer-pub" ? "bg-gradient-to-br from-amber-600 to-emerald-600 border-amber-300 text-white scale-105" : "bg-gradient-to-br from-[#e11d48] to-[#f59e0b] border-white text-white scale-105",
      missCls: "bg-slate-800 border-slate-600 text-slate-400",
      aimCls: resolvedThemeId === "beer-pub" ? "bg-amber-900 border-emerald-400 text-emerald-300 animate-pulse" : "bg-[#e11d48]/30 border-[#fb7185] text-white animate-pulse",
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
    return (
      <div className={`inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl ${ts.frameBg} border-2 ${ts.frameBorder} select-none`}
        data-ball={state} data-indicator-style={style}>
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={`relative w-10 h-10 ${ts.shape} flex items-center justify-center border-2 font-black transition-all duration-300 ${
                c ? ts.closedCls : m ? ts.missCls : a ? ts.aimCls : ts.readyCls}`}>
                <span className="relative z-10 text-sm leading-none">{c ? (t.symbol === "X" ? (t.isBonus ? ts.bonusIcon : ts.closedIcon) : t.symbol) : m ? ts.missIcon : a ? ts.aimIcon : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className={`text-[9px] font-black uppercase tracking-[0.2em] ${ts.labelColor}`}>{ts.label} • {frame}/10</div>
          <div className={`text-xs font-black uppercase tracking-wider mt-0.5 ${ts.textDark ? "text-slate-900" : "text-white"}`}>{caption}</div>
        </div>
      </div>
    );
  }

  // ═══ BIATHLON: классическая мишенная установка (default) ═══
  return (
    <div className={[
      "inline-flex items-center gap-3 px-3.5 py-1.5 rounded-2xl border select-none transition-all duration-300",
      themeCfg.frameBg || "bg-slate-950/90",
      themeCfg.frameBorder || "border-white/20",
    ].join(" ")} data-ball={state} data-indicator-style={style} title={`Фрейм ${frame}/10 · ${caption}`}>
      <div className="flex items-center gap-2">
        {slots.map((t) => {
          const isClosed = t.status === "closed";
          const isMiss = t.status === "miss";
          const isAim = t.status === "aim";
          return (
            <div key={t.idx} className={[
              "relative size-9 rounded-full flex items-center justify-center transition-all duration-300 border-2",
              isClosed ? [themeCfg.closedBg || "bg-white", themeCfg.closedBorder || "border-emerald-400", themeCfg.closedText || "text-slate-950", "scale-105"].join(" ")
              : isMiss ? "bg-zinc-950 border-rose-500 text-rose-400"
              : isAim ? ["bg-zinc-950 animate-pulse", themeCfg.aimBorder || "border-amber-400", themeCfg.aimText || "text-amber-300"].join(" ")
              : "bg-zinc-950 border-slate-500/70 text-slate-400 opacity-75",
            ].join(" ")}>
              {!isClosed && <span className={["absolute inset-1 rounded-full border pointer-events-none", isAim ? "border-amber-400/50" : isMiss ? "border-rose-500/40" : "border-white/20"].join(" ")} />}
              {isAim && (<>
                <span className={["absolute inset-x-1.5 top-1/2 h-[1.5px] pointer-events-none", themeCfg.aimCrosshair || "bg-amber-400/75"].join(" ")} />
                <span className={["absolute inset-y-1.5 left-1/2 w-[1.5px] pointer-events-none", themeCfg.aimCrosshair || "bg-amber-400/75"].join(" ")} />
              </>)}
              <span className={["relative z-10 font-black tabular-nums leading-none", isClosed ? "text-base" : "text-xs"].join(" ")}>{t.symbol}</span>
            </div>
          );
        })}
      </div>
      <div className="text-left leading-tight">
        <div className={["text-[9px] font-black uppercase tracking-[0.2em]", themeCfg.labelColor || "text-slate-400"].join(" ")}>ФРЕЙМ {frame}/10</div>
        <div className={["text-xs font-black uppercase tracking-wider mt-0.5",
          state === "BONUS" ? (themeCfg.bonusText || "text-amber-300") : state === "SECOND" ? (themeCfg.aimText || "text-cyan-300") : "text-white"].join(" ")}>{caption}</div>
      </div>
    </div>
  );
}

export default BallIndicator;
