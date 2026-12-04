#!/usr/bin/env python3
"""v5.11.1: TV — заметный индикатор «Грабли работают» в правом нижнем углу."""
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

# ─────────────────────────────────────────────────────────────
# 1. Проверить, есть ли уже индикатор грабель в TvPanel
# ─────────────────────────────────────────────────────────────
def check_existing():
    p = ROOT / "src/modules/TvPanel/TvPanel.tsx"
    if not p.is_file():
        print("  x TvPanel.tsx not found"); return
    text = p.read_text(encoding="utf-8")
    print(f"  rake_busy: {text.count('rake_busy')} упоминаний")
    print(f"  rakeBusy: {text.count('rakeBusy')} упоминаний")
    print(f"  tv-rake: {text.count('tv-rake')} упоминаний")
    # Найти блок где rake_busy используется
    m = re.findall(r'rake_busy', text)
    if m:
        print(f"  → есть {len(m)} использований rake_busy")


# ─────────────────────────────────────────────────────────────
# 2. CSS: красивый индикатор грабель
# ─────────────────────────────────────────────────────────────
RAKE_CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   v5.11.1: RAKE WORKING INDICATOR (bottom-right, kids-friendly)
   Большой анимированный индикатор «ГРАБЛИ РАБОТАЮТ»
   Понятен даже малышам: большая иконка + яркий цвет + движение
   ═══════════════════════════════════════════════════════════════════ */

/* ─── Контейнер (правый нижний угол, над ticker) ─── */
.tv-rake-indicator {
  position: fixed;
  right: 24px;
  bottom: 88px;                    /* над ticker (обычно ~60px) */
  z-index: 95;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 24px 16px 20px;
  border-radius: 999px;
  font-family: var(--font-family, system-ui, sans-serif);
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: clamp(18px, 1.4vw, 28px);
  color: #fff;
  background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%);
  border: 4px solid #fff;
  box-shadow:
    0 0 0 4px rgba(245, 158, 11, 0.4),
    0 12px 40px rgba(239, 68, 68, 0.6),
    inset 0 -3px 0 rgba(0, 0, 0, 0.15);
  pointer-events: none;
  user-select: none;
  animation: rake-pop-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
             rake-pulse 1.6s ease-in-out infinite 0.5s,
             rake-shake 3s ease-in-out infinite 0.5s;
  transform-origin: right bottom;
}

/* Крупная иконка слева — эмодзи для детей */
.tv-rake-indicator::before {
  content: "🧹";
  font-size: 2em;
  line-height: 1;
  filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.4));
  animation: rake-sweep 1.2s ease-in-out infinite;
  transform-origin: bottom center;
  display: inline-block;
}

/* Текст + вторая иконка справа */
.tv-rake-indicator::after {
  content: "РАБОТАЮТ";
  font-size: 0.85em;
  padding-left: 6px;
  border-left: 2px solid rgba(255, 255, 255, 0.5);
  margin-left: 2px;
}

