#!/usr/bin/env python3
"""Fix: записать CSS для 4 новых тем (leather/paper/circuit/mechanism)."""
from __future__ import annotations
import shutil
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   v5.12.0: 4 новые темы — LEATHER / PAPER / CIRCUIT / MECHANISM
   CSS переопределяет Tailwind-классы из modern-dark клона
   ═══════════════════════════════════════════════════════════════════ */

/* ═══════════════════════ LEATHER (Кожа) ═══════════════════════ */
.tv-theme-leather {
  --leather-stitch: #c9a86a;
  position: relative;
  background: linear-gradient(135deg, #2a1810 0%, #1a1008 100%) !important;
  color: #f5e6d3 !important;
}
.tv-theme-leather::before {
  content: ""; position: absolute; inset: 0;
  pointer-events: none; z-index: 0;
  background-image:
    radial-gradient(circle at 25% 25%, rgba(255,255,255,0.03) 1px, transparent 2px),
    radial-gradient(circle at 75% 75%, rgba(0,0,0,0.15) 1px, transparent 2px);
  background-size: 8px 8px, 6px 6px;
  opacity: 0.6;
}
.tv-theme-leather > * { position: relative; z-index: 1; }
.tv-theme-leather header {
  background: linear-gradient(90deg, #3d2418 0%, #2a1810 100%) !important;
  color: #f5e6d3 !important;
  border-bottom: 3px dashed var(--leather-stitch) !important;
}
.tv-theme-leather .tv-score-table {
  background: rgba(61, 36, 24, 0.85) !important;
  border: 2px solid var(--leather-stitch) !important;
  border-radius: 14px !important;
}
.tv-theme-leather thead th {
  background: linear-gradient(180deg, rgba(61,36,24,0.9), rgba(42,24,16,0.9)) !important;
  color: var(--leather-stitch) !important;
  border-bottom: 2px solid var(--leather-stitch) !important;
  font-family: Georgia, serif !important;
}
.tv-theme-leather .tv-row-current {
  background: rgba(201, 168, 106, 0.15) !important;
  border-left: 4px solid var(--leather-stitch) !important;
}
.tv-theme-leather .tv-timer {
  background: rgba(42,24,16,0.95) !important;
  border: 2px solid var(--leather-stitch) !important;
  color: var(--leather-stitch) !important;
  font-family: Georgia, serif !important;
}
.tv-theme-leather [class*="ticker"] {
  background: #1a1008 !important;
  border-top: 2px dashed var(--leather-stitch) !important;
  color: var(--leather-stitch) !important;
}
.tv-theme-leather .tv-pin-deck {
  background: rgba(61,36,24,0.8) !important;
  border: 2px dashed var(--leather-stitch) !important;
}
.tv-theme-leather .tv-ball-indicator {
  border: 2px solid var(--leather-stitch) !important;
  font-family: Georgia, serif !important;
}
.tv-theme-leather .tv-ball-indicator.tv-ball-1 {
  --ball-bg: #3d2418; --ball-color: var(--leather-stitch);
}
.tv-theme-leather .tv-ball-indicator.tv-ball-2 {
  --ball-bg: linear-gradient(135deg, #c9a86a, #8b5a2b); --ball-color: #2a1810;
}
.tv-theme-leather .tv-banner-STRIKE,
.tv-theme-leather .tv-banner-TURKEY {
  background: linear-gradient(135deg, #c9a86a, #8b5a2b) !important;
  color: #1a1008 !important;
  border: 3px double #f5e6d3 !important;
}
.tv-theme-leather[data-quality="3"] .tv-score-table,
.tv-theme-leather[data-quality="4"] .tv-score-table,
.tv-theme-leather[data-quality="5"] .tv-score-table {
  position: relative; overflow: hidden;
}
.tv-theme-leather[data-quality="3"] .tv-score-table::after,
.tv-theme-leather[data-quality="4"] .tv-score-table::after,
.tv-theme-leather[data-quality="5"] .tv-score-table::after {
  content: ""; position: absolute; top: 0; left: -100%;
  width: 50%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(201,168,106,0.15), transparent);
  animation: leather-shine 6s ease-in-out infinite;
  pointer-events: none;
}
@keyframes leather-shine {
  0%, 100% { left: -100%; } 50% { left: 200%; }
}

/* ═══════════════════════ PAPER (Бумага) ═══════════════════════ */
.tv-theme-paper {
  background: linear-gradient(160deg, #f5f1e8 0%, #ebe4d3 100%) !important;
  color: #3d2817 !important;
}
.tv-theme-paper::before {
  content: ""; position: absolute; inset: 0;
  pointer-events: none; z-index: 0;
  background-image:
    linear-gradient(90deg, transparent 49px, rgba(139,90,43,0.15) 49px, rgba(139,90,43,0.15) 50px, transparent 50px),
    linear-gradient(0deg, transparent 49px, rgba(139,90,43,0.15) 49px, rgba(139,90,43,0.15) 50px, transparent 50px);
  background-size: 50px 50px;
  opacity: 0.3;
}
.tv-theme-paper > * { position: relative; z-index: 1; }
.tv-theme-paper header {
  background: linear-gradient(90deg, #fefdfb 0%, #ebe4d3 100%) !important;
  color: #3d2817 !important;
  border-bottom: 2px solid #8b5a2b !important;
}
.tv-theme-paper .tv-score-table {
  background: rgba(254, 253, 251, 0.95) !important;
  border: 2px solid rgba(139,90,43,0.2) !important;
}
.tv-theme-paper thead th {
  background: rgba(235,228,211,0.6) !important;
  color: #3d2817 !important;
  border-bottom: 2px solid rgba(139,90,43,0.2) !important;
  font-family: 'Courier New', monospace !important;
}
.tv-theme-paper tbody td {
  border-bottom: 1px dashed rgba(139,90,43,0.15) !important;
  color: #3d2817 !important;
}
.tv-theme-paper .tv-row-current {
  background: rgba(235,228,211,0.7) !important;
  border-left: 4px solid #8b5a2b !important;
}
.tv-theme-paper .tv-timer {
  background: #fefdfb !important;
  border: 2px solid rgba(139,90,43,0.2) !important;
  color: #3d2817 !important;
  font-family: 'Courier New', monospace !important;
}
.tv-theme-paper [class*="ticker"] {
  background: #ebe4d3 !important;
  color: #3d2817 !important;
  font-family: 'Courier New', monospace !important;
}
.tv-theme-paper .tv-ball-indicator {
  border: 2px solid rgba(139,90,43,0.2) !important;
  font-family: 'Courier New', monospace !important;
}
.tv-theme-paper .tv-ball-indicator.tv-ball-1 {
  --ball-bg: #fefdfb; --ball-color: #3d2817;
}
.tv-theme-paper .tv-ball-indicator.tv-ball-2 {
  --ball-bg: #ebe4d3; --ball-color: #8b5a2b;
}
.tv-theme-paper .tv-banner-STRIKE,
.tv-theme-paper .tv-banner-TURKEY {
  background: #8b5a2b !important; color: #fefdfb !important;
  border: 2px dashed #f5f1e8 !important;
  font-family: 'Courier New', monospace !important;
}
.tv-theme-paper[data-quality="3"] .tv-banner,
.tv-theme-paper[data-quality="4"] .tv-banner,
.tv-theme-paper[data-quality="5"] .tv-banner {
  animation: paper-fold-in 0.6s ease-out;
  transform-origin: left center;
}
@keyframes paper-fold-in {
  0% { transform: perspective(800px) rotateY(-90deg); opacity: 0; }
  100% { transform: perspective(800px) rotateY(0deg); opacity: 1; }
}

/* ═══════════════════════ CIRCUIT (Микросхемы) ═══════════════════════ */
.tv-theme-circuit {
  background: linear-gradient(135deg, #0a1f0a 0%, #051005 100%) !important;
  color: #00ff41 !important;
  text-shadow: 0 0 6px rgba(0, 255, 65, 0.3);
}
.tv-theme-circuit::before {
  content: ""; position: absolute; inset: 0;
  pointer-events: none; z-index: 0;
  background-image:
    linear-gradient(90deg, transparent 0, #00400f 0, #00400f 1px, transparent 1px),
    linear-gradient(0deg, transparent 0, #00400f 0, #00400f 1px, transparent 1px);
  background-size: 40px 40px;
  opacity: 0.4;
}
.tv-theme-circuit > * { position: relative; z-index: 1; }
.tv-theme-circuit header {
  background: linear-gradient(90deg, #0d2818 0%, #051005 100%) !important;
  color: #00ff41 !important;
  border-bottom: 2px solid #00ff41 !important;
  box-shadow: 0 0 20px rgba(0,255,65,0.4) !important;
}
.tv-theme-circuit header::after {
  content: ""; position: absolute;
  bottom: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, transparent, #00ff41, transparent);
  animation: circuit-scan 3s linear infinite;
}
@keyframes circuit-scan {
  0% { transform: translateX(-100%); } 100% { transform: translateX(100%); }
}
.tv-theme-circuit .tv-score-table {
  background: rgba(13,40,24,0.9) !important;
  border: 2px solid #00ff41 !important;
  box-shadow: 0 0 40px rgba(0,255,65,0.2) !important;
}
.tv-theme-circuit thead th {
  background: rgba(5,16,5,0.9) !important;
  color: #00ff41 !important;
  border-bottom: 2px solid #00ff41 !important;
  font-family: 'Courier New', monospace !important;
  letter-spacing: 0.15em !important;
}
.tv-theme-circuit tbody td {
  color: #00ff41 !important;
  border-bottom: 1px solid rgba(0,255,65,0.15) !important;
}
.tv-theme-circuit .tv-row-current {
  background: rgba(0,255,65,0.08) !important;
  border-left: 4px solid #00ff41 !important;
}
.tv-theme-circuit .tv-timer {
  background: rgba(5,16,5,0.95) !important;
  border: 2px solid #00ff41 !important;
  color: #00ff41 !important;
  box-shadow: 0 0 16px rgba(0,255,65,0.5) !important;
  font-family: 'Courier New', monospace !important;
}
.tv-theme-circuit [class*="ticker"] {
  background: #051005 !important;
  border-top: 2px solid #00ff41 !important;
  color: #00ff41 !important;
  font-family: 'Courier New', monospace !important;
}
.tv-theme-circuit .tv-ball-indicator {
  border: 2px solid #00ff41 !important;
  box-shadow: 0 0 12px rgba(0,255,65,0.4) !important;
  font-family: 'Courier New', monospace !important;
}
.tv-theme-circuit .tv-ball-indicator.tv-ball-1 {
  --ball-bg: rgba(5,16,5,0.95); --ball-color: #00ff41;
}
.tv-theme-circuit .tv-ball-indicator.tv-bonus,
.tv-theme-circuit .tv-ball-indicator.tv-ball-bonus {
  --ball-bg: linear-gradient(135deg, #00ff41, #39ff14); --ball-color: #051005;
}
.tv-theme-circuit .tv-banner-STRIKE,
.tv-theme-circuit .tv-banner-TURKEY {
  background: rgba(5,16,5,0.95) !important;
  color: #00ff41 !important;
  border: 2px solid #00ff41 !important;
  box-shadow: 0 0 30px #00ff41 !important;
  font-family: 'Courier New', monospace !important;
}
.tv-theme-circuit[data-quality="3"] .tv-row-current,
.tv-theme-circuit[data-quality="4"] .tv-row-current,
.tv-theme-circuit[data-quality="5"] .tv-row-current {
  animation: circuit-led-pulse 2s ease-in-out infinite;
}
@keyframes circuit-led-pulse {
  0%, 100% { box-shadow: inset 0 0 8px rgba(0,255,65,0.2); }
  50% { box-shadow: inset 0 0 24px rgba(0,255,65,0.5), 0 0 16px rgba(0,255,65,0.3); }
}

/* ═══════════════════════ MECHANISM (Механизмы) ═══════════════════════ */
.tv-theme-mechanism {
  background: linear-gradient(135deg, #1a1410 0%, #0d0a07 100%) !important;
  color: #f5d5a8 !important;
}
.tv-theme-mechanism::before {
  content: ""; position: absolute; inset: 0;
  pointer-events: none; z-index: 0;
  background-image:
    radial-gradient(circle at 10% 20%, transparent 20px, rgba(212,165,116,0.08) 20px, rgba(212,165,116,0.08) 22px, transparent 22px),
    radial-gradient(circle at 80% 70%, transparent 30px, rgba(212,165,116,0.06) 30px, rgba(212,165,116,0.06) 32px, transparent 32px);
  background-size: 200px 200px, 300px 300px;
  opacity: 0.6;
}
.tv-theme-mechanism > * { position: relative; z-index: 1; }
.tv-theme-mechanism header {
  background: linear-gradient(90deg, #2a1f15 0%, #1a1410 100%) !important;
  color: #f5d5a8 !important;
  border-bottom: 3px double #d4a574 !important;
}
.tv-theme-mechanism .tv-score-table {
  background: rgba(42,31,21,0.9) !important;
  border: 3px double #d4a574 !important;
  border-radius: 8px !important;
  position: relative;
}
.tv-theme-mechanism thead th {
  background: linear-gradient(180deg, rgba(42,31,21,0.95), rgba(26,20,16,0.95)) !important;
  color: #d4a574 !important;
  border-bottom: 2px double #d4a574 !important;
  font-family: 'Trebuchet MS', sans-serif !important;
}
.tv-theme-mechanism .tv-row-current {
  background: rgba(212,165,116,0.15) !important;
  border-left: 4px double #d4a574 !important;
}
.tv-theme-mechanism .tv-timer {
  background: radial-gradient(circle at 30% 30%, rgba(212,165,116,0.15), rgba(26,20,16,0.95)) !important;
  border: 3px double #d4a574 !important;
  border-radius: 50% !important;
  color: #d4a574 !important;
  font-family: 'Trebuchet MS', sans-serif !important;
}
.tv-theme-mechanism [class*="ticker"] {
  background: #0d0a07 !important;
  border-top: 3px double #d4a574 !important;
  color: #d4a574 !important;
}
.tv-theme-mechanism .tv-ball-indicator {
  border: 3px double #d4a574 !important;
  font-family: 'Trebuchet MS', sans-serif !important;
}
.tv-theme-mechanism .tv-ball-indicator.tv-ball-1 {
  --ball-bg: #2a1f15; --ball-color: #d4a574;
}
.tv-theme-mechanism .tv-ball-indicator.tv-ball-2 {
  --ball-bg: linear-gradient(135deg, #d4a574, #b87333); --ball-color: #1a1410;
}
.tv-theme-mechanism .tv-banner-STRIKE,
.tv-theme-mechanism .tv-banner-TURKEY {
  background: linear-gradient(135deg, #d4a574, #b87333) !important;
  color: #1a1410 !important;
  border: 3px double #f5d5a8 !important;
}
.tv-theme-mechanism[data-quality="3"] .tv-ball-indicator,
.tv-theme-mechanism[data-quality="4"] .tv-ball-indicator,
.tv-theme-mechanism[data-quality="5"] .tv-ball-indicator {
  animation: mechanism-gear-turn 12s linear infinite;
}
@keyframes mechanism-gear-turn {
  from { transform: rotate(0deg); } to { transform: rotate(360deg); }
}
.tv-theme-mechanism[data-quality="5"]::before {
  animation: mechanism-bg-rotate 60s linear infinite;
}
@keyframes mechanism-bg-rotate {
  from { transform: rotate(0deg); } to { transform: rotate(360deg); }
}

/* ═══════════════════ REDUCED MOTION ═══════════════════ */
@media (prefers-reduced-motion: reduce) {
  .tv-theme-leather .tv-score-table::after,
  .tv-theme-paper .tv-banner,
  .tv-theme-circuit header::after,
  .tv-theme-circuit .tv-row-current,
  .tv-theme-mechanism::before,
  .tv-theme-mechanism .tv-ball-indicator {
    animation: none !important;
  }
}
'''

def fix(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if ".tv-theme-leather" in text and ".tv-theme-circuit" in text:
        print("  = CSS уже есть")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + CSS
    if not dry:
        _backup(rel); p.write_text(new_text, encoding="utf-8")
    print(f"  v tv-extra.css: +4 темы (+{len(CSS)} символов)")
    return 1, 0, 0

if __name__ == "__main__":
    import sys
    dry = "--dry-run" in sys.argv
    print(f"Fix CSS для 4 тем  ({'DRY-RUN' if dry else 'APPLY'})")
    print("-" * 72)
    a, s, e = fix(dry)
    print(f"Itogo: v {a} . = {s} . x {e}")
