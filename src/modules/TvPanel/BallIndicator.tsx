import React from "react";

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

const CONFIG: Record<BallState, { label: string; short: string; emoji: string; cls: string }> = {
  FIRST:  { label: "1-Й БРОСОК", short: "1", emoji: "🎳", cls: "1" },
  SECOND: { label: "2-Й БРОСОК", short: "2", emoji: "🎯", cls: "2" },
  BONUS:  { label: "БОНУС!",     short: "★", emoji: "🌟", cls: "bonus" },
};

export function BallIndicator({ lane }: { lane: any }) {
  const state = detectBallState(lane);
  if (!state) return null;
  const cfg = CONFIG[state];
  return (
    <div className={`tv-ball-indicator tv-ball-${cfg.cls}`} data-ball={state}>
      <span className="tv-ball-emoji" aria-hidden="true">{cfg.emoji}</span>
      <span className="tv-ball-label">{cfg.label}</span>
      <span className="tv-ball-num" aria-hidden="true">{cfg.short}</span>
    </div>
  );
}

export default BallIndicator;
