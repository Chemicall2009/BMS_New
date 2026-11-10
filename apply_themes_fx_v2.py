#!/usr/bin/env python3
"""v5.12.1: расширенное оформление 4 тем — обои, декорации, баннеры, анимации."""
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

FX = r'''

/* ═══════════════════════════════════════════════════════════════════
   v5.12.1: THEME FX PACK — обои, декорации, баннеры, анимации
   Для: leather / paper / circuit / mechanism
   Quality gating: q1 (static), q2 (subtle), q3 (light), q4 (medium), q5 (heavy)
   ═══════════════════════════════════════════════════════════════════ */

/* ╔══════════════════════════════════════════════════════════════════╗
   ║   LEATHER — Кожаная мастерская                                  ║
   ╚══════════════════════════════════════════════════════════════════╝ */

/* ─── ОБОИ: состаренная кожа с прожилками ─── */
.tv-theme-leather {
  background:
    /* крупные тёмные пятна — состаренная кожа */
    radial-gradient(ellipse 800px 600px at 15% 20%, rgba(0,0,0,0.35), transparent 60%),
    radial-gradient(ellipse 700px 500px at 85% 80%, rgba(0,0,0,0.3), transparent 55%),
    radial-gradient(ellipse 400px 300px at 50% 50%, rgba(139,90,43,0.15), transparent 70%),
    /* мелкое зерно */
    radial-gradient(circle at 50% 50%, rgba(255,255,255,0.02) 1px, transparent 1.5px),
    /* базовый градиент */
    linear-gradient(135deg, #2a1810 0%, #1a1008 100%) !important;
  background-size: auto, auto, auto, 3px 3px, 100% 100% !important;
}

/* ─── ДЕКОРАЦИИ: золотая рамка по периметру экрана ─── */
.tv-theme-leather .tv-root::before,
.tv-theme-leather::after {
  content: ""; position: fixed; inset: 12px;
  pointer-events: none; z-index: 90;
  border: 2px solid #c9a86a;
  border-radius: 8px;
  box-shadow:
    inset 0 0 0 6px rgba(26, 16, 8, 0.6),
    inset 0 0 0 8px #c9a86a,
    0 0 30px rgba(201, 168, 106, 0.3);
  opacity: 0.7;
}

/* Уголки-заклёпки */
.tv-theme-leather .tv-score-table::before {
  content: "";
  position: absolute;
  top: -8px; right: -8px;
  width: 20px; height: 20px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #f5e6d3, #8b5a2b 60%, #3d2418 100%);
  box-shadow:
    inset -2px -2px 4px rgba(0,0,0,0.5),
    0 0 8px rgba(201,168,106,0.6);
  z-index: 10;
}

/* Декоративный тиснёный header */
.tv-theme-leather header {
  background:
    repeating-linear-gradient(45deg,
      rgba(201,168,106,0.04) 0 4px,
      transparent 4px 8px),
    linear-gradient(90deg, #3d2418 0%, #2a1810 100%) !important;
  position: relative;
}

/* Золотой разделитель header */
.tv-theme-leather header::before {
  content: "";
  position: absolute;
  bottom: -3px; left: 0; right: 0; height: 6px;
  background:
    repeating-linear-gradient(90deg,
      #c9a86a 0 8px,
      transparent 8px 16px);
  opacity: 0.6;
}

/* ─── БАННЕРЫ: тиснёные золотые нашивки ─── */
.tv-theme-leather .tv-banner-STRIKE,
.tv-theme-leather .tv-banner-TURKEY,
.tv-theme-leather .tv-banner-DOUBLE,
.tv-theme-leather .tv-banner-QUAD,
.tv-theme-leather .tv-banner-FIVE_PLUS,
.tv-theme-leather .tv-banner-PERFECT_GAME {
  background:
    /* золотое свечение по центру */
    radial-gradient(ellipse at center, rgba(245,230,211,0.4), transparent 70%),
    /* тиснёная текстура */
    repeating-linear-gradient(45deg,
      rgba(0,0,0,0.05) 0 2px,
      transparent 2px 4px),
    linear-gradient(135deg, #c9a86a 0%, #8b5a2b 100%) !important;
  color: #1a1008 !important;
  border: 4px double #f5e6d3 !important;
  border-radius: 12px !important;
  font-family: Georgia, serif !important;
  font-weight: 900 !important;
  text-shadow:
    0 1px 0 rgba(255,255,255,0.3),
    0 -1px 0 rgba(0,0,0,0.3) !important;
  box-shadow:
    inset 0 2px 4px rgba(255,255,255,0.3),
    inset 0 -2px 4px rgba(0,0,0,0.3),
    0 8px 24px rgba(0,0,0,0.6) !important;
}

.tv-theme-leather .tv-banner-SPARE,
.tv-theme-leather .tv-banner-SPLIT_PICKUP {
  background:
    repeating-linear-gradient(45deg,
      rgba(0,0,0,0.05) 0 2px,
      transparent 2px 4px),
    linear-gradient(135deg, #8b5a2b, #3d2418) !important;
  color: #f5e6d3 !important;
  border: 4px double #c9a86a !important;
  border-radius: 12px !important;
  font-family: Georgia, serif !important;
}

.tv-theme-leather .tv-banner-FOUL,
.tv-theme-leather .tv-banner-GUTTER,
.tv-theme-leather .tv-banner-MISS,
.tv-theme-leather .tv-banner-SPLIT {
  background:
    repeating-linear-gradient(45deg,
      rgba(0,0,0,0.05) 0 2px,
      transparent 2px 4px),
    linear-gradient(135deg, #4a2511, #2a1810) !important;
  color: #c9a86a !important;
  border: 4px double #8b4513 !important;
  border-radius: 12px !important;
}

/* ─── АНИМАЦИИ ─── */
/* q3+: пульсация золота */
.tv-theme-leather[data-quality="3"] .tv-score-table,
.tv-theme-leather[data-quality="4"] .tv-score-table,
.tv-theme-leather[data-quality="5"] .tv-score-table {
  position: relative; overflow: hidden;
}
.tv-theme-leather[data-quality="3"] .tv-score-table::after,
.tv-theme-leather[data-quality="4"] .tv-score-table::after,
.tv-theme-leather[data-quality="5"] .tv-score-table::after {
  content: "";
  position: absolute;
  top: 0; left: -100%;
  width: 60%; height: 100%;
  background: linear-gradient(105deg,
    transparent 30%,
    rgba(245,230,211,0.15) 50%,
    transparent 70%);
  animation: leather-shine 5s ease-in-out infinite;
  pointer-events: none;
}
@keyframes leather-shine {
  0%, 100% { left: -100%; }
  50% { left: 200%; }
}

/* q4+: "дыхание" кожи */
.tv-theme-leather[data-quality="4"]::before,
.tv-theme-leather[data-quality="5"]::before {
  animation: leather-breathe 8s ease-in-out infinite;
}
@keyframes leather-breathe {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(1.08); }
}

/* q5: баннер выезжает как кожаный ремень */
.tv-theme-leather[data-quality="5"] .tv-banner {
  animation: leather-belt-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes leather-belt-in {
  0% { transform: scaleX(0) scaleY(1.2); opacity: 0; }
  100% { transform: scaleX(1) scaleY(1); opacity: 1; }
}

/* q5: пульс рамки */
.tv-theme-leather[data-quality="5"]::after {
  animation: leather-frame-pulse 4s ease-in-out infinite;
}
@keyframes leather-frame-pulse {
  0%, 100% { box-shadow: inset 0 0 0 6px rgba(26,16,8,0.6), inset 0 0 0 8px #c9a86a, 0 0 30px rgba(201,168,106,0.3); }
  50% { box-shadow: inset 0 0 0 6px rgba(26,16,8,0.6), inset 0 0 0 8px #e8c98a, 0 0 50px rgba(232,201,138,0.6); }
}


/* ╔══════════════════════════════════════════════════════════════════╗
   ║   PAPER — Бумажный дневник                                      ║
   ╚══════════════════════════════════════════════════════════════════╝ */

/* ─── ОБОИ: старая бумага с пятнами ─── */
.tv-theme-paper {
  background:
    /* пятна "чая" */
    radial-gradient(ellipse 300px 200px at 20% 30%, rgba(139,90,43,0.08), transparent 60%),
    radial-gradient(ellipse 250px 180px at 80% 70%, rgba(139,90,43,0.06), transparent 55%),
    radial-gradient(ellipse 200px 150px at 50% 90%, rgba(0,0,0,0.04), transparent 60%),
    /* клетка */
    linear-gradient(90deg, transparent 49px, rgba(139,90,43,0.12) 49px, rgba(139,90,43,0.12) 50px, transparent 50px),
    linear-gradient(0deg, transparent 49px, rgba(139,90,43,0.12) 49px, rgba(139,90,43,0.12) 50px, transparent 50px),
    /* базовый градиент */
    linear-gradient(160deg, #f5f1e8 0%, #ebe4d3 100%) !important;
  background-size: auto, auto, auto, 50px 50px, 50px 50px, 100% 100% !important;
}

/* ─── ДЕКОРАЦИИ: уголки-закладки ─── */
.tv-theme-paper .tv-score-table {
  position: relative;
  /* поля тетради — красная линия слева */
  padding-left: 8px;
}
.tv-theme-paper .tv-score-table::before {
  content: "";
  position: absolute;
  top: 12px; left: 12px; bottom: 12px;
  width: 2px;
  background: rgba(220, 38, 38, 0.6);
  pointer-events: none;
}

/* Загнутый уголок сверху-справа */
.tv-theme-paper .tv-score-table::after {
  content: "";
  position: absolute;
  top: 0; right: 0;
  width: 40px; height: 40px;
  background: linear-gradient(225deg,
    #ebe4d3 0%,
    #ebe4d3 50%,
    transparent 50%,
    transparent 100%);
  pointer-events: none;
  z-index: 10;
}

/* Штамп в header */
.tv-theme-paper header {
  position: relative;
}
.tv-theme-paper header::after {
  content: "";
  position: absolute;
  top: 50%; right: 20px;
  width: 60px; height: 60px;
  transform: translateY(-50%) rotate(-15deg);
  border: 3px solid rgba(220, 38, 38, 0.3);
  border-radius: 50%;
  pointer-events: none;
  opacity: 0.4;
}

/* ─── БАННЕРЫ: штампы и стикеры ─── */
.tv-theme-paper .tv-banner-STRIKE,
.tv-theme-paper .tv-banner-TURKEY,
.tv-theme-paper .tv-banner-DOUBLE,
.tv-theme-paper .tv-banner-QUAD,
.tv-theme-paper .tv-banner-FIVE_PLUS,
.tv-theme-paper .tv-banner-PERFECT_GAME {
  background:
    /* штамп-эффект */
    repeating-linear-gradient(0deg,
      rgba(0,0,0,0.03) 0 2px,
      transparent 2px 4px),
    linear-gradient(135deg, #8b5a2b 0%, #5d3a1a 100%) !important;
  color: #fefdfb !important;
  border: 3px dashed #f5f1e8 !important;
  border-radius: 4px !important;
  font-family: 'Courier New', monospace !important;
  font-weight: 900 !important;
  text-shadow: 1px 1px 0 rgba(0,0,0,0.4) !important;
  box-shadow:
    inset 0 0 30px rgba(0,0,0,0.15),
    2px 2px 0 rgba(0,0,0,0.2),
    4px 4px 8px rgba(0,0,0,0.15) !important;
  transform: rotate(-1deg);
}

.tv-theme-paper .tv-banner-SPARE,
.tv-theme-paper .tv-banner-SPLIT_PICKUP {
  background: #a0522d !important;
  color: #fefdfb !important;
  border: 3px dashed #f5f1e8 !important;
  border-radius: 4px !important;
  font-family: 'Courier New', monospace !important;
  transform: rotate(1deg);
}

.tv-theme-paper .tv-banner-FOUL,
.tv-theme-paper .tv-banner-GUTTER,
.tv-theme-paper .tv-banner-MISS,
.tv-theme-paper .tv-banner-SPLIT {
  background: #fefdfb !important;
  color: #dc2626 !important;
  border: 3px dashed #dc2626 !important;
  border-radius: 4px !important;
  font-family: 'Courier New', monospace !important;
  transform: rotate(-1.5deg);
  box-shadow: 0 0 20px rgba(220,38,38,0.3) !important;
}

/* ─── АНИМАЦИИ ─── */
/* q3+: баннер складывается как лист */
.tv-theme-paper[data-quality="3"] .tv-banner,
.tv-theme-paper[data-quality="4"] .tv-banner,
.tv-theme-paper[data-quality="5"] .tv-banner {
  animation: paper-fold 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
@keyframes paper-fold {
  0% { transform: rotateY(-90deg) rotate(-1deg); opacity: 0; }
  50% { transform: rotateY(-20deg) rotate(-1deg); opacity: 1; }
  100% { transform: rotateY(0deg) rotate(-1deg); opacity: 1; }
}

/* q4+: чернильное пятно на фоне */
.tv-theme-paper[data-quality="4"]::before,
.tv-theme-paper[data-quality="5"]::before {
  animation: paper-ink-pulse 6s ease-in-out infinite;
}
@keyframes paper-ink-pulse {
  0%, 100% { opacity: 0.3; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.02); }
}

/* q5: пульс штампа в header */
.tv-theme-paper[data-quality="5"] header::after {
  animation: paper-stamp-pulse 3s ease-in-out infinite;
}
@keyframes paper-stamp-pulse {
  0%, 100% { opacity: 0.3; transform: translateY(-50%) rotate(-15deg) scale(1); }
  50% { opacity: 0.6; transform: translateY(-50%) rotate(-15deg) scale(1.1); }
}

/* q5: постепенное появление строк как письмо */
.tv-theme-paper[data-quality="5"] .tv-row-current {
  animation: paper-write-in 0.8s ease-out;
}
@keyframes paper-write-in {
  0% { clip-path: inset(0 100% 0 0); }
  100% { clip-path: inset(0 0 0 0); }
}


/* ╔══════════════════════════════════════════════════════════════════╗
   ║   CIRCUIT — Микросхема / печатная плата                         ║
   ╚══════════════════════════════════════════════════════════════════╝ */

/* ─── ОБОИ: PCB со светящимися дорожками ─── */
.tv-theme-circuit {
  background:
    /* glow пятна от LED */
    radial-gradient(circle 300px at 10% 20%, rgba(0,255,65,0.08), transparent 70%),
    radial-gradient(circle 400px at 90% 80%, rgba(0,255,65,0.06), transparent 70%),
    radial-gradient(circle 200px at 50% 50%, rgba(0,255,65,0.04), transparent 60%),
    /* вертикальные дорожки */
    linear-gradient(90deg, transparent 0, rgba(0,64,15,0.5) 0, rgba(0,64,15,0.5) 1px, transparent 1px),
    /* горизонтальные дорожки */
    linear-gradient(0deg, transparent 0, rgba(0,64,15,0.5) 0, rgba(0,64,15,0.5) 1px, transparent 1px),
    /* базовый */
    linear-gradient(135deg, #0a1f0a 0%, #051005 100%) !important;
  background-size: auto, auto, auto, 40px 40px, 40px 40px, 100% 100% !important;
}

/* ─── ДЕКОРАЦИИ: LED-точки по углам экрана ─── */
.tv-theme-circuit .tv-root::before,
.tv-theme-circuit::after {
  content: ""; position: fixed;
  pointer-events: none; z-index: 90;
  /* 4 LED по углам */
  background:
    radial-gradient(circle 4px at 20px 20px, #00ff41, transparent 5px),
    radial-gradient(circle 4px at calc(100% - 20px) 20px, #00ff41, transparent 5px),
    radial-gradient(circle 4px at 20px calc(100% - 20px), #00ff41, transparent 5px),
    radial-gradient(circle 4px at calc(100% - 20px) calc(100% - 20px), #00ff41, transparent 5px);
  inset: 8px;
  filter: drop-shadow(0 0 8px #00ff41);
}

/* Пульсирующие LED */
.tv-theme-circuit .tv-score-table {
  position: relative;
}
.tv-theme-circuit .tv-score-table::before {
  content: "";
  position: absolute;
  inset: 8px;
  pointer-events: none;
  z-index: 5;
  background:
    /* вертикальные пины слева */
    repeating-linear-gradient(180deg,
      #00ff41 0 4px,
      transparent 4px 16px) left/6px 100% no-repeat,
    /* вертикальные пины справа */
    repeating-linear-gradient(180deg,
      #00ff41 0 4px,
      transparent 4px 16px) right/6px 100% no-repeat;
  opacity: 0.6;
}

/* Светящаяся рамка */
.tv-theme-circuit .tv-score-table::after {
  content: "";
  position: absolute;
  inset: -4px;
  border: 2px solid #00ff41;
  border-radius: 6px;
  pointer-events: none;
  animation: circuit-frame-pulse 2s ease-in-out infinite;
  z-index: 1;
}
@keyframes circuit-frame-pulse {
  0%, 100% { box-shadow: 0 0 12px rgba(0,255,65,0.4), inset 0 0 12px rgba(0,255,65,0.1); }
  50% { box-shadow: 0 0 24px rgba(0,255,65,0.8), inset 0 0 20px rgba(0,255,65,0.2); }
}

/* Угловые чипы */
.tv-theme-circuit header {
  position: relative;
}
.tv-theme-circuit header::before {
  content: "";
  position: absolute;
  top: 4px; left: 4px;
  width: 20px; height: 20px;
  border: 2px solid #00ff41;
  border-radius: 2px;
  opacity: 0.5;
}
.tv-theme-circuit header::after {
  content: "";
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg,
    transparent 0%,
    #00ff41 20%,
    #00ff41 80%,
    transparent 100%);
  animation: circuit-scan 3s linear infinite;
  box-shadow: 0 0 8px #00ff41;
}
@keyframes circuit-scan {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

/* ─── БАННЕРЫ: информационные табло на плате ─── */
.tv-theme-circuit .tv-banner-STRIKE,
.tv-theme-circuit .tv-banner-TURKEY,
.tv-theme-circuit .tv-banner-DOUBLE,
.tv-theme-circuit .tv-banner-QUAD,
.tv-theme-circuit .tv-banner-FIVE_PLUS,
.tv-theme-circuit .tv-banner-PERFECT_GAME {
  background:
    /* сетка платы */
    linear-gradient(90deg, rgba(0,64,15,0.3) 0 1px, transparent 1px 8px),
    linear-gradient(0deg, rgba(0,64,15,0.3) 0 1px, transparent 1px 8px),
    rgba(5, 16, 5, 0.95) !important;
  background-size: 8px 8px, 8px 8px, 100% 100% !important;
  color: #00ff41 !important;
  border: 2px solid #00ff41 !important;
  border-radius: 4px !important;
  font-family: 'Courier New', monospace !important;
  font-weight: 900 !important;
  text-shadow:
    0 0 4px #00ff41,
    0 0 8px #00ff41,
    0 0 16px rgba(0,255,65,0.6) !important;
  box-shadow:
    0 0 30px rgba(0,255,65,0.6),
    inset 0 0 20px rgba(0,255,65,0.15),
    inset 0 0 0 1px rgba(0,255,65,0.3) !important;
  letter-spacing: 0.15em !important;
}

.tv-theme-circuit .tv-banner-SPARE,
.tv-theme-circuit .tv-banner-SPLIT_PICKUP {
  background: rgba(5,16,5,0.95) !important;
  color: #22d3ee !important;
  border: 2px solid #22d3ee !important;
  box-shadow: 0 0 30px rgba(34,211,238,0.6), inset 0 0 20px rgba(34,211,238,0.15) !important;
  font-family: 'Courier New', monospace !important;
  text-shadow: 0 0 8px #22d3ee !important;
}

.tv-theme-circuit .tv-banner-FOUL,
.tv-theme-circuit .tv-banner-GUTTER,
.tv-theme-circuit .tv-banner-MISS,
.tv-theme-circuit .tv-banner-SPLIT {
  background: rgba(16,5,5,0.95) !important;
  color: #ff0040 !important;
  border: 2px solid #ff0040 !important;
  box-shadow: 0 0 30px rgba(255,0,64,0.6), inset 0 0 20px rgba(255,0,64,0.15) !important;
  font-family: 'Courier New', monospace !important;
  text-shadow: 0 0 8px #ff0040 !important;
  animation: circuit-foul-flicker 0.5s steps(3) infinite;
}
@keyframes circuit-foul-flicker {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

/* ─── АНИМАЦИИ ─── */
/* q3+: LED-точки пульсируют */
.tv-theme-circuit[data-quality="3"] .tv-row-current,
.tv-theme-circuit[data-quality="4"] .tv-row-current,
.tv-theme-circuit[data-quality="5"] .tv-row-current {
  animation: circuit-led-pulse 2s ease-in-out infinite;
}
@keyframes circuit-led-pulse {
  0%, 100% { box-shadow: inset 0 0 8px rgba(0,255,65,0.2); }
  50% { box-shadow: inset 0 0 24px rgba(0,255,65,0.6), 0 0 16px rgba(0,255,65,0.3); }
}

/* q4+: пакеты данных бегут по экрану */
.tv-theme-circuit[data-quality="4"]::before,
.tv-theme-circuit[data-quality="5"]::before {
  animation: circuit-data-stream 5s linear infinite;
}
@keyframes circuit-data-stream {
  0% { background-position: 10% -100px, 30% -100px, 50% -100px, 70% -100px, 90% -100px; }
  100% { background-position: 10% 100vh, 30% 100vh, 50% 100vh, 70% 100vh, 90% 100vh; }
}

/* q5: глитч заголовка */
.tv-theme-circuit[data-quality="5"] header h1,
.tv-theme-circuit[data-quality="5"] header h2 {
  animation: circuit-glitch 6s steps(20) infinite;
}
@keyframes circuit-glitch {
  0%, 92%, 100% { transform: translate(0,0); text-shadow: 0 0 8px #00ff41, 0 0 16px rgba(0,255,65,0.6); }
  93% { transform: translate(-2px, 1px); text-shadow: 2px 0 #ff0040, -2px 0 #00ff41, 0 0 8px #00ff41; }
  94% { transform: translate(2px, -1px); text-shadow: -2px 0 #ff0040, 2px 0 #00ff41, 0 0 8px #00ff41; }
  95% { transform: translate(0,0); text-shadow: 0 0 8px #00ff41, 0 0 16px rgba(0,255,65,0.6); }
}

/* q5: баннер — "загрузка" по символам */
.tv-theme-circuit[data-quality="5"] .tv-banner {
  animation: circuit-boot-in 0.8s steps(8);
}
@keyframes circuit-boot-in {
  0% { opacity: 0; transform: scaleX(0); }
  40% { opacity: 0.5; transform: scaleX(0.4); }
  100% { opacity: 1; transform: scaleX(1); }
}


/* ╔══════════════════════════════════════════════════════════════════╗
   ║   MECHANISM — Механическая мастерская                           ║
   ╚══════════════════════════════════════════════════════════════════╝ */

/* ─── ОБОИ: шестерёнки на фоне + металлические пластины ─── */
.tv-theme-mechanism {
  background:
    /* шестерёнка 1 (большая) */
    radial-gradient(circle 200px at 10% 20%, transparent 180px, rgba(212,165,116,0.06) 180px, rgba(212,165,116,0.06) 195px, transparent 195px),
    radial-gradient(circle 100px at 10% 20%, rgba(26,20,16,0.8) 60px, rgba(212,165,116,0.05) 60px, rgba(212,165,116,0.05) 70px, transparent 70px),
    /* шестерёнка 2 (средняя) */
    radial-gradient(circle 150px at 90% 75%, transparent 130px, rgba(212,165,116,0.05) 130px, rgba(212,165,116,0.05) 145px, transparent 145px),
    radial-gradient(circle 75px at 90% 75%, rgba(26,20,16,0.8) 40px, rgba(212,165,116,0.04) 40px, rgba(212,165,116,0.04) 48px, transparent 48px),
    /* шестерёнка 3 (маленькая) */
    radial-gradient(circle 100px at 50% 50%, transparent 85px, rgba(212,165,116,0.04) 85px, rgba(212,165,116,0.04) 95px, transparent 95px),
    /* базовый */
    linear-gradient(135deg, #1a1410 0%, #0d0a07 100%) !important;
  background-size: auto !important;
}

/* ─── ДЕКОРАЦИИ: болты по углам ─── */
.tv-theme-mechanism .tv-score-table {
  position: relative;
  padding: 8px;
}

/* 4 болта */
.tv-theme-mechanism .tv-score-table::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    /* болт 1 — левый верх */
    radial-gradient(circle 8px at 12px 12px, #f5d5a8 2px, #8b5a2b 4px, #3d2418 6px, transparent 8px),
    /* болт 2 — правый верх */
    radial-gradient(circle 8px at calc(100% - 12px) 12px, #f5d5a8 2px, #8b5a2b 4px, #3d2418 6px, transparent 8px),
    /* болт 3 — левый низ */
    radial-gradient(circle 8px at 12px calc(100% - 12px), #f5d5a8 2px, #8b5a2b 4px, #3d2418 6px, transparent 8px),
    /* болт 4 — правый низ */
    radial-gradient(circle 8px at calc(100% - 12px) calc(100% - 12px), #f5d5a8 2px, #8b5a2b 4px, #3d2418 6px, transparent 8px);
  z-index: 5;
  filter: drop-shadow(0 1px 2px rgba(0,0,0,0.8));
}

/* Заклёпки по краям header */
.tv-theme-mechanism header {
  position: relative;
  border-top: 3px double #d4a574 !important;
  border-bottom: 3px double #d4a574 !important;
}
.tv-theme-mechanism header::before {
  content: "";
  position: absolute;
  left: 8px; right: 8px;
  height: 4px;
  top: 4px;
  background: repeating-linear-gradient(90deg,
    #d4a574 0 6px,
    #3d2418 6px 12px);
  opacity: 0.4;
  border-radius: 2px;
}
.tv-theme-mechanism header::after {
  content: "";
  position: absolute;
  left: 8px; right: 8px;
  height: 4px;
  bottom: 4px;
  background: repeating-linear-gradient(90deg,
    #d4a574 0 6px,
    #3d2418 6px 12px);
  opacity: 0.4;
  border-radius: 2px;
}

/* Декоративная шестерёнка в углу экрана */
.tv-theme-mechanism .tv-root::before {
  content: "";
  position: fixed;
  top: 20px; right: 20px;
  width: 80px; height: 80px;
  border-radius: 50%;
  background:
    repeating-conic-gradient(#d4a574 0deg 15deg, transparent 15deg 30deg);
  mask: radial-gradient(circle, transparent 40%, black 42%, black 60%, transparent 62%);
  -webkit-mask: radial-gradient(circle, transparent 40%, black 42%, black 60%, transparent 62%);
  opacity: 0.4;
  z-index: 89;
  animation: mechanism-gear-spin 20s linear infinite;
  pointer-events: none;
}
@keyframes mechanism-gear-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* ─── БАННЕРЫ: металлические таблички ─── */
.tv-theme-mechanism .tv-banner-STRIKE,
.tv-theme-mechanism .tv-banner-TURKEY,
.tv-theme-mechanism .tv-banner-DOUBLE,
.tv-theme-mechanism .tv-banner-QUAD,
.tv-theme-mechanism .tv-banner-FIVE_PLUS,
.tv-theme-mechanism .tv-banner-PERFECT_GAME {
  background:
    /* вертикальные царапины */
    repeating-linear-gradient(0deg,
      transparent 0 3px,
      rgba(0,0,0,0.08) 3px 4px),
    /* горизонтальный градиент */
    linear-gradient(135deg, #d4a574 0%, #b87333 50%, #8b5a2b 100%) !important;
  color: #1a1410 !important;
  border: 4px double #f5d5a8 !important;
  border-radius: 8px !important;
  font-family: 'Trebuchet MS', sans-serif !important;
  font-weight: 900 !important;
  text-shadow:
    0 1px 0 rgba(255,255,255,0.5),
    0 -1px 0 rgba(0,0,0,0.3) !important;
  box-shadow:
    inset 0 2px 4px rgba(255,255,255,0.3),
    inset 0 -2px 4px rgba(0,0,0,0.4),
    0 0 30px rgba(212,165,116,0.4),
    0 8px 20px rgba(0,0,0,0.6) !important;
}

.tv-theme-mechanism .tv-banner-SPARE,
.tv-theme-mechanism .tv-banner-SPLIT_PICKUP {
  background:
    repeating-linear-gradient(0deg, transparent 0 3px, rgba(0,0,0,0.06) 3px 4px),
    linear-gradient(135deg, #c9853d, #8b5a2b) !important;
  color: #f5d5a8 !important;
  border: 4px double #d4a574 !important;
  border-radius: 8px !important;
  font-family: 'Trebuchet MS', sans-serif !important;
}

.tv-theme-mechanism .tv-banner-FOUL,
.tv-theme-mechanism .tv-banner-GUTTER,
.tv-theme-mechanism .tv-banner-MISS,
.tv-theme-mechanism .tv-banner-SPLIT {
  background:
    repeating-linear-gradient(0deg, transparent 0 3px, rgba(0,0,0,0.06) 3px 4px),
    linear-gradient(135deg, #4a2511, #2a1810) !important;
  color: #c73e1d !important;
  border: 4px double #c73e1d !important;
  border-radius: 8px !important;
}

/* ─── АНИМАЦИИ ─── */
/* q3+: шестерёнки в углу вращаются (уже есть) */

/* q4+: steam puff из header */
.tv-theme-mechanism[data-quality="4"] header,
.tv-theme-mechanism[data-quality="5"] header {
  position: relative;
}
.tv-theme-mechanism[data-quality="4"]::before,
.tv-theme-mechanism[data-quality="5"]::before {
  animation: mechanism-steam-puff 4s ease-out infinite;
}
@keyframes mechanism-steam-puff {
  0% { filter: brightness(1) blur(0); }
  50% { filter: brightness(1.02) blur(0.3px); }
  100% { filter: brightness(1) blur(0); }
}

/* q5: фон с шестерёнками вращается */
.tv-theme-mechanism[data-quality="5"] .tv-root::before {
  animation: mechanism-gear-spin 8s linear infinite;
}

/* q5: баннер как металлическая деталь выпадает */
.tv-theme-mechanism[data-quality="5"] .tv-banner {
  animation: mechanism-drop-in 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes mechanism-drop-in {
  0% { transform: translateY(-60px) rotate(-5deg); opacity: 0; }
  60% { transform: translateY(8px) rotate(2deg); opacity: 1; }
  80% { transform: translateY(-4px) rotate(-1deg); }
  100% { transform: translateY(0) rotate(0); opacity: 1; }
}

/* q5: болты постукивают */
.tv-theme-mechanism[data-quality="5"] .tv-score-table::before {
  animation: mechanism-bolts-vibrate 6s ease-in-out infinite;
}
@keyframes mechanism-bolts-vibrate {
  0%, 94%, 100% { transform: translate(0, 0); }
  95% { transform: translate(1px, 0); }
  96% { transform: translate(-1px, 1px); }
  97% { transform: translate(1px, -1px); }
  98% { transform: translate(0, 1px); }
  99% { transform: translate(0, 0); }
}


/* ═══════════════════════════════════════════════════════════════════
   REDUCED MOTION — отключить все тяжёлые анимации
   ═══════════════════════════════════════════════════════════════════ */
@media (prefers-reduced-motion: reduce) {
  .tv-theme-leather *,
  .tv-theme-paper *,
  .tv-theme-circuit *,
  .tv-theme-mechanism *,
  .tv-theme-leather::before,
  .tv-theme-leather::after,
  .tv-theme-paper::before,
  .tv-theme-paper::after,
  .tv-theme-circuit::before,
  .tv-theme-circuit::after,
  .tv-theme-mechanism::before,
  .tv-theme-mechanism::after {
    animation: none !important;
    transition: none !important;
  }
}
'''

def fix(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "v5.12.1: THEME FX PACK" in text:
        print("  = FX pack уже есть")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + FX
    if not dry:
        _backup(rel); p.write_text(new_text, encoding="utf-8")
    print(f"  v tv-extra.css: +THEME FX PACK (+{len(FX)} символов)")
    return 1, 0, 0

def bump_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.12.1"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.12.1"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.12.1'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.12.1")
            applied += 1
    return (1 if applied else 0), 0, 0

def main(dry):
    print("v5.12.1: THEME FX PACK (обои, декорации, баннеры, анимации)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("tv-extra.css: +THEME FX PACK",  fix),
        ("versions → 5.12.1",              bump_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("\nПроверка:")
        print("  /tv/1?force-rake=1 → выбери тему → смотри обои/декорации/баннеры")
        print("  /admin → Timers → Quality: q1 (static) → q5 (full FX)")

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