/* Внутренний текст «ГРАБЛИ» */
.tv-rake-indicator .rake-text {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.tv-rake-indicator .rake-text::before {
  content: "ГРАБЛИ";
  color: #fff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

/* ─── Пульсирующий ореол привлечения внимания ─── */
.tv-rake-indicator::part(glow) { display: none; }

.tv-rake-glow {
  position: fixed;
  right: 24px;
  bottom: 88px;
  width: 240px;
  height: 80px;
  border-radius: 999px;
  background: radial-gradient(ellipse at center,
    rgba(245, 158, 11, 0.5) 0%,
    rgba(239, 68, 68, 0.2) 40%,
    transparent 70%);
  z-index: 94;
  pointer-events: none;
  animation: rake-glow-pulse 1.6s ease-in-out infinite;
  filter: blur(12px);
}

/* ─── Анимации ─── */
@keyframes rake-pop-in {
  0%   { opacity: 0; transform: scale(0.3) translateY(20px); }
  60%  { opacity: 1; transform: scale(1.1) translateY(-4px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}

@keyframes rake-pulse {
  0%, 100% {
    box-shadow:
      0 0 0 4px rgba(245, 158, 11, 0.4),
      0 12px 40px rgba(239, 68, 68, 0.6),
      inset 0 -3px 0 rgba(0, 0, 0, 0.15);
    transform: scale(1);
  }
  50% {
    box-shadow:
      0 0 0 12px rgba(245, 158, 11, 0.2),
      0 16px 50px rgba(239, 68, 68, 0.8),
      inset 0 -3px 0 rgba(0, 0, 0, 0.15);
    transform: scale(1.03);
  }
}

@keyframes rake-shake {
  0%, 100% { transform: rotate(0deg); }
  88%      { transform: rotate(0deg); }
  90%      { transform: rotate(-3deg); }
  92%      { transform: rotate(3deg); }
  94%      { transform: rotate(-2deg); }
  96%      { transform: rotate(0deg); }
}

@keyframes rake-sweep {
  0%, 100% { transform: rotate(-15deg); }
  50%      { transform: rotate(15deg); }
}

@keyframes rake-glow-pulse {
  0%, 100% { opacity: 0.5; transform: scale(1); }
  50%      { opacity: 0.9; transform: scale(1.15); }
}

/* ─── Тематическая адаптация (все 19 тем) ─── */

/* modern-dark: оранжево-красный */
.tv-theme-modern-dark .tv-rake-indicator {
  background: linear-gradient(135deg, #f59e0b, #ef4444);
}

/* classic-wood: тёплый деревянный */
.tv-theme-classic-wood .tv-rake-indicator {
  background: linear-gradient(135deg, #d97706, #92400e);
  border-color: #fef3c7;
}

/* neon-night: неон */
.tv-theme-neon-night .tv-rake-indicator {
  background: linear-gradient(135deg, #ff00e6, #00f0ff);
  border-color: #fff;
  box-shadow:
    0 0 20px #ff00e6,
    0 0 40px #00f0ff,
    0 12px 40px rgba(0, 0, 0, 0.5);
  color: #000;
  text-shadow: 0 0 4px #fff;
}

/* minimal-light: мягкий */
.tv-theme-minimal-light .tv-rake-indicator {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  color: #1a1a1a;
  border-color: #fff;
}

/* lego-classic: LEGO brick */
.tv-theme-lego-classic .tv-rake-indicator {
  background: linear-gradient(135deg, #E3000B, #FFD500);
  color: #1a1a1a;
  border: 4px solid #1a1a1a;
  border-radius: 14px;
  box-shadow:
    5px 5px 0 #1a1a1a,
    0 12px 40px rgba(227, 0, 11, 0.6);
  font-family: "Arial Black", sans-serif;
}

/* pro-league: строгий */
.tv-theme-pro-league .tv-rake-indicator {
  background: linear-gradient(135deg, #dc2626, #7f1d1d);
  border-color: #fca5a5;
}

/* cosmic: космос */
.tv-theme-cosmic .tv-rake-indicator {
  background: linear-gradient(135deg, #a78bfa, #ec4899);
  border-color: #e9d5ff;
  box-shadow:
    0 0 30px rgba(167, 139, 250, 0.8),
    0 12px 40px rgba(236, 72, 153, 0.6);
}

/* ocean: морская волна */
.tv-theme-ocean .tv-rake-indicator {
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  border-color: #fff;
}

/* cyber-neon: глитч */
.tv-theme-cyber-neon .tv-rake-indicator {
  background: linear-gradient(135deg, #22d3ee, #f472b6);
  color: #000;
  border-color: #22d3ee;
  box-shadow:
    0 0 20px #22d3ee,
    0 0 40px #f472b6;
}

/* royal-gold: золото */
.tv-theme-royal-gold .tv-rake-indicator {
  background: linear-gradient(135deg, #fbbf24, #b45309);
  color: #1a0a00;
  border-color: #fcd34d;
}

/* kids-pop: очень яркий для детей */
.tv-theme-kids-pop .tv-rake-indicator {
  background: linear-gradient(135deg, #fbbf24, #f97316, #ef4444);
  background-size: 200% 200%;
  font-size: clamp(20px, 1.6vw, 32px);
  padding: 20px 30px 20px 24px;
  border-width: 5px;
  animation: rake-pop-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
             rake-pulse 1.2s ease-in-out infinite 0.5s,
             rake-rainbow 3s linear infinite 0.5s,
             rake-shake 3s ease-in-out infinite 0.5s;
}
.tv-theme-kids-pop .tv-rake-indicator::before {
  font-size: 2.2em;
}
.tv-theme-kids-pop .tv-rake-indicator::after {
  content: "ГРАБЛИ РАБОТАЮТ";  /* повтор, чтобы было заметно */
  border-left: none;
  padding-left: 0;
}

@keyframes rake-rainbow {
  0%   { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}

/* matrix-green: matrix */
.tv-theme-matrix-green .tv-rake-indicator {
  background: rgba(0, 0, 0, 0.9);
  color: #22c55e;
  border: 3px solid #22c55e;
  box-shadow:
    0 0 20px #22c55e,
    0 0 40px rgba(34, 197, 94, 0.5);
  font-family: "Courier New", monospace;
}

/* cartoon-modern: мультяшный */
.tv-theme-cartoon-modern .tv-rake-indicator {
  background: linear-gradient(135deg, #fbbf24, #f97316);
  border-radius: 20px;
  border: 4px solid #1a1a1a;
  box-shadow:
    0 6px 0 #1a1a1a,
    0 12px 40px rgba(251, 191, 36, 0.5);
}

/* kids-cartoon: для детей — очень яркий */
.tv-theme-kids-cartoon .tv-rake-indicator {
  background: linear-gradient(135deg, #fbbf24, #f472b6, #a78bfa);
  background-size: 200% 200%;
  font-size: clamp(22px, 1.8vw, 36px);
  padding: 22px 34px 22px 26px;
  border-width: 5px;
  animation: rake-pop-in 0.5s ease-out,
             rake-rainbow 2.5s linear infinite 0.5s,
             rake-bounce 1s ease-in-out infinite 0.5s;
}
.tv-theme-kids-cartoon .tv-rake-indicator::before {
  font-size: 2.5em;
}
.tv-theme-kids-cartoon .tv-rake-indicator::after {
  content: "ГРАБЛИ РАБОТАЮТ";
  border-left: none;
  padding-left: 0;
}

@keyframes rake-bounce {
  0%, 100% { transform: translateY(0) scale(1); }
  50%      { transform: translateY(-6px) scale(1.04); }
}

/* minecraft: пиксельный */
.tv-theme-minecraft .tv-rake-indicator {
  background: #c9a447;
  color: #2d2000;
  border: 4px solid #7a5e20;
  border-radius: 0;
  box-shadow:
    inset -4px -4px 0 rgba(0, 0, 0, 0.4),
    inset 4px 4px 0 rgba(255, 255, 255, 0.2),
    0 6px 0 #7a5e20;
  font-family: "Minecraft", monospace;
  image-rendering: pixelated;
}

/* handoff */
.tv-theme-handoff .tv-rake-indicator {
  background: linear-gradient(135deg, #16a34a, #0d9488);
  border-color: #86efac;
}

/* russia: триколор */
.tv-theme-russia .tv-rake-indicator {
  background: linear-gradient(135deg,
    #ffffff 0%, #ffffff 20%,
    #0039a6 20%, #0039a6 50%,
    #d52b1e 50%, #d52b1e 80%,
    #ffffff 80%);
  background-size: 100% 200%;
  color: #ffffff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
  border-color: #fff;
  font-weight: 900;
}

/* labubu: милый */
.tv-theme-labubu .tv-rake-indicator {
  background: linear-gradient(135deg, #f9a8d4, #fbbf24, #f472b6);
  background-size: 200% 200%;
  border-radius: 30px;
  border-color: #fff;
  animation: rake-pop-in 0.5s ease-out,
             rake-rainbow 3s linear infinite 0.5s,
             rake-pulse 1.4s ease-in-out infinite 0.5s;
}
.tv-theme-labubu .tv-rake-indicator::before {
  content: "🌸";
}

/* popit: сочный */
.tv-theme-popit .tv-rake-indicator {
  background: linear-gradient(135deg, #a78bfa, #f472b6, #fbbf24, #34d399);
  background-size: 300% 300%;
  border-radius: 999px;
  border: 4px solid #fff;
  animation: rake-pop-in 0.5s ease-out,
             rake-rainbow 2s linear infinite 0.5s,
             rake-pulse 1s ease-in-out infinite 0.5s;
}

/* ─── Mobile / маленький экран ─── */
@media (max-width: 1366px) {
  .tv-rake-indicator {
    right: 16px;
    bottom: 72px;
    padding: 12px 18px 12px 14px;
    font-size: 16px;
    gap: 10px;
  }
  .tv-rake-indicator::before { font-size: 1.7em; }
  .tv-rake-glow {
    right: 16px;
    bottom: 72px;
    width: 180px;
    height: 60px;
  }
}

/* ─── 4K ─── */
@media (min-width: 2560px) {
  .tv-rake-indicator {
    right: 48px;
    bottom: 140px;
    padding: 24px 40px 24px 32px;
    font-size: 40px;
    gap: 20px;
  }
  .tv-rake-indicator::before { font-size: 2.5em; }
  .tv-rake-glow {
    right: 48px;
    bottom: 140px;
    width: 400px;
    height: 120px;
  }
}

/* ─── prefers-reduced-motion ─── */
@media (prefers-reduced-motion: reduce) {
  .tv-rake-indicator,
  .tv-rake-indicator::before,
  .tv-rake-glow {
    animation: none !important;
  }
}
'''

def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "v5.11.1: RAKE WORKING INDICATOR" in text:
        print("  = CSS индикатора уже есть")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + RAKE_CSS
    if not dry:
        _backup(rel); p.write_text(new_text, encoding="utf-8")
    print("  v tv-extra.css: +Rake indicator (19 тем, kids-friendly)")
    return 1, 0, 0


# ─────────────────────────────────────────────────────────────
# 3. TvPanel.tsx — компонент RakeIndicator
# ─────────────────────────────────────────────────────────────
COMPONENT_TSX = r'''
// ═══════════════════════════════════════════════════════════════════
// v5.11.1: RakeIndicator — крупный индикатор «ГРАБЛИ РАБОТАЮТ»
// ═══════════════════════════════════════════════════════════════════
function RakeIndicator({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <>
      <div className="tv-rake-glow" aria-hidden="true" />
      <div className="tv-rake-indicator" role="status" aria-live="polite">
        <span className="rake-text" />
      </div>
    </>
  );
}
'''

def patch_tvpanel(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    if "RakeIndicator" in text:
        print("  = RakeIndicator уже есть")
        return 0, 1, 0

    applied = 0

    # 1. Добавить компонент ПЕРЕД "function TvPanel"
    m_fn = re.search(r'\n(function\s+TvPanel\s*[\(\<])', text)
    if not m_fn:
        m_fn = re.search(r'\n(export\s+function\s+TvPanel\s*[\(\<])', text)
    if not m_fn:
        m_fn = re.search(r'\n(export\s+const\s+TvPanel[^\n]*=\s*[\(\<])', text)
    if not m_fn:
        print("  ! не нашли function TvPanel — пропуск")
        return 0, 0, 1

    text = text[:m_fn.start()] + "\n" + COMPONENT_TSX + text[m_fn.start():]
    print("  v +RakeIndicator component")
    applied += 1

    # 2. Найти место где рендерится rake_busy (если уже есть — заменить)
    # Сначала проверим существующий tv-rake индикатор
    old_rake = re.search(
        r'\{lane\?\.(?:rake_busy|rakeBusy)\s*&&\s*\(\s*<[^>]+tv-rake[^>]*>[\s\S]*?</[^>]+>\s*\)\}',
        text
    )
    if old_rake:
        # Заменим старый на новый компонент
        text = text[:old_rake.start()] + '{lane?.rake_busy || lane?.rakeBusy ? <RakeIndicator active={true} /> : null}' + text[old_rake.end():]
        print("  v заменили старый tv-rake индикатор")
        applied += 1
    else:
        # Вставить новый перед закрытием основного div
        # Ищем </div> перед </TickerBar> или в самом конце return
        # Пробуем: перед <TickerBar
        anchor_ticker = re.search(r'(\n\s*)(<TickerBar\b)', text)
        if anchor_ticker:
            inject = (
                f'{anchor_ticker.group(1)}'
                f'{{lane?.rake_busy || lane?.rakeBusy ? <RakeIndicator active={{true}} /> : null}}\n'
                f'{anchor_ticker.group(1)}'
            )
            text = text[:anchor_ticker.start()] + inject + text[anchor_ticker.start():]
            print("  v +RakeIndicator (перед TickerBar)")
            applied += 1
        else:
            # Fallback — найти последний </div> в основном return
            # Ищем по маркеру: последняя строка перед return
            m_close = re.search(r'(\n\s*)(</main>|</div>\s*\)\s*;\s*\})', text[-5000:])
            if m_close:
                pos = len(text) - 5000 + m_close.start()
                indent = m_close.group(1)
                inject = f'{indent}{{lane?.rake_busy || lane?.rakeBusy ? <RakeIndicator active={{true}} /> : null}}\n'
                text = text[:pos] + inject + text[pos:]
                print("  v +RakeIndicator (fallback перед </main>)")
                applied += 1
            else:
                print("  ! не нашли anchor для RakeIndicator")
                return 0, 0, 1

    if applied == 0:
        return 0, 1, 0

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0


def bump_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.11.1"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.11.1"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.11.1'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.11.1")
            applied += 1
    return (1 if applied else 0), 0, 0


def main(dry):
    print("v5.11.1: TV — Rake indicator (заметный, kids-friendly)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    print("\n> Проверка существующего состояния:")
    check_existing()

    ta = ts = te = 0
    for title, fn in [
        ("tv-extra.css: +rake indicator",   patch_css),
        ("TvPanel.tsx: +RakeIndicator",      patch_tvpanel),
        ("versions → 5.11.1",                bump_versions),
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
        print("  /tv/1 — при работе грабель появится большой индикатор в правом нижнем углу")


if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
