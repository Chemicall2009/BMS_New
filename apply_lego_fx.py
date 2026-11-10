#!/usr/bin/env python3
"""v5.6.3-fx: LEGO Classic — графика и анимация с quality gating (q1..q5)."""
from __future__ import annotations
import re, shutil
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


LEGO_FX_CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   LEGO Classic FX (v5.6.3) — 5 уровней качества графики
   quality 1 — статичный минимум
   quality 2 — studs-паттерн, простые тени
   quality 3 — пульс, hover, brick-shadow
   quality 4 — падающие кирпичи, shake, build-in
   quality 5 — конфетти, glow, полная анимация
   ═══════════════════════════════════════════════════════════════════ */

/* ───────────── KEYFRAMES ───────────── */

@keyframes lego-stud-pulse {
  0%, 100% { opacity: 0.05; transform: scale(1); }
  50%      { opacity: 0.13; transform: scale(1.08); }
}

@keyframes lego-brick-fall {
  0%   { transform: translateY(-100vh) rotate(0deg);   opacity: 0; }
  10%  { opacity: 1; }
  90%  { opacity: 1; }
  100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
}

@keyframes lego-brick-bounce {
  0%, 100% { transform: translateY(0)    scale(1, 1); }
  40%      { transform: translateY(-8px) scale(1, 1.06); }
  60%      { transform: translateY(0)    scale(1.1, 0.9); }
  80%      { transform: translateY(0)    scale(1, 1); }
}

@keyframes lego-shake {
  0%, 100% { transform: translate(0, 0) rotate(0); }
  20%      { transform: translate(-3px, 2px) rotate(-0.6deg); }
  40%      { transform: translate(3px, -2px) rotate(0.6deg); }
  60%      { transform: translate(-2px, 2px) rotate(-0.4deg); }
  80%      { transform: translate(2px, -2px) rotate(0.4deg); }
}

@keyframes lego-build-in {
  0%   { transform: scale(0.4) rotate(-15deg); opacity: 0; }
  60%  { transform: scale(1.12) rotate(4deg); opacity: 1; }
  100% { transform: scale(1)    rotate(0deg); opacity: 1; }
}

@keyframes lego-glow {
  0%, 100% { box-shadow: 0 0 12px rgba(227,0,11,0.4),
                         4px 4px 0 var(--lego-black, #1A1A1A); }
  50%      { box-shadow: 0 0 32px rgba(255,213,0,0.85),
                         4px 4px 0 var(--lego-black, #1A1A1A); }
}

@keyframes lego-confetti-fall {
  0%   { transform: translate3d(0, -60px, 0) rotate(0deg);    opacity: 0; }
  10%  { opacity: 1; }
  100% { transform: translate3d(0, 110vh, 0)  rotate(1080deg); opacity: 0; }
}

@keyframes lego-table-flip {
  0%   { transform: perspective(800px) rotateX(0); }
  50%  { transform: perspective(800px) rotateX(-6deg); }
  100% { transform: perspective(800px) rotateX(0); }
}

/* ───────────── BASE (все качества) ───────────── */

.tv-theme-lego-classic { --lego-stud-opacity: 0.06; }

/* ───────────── Q1: минимализм (без studs, без анимации) ───────────── */
:is(.tv-q1, .tv-quality-1, [data-quality="1"]) .tv-theme-lego-classic::before,
:is(.tv-q1, .tv-quality-1, [data-quality="1"]).tv-theme-lego-classic::before {
  display: none !important;
}
:is(.tv-q1, .tv-quality-1, [data-quality="1"]) .tv-theme-lego-classic .tv-score-table::before,
:is(.tv-q1, .tv-quality-1, [data-quality="1"]).tv-theme-lego-classic .tv-score-table::before {
  display: none !important;
}
:is(.tv-q1, .tv-quality-1, [data-quality="1"]) .tv-theme-lego-classic .tv-ball-indicator,
:is(.tv-q1, .tv-quality-1, [data-quality="1"]).tv-theme-lego-classic .tv-ball-indicator {
  animation: none !important;
}

/* ───────────── Q2: studs + лёгкие тени ───────────── */
:is(.tv-q2, .tv-quality-2, [data-quality="2"]) .tv-theme-lego-classic::before,
:is(.tv-q2, .tv-quality-2, [data-quality="2"]).tv-theme-lego-classic::before {
  animation: none !important;   /* studs static */
}

/* ───────────── Q3: пульс, hover, brick-shadow ───────────── */
:is(.tv-q3, .tv-quality-3, [data-quality="3"]) .tv-theme-lego-classic::before,
:is(.tv-q3, .tv-quality-3, [data-quality="3"]).tv-theme-lego-classic::before,
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic::before,
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]).tv-theme-lego-classic::before {
  animation: lego-stud-pulse 3s ease-in-out infinite !important;
}

:is(.tv-q3, .tv-quality-3, [data-quality="3"],
    .tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic .tv-score-table,
:is(.tv-q3, .tv-quality-3, [data-quality="3"],
    .tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]).tv-theme-lego-classic .tv-score-table {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
:is(.tv-q3, .tv-quality-3, [data-quality="3"],
    .tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic .tv-score-table:hover,
:is(.tv-q3, .tv-quality-3, [data-quality="3"],
    .tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]).tv-theme-lego-classic .tv-score-table:hover {
  transform: translate(-1px, -1px);
  box-shadow: 8px 8px 0 var(--lego-black, #1A1A1A),
              0 12px 32px rgba(0,0,0,0.15);
}

/* hover на кеглях */
:is(.tv-q3, .tv-quality-3, [data-quality="3"],
    .tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic .tv-pin-deck > *,
:is(.tv-q3, .tv-quality-3, [data-quality="3"],
    .tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]).tv-theme-lego-classic .tv-pin-deck > * {
  transition: transform 0.15s ease, filter 0.15s ease;
}
:is(.tv-q3, .tv-quality-3, [data-quality="3"],
    .tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic .tv-pin-deck > *:hover,
:is(.tv-q3, .tv-quality-3, [data-quality="3"],
    .tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]).tv-theme-lego-classic .tv-pin-deck > *:hover {
  transform: translateY(-2px) scale(1.04);
  filter: drop-shadow(0 0 8px rgba(255,213,0,0.8));
}

/* ───────────── Q4: падающие кирпичи, shake, build-in ───────────── */
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic .tv-banner-STRIKE,
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]).tv-theme-lego-classic .tv-banner-STRIKE,
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic .tv-banner-TURKEY,
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]).tv-theme-lego-classic .tv-banner-TURKEY {
  animation: lego-build-in 0.55s cubic-bezier(0.34, 1.56, 0.64, 1),
             lego-shake 0.6s ease-in-out 0.55s;
}

