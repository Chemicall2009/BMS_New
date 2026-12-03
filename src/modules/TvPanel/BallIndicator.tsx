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

interface BiathlonTarget {
  idx: number;
  label: string;
  status: TargetStatus;
  symbol: string;
}

export function BallIndicator({ lane, themeId }: { lane: any; themeId?: string }) {
  const state = detectBallState(lane);
  if (!state) return null;

  const resolvedThemeId = themeId || (lane as any)?.theme || "modern-dark";
  const themeCfg = PLUGIN_THEMES[resolvedThemeId]?.ballIndicator || {};

  const frame = Number(lane.currentFrame ?? lane.current_frame ?? 1);
  const ball = Number(lane.ballInFrame ?? lane.ball_in_frame ?? 1);
  const playerIdx = Number(lane.currentPlayerIndex ?? lane.current_player_idx ?? 0);
  const player = (lane.players || [])[playerIdx] || {};
  const frames: any[] = Array.isArray(player.frames) ? player.frames : [];
  const curFrameObj = frames[Math.max(0, Math.min(9, frame - 1))] || {};
  const rolls: number[] = Array.isArray(curFrameObj)
    ? curFrameObj
    : Array.isArray(curFrameObj.rolls)
      ? curFrameObj.rolls
      : Array.isArray(curFrameObj.frame_rolls)
        ? curFrameObj.frame_rolls
        : [];
  const globalStart = typeof curFrameObj?.global_start === "number" ? curFrameObj.global_start : -1;
  const foulRolls: number[] = Array.isArray(player.foul_rolls) ? player.foul_rolls : [];

  const is10th = frame === 10;
  const hasBonusSlot =
    is10th && (ball === 3 || rolls.length >= 2 && (rolls[0] === 10 || (rolls[0] + (rolls[1] ?? 0)) >= 10));
  const totalTargets = hasBonusSlot ? 3 : 2;

  
  const isOrbs = themeCfg.style === "pandora-orbs";
  const isKatana = themeCfg.style === "katana-slash";
  const targets: BiathlonTarget[] = [];
  for (let i = 0; i < totalTargets; i++) {
    const numLabel = i === 2 ? "★" : String(i + 1);
    const hasRoll = i < rolls.length;
    const isFoul = hasRoll && globalStart >= 0 && foulRolls.includes(globalStart + i);

    if (hasRoll) {
      const val = Number(rolls[i] ?? 0);
      if (isFoul) {
        targets.push({ idx: i, label: numLabel, status: "miss", symbol: "F" });
      } else if (val === 0) {
        targets.push({ idx: i, label: numLabel, status: "miss", symbol: "-" });
      } else if (val === 10) {
        targets.push({ idx: i, label: numLabel, status: "closed", symbol: themeCfg.closedIcon || "X" });
      } else if (i > 0 && Number(rolls[i - 1] ?? 0) !== 10 && Number(rolls[i - 1] ?? 0) + val === 10) {
        targets.push({ idx: i, label: numLabel, status: "closed", symbol: "/" });
      } else {
        targets.push({ idx: i, label: numLabel, status: "closed", symbol: String(val) });
      }
    } else if (i === ball - 1) {
      targets.push({ idx: i, label: numLabel, status: "aim", symbol: numLabel });
    } else {
      targets.push({ idx: i, label: numLabel, status: "ready", symbol: numLabel });
    }
  }

  const caption =
    state === "BONUS"
      ? "БОНУСНЫЙ ВЫСТРЕЛ"
      : state === "SECOND"
        ? "2-Й БРОСОК"
        : "1-Й БРОСОК";

  return (
    <div
      className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-2xl bg-slate-950/85 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_6px_18px_rgba(0,0,0,0.55)] backdrop-blur-md select-none"
      data-ball={state}
      data-indicator-style={themeCfg.style || "biathlon"}
      title={`Фрейм ${frame}/10 · ${caption}`}
    >
      {/* Биатлонная планка с мишенями */}
      <div className="flex items-center gap-2 px-2 py-1 rounded-xl bg-slate-900/95 border border-slate-700/80 shadow-inner">
        {targets.map((t) => {
          const isClosed = t.status === "closed";
          const isMiss = t.status === "miss";
          const isAim = t.status === "aim";

          return (
            <div
              key={t.idx}
              className={[
                "relative size-9 rounded-full flex items-center justify-center transition-all duration-300 border-2",
                isClosed
                  ? "bg-white border-emerald-400 text-slate-950 shadow-[0_0_14px_rgba(255,255,255,0.85)] scale-105"
                  : isMiss
                    ? "bg-zinc-950 border-rose-500 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.45)]"
                    : isAim
                      ? "bg-zinc-950 border-amber-400 text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.65)] animate-pulse"
                      : "bg-zinc-950 border-slate-500/70 text-slate-400 opacity-75",
              ].join(" ")}
            >
              {/* Внутреннее кольцо мишени (для открытых/незакрытых) */}
              {!isClosed && (
                <span
                  className={[
                    "absolute inset-1 rounded-full border pointer-events-none",
                    isAim ? "border-amber-400/50" : isMiss ? "border-rose-500/40" : themeCfg.frameBorder || "border-white/20",
                  ].join(" ")}
                />
              )}

              {/* Прицельное перекрестие для активного броска */}
              {isAim && (
                <>
                  <span className="absolute inset-x-1.5 h-[1.5px] bg-amber-400/75 pointer-events-none" />
                  <span className="absolute inset-y-1.5 w-[1.5px] bg-amber-400/75 pointer-events-none" />
                </>
              )}

              {/* Иконка / цифра */}
              <span
                className={[
                  "relative z-10 font-black tabular-nums leading-none",
                  isClosed ? "text-base" : "text-xs",
                ].join(" ")}
              >
                {t.symbol}
              </span>
            </div>
          );
        })}
      </div>

      {/* Подпись справа: Фрейм и текущий бросок */}
      <div className="text-left leading-tight">
        <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
          ФРЕЙМ {frame}/10
        </div>
        <div
          className={[
            "text-xs font-black uppercase tracking-wider mt-0.5",
            state === "BONUS"
              ? themeCfg.aimText || themeCfg.bonusText || "text-amber-300"
              : state === "SECOND"
                ? "text-cyan-300"
                : "text-white",
          ].join(" ")}
        >
          {caption}
        </div>
      </div>
    </div>
  );
}

export default BallIndicator;
