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
interface ShotSlot { idx: number; label: string; status: TargetStatus; symbol: string; }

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
    const numLabel = i === 2 ? "★" : String(i + 1);
    const hasRoll = i < rolls.length;
    const isFoul = hasRoll && globalStart >= 0 && foulRolls.includes(globalStart + i);
    if (hasRoll) {
      const val = Number(rolls[i] ?? 0);
      if (isFoul) slots.push({ idx: i, label: numLabel, status: "miss", symbol: "F" });
      else if (val === 0) slots.push({ idx: i, label: numLabel, status: "miss", symbol: "-" });
      else if (val === 10) slots.push({ idx: i, label: numLabel, status: "closed", symbol: "X" });
      else if (i > 0 && Number(rolls[i-1] ?? 0) !== 10 && Number(rolls[i-1] ?? 0) + val === 10)
        slots.push({ idx: i, label: numLabel, status: "closed", symbol: "/" });
      else slots.push({ idx: i, label: numLabel, status: "closed", symbol: String(val) });
    } else if (i === ball - 1) {
      slots.push({ idx: i, label: numLabel, status: "aim", symbol: numLabel });
    } else {
      slots.push({ idx: i, label: numLabel, status: "ready", symbol: numLabel });
    }
  }

  const caption = state === "BONUS" ? "БОНУСНЫЙ ШАР" : state === "SECOND" ? "2-Й БРОСОК" : "1-Й БРОСОК";


  // ═══ CUSTOM PLUGIN THEME (высший приоритет над встроенными style) ═══

  if ((themeCfg as any).custom) {

    const c = (themeCfg as any).custom;

    const shape = c.shape || "rounded-xl";

    return (

      <div className={`inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl ${c.frameBg || "bg-slate-950/95"} border-2 ${c.frameBorder || "border-cyan-400"} select-none`} data-ball={state} data-indicator-style="custom-plugin">

        <div className="flex items-center gap-2">

          {slots.map((t) => {

            const isClosed = t.status === "closed", isMiss = t.status === "miss", isAim = t.status === "aim";

            const isBonus = t.idx === 2;
            const slotCls = isClosed ? (isBonus && c.bonusCls ? c.bonusCls : (c.closedCls || "bg-cyan-500 border-white text-white scale-105"))

              : isMiss ? (c.missCls || "bg-slate-900 border-slate-700 text-slate-400")

              : isAim ? (isBonus && c.bonusCls ? `${c.bonusCls} animate-pulse` : (c.aimCls || "bg-fuchsia-900/90 border-cyan-300 text-cyan-200 animate-pulse"))

              : (c.readyCls || "bg-slate-950 border-fuchsia-500/45 text-fuchsia-200/55");

            return (

              <div key={t.idx} className={`relative w-10 h-10 ${shape} flex items-center justify-center border-2 font-black transition-all duration-300 ${slotCls}`}>

                <span className="text-sm leading-none">{isClosed ? (t.symbol === "X" ? (isBonus && c.bonusIcon ? c.bonusIcon : (c.closedIcon || "⚡")) : t.symbol) : isMiss ? (c.missIcon || "💨") : isAim ? (isBonus && c.bonusIcon ? c.bonusIcon : (c.aimIcon || "🎯")) : t.symbol}</span>

              </div>

            );

          })}

        </div>

        <div className="text-left leading-tight">

          <div className={`text-[9px] font-black uppercase tracking-[0.2em] ${c.labelColor || "text-cyan-300"}`}>{c.label || "CUSTOM"} {frame}/10</div>

          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>

        </div>

      </div>

    );

  }

  // ═══ PANDORA SEEDS: медузы-семена Древа Душ ═══
  if (style === "pandora-seeds") {
    return (
      <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#03152b]/95 via-[#072242]/95 to-[#160e33]/95 border border-cyan-400/50 shadow-[0_0_25px_rgba(34,211,238,0.35)] backdrop-blur-md select-none"
        data-ball={state} data-indicator-style="pandora-seeds">
        <div className="flex items-center gap-2.5">
          {slots.map((t) => {
            const isClosed = t.status === "closed";
            const isMiss = t.status === "miss";
            const isAim = t.status === "aim";
          const isBonus = t.idx === 2;
            return (
              <div key={t.idx} className={["relative w-10 h-11 flex items-center justify-center transition-all duration-300",
                isAim ? "scale-110 animate-pulse" : isClosed ? "scale-105" : "opacity-65"].join(" ")}>
                <svg viewBox="0 0 44 48" className="absolute inset-0 w-full h-full overflow-visible">
                  <defs>
                    <radialGradient id={`eywa-${t.idx}`} cx="50%" cy="38%" r="55%">
                      <stop offset="0%" stopColor={isMiss ? "#fda4af" : isClosed ? "#ffffff" : isAim ? "#a5f3fc" : "#38bdf8"} />
                      <stop offset="55%" stopColor={isMiss ? "#e11d48" : isClosed ? "#22d3ee" : isAim ? "#8b5cf6" : "#0369a1"} />
                      <stop offset="100%" stopColor="transparent" />
                    </radialGradient>
                  </defs>
                  {(isAim || isClosed) && <circle cx="22" cy="18" r="17" fill={`url(#eywa-${t.idx})`} opacity={isClosed ? 0.75 : 0.55} />}
                  <path d="M9 20 C9 10, 35 10, 35 20 C35 24, 29 25, 22 25 C15 25, 9 24, 9 20 Z"
                    fill={isMiss ? "rgba(159,18,57,0.75)" : isClosed ? "rgba(34,211,238,0.92)" : isAim ? "rgba(139,92,246,0.85)" : "rgba(14,116,144,0.45)"}
                    stroke={isMiss ? "#fb7185" : isClosed ? "#ecfeff" : isAim ? "#67e8f9" : "#38bdf8"} strokeWidth="1.6" />
                  <path d="M14 25 Q12 34 15 43 M19 25 Q18 36 20 45 M25 25 Q26 36 24 45 M30 25 Q32 34 29 43"
                    fill="none" stroke={isMiss ? "#fb7185" : isClosed ? "#a5f3fc" : isAim ? "#c084fc" : "#38bdf8"}
                    strokeWidth="1.4" strokeLinecap="round" opacity={isAim || isClosed ? 0.95 : 0.45} />
                </svg>
                <span className={["relative z-10 -mt-2 font-black tabular-nums leading-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]",
                  isClosed ? "text-slate-950 text-sm" : isMiss ? "text-rose-200 text-xs" : "text-white text-xs"].join(" ")}>
                  {t.symbol}
                </span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight pr-1">
          <div className="text-[9px] font-black uppercase tracking-[0.22em] text-cyan-300/80">ЭЙВА • ФРЕЙМ {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5 drop-shadow-[0_0_8px_rgba(34,211,238,0.75)]">{caption}</div>
        </div>
      </div>
    );
  }

  // ═══ CYBER KATANAS: клинки и печати сёгуна ═══
  if (style === "cyber-katanas") {
    const kanjiMap: Record<string, string> = { "1": "一", "2": "二", "★": "龍" };
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#12030d]/95 via-[#1f0618]/95 to-[#09090b]/95 border border-[#f43f5e]/60 shadow-[0_0_24px_rgba(244,63,94,0.4)] backdrop-blur-md select-none"
        data-ball={state} data-indicator-style="cyber-katanas">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const isClosed = t.status === "closed";
            const isMiss = t.status === "miss";
            const isAim = t.status === "aim";
          const isBonus = t.idx === 2;
            const displaySymbol = (isAim || t.status === "ready") ? (kanjiMap[t.symbol] || t.symbol) : t.symbol;
            return (
              <div key={t.idx} className={[
                "relative w-10 h-10 flex items-center justify-center transition-all duration-300 -skew-x-12 border-2",
                isClosed ? "bg-gradient-to-br from-[#f43f5e] to-[#f59e0b] border-[#fde047] text-white shadow-[0_0_18px_rgba(244,63,94,0.85)] scale-105"
                : isMiss ? "bg-zinc-950 border-rose-700 text-rose-500 opacity-85"
                : isAim ? "bg-black border-[#fde047] text-[#fde047] shadow-[0_0_18px_rgba(253,224,71,0.75)] animate-pulse"
                : "bg-zinc-950/90 border-rose-900/70 text-rose-300/50",
              ].join(" ")}>
                {/* Диагональный разрез катаны на закрытой печати */}
                {isClosed && (
                  <svg viewBox="0 0 40 40" className="absolute inset-0 w-full h-full pointer-events-none">
                    <line x1="4" y1="36" x2="36" y2="4" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
                    <line x1="6" y1="38" x2="38" y2="6" stroke="#fff" strokeWidth="0.8" strokeLinecap="round" opacity="0.5" />
                  </svg>
                )}
                {/* Энергетическая кромка активного клинка */}
                {isAim && (
                  <svg viewBox="0 0 40 40" className="absolute inset-0 w-full h-full pointer-events-none">
                    <rect x="1" y="1" width="38" height="38" fill="none" stroke="#fde047" strokeWidth="1" opacity="0.6" rx="2" />
                    <line x1="0" y1="20" x2="40" y2="20" stroke="#fde047" strokeWidth="0.5" opacity="0.4" />
                    <line x1="20" y1="0" x2="20" y2="40" stroke="#fde047" strokeWidth="0.5" opacity="0.4" />
                  </svg>
                )}
                <span className="relative z-10 font-black text-sm skew-x-12 leading-none">{displaySymbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#fda4af]/80">⚔️ КАТАНА • ФРЕЙМ {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-[#fde047] mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // ═══ MARIO BLOCKS: золотые ?-блоки ═══
  if (style === "mario-blocks") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#b91c1c]/95 border-[3px] border-[#facc15] shadow-[0_4px_0_#1e3a8a,0_0_20px_rgba(250,204,21,0.45)] select-none"
        data-ball={state} data-indicator-style="mario-blocks">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const isClosed = t.status === "closed", isMiss = t.status === "miss", isAim = t.status === "aim";
            return (
              <div key={t.idx} className={["relative w-10 h-10 rounded-md flex items-center justify-center border-[3px] font-black transition-all duration-300",
                isClosed ? "bg-[#fde047] border-white text-[#9a3412] shadow-[0_3px_0_#9a3412] scale-105"
                : isMiss ? "bg-stone-700 border-stone-900 text-stone-300 opacity-80"
                : isAim ? "bg-[#facc15] border-black text-black shadow-[0_3px_0_#000] animate-bounce"
                : "bg-[#d97706] border-[#78350f] text-[#fef08a] opacity-80"].join(" ")}>
                <span className="text-sm leading-none">{isClosed ? (t.symbol === "X" ? "⭐" : t.symbol) : isAim ? "?" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#fef08a]">🍄 WORLD {frame}-10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // ═══ PACMAN MAZE: лабиринт и энерджайзеры ═══
  if (style === "pacman-maze") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-black/95 border-2 border-[#2563eb] shadow-[0_0_22px_rgba(37,99,235,0.6)] font-mono select-none"
        data-ball={state} data-indicator-style="pacman-maze">
        <div className="flex items-center gap-2.5">
          {slots.map((t) => {
            const isClosed = t.status === "closed", isMiss = t.status === "miss", isAim = t.status === "aim";
            return (
              <div key={t.idx} className={["relative w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 border-2",
                isClosed ? "bg-[#2563eb]/30 border-[#facc15] text-[#facc15] shadow-[0_0_14px_rgba(250,204,21,0.75)] scale-105"
                : isMiss ? "bg-rose-950/80 border-rose-500 text-rose-300"
                : isAim ? "bg-[#facc15] border-white text-black shadow-[0_0_18px_#facc15] animate-pulse"
                : "bg-black border-[#2563eb]/60 text-[#60a5fa]"].join(" ")}>
                <span className="text-xs font-black leading-none">{isClosed ? (t.symbol === "X" ? "🍒" : t.symbol) : isMiss ? "👻" : isAim ? "😮" : "•"}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#60a5fa]">🟡 STAGE {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-[#facc15] mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // ═══ MINECRAFT BLOCKS: воксельные блоки ═══
  if (style === "minecraft-blocks") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-none bg-[#1e1e1e]/95 border-4 border-[#558B2F] shadow-[4px_4px_0_#000] font-mono select-none"
        data-ball={state} data-indicator-style="minecraft-blocks">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const isClosed = t.status === "closed", isMiss = t.status === "miss", isAim = t.status === "aim";
            return (
              <div key={t.idx} className={["relative w-9 h-9 rounded-none flex items-center justify-center border-2 font-black transition-all duration-300",
                isClosed ? "bg-[#06b6d4]/25 border-[#22d3ee] text-[#a5f3fc] shadow-[0_0_12px_rgba(34,211,238,0.65)]"
                : isMiss ? "bg-[#2e1065] border-[#7e22ce] text-rose-400"
                : isAim ? "bg-[#7CB342] border-[#AEEA00] text-black animate-pulse"
                : "bg-[#3f3f46] border-[#71717a] text-slate-300"].join(" ")}>
                <span className="text-xs leading-none">{isClosed ? (t.symbol === "X" ? "💎" : t.symbol) : isAim ? "⛏️" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#AEEA00]">⛏️ LVL {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }

  // ═══ RETRO HEARTS: пиксельные сердечки жизни ═══
  if (style === "retro-hearts") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-black/95 border-2 border-[#4ade80] shadow-[0_0_18px_rgba(74,222,128,0.45)] font-mono select-none"
        data-ball={state} data-indicator-style="retro-hearts">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const isClosed = t.status === "closed", isMiss = t.status === "miss", isAim = t.status === "aim";
            return (
              <div key={t.idx} className={["relative w-9 h-9 rounded flex items-center justify-center border font-black transition-all duration-300",
                isClosed ? "bg-[#4ade80]/20 border-[#4ade80] text-[#4ade80] scale-105"
                : isMiss ? "bg-rose-950/60 border-rose-500 text-rose-400"
                : isAim ? "bg-[#facc15]/20 border-[#facc15] text-[#facc15] animate-pulse"
                : "bg-zinc-900 border-zinc-700 text-zinc-400"].join(" ")}>
                <span className="text-sm leading-none">{isClosed ? (t.symbol === "X" ? "❤️" : t.symbol) : isMiss ? "💔" : isAim ? "👾" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#4ade80]">👾 1UP • {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }


  // ═══ MK DRAGON: медальоны Дракона ═══
  if (style === "mk-dragon") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#140404]/95 via-[#2a0707]/95 to-[#090505]/95 border-2 border-[#f59e0b]/75 shadow-[0_0_26px_rgba(220,38,38,0.6)] select-none" data-ball={state} data-indicator-style="mk-dragon">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={["relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300",
                c ? "bg-gradient-to-br from-[#f59e0b] via-[#dc2626] to-[#7f1d1d] border-[#fde047] text-white shadow-[0_0_18px_rgba(245,158,11,0.9)] scale-105"
                : m ? "bg-black border-rose-800 text-rose-500 opacity-85"
                : a ? "bg-black border-[#ef4444] text-[#fde047] shadow-[0_0_18px_rgba(239,68,68,0.85)] animate-pulse"
                : "bg-zinc-950 border-amber-900/60 text-amber-500/50"].join(" ")}>
                <span className="absolute inset-1 rounded-full border border-[#f59e0b]/35 pointer-events-none" />
                <span className="relative z-10 text-sm leading-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                  {c ? (t.symbol === "X" ? "🐉" : t.symbol) : m ? "💀" : a ? "🔥" : t.symbol}
                </span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight">
          <div className="text-[9px] font-black uppercase tracking-[0.22em] text-[#f59e0b]">🐉 ROUND {frame}/10</div>
          <div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div>
        </div>
      </div>
    );
  }


  // ═══ KILLBILL KATANA ═══
  if (style === "killbill-katana") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-[#09090b]/95 border-2 border-[#facc15] shadow-[4px_4px_0_#dc2626] select-none" data-ball={state} data-indicator-style="killbill-katana">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={["relative w-10 h-10 flex items-center justify-center -skew-x-12 border-2 font-black transition-all duration-300",
                c ? "bg-[#facc15] border-[#dc2626] text-[#09090b] shadow-[0_0_16px_rgba(250,204,21,0.85)] scale-105"
                : m ? "bg-[#450a0a] border-[#dc2626] text-rose-300"
                : a ? "bg-[#dc2626] border-[#facc15] text-white animate-pulse"
                : "bg-zinc-900 border-zinc-700 text-zinc-400"].join(" ")}>
                {c && <span className="absolute inset-x-[-3px] h-[2.5px] bg-[#dc2626] -rotate-45 pointer-events-none" />}
                <span className="relative z-10 skew-x-12 text-sm leading-none">{c ? (t.symbol === "X" ? "⚔️" : t.symbol) : m ? "🩸" : a ? "⚡" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#facc15]">⚔️ VOL.{frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div></div>
      </div>
    );
  }

  // ═══ WOT SHELLS ═══
  if (style === "wot-shells") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-[#141a11]/95 border-2 border-[#65a30d] shadow-[0_0_20px_rgba(101,163,13,0.45)] font-mono select-none" data-ball={state} data-indicator-style="wot-shells">
        <div className="flex items-center gap-2">
          {slots.map((t) => {
            const c = t.status === "closed", m = t.status === "miss", a = t.status === "aim";
            return (
              <div key={t.idx} className={["relative w-10 h-10 rounded flex items-center justify-center border-2 font-black transition-all duration-300",
                c ? "bg-[#ea580c]/30 border-[#f97316] text-[#fed7aa] shadow-[0_0_14px_rgba(249,115,22,0.75)] scale-105"
                : m ? "bg-zinc-900 border-slate-500 text-slate-300"
                : a ? "bg-[#3f6212] border-[#bef264] text-[#fef08a] animate-pulse"
                : "bg-[#1a2216] border-[#3f6212]/60 text-[#a3e635]/50"].join(" ")}>
                <span className="text-sm leading-none">{c ? (t.symbol === "X" ? "💥" : t.symbol) : m ? "🛡️" : a ? "🎯" : t.symbol}</span>
              </div>
            );
          })}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#a3e635]">🪖 ЗАЛП {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-[#fb923c] mt-0.5">{caption}</div></div>
      </div>
    );
  }


  // ═══ GTA WANTED ═══
  if (style === "gta-wanted") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#190826]/95 via-[#3b0d4c]/95 to-[#082f49]/95 border-2 border-[#ff2a85] shadow-[0_0_24px_rgba(255,42,133,0.6)] select-none" data-ball={state} data-indicator-style="gta-wanted">
        <div className="flex items-center gap-2">
          {slots.map((t) => { const c=t.status==="closed",m=t.status==="miss",a=t.status==="aim"; return (
            <div key={t.idx} className={["relative w-10 h-10 rounded-lg flex items-center justify-center border-2 font-black transition-all duration-300",c?"bg-gradient-to-br from-[#ff2a85] to-[#00f0ff] border-white text-white shadow-[0_0_16px_#ff2a85] scale-105":m?"bg-rose-950/90 border-rose-500 text-rose-300":a?"bg-[#00f0ff]/20 border-[#00f0ff] text-[#00f0ff] shadow-[0_0_16px_#00f0ff] animate-pulse":"bg-black/60 border-fuchsia-500/35 text-fuchsia-300/40"].join(" ")}>
              <span className="text-sm leading-none">{c?(t.symbol==="X"?"⭐":t.symbol):m?"🚓":a?"🚨":"☆"}</span>
            </div>);})}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#00f0ff]">🌴 VICE {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div></div>
      </div>);
  }

  // ═══ JDM TACHOMETER ═══
  if (style === "jdm-tachometer") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#090d16]/95 border-2 border-[#ef4444] shadow-[0_0_22px_rgba(239,68,68,0.55)] font-mono select-none" data-ball={state} data-indicator-style="jdm-tachometer">
        <div className="flex items-center gap-2">
          {slots.map((t) => { const c=t.status==="closed",m=t.status==="miss",a=t.status==="aim"; return (
            <div key={t.idx} className={["relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300",c?"bg-gradient-to-tr from-[#ef4444] to-[#f97316] border-[#fde047] text-white shadow-[0_0_16px_#ef4444] scale-105":m?"bg-zinc-900 border-slate-600 text-slate-400":a?"bg-[#38bdf8]/20 border-[#38bdf8] text-[#38bdf8] shadow-[0_0_16px_#38bdf8] animate-pulse":"bg-slate-950 border-red-900/60 text-red-500/40"].join(" ")}>
              <span className="text-sm leading-none">{c?(t.symbol==="X"?"🔥":t.symbol):m?"💨":a?"🏎️":t.symbol}</span>
            </div>);})}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#f87171]">🏎️ GEAR {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div></div>
      </div>);
  }

  // ═══ CYBER HUD ═══
  if (style === "cyber-hud") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-[#050818]/95 border border-cyan-400/70 shadow-[0_0_24px_rgba(34,211,238,0.5)] font-mono select-none" data-ball={state} data-indicator-style="cyber-hud">
        <div className="flex items-center gap-2">
          {slots.map((t) => { const c=t.status==="closed",m=t.status==="miss",a=t.status==="aim"; return (
            <div key={t.idx} className={["relative w-9 h-9 rounded flex items-center justify-center border font-black transition-all duration-300",c?"bg-cyan-500/25 border-cyan-300 text-cyan-200 shadow-[0_0_14px_rgba(34,211,238,0.85)]":m?"bg-fuchsia-950/70 border-fuchsia-500 text-fuchsia-300":a?"bg-fuchsia-500/25 border-fuchsia-400 text-white animate-pulse":"bg-slate-950 border-cyan-500/30 text-cyan-400/40"].join(" ")}>
              <span className="text-xs leading-none">{c?(t.symbol==="X"?"⚡":t.symbol):a?"🎯":t.symbol}</span>
            </div>);})}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-300">⚡ HUD {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-fuchsia-300 mt-0.5">{caption}</div></div>
      </div>);
  }

  // ═══ MATRIX CODE ═══
  if (style === "matrix-code") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-lg bg-[#020a04]/95 border border-emerald-500/75 shadow-[0_0_22px_rgba(16,185,129,0.55)] font-mono select-none" data-ball={state} data-indicator-style="matrix-code">
        <div className="flex items-center gap-2">
          {slots.map((t) => { const c=t.status==="closed",m=t.status==="miss",a=t.status==="aim"; return (
            <div key={t.idx} className={["relative w-9 h-9 rounded flex items-center justify-center border font-black transition-all duration-300",c?"bg-emerald-500/30 border-emerald-300 text-emerald-100 shadow-[0_0_16px_rgba(16,185,129,0.9)]":m?"bg-rose-950/70 border-rose-500 text-rose-400":a?"bg-emerald-400/20 border-emerald-400 text-[#6ee7b7] animate-pulse":"bg-black border-emerald-900/70 text-emerald-600"].join(" ")}>
              <span className="text-xs leading-none">{c?(t.symbol==="X"?"💊":t.symbol):a?"01":t.symbol}</span>
            </div>);})}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-400">💊 NODE {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-emerald-100 mt-0.5">{caption}</div></div>
      </div>);
  }


  // ═══ COSMIC ORBITS ═══
  if (style === "cosmic-orbits") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#020617]/95 border-2 border-[#818cf8]/65 shadow-[0_0_24px_rgba(99,102,241,0.55)] select-none" data-ball={state} data-indicator-style="cosmic-orbits">
        <div className="flex items-center gap-2">
          {slots.map((t) => { const c=t.status==="closed",m=t.status==="miss",a=t.status==="aim"; return (
            <div key={t.idx} className={["relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300",c?"bg-gradient-to-br from-[#6366f1] to-[#c084fc] border-[#e0e7ff] text-white shadow-[0_0_18px_rgba(129,140,248,0.85)] scale-105":m?"bg-slate-950 border-rose-500/70 text-rose-300":a?"bg-[#312e81] border-[#a5b4fc] text-[#e0e7ff] shadow-[0_0_16px_#818cf8] animate-pulse":"bg-[#090d24] border-indigo-500/30 text-indigo-300/40"].join(" ")}>
              <span className="text-sm leading-none">{c?(t.symbol==="X"?"🌟":t.symbol):m?"☄️":a?"🪐":t.symbol}</span>
            </div>);})}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#a5b4fc]">🚀 ORBIT {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div></div>
      </div>);
  }

  // ═══ OCEAN PEARLS ═══
  if (style === "ocean-pearls") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#083344]/95 border-2 border-[#22d3ee]/65 shadow-[0_0_24px_rgba(6,182,212,0.5)] select-none" data-ball={state} data-indicator-style="ocean-pearls">
        <div className="flex items-center gap-2">
          {slots.map((t) => { const c=t.status==="closed",m=t.status==="miss",a=t.status==="aim"; return (
            <div key={t.idx} className={["relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300",c?"bg-gradient-to-br from-[#06b6d4] to-[#2dd4bf] border-[#ecfeff] text-white shadow-[0_0_16px_rgba(34,211,238,0.85)] scale-105":m?"bg-[#042f2e] border-rose-400/70 text-rose-200":a?"bg-[#155e75] border-[#67e8f9] text-[#ecfeff] animate-pulse":"bg-[#062836] border-cyan-500/30 text-cyan-200/40"].join(" ")}>
              <span className="text-sm leading-none">{c?(t.symbol==="X"?"🦪":t.symbol):m?"🌊":a?"🫧":t.symbol}</span>
            </div>);})}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#67e8f9]">🐠 DEPTH {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div></div>
      </div>);
  }

  // ═══ PERSIA HOURGLASS ═══
  if (style === "persia-hourglass") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#231206]/95 border-2 border-[#f59e0b]/75 shadow-[0_0_24px_rgba(245,158,11,0.5)] select-none" data-ball={state} data-indicator-style="persia-hourglass">
        <div className="flex items-center gap-2">
          {slots.map((t) => { const c=t.status==="closed",m=t.status==="miss",a=t.status==="aim"; return (
            <div key={t.idx} className={["relative w-10 h-10 rounded-lg rotate-45 flex items-center justify-center border-2 font-black transition-all duration-300 mx-0.5",c?"bg-gradient-to-br from-[#f59e0b] to-[#0d9488] border-[#fef3c7] text-white shadow-[0_0_16px_rgba(245,158,11,0.85)] scale-105":m?"bg-[#3d210b] border-rose-500/70 text-rose-300":a?"bg-[#0d9488]/30 border-[#2dd4bf] text-[#fef3c7] animate-pulse":"bg-[#1a0d04] border-amber-500/35 text-amber-200/40"].join(" ")}>
              <span className="-rotate-45 text-sm leading-none">{c?(t.symbol==="X"?"🗡️":t.symbol):m?"🌪️":a?"⏳":t.symbol}</span>
            </div>);})}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#2dd4bf]">⏳ SANDS {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-[#fef3c7] mt-0.5">{caption}</div></div>
      </div>);
  }

  // ═══ JAPAN LANTERNS ═══
  if (style === "japan-lanterns") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#1a0d1f]/95 border-2 border-[#f472b6]/70 shadow-[0_0_24px_rgba(244,114,182,0.5)] select-none" data-ball={state} data-indicator-style="japan-lanterns">
        <div className="flex items-center gap-2">
          {slots.map((t) => { const c=t.status==="closed",m=t.status==="miss",a=t.status==="aim"; return (
            <div key={t.idx} className={["relative w-10 h-10 rounded-xl flex items-center justify-center border-2 font-black transition-all duration-300",c?"bg-gradient-to-b from-[#f43f5e] to-[#db2777] border-[#fbcfe8] text-white shadow-[0_0_16px_rgba(244,114,182,0.85)] scale-105":m?"bg-[#2d1436] border-rose-400/60 text-rose-200":a?"bg-[#f472b6]/25 border-[#fbcfe8] text-[#fdf2f8] animate-pulse":"bg-[#140a18] border-pink-400/30 text-pink-200/40"].join(" ")}>
              <span className="text-sm leading-none">{c?(t.symbol==="X"?"🏮":t.symbol):m?"🍃":a?"🌸":t.symbol}</span>
            </div>);})}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#fbcfe8]">⛩️ FUJI {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div></div>
      </div>);
  }


  // ═══ FOOTBALL SCOREBOARD ═══
  if (style === "football-scoreboard") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#06200d]/95 border-2 border-[#00e676]/75 shadow-[0_0_24px_rgba(0,230,118,0.45)] select-none" data-ball={state} data-indicator-style="football-scoreboard">
        <div className="flex items-center gap-2">
          {slots.map((t) => { const c=t.status==="closed",m=t.status==="miss",a=t.status==="aim"; return (
            <div key={t.idx} className={["relative w-10 h-10 rounded-full flex items-center justify-center border-2 font-black transition-all duration-300",c?"bg-gradient-to-br from-[#00e676] to-[#15803d] border-[#fde047] text-[#041408] shadow-[0_0_16px_rgba(0,230,118,0.85)] scale-105":m?"bg-amber-950/80 border-amber-400 text-amber-300":a?"bg-white/15 border-white text-white shadow-[0_0_14px_rgba(255,255,255,0.7)] animate-pulse":"bg-[#041408] border-emerald-500/35 text-emerald-200/40"].join(" ")}>
              <span className="text-sm leading-none">{c?(t.symbol==="X"?"🏆":t.symbol):m?"🟨":a?"⚽":t.symbol}</span>
            </div>);})}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#86efac]">⚽ ТАЙМ {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div></div>
      </div>);
  }

  // ═══ HANDOFF YARDS ═══
  if (style === "handoff-yards") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#064E3B]/95 border-2 border-[#FBBF24] shadow-[0_4px_0_#B45309,0_0_20px_rgba(251,191,36,0.45)] select-none" data-ball={state} data-indicator-style="handoff-yards">
        <div className="flex items-center gap-2">
          {slots.map((t) => { const c=t.status==="closed",m=t.status==="miss",a=t.status==="aim"; return (
            <div key={t.idx} className={["relative w-10 h-10 rounded-lg flex items-center justify-center border-2 font-black transition-all duration-300",c?"bg-[#FBBF24] border-white text-[#064E3B] shadow-[0_0_16px_rgba(251,191,36,0.85)] scale-105":m?"bg-rose-950/85 border-rose-500 text-rose-300":a?"bg-[#DC2626] border-white text-white animate-pulse":"bg-[#04392b] border-[#FBBF24]/35 text-[#FEF3C7]/45"].join(" ")}>
              <span className="text-sm leading-none">{c?(t.symbol==="X"?"🔥":t.symbol):m?"🚩":a?"🏈":t.symbol}</span>
            </div>);})}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#FCD34D]">🏈 DOWN {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div></div>
      </div>);
  }

  // ═══ PROLEAGUE BROADCAST ═══
  if (style === "proleague-broadcast") {
    return (
      <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#0f172a]/95 border-2 border-[#e11d48] shadow-[0_4px_20px_rgba(15,23,42,0.45)] select-none" data-ball={state} data-indicator-style="proleague-broadcast">
        <div className="flex items-center gap-2">
          {slots.map((t) => { const c=t.status==="closed",m=t.status==="miss",a=t.status==="aim"; return (
            <div key={t.idx} className={["relative w-10 h-10 rounded-lg flex items-center justify-center border-2 font-black transition-all duration-300",c?"bg-gradient-to-br from-[#e11d48] to-[#f59e0b] border-white text-white shadow-[0_0_16px_rgba(225,29,72,0.75)] scale-105":m?"bg-slate-800 border-slate-600 text-slate-400":a?"bg-[#e11d48]/25 border-[#fb7185] text-white animate-pulse":"bg-slate-900 border-slate-700 text-slate-500"].join(" ")}>
              <span className="text-sm leading-none">{c?(t.symbol==="X"?"🥇":t.symbol):a?"🎯":t.symbol}</span>
            </div>);})}
        </div>
        <div className="text-left leading-tight"><div className="text-[9px] font-black uppercase tracking-[0.2em] text-[#fb7185]">🏆 PRO FRAME {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div></div>
      </div>);
  }


  // ═══ FINAL BATCH: themed indicators ═══
  const finalStyles: Record<string, {frameBg:string;frameBorder:string;closedCls:string;missCls:string;aimCls:string;readyCls:string;closedIcon:string;missIcon:string;aimIcon:string;label:string;labelColor:string;shape:string}> = {
    "kids-stars": {frameBg:"bg-white/95",frameBorder:"border-fuchsia-400",closedCls:"bg-gradient-to-br from-fuchsia-500 to-amber-400 border-white text-white shadow-[0_0_14px_rgba(236,72,153,0.75)] scale-105",missCls:"bg-slate-200 border-slate-400 text-slate-500",aimCls:"bg-amber-300 border-fuchsia-500 text-slate-900 animate-bounce",readyCls:"bg-pink-50 border-pink-200 text-pink-400",closedIcon:"⭐",missIcon:"😢",aimIcon:"🦄",label:"🌈 ХОД",labelColor:"text-fuchsia-600",shape:"rounded-full"},
    "lego-bricks": {frameBg:"bg-[#E3000B]",frameBorder:"border-[#1A1A1A]",closedCls:"bg-[#FFD500] border-[#1A1A1A] text-[#1A1A1A] shadow-[0_3px_0_#1A1A1A] scale-105",missCls:"bg-zinc-800 border-black text-zinc-400",aimCls:"bg-[#0057A8] border-white text-white animate-pulse",readyCls:"bg-red-800 border-red-950 text-red-200",closedIcon:"🧱",missIcon:"💔",aimIcon:"👷",label:"🧱 БЛОК",labelColor:"text-[#FFD500]",shape:"rounded-md"},
    "fixies-gears": {frameBg:"bg-[#431407]/95",frameBorder:"border-[#fb923c]",closedCls:"bg-gradient-to-br from-[#f97316] to-[#facc15] border-white text-[#431407] shadow-[0_0_16px_rgba(250,204,21,0.85)] scale-105",missCls:"bg-stone-900 border-stone-600 text-stone-400",aimCls:"bg-[#0284c7] border-[#38bdf8] text-white animate-pulse",readyCls:"bg-[#290d04] border-orange-500/35 text-orange-300/45",closedIcon:"💡",missIcon:"🔩",aimIcon:"🔧",label:"⚙️ ТЫДЫЩ",labelColor:"text-[#fdba74]",shape:"rounded-full"},
    "kolobok-buns": {frameBg:"bg-[#78350f]/95",frameBorder:"border-[#fde047]",closedCls:"bg-gradient-to-br from-[#fde047] to-[#f59e0b] border-white text-[#451a03] shadow-[0_0_16px_#fde047] scale-105",missCls:"bg-amber-950 border-rose-500/70 text-rose-300",aimCls:"bg-[#d97706] border-[#fef08a] text-white animate-bounce",readyCls:"bg-[#451a03] border-amber-500/35 text-amber-200/45",closedIcon:"🥯",missIcon:"🦊",aimIcon:"🌟",label:"🥯 СКАЗКА",labelColor:"text-[#fde047]",shape:"rounded-full"},
    "popit-bubbles": {frameBg:"bg-[#17143b]/95",frameBorder:"border-[#38bdf8]",closedCls:"bg-gradient-to-br from-[#f43f5e] via-[#facc15] to-[#10b981] border-white text-white shadow-[0_0_16px_rgba(250,204,21,0.85)] scale-105",missCls:"bg-slate-900 border-slate-600 text-slate-400",aimCls:"bg-[#38bdf8]/30 border-[#facc15] text-white animate-pulse",readyCls:"bg-[#252159] border-sky-400/35 text-sky-200/45",closedIcon:"🫧",missIcon:"💨",aimIcon:"🎈",label:"🫧 ЧПОК",labelColor:"text-[#facc15]",shape:"rounded-full"},
    "zohan-disco": {frameBg:"bg-gradient-to-r from-[#0284c7]/95 to-[#831843]/95",frameBorder:"border-[#fde047]",closedCls:"bg-gradient-to-br from-[#ec4899] to-[#facc15] border-white text-white shadow-[0_0_16px_#ec4899] scale-105",missCls:"bg-slate-900 border-rose-500 text-rose-300",aimCls:"bg-[#06b6d4]/30 border-[#fde047] text-white animate-pulse",readyCls:"bg-black/40 border-pink-400/35 text-pink-200/45",closedIcon:"🪩",missIcon:"💇",aimIcon:"✂️",label:"✂️ DISCO",labelColor:"text-[#fde047]",shape:"rounded-full"},
    "newyear-ornaments": {frameBg:"bg-[#09152b]/95",frameBorder:"border-[#fbbf24]/60",closedCls:"bg-gradient-to-br from-[#fbbf24] to-[#ef4444] border-white text-white shadow-[0_0_16px_#fbbf24] scale-105",missCls:"bg-slate-900 border-sky-500/60 text-sky-300",aimCls:"bg-[#0284c7] border-[#fde047] text-white animate-pulse",readyCls:"bg-[#060b19] border-sky-400/35 text-sky-200/45",closedIcon:"🎄",missIcon:"☃️",aimIcon:"❄️",label:"🎅 ФРЕЙМ",labelColor:"text-[#fbbf24]",shape:"rounded-full"},
    "russia-stars": {frameBg:"bg-[#0039A6]/95",frameBorder:"border-white",closedCls:"bg-[#D52B1E] border-white text-white shadow-[0_0_16px_rgba(213,43,30,0.85)] scale-105",missCls:"bg-slate-800 border-slate-500 text-slate-300",aimCls:"bg-white border-[#D52B1E] text-[#0039A6] animate-pulse",readyCls:"bg-[#002766] border-white/35 text-white/50",closedIcon:"⭐",missIcon:"🐻",aimIcon:"🇷🇺",label:"🇷🇺 ЭТАП",labelColor:"text-white",shape:"rounded-full"},
    "kuban-sunflowers": {frameBg:"bg-[#0c4a6e]/95",frameBorder:"border-[#fbbf24]",closedCls:"bg-gradient-to-br from-[#f59e0b] to-[#be123c] border-[#fef08a] text-white shadow-[0_0_16px_#fbbf24] scale-105",missCls:"bg-amber-950 border-amber-700 text-amber-300",aimCls:"bg-[#f59e0b]/30 border-[#fde047] text-white animate-pulse",readyCls:"bg-[#082f49] border-amber-400/35 text-amber-200/45",closedIcon:"🌻",missIcon:"🌾",aimIcon:"☀️",label:"🌻 КУБАНЬ",labelColor:"text-[#fde047]",shape:"rounded-full"},
    "diamond-sparkle": {frameBg:"bg-[#150818]/95",frameBorder:"border-[#f472b6]",closedCls:"bg-gradient-to-br from-[#ec4899] to-[#fbbf24] border-[#fef3c7] text-[#150818] shadow-[0_0_16px_rgba(236,72,153,0.85)] scale-105",missCls:"bg-stone-950 border-pink-900 text-pink-500",aimCls:"bg-[#831843] border-[#fde047] text-white animate-pulse",readyCls:"bg-[#120614] border-pink-500/35 text-pink-200/45",closedIcon:"💎",missIcon:"🌸",aimIcon:"✨",label:"💎 LUXE",labelColor:"text-[#fde047]",shape:"rounded-full"},
    "royal-crest": {frameBg:"bg-[#1a1206]/95",frameBorder:"border-[#fbbf24]",closedCls:"bg-gradient-to-br from-[#fbbf24] to-[#d97706] border-[#fef3c7] text-[#1c1206] shadow-[0_0_16px_rgba(251,191,36,0.85)] scale-105",missCls:"bg-stone-900 border-amber-800 text-amber-500",aimCls:"bg-[#78350f] border-[#fde047] text-[#fef3c7] animate-pulse",readyCls:"bg-[#140d04] border-amber-500/35 text-amber-200/45",closedIcon:"👑",missIcon:"⚜️",aimIcon:"💎",label:"👑 VIP",labelColor:"text-[#fde047]",shape:"rounded-full"},
    "military-radar": {frameBg:"bg-[#1a2216]/95",frameBorder:"border-[#65a30d]",closedCls:"bg-[#4d7c0f] border-[#bef264] text-[#f7fee7] shadow-[0_0_16px_rgba(163,230,53,0.8)] scale-105",missCls:"bg-zinc-900 border-rose-600 text-rose-400",aimCls:"bg-[#3f6212] border-[#a3e635] text-[#fef08a] animate-pulse",readyCls:"bg-[#1a2216] border-[#65a30d]/40 text-[#a3e635]/40",closedIcon:"🎖️",missIcon:"💥",aimIcon:"🎯",label:"🪖 РУБЕЖ",labelColor:"text-[#a3e635]",shape:"rounded-full"},
  };
  const baseCfg = finalStyles[style] || finalStyles["biathlon"];
  const fs = (themeCfg as any).custom ? { ...baseCfg, ...(themeCfg as any).custom } : baseCfg;
  if (fs) {
    return (
      <div className={`inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl ${fs.frameBg} border-2 ${fs.frameBorder} shadow-lg select-none`} data-ball={state} data-indicator-style={style}>
        <div className="flex items-center gap-2">
          {slots.map((t) => { const c=t.status==="closed",m=t.status==="miss",a=t.status==="aim"; return (
            <div key={t.idx} className={`relative w-10 h-10 ${fs.shape} flex items-center justify-center border-2 font-black transition-all duration-300 ${c?fs.closedCls:m?fs.missCls:a?fs.aimCls:fs.readyCls}`}>
              <span className="text-sm leading-none">{c?(t.symbol==="X"?fs.closedIcon:t.symbol):m?fs.missIcon:a?fs.aimIcon:t.symbol}</span>
            </div>);})}
        </div>
        <div className="text-left leading-tight"><div className={`text-[9px] font-black uppercase tracking-[0.2em] ${fs.labelColor}`}>{fs.label} {frame}/10</div><div className="text-xs font-black uppercase tracking-wider text-white mt-0.5">{caption}</div></div>
      </div>);
  }


  // ═══ BIATHLON: классическая мишенная установка (default) ═══
  return (
    <div className={[
      "inline-flex items-center gap-3 px-3.5 py-1.5 rounded-2xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_6px_18px_rgba(0,0,0,0.55)] backdrop-blur-md select-none transition-all duration-300",
      themeCfg.frameBg || "bg-slate-950/85",
      themeCfg.frameBorder || "border-white/20",
    ].join(" ")} data-ball={state} data-indicator-style={style} title={`Фрейм ${frame}/10 · ${caption}`}>
      <div className="flex items-center gap-2 px-2 py-1 rounded-xl bg-slate-900/95 border border-slate-700/80 shadow-inner">
        {slots.map((t) => {
          const isClosed = t.status === "closed";
          const isMiss = t.status === "miss";
          const isAim = t.status === "aim";
          const isBonus = t.idx === 2;
          return (
            <div key={t.idx} className={[
              "relative size-9 rounded-full flex items-center justify-center transition-all duration-300 border-2",
              isClosed ? [themeCfg.closedBg || "bg-white", themeCfg.closedBorder || "border-emerald-400", themeCfg.closedText || "text-slate-950", "shadow-[0_0_14px_rgba(255,255,255,0.85)] scale-105"].join(" ")
              : isMiss ? "bg-zinc-950 border-rose-500 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.45)]"
              : isAim ? ["bg-zinc-950 animate-pulse", themeCfg.aimBorder || "border-amber-400", themeCfg.aimText || "text-amber-300", "shadow-[0_0_16px_rgba(251,191,36,0.65)]"].join(" ")
              : "bg-zinc-950 border-slate-500/70 text-slate-400 opacity-75",
            ].join(" ")}>
              {!isClosed && <span className={["absolute inset-1 rounded-full border pointer-events-none", isAim ? "border-amber-400/50" : isMiss ? "border-rose-500/40" : "border-white/20"].join(" ")} />}
              {isAim && (<>
                <span className={["absolute inset-x-1.5 h-[1.5px] pointer-events-none", themeCfg.aimCrosshair || "bg-amber-400/75"].join(" ")} />
                <span className={["absolute inset-y-1.5 w-[1.5px] pointer-events-none", themeCfg.aimCrosshair || "bg-amber-400/75"].join(" ")} />
              </>)}
              <span className={["relative z-10 font-black tabular-nums leading-none", isClosed ? "text-base" : "text-xs"].join(" ")}>{t.symbol}</span>
            </div>
          );
        })}
      </div>
      <div className="text-left leading-tight">
        <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">ФРЕЙМ {frame}/10</div>
        <div className={["text-xs font-black uppercase tracking-wider mt-0.5",
          state === "BONUS" ? (themeCfg.bonusText || "text-amber-300") : state === "SECOND" ? (themeCfg.aimText || "text-cyan-300") : "text-white"].join(" ")}>{caption}</div>
      </div>
    </div>
  );
}

export default BallIndicator;