/* падающие bricks (q4/q5) — декоративные */
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic::after,
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]).tv-theme-lego-classic::after {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none;
  z-index: 2;
  background-image:
    radial-gradient(circle at 15% 20%, #E3000B 6px, transparent 7px),
    radial-gradient(circle at 42% 65%, #FFD500 7px, transparent 8px),
    radial-gradient(circle at 68% 30%, #0057A8 6px, transparent 7px),
    radial-gradient(circle at 88% 72%, #00852B 7px, transparent 8px),
    radial-gradient(circle at 25% 85%, #FFD500 5px, transparent 6px);
  background-size: 100% 100%;
  background-repeat: no-repeat;
  opacity: 0;
  animation: none;
}

/* триггер brick-fall — на баннере STRIKE / BONUS */
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic:has(.tv-banner-STRIKE)::after,
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic:has(.tv-ball-bonus)::after,
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]).tv-theme-lego-classic:has(.tv-banner-STRIKE)::after,
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]).tv-theme-lego-classic:has(.tv-ball-bonus)::after {
  opacity: 1;
  animation: lego-brick-fall 2.4s linear;
}

/* build-in для всех баннеров */
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic .tv-banner-SPARE,
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic .tv-banner-FOUL {
  animation: lego-build-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* table flip при смене игрока */
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic .tv-score-table {
  transform-origin: center;
}
:is(.tv-q4, .tv-q5, .tv-quality-4, .tv-quality-5,
    [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic:has(.tv-row-current) .tv-score-table {
  animation: lego-table-flip 0.8s ease-out;
}

/* ───────────── Q5: конфетти + glow ───────────── */
:is(.tv-q5, .tv-quality-5, [data-quality="5"]) .tv-theme-lego-classic header,
:is(.tv-q5, .tv-quality-5, [data-quality="5"]).tv-theme-lego-classic header {
  animation: lego-glow 2.4s ease-in-out infinite !important;
}

/* второй слой конфетти на BONUS */
:is(.tv-q5, .tv-quality-5, [data-quality="5"]) .tv-theme-lego-classic:has(.tv-ball-bonus)::before,
:is(.tv-q5, .tv-quality-5, [data-quality="5"]).tv-theme-lego-classic:has(.tv-ball-bonus)::before {
  animation: lego-confetti-fall 3.2s linear infinite,
             lego-stud-pulse 3s ease-in-out infinite !important;
}

/* усиленный brick-fall для BONUS */
:is(.tv-q5, .tv-quality-5, [data-quality="5"]) .tv-theme-lego-classic:has(.tv-ball-bonus)::after,
:is(.tv-q5, .tv-quality-5, [data-quality="5"]).tv-theme-lego-classic:has(.tv-ball-bonus)::after {
  background-image:
    radial-gradient(circle at 10% 20%, #E3000B 8px, transparent 9px),
    radial-gradient(circle at 30% 50%, #FFD500 9px, transparent 10px),
    radial-gradient(circle at 55% 25%, #0057A8 8px, transparent 9px),
    radial-gradient(circle at 75% 70%, #00852B 9px, transparent 10px),
    radial-gradient(circle at 90% 40%, #FFD500 7px, transparent 8px),
    radial-gradient(circle at 20% 80%, #0057A8 6px, transparent 7px),
    radial-gradient(circle at 50% 90%, #E3000B 7px, transparent 8px);
  animation-duration: 3.8s;
}

/* Ball indicator — подсветка на BONUS при q5 */
:is(.tv-q5, .tv-quality-5, [data-quality="5"]) .tv-theme-lego-classic .tv-ball-indicator.tv-ball-bonus,
:is(.tv-q5, .tv-quality-5, [data-quality="5"]).tv-theme-lego-classic .tv-ball-indicator.tv-ball-bonus {
  animation: ball-bonus-pulse 1.1s ease-in-out infinite,
             lego-brick-bounce 0.9s ease-in-out infinite !important;
}

/* hover на pin-deck studs — glow (q5) */
:is(.tv-q5, .tv-quality-5, [data-quality="5"]) .tv-theme-lego-classic .tv-score-table,
:is(.tv-q5, .tv-quality-5, [data-quality="5"]).tv-theme-lego-classic .tv-score-table {
  box-shadow: 6px 6px 0 var(--lego-black, #1A1A1A),
              0 0 30px rgba(255,213,0,0.25),
              0 8px 24px rgba(0,0,0,0.12) !important;
}

/* ───────────── prefers-reduced-motion: отключить всё ───────────── */
@media (prefers-reduced-motion: reduce) {
  :is(.tv-q2, .tv-q3, .tv-q4, .tv-q5,
      .tv-quality-2, .tv-quality-3, .tv-quality-4, .tv-quality-5,
      [data-quality="2"], [data-quality="3"], [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic::before,
  :is(.tv-q2, .tv-q3, .tv-q4, .tv-q5,
      .tv-quality-2, .tv-quality-3, .tv-quality-4, .tv-quality-5,
      [data-quality="2"], [data-quality="3"], [data-quality="4"], [data-quality="5"]).tv-theme-lego-classic::before,
  :is(.tv-q2, .tv-q3, .tv-q4, .tv-q5,
      .tv-quality-2, .tv-quality-3, .tv-quality-4, .tv-quality-5,
      [data-quality="2"], [data-quality="3"], [data-quality="4"], [data-quality="5"]) .tv-theme-lego-classic::after,
  :is(.tv-q2, .tv-q3, .tv-q4, .tv-q5,
      .tv-quality-2, .tv-quality-3, .tv-quality-4, .tv-quality-5,
      [data-quality="2"], [data-quality="3"], [data-quality="4"], [data-quality="5"]).tv-theme-lego-classic::after {
    animation: none !important;
    opacity: 0 !important;
  }
  .tv-theme-lego-classic header,
  .tv-theme-lego-classic .tv-ball-indicator,
  .tv-theme-lego-classic .tv-score-table { animation: none !important; }
}
'''


def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "LEGO Classic FX (v5.6.3)" in text:
        print("  = LEGO FX CSS уже есть")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + LEGO_FX_CSS
    if not dry:
        _backup(rel)
        p.write_text(new_text, encoding="utf-8")
    print("  v +LEGO FX CSS (5 уровней качества)")
    return 1, 0, 0


# ── Проверим, как передаётся quality в TvPanel ──
def check_quality(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        return 0, 1, 0
    text = p.read_text(encoding="utf-8")
    found = []
    for pat in [r'tv-q\d', r'tv-quality-\d', r'data-quality', r'quality\s*===', r'quality\s*>=']:
        if re.search(pat, text):
            found.append(pat)
    if found:
        print(f"  i в TvPanel найден quality: {found}")
        print(f"     → CSS gating подхватится автоматически")
    else:
        print(f"  ! в TvPanel не найден data-quality / tv-q* —")
        print(f"     quality gating не сработает, все эффекты будут на q4-q5 уровне")
        print(f"     фикс: добавить data-quality={{quality}} на главный div темы")
    return 0, 1, 0


def main(dry):
    print("v5.6.3-fx: LEGO Classic — графика + quality gating")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    print("\n> Проверка quality в TvPanel")
    check_quality(dry)
    print("\n> tv-extra.css: LEGO FX")
    a, s, e = patch_css(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("\nПроверка:")
        print("  /admin → Equipment → Lane Theme → LEGO Classic")
        print("  /admin → Equipment → Timers → Quality:")
        print("    q1 = чисто (без studs)")
        print("    q2 = studs static")
        print("    q3 = studs pulse + hover")
        print("    q4 = + brick-fall на STRIKE, shake, build-in")
        print("    q5 = + confetti, glow, bounce на BONUS")


if __name__ == "__main__":
    import sys
    main("--dry-run" in sys.argv)
