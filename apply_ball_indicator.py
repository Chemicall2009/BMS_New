#!/usr/bin/env python3
"""v5.6.1: BallIndicator на TV — 1-й / 2-й / БОНУС, стилизован под каждую из 19 тем."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t): (ROOT / rel).write_text(t, encoding="utf-8")
def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


# ═══════════════════════════════════════════════════════════════════════
# 1. BallIndicator.tsx — новый компонент
# ═══════════════════════════════════════════════════════════════════════
BALL_TSX = r'''import React from "react";

export type BallState = "FIRST" | "SECOND" | "BONUS";

/**
 * Определяет состояние броска:
 *   FIRST  — 1-й бросок в текущем фрейме
 *   SECOND — 2-й бросок
 *   BONUS  — бонусный (3-й) бросок в 10-м фрейме
 *           или 2-й бросок после страйка в 10-м фрейме
 */
export function detectBallState(lane: any): BallState | null {
  if (!lane) return null;
  if (lane.status === "free" || lane.gameOver) return null;
  if (lane.game_over) return null;
  if (!lane.players || lane.players.length === 0) return null;

  const frame = Number(lane.currentFrame ?? lane.current_frame ?? 1);
  const ball = Number(lane.ballInFrame ?? lane.ball_in_frame ?? 1);
  const playerIdx = Number(lane.currentPlayerIndex ?? lane.current_player_idx ?? 0);
  const player = (lane.players || [])[playerIdx] || {};
  const frames: any[] = player.frames || [];

  // 10-й фрейм: бонус = ball 3, или ball 2 после страйка на 1-м
  if (frame === 10) {
    const f10 = frames.find((f: any) => Number(f.frame ?? f.frames) === 10) || frames[9];
    const rolls: number[] = (f10 && (f10.rolls || f10.frame_rolls)) || [];
    if (ball === 3) return "BONUS";
    if (ball === 2 && rolls[0] === 10) return "BONUS";
    if (ball === 1) return "FIRST";
    return "SECOND";
  }

  if (ball === 3) return "BONUS";   // защита от мусорных данных
  if (ball === 2) return "SECOND";
  return "FIRST";
}

type Cfg = { label: string; short: string; emoji: string; cls: string };

const CONFIG: Record<BallState, Cfg> = {
  FIRST:  { label: "1-Й БРОСОК",  short: "1",  emoji: "🎳", cls: "1" },
  SECOND: { label: "2-Й БРОСОК",  short: "2",  emoji: "🎯", cls: "2" },
  BONUS:  { label: "БОНУС!",      short: "★",  emoji: "🌟", cls: "bonus" },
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
'''

def create_ball_component(dry):
    rel = "src/modules/TvPanel/BallIndicator.tsx"
    if (ROOT / rel).is_file():
        return _skip(f"{rel} exists")
    if not dry: _w(rel, BALL_TSX)
    return _ok("+src/modules/TvPanel/BallIndicator.tsx", dry)


# ═══════════════════════════════════════════════════════════════════════
# 2. TvPanel.tsx — import + render
# ═══════════════════════════════════════════════════════════════════════
def patch_tvpanel(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    applied = 0

    # 2.1 import
    if "BallIndicator" not in text:
        imps = list(re.finditer(r'^import[^\n]*\n', text, re.MULTILINE))
        if not imps:
            return _fail("no imports in TvPanel.tsx")
        text = text[:imps[-1].end()] + 'import { BallIndicator } from "./BallIndicator";\n' + text[imps[-1].end():]
        print(f"  {'~' if dry else 'v'} TvPanel: +import BallIndicator")
        applied += 1

    # 2.2 render — стратегии поиска anchor
    if '<BallIndicator' not in text:
        render = '        <BallIndicator lane={lane} />\n'
        inserted = False

        # A: перед <TickerBar
        m = re.search(r'(\n[ \t]+)(<TickerBar\b)', text)
        if m:
            indent = m.group(1)
            text = text[:m.start()] + f"{indent}{render.strip()}\n" + text[m.start():]
            print(f"  {'~' if dry else 'v'} TvPanel: +BallIndicator (перед TickerBar)")
            applied += 1
            inserted = True

        # B: рядом с tv-2nd-ball-badge — после закрывающего </div>
        if not inserted:
            m = re.search(r'className="tv-2nd-ball-badge"[\s\S]{0,300}?</div>', text)
            if m:
                text = text[:m.end()] + '\n        <BallIndicator lane={lane} />' + text[m.end():]
                print(f"  {'~' if dry else 'v'} TvPanel: +BallIndicator (после 2nd badge)")
                applied += 1
                inserted = True

        # C: после tv-pin-deck
        if not inserted:
            m = re.search(r'(<div[^>]*className="[^"]*tv-pin-deck[^"]*"[^>]*>)', text)
            if m:
                text = text[:m.end()] + '\n        <BallIndicator lane={lane} />' + text[m.end():]
                print(f"  {'~' if dry else 'v'} TvPanel: +BallIndicator (внутри tv-pin-deck)")
                applied += 1
                inserted = True

        # D: после первой строки основного return (fallback)
        if not inserted:
            m = re.search(r'(export\s+(?:default\s+)?function\s+TvPanel\b[\s\S]{0,500}?return\s*\(\s*\n[ \t]*<div[^>]*>\s*\n)', text)
            if m:
                text = text[:m.end()] + '      <BallIndicator lane={lane} />\n' + text[m.end():]
                print(f"  {'~' if dry else 'v'} TvPanel: +BallIndicator (после return <div>, fallback)")
                applied += 1
                inserted = True

        if not inserted:
            print(f"  ! TvPanel: не нашли anchor для BallIndicator — нужно вставить вручную")
            print(f"     ищите <TickerBar или tv-2nd-ball-badge или tv-pin-deck")

    if applied == 0:
        return _skip("TvPanel already patched")
    if not dry: _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 3. tv-extra.css — стили + анимации + 19 тем
# ═══════════════════════════════════════════════════════════════════════
BALL_CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   Ball Indicator (v5.6.1) — 1-й / 2-й / БОНУС
   ═══════════════════════════════════════════════════════════════════ */

.tv-ball-indicator {
  position: absolute;
  top: 96px;
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 14px;
  padding: 10px 26px;
  border-radius: 999px;
  font-family: var(--font-family, system-ui, sans-serif);
  font-weight: 900;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-size: 1.05rem;
  z-index: 55;
  pointer-events: none;
  user-select: none;
  background: var(--ball-bg, rgba(0, 0, 0, 0.78));
  color: var(--ball-color, #fff);
  border: 2px solid var(--ball-border, rgba(255, 255, 255, 0.25));
  box-shadow: var(--ball-glow, 0 6px 24px rgba(0, 0, 0, 0.45));
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  animation: ball-slide-in 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.tv-ball-indicator .tv-ball-emoji {
  font-size: 1.6em;
  line-height: 1;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.4));
}

.tv-ball-indicator .tv-ball-label {
  white-space: nowrap;
}

.tv-ball-indicator .tv-ball-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2em;
  height: 2em;
  padding: 0 0.5em;
  border-radius: 999px;
  font-size: 0.95em;
  font-weight: 900;
  background: var(--ball-num-bg, rgba(255, 255, 255, 0.2));
  color: var(--ball-num-color, currentColor);
}

/* — 1-й бросок: акцент темы — */
.tv-ball-indicator.tv-ball-1 {
  --ball-bg: var(--accent, #3b82f6);
  --ball-color: #ffffff;
  --ball-border: rgba(255, 255, 255, 0.4);
  --ball-num-bg: rgba(255, 255, 255, 0.22);
  --ball-glow: 0 4px 20px rgba(37, 99, 235, 0.55);
}

/* — 2-й бросок: жёлтый — */
.tv-ball-indicator.tv-ball-2 {
  --ball-bg: linear-gradient(135deg, #f59e0b, #eab308);
  --ball-color: #1a1a1a;
  --ball-border: rgba(0, 0, 0, 0.2);
  --ball-num-bg: rgba(0, 0, 0, 0.15);
  --ball-glow: 0 4px 22px rgba(245, 158, 11, 0.55);
}

/* — БОНУС: радужный + пульс — */
.tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #ef4444, #f97316, #facc15, #ef4444);
  --ball-bg-size: 300% 300%;
  --ball-color: #ffffff;
  --ball-border: rgba(255, 255, 255, 0.55);
  --ball-num-bg: rgba(255, 255, 255, 0.3);
  --ball-glow: 0 0 32px rgba(239, 68, 68, 0.75), 0 6px 22px rgba(0, 0, 0, 0.5);
  background-size: 300% 300%;
  animation: ball-slide-in 0.4s ease-out, ball-bonus-shift 2.4s linear infinite,
             ball-bonus-pulse 1.1s ease-in-out infinite;
  font-size: 1.15rem;
}

.tv-ball-indicator.tv-ball-bonus .tv-ball-emoji {
  animation: ball-bonus-spin 1.8s linear infinite;
}

/* ═══════════════ per-theme overrides ═══════════════ */

/* modern-dark — по умолчанию, оставляем */

/* classic-wood — дерево, тёплый оттенок */
.tv-theme-classic-wood .tv-ball-indicator.tv-ball-1 {
  --ball-bg: linear-gradient(135deg, #8b5a2b, #a0522d);
  --ball-color: #fef3c7;
  --ball-border: rgba(254, 243, 199, 0.5);
  --ball-glow: 0 4px 20px rgba(139, 90, 43, 0.6);
}

/* neon-night — неон */
.tv-theme-neon-night .tv-ball-indicator.tv-ball-1 {
  --ball-bg: rgba(0, 0, 0, 0.7);
  --ball-color: #00f0ff;
  --ball-border: #00f0ff;
  --ball-glow: 0 0 20px #00f0ff, 0 0 40px rgba(0, 240, 255, 0.6);
}
.tv-theme-neon-night .tv-ball-indicator.tv-ball-2 {
  --ball-bg: rgba(0, 0, 0, 0.7);
  --ball-color: #ff00e6;
  --ball-border: #ff00e6;
  --ball-glow: 0 0 20px #ff00e6, 0 0 40px rgba(255, 0, 230, 0.6);
}
.tv-theme-neon-night .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #ff00e6, #00f0ff);
  --ball-color: #000;
  --ball-glow: 0 0 30px #ff00e6, 0 0 50px #00f0ff;
}

/* minimal-light — минимализм */
.tv-theme-minimal-light .tv-ball-indicator {
  background: #ffffff;
  color: #111827;
  border-color: #d1d5db;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.08);
}
.tv-theme-minimal-light .tv-ball-indicator.tv-ball-1 { --ball-bg: #ffffff; --ball-color: #111827; }
.tv-theme-minimal-light .tv-ball-indicator.tv-ball-2 { --ball-bg: #fef3c7; --ball-color: #92400e; }
.tv-theme-minimal-light .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #fee2e2, #fef3c7);
  --ball-color: #991b1b;
  --ball-glow: 0 4px 20px rgba(239, 68, 68, 0.3);
}

/* retro-8bit — пиксельный шрифт, резкие границы */
.tv-theme-retro-8bit .tv-ball-indicator {
  border-radius: 4px;
  border-width: 4px;
  font-family: "Press Start 2P", monospace;
  font-size: 0.75rem;
  padding: 10px 20px;
  image-rendering: pixelated;
}
.tv-theme-retro-8bit .tv-ball-indicator.tv-ball-bonus { font-size: 0.85rem; }

/* pro-league — строгий */
.tv-theme-pro-league .tv-ball-indicator {
  --ball-bg: #0f172a;
  --ball-color: #f8fafc;
  --ball-border: #475569;
  --ball-glow: 0 4px 18px rgba(0, 0, 0, 0.6);
}
.tv-theme-pro-league .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #dc2626, #7f1d1d);
  --ball-border: #fca5a5;
}

/* cosmic — космос */
.tv-theme-cosmic .tv-ball-indicator {
  --ball-bg: rgba(76, 29, 149, 0.8);
  --ball-color: #e9d5ff;
  --ball-border: #a78bfa;
  --ball-glow: 0 0 25px rgba(167, 139, 250, 0.6);
}
.tv-theme-cosmic .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #7c3aed, #ec4899, #f59e0b);
}

/* ocean — волны */
.tv-theme-ocean .tv-ball-indicator.tv-ball-1 {
  --ball-bg: linear-gradient(135deg, #0ea5e9, #0284c7);
  --ball-color: #fff;
  --ball-glow: 0 4px 22px rgba(14, 165, 233, 0.6);
}

/* cyber-neon */
.tv-theme-cyber-neon .tv-ball-indicator {
  --ball-bg: rgba(10, 10, 15, 0.85);
  --ball-color: #22d3ee;
  --ball-border: #22d3ee;
  --ball-glow: 0 0 20px #22d3ee, inset 0 0 12px rgba(34, 211, 238, 0.3);
  border-radius: 6px;
}
.tv-theme-cyber-neon .tv-ball-indicator.tv-ball-bonus {
  --ball-color: #f472b6;
  --ball-border: #f472b6;
  --ball-bg: rgba(20, 5, 15, 0.85);
  --ball-glow: 0 0 20px #f472b6, 0 0 40px #22d3ee;
}

/* royal-gold */
.tv-theme-royal-gold .tv-ball-indicator.tv-ball-1 {
  --ball-bg: linear-gradient(135deg, #b45309, #f59e0b);
  --ball-color: #1a0a00;
  --ball-border: #fcd34d;
  --ball-glow: 0 4px 24px rgba(245, 158, 11, 0.6);
}
.tv-theme-royal-gold .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #fbbf24, #b45309, #fde68a);
  --ball-color: #1a0a00;
}

/* kids-pop — ярче, крупнее, эмодзи больше */
.tv-theme-kids-pop .tv-ball-indicator {
  font-size: 1.25rem;
  padding: 12px 30px;
  gap: 16px;
  border-radius: 999px;
  box-shadow: 0 6px 0 rgba(0, 0, 0, 0.2), 0 8px 28px rgba(0, 0, 0, 0.3);
}
.tv-theme-kids-pop .tv-ball-indicator .tv-ball-emoji { font-size: 2em; }
.tv-theme-kids-pop .tv-ball-indicator.tv-ball-bonus {
  font-size: 1.4rem;
  animation: ball-slide-in 0.4s ease-out, ball-bonus-pulse 0.8s ease-in-out infinite,
             ball-kids-wiggle 2s ease-in-out infinite;
}

/* matrix-green */
.tv-theme-matrix-green .tv-ball-indicator {
  --ball-bg: rgba(0, 0, 0, 0.85);
  --ball-color: #22c55e;
  --ball-border: #22c55e;
  --ball-glow: 0 0 16px #22c55e, 0 0 32px rgba(34, 197, 94, 0.5);
  font-family: "Courier New", monospace;
  border-radius: 4px;
}
.tv-theme-matrix-green .tv-ball-indicator.tv-ball-bonus {
  --ball-color: #86efac;
  --ball-border: #86efac;
  --ball-glow: 0 0 24px #22c55e, 0 0 48px #16a34a;
}

/* cartoon-modern — мультяшный */
.tv-theme-cartoon-modern .tv-ball-indicator {
  border-radius: 24px;
  border-width: 3px;
  --ball-border: rgba(255, 255, 255, 0.6);
  box-shadow: 0 4px 0 rgba(0, 0, 0, 0.25), 0 8px 24px rgba(0, 0, 0, 0.3);
}

/* kids-cartoon */
.tv-theme-kids-cartoon .tv-ball-indicator {
  font-size: 1.35rem;
  padding: 14px 34px;
  gap: 18px;
  border-radius: 999px;
  border-width: 3px;
  --ball-border: rgba(255, 255, 255, 0.7);
  --ball-glow: 0 8px 0 rgba(0, 0, 0, 0.2), 0 10px 32px rgba(0, 0, 0, 0.35);
  box-shadow: var(--ball-glow);
}
.tv-theme-kids-cartoon .tv-ball-indicator .tv-ball-emoji { font-size: 2.1em; }
.tv-theme-kids-cartoon .tv-ball-indicator.tv-ball-bonus {
  font-size: 1.5rem;
  animation: ball-slide-in 0.4s ease-out, ball-bonus-pulse 0.7s ease-in-out infinite,
             ball-kids-wiggle 1.6s ease-in-out infinite;
}

/* minecraft — пиксельный */
.tv-theme-minecraft .tv-ball-indicator {
  border-radius: 0;
  border-width: 4px;
  border-style: solid;
  font-family: "Minecraft", monospace;
  font-size: 0.95rem;
  image-rendering: pixelated;
  box-shadow: inset -4px -4px 0 rgba(0, 0, 0, 0.4), inset 4px 4px 0 rgba(255, 255, 255, 0.2);
}
.tv-theme-minecraft .tv-ball-indicator.tv-ball-1 {
  --ball-bg: #4a7a3a; --ball-border: #2d4d22; --ball-color: #e6f2df;
}
.tv-theme-minecraft .tv-ball-indicator.tv-ball-2 {
  --ball-bg: #c9a447; --ball-border: #7a5e20; --ball-color: #2d2000;
}
.tv-theme-minecraft .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: #b53a3a; --ball-border: #6a1616; --ball-color: #fff;
  animation: ball-slide-in 0.4s ease-out, ball-bonus-pulse 0.9s steps(2) infinite;
}

/* handoff — тёмно-зелёный */
.tv-theme-handoff .tv-ball-indicator {
  --ball-bg: rgba(10, 25, 15, 0.9);
  --ball-color: #86efac;
  --ball-border: #16a34a;
  --ball-glow: 0 4px 20px rgba(22, 163, 74, 0.5);
}

/* russia — триколор */
.tv-theme-russia .tv-ball-indicator.tv-ball-1 {
  --ball-bg: linear-gradient(135deg, #ffffff 0%, #ffffff 33%, #0039a6 33%, #0039a6 66%, #d52b1e 66%, #d52b1e 100%);
  --ball-color: #ffffff;
  --ball-border: #ffffff;
  --ball-glow: 0 0 20px rgba(255, 255, 255, 0.4), 0 4px 20px rgba(0, 0, 0, 0.5);
  text-shadow: 0 0 4px rgba(0, 0, 0, 0.9);
}
.tv-theme-russia .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #d52b1e, #ffffff, #0039a6);
  --ball-color: #ffffff;
  --ball-border: #ffffff;
  --ball-glow: 0 0 26px rgba(213, 43, 30, 0.7), 0 0 40px rgba(0, 57, 166, 0.5);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
}

/* labubu — игривый */
.tv-theme-labubu .tv-ball-indicator {
  border-radius: 30px;
  border-width: 3px;
  --ball-border: rgba(255, 200, 220, 0.8);
  --ball-glow: 0 6px 0 rgba(180, 100, 140, 0.4), 0 8px 26px rgba(0, 0, 0, 0.3);
}
.tv-theme-labubu .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #f9a8d4, #fbbf24, #f472b6);
  --ball-color: #3b0764;
  animation: ball-slide-in 0.4s ease-out, ball-bonus-pulse 0.85s ease-in-out infinite,
             ball-kids-wiggle 2.2s ease-in-out infinite;
}

/* popit — сочно */
.tv-theme-popit .tv-ball-indicator {
  border-radius: 999px;
  border-width: 4px;
  --ball-border: rgba(255, 255, 255, 0.85);
  --ball-glow: 0 8px 0 rgba(0, 0, 0, 0.15), 0 10px 28px rgba(0, 0, 0, 0.3);
}
.tv-theme-popit .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #a78bfa, #f472b6, #fbbf24, #34d399);
  animation: ball-slide-in 0.4s ease-out, ball-bonus-shift 2s linear infinite,
             ball-bonus-pulse 0.75s ease-in-out infinite;
}

/* ═══════════════ animations ═══════════════ */

@keyframes ball-slide-in {
  from { opacity: 0; transform: translateX(-50%) translateY(-10px) scale(0.9); }
  to   { opacity: 1; transform: translateX(-50%) translateY(0)     scale(1); }
}

@keyframes ball-bonus-pulse {
  0%, 100% { box-shadow: 0 0 32px rgba(239, 68, 68, 0.75), 0 6px 22px rgba(0, 0, 0, 0.5); }
  50%      { box-shadow: 0 0 48px rgba(250, 204, 21, 0.9), 0 6px 26px rgba(0, 0, 0, 0.5); }
}

@keyframes ball-bonus-shift {
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

@keyframes ball-bonus-spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

@keyframes ball-kids-wiggle {
  0%, 100% { transform: translateX(-50%) rotate(-2deg); }
  50%      { transform: translateX(-50%) rotate(2deg); }
}

/* mobile/small screens */
@media (max-width: 1024px) {
  .tv-ball-indicator { top: 76px; padding: 8px 20px; font-size: 0.95rem; }
  .tv-ball-indicator.tv-ball-bonus { font-size: 1rem; }
}
'''

def patch_css(dry):
    rel = "src/styles/tv-extra.css"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "Ball Indicator (v5.6.1)" in text:
        return _skip("tv-extra.css already has ball indicator styles")
    new_text = text.rstrip() + "\n" + BALL_CSS
    if not dry: _backup(rel); _w(rel, new_text)
    return _ok("tv-extra.css: +Ball Indicator (19 тем + анимации)", dry)


# ═══════════════════════════════════════════════════════════════════════
# 4. version → 5.6.1
# ═══════════════════════════════════════════════════════════════════════
def patch_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.6.1"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.6.1"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.6.1'),
    ]:
        if not (ROOT / rel).is_file(): continue
        t = _r(rel)
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry: _backup(rel); _w(rel, new)
            print(f"  {'~' if dry else 'v'} {rel} → 5.6.1")
            applied += 1
    return (1 if applied else 0), 0, 0


def cmd_apply(dry):
    print("v5.6.1: Ball Indicator на TV (1-й/2-й/БОНУС, 19 тем)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("BallIndicator.tsx (new)",        create_ball_component),
        ("TvPanel.tsx: import + render",   patch_tvpanel),
        ("tv-extra.css: стили + 19 тем",   patch_css),
        ("versions → 5.6.1",                patch_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {s} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW: DevTools → Unregister + Clear site data + Ctrl+Shift+R")
        print("  # Открой /tv/1 — индикатор должен появиться сверху по центру")
    return 1 if te else 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
