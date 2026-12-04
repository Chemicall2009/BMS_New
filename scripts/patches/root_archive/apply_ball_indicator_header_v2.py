#!/usr/bin/env python3
"""v5.6.2: индикатор в правый верхний угол вместо Статус/ОНЛАЙН + убрать 'Кегли (FBox32)'."""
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


def patch_tvpanel(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # ─── 1.1 Заменить блок «Статус / ● ОНЛАЙН» на <BallIndicator> ───
    if ">Статус</p>" in text and "ОНЛАЙН</span>" in text:
        status_idx = text.find(">Статус</p>")
        p_start = text.rfind("<p", 0, status_idx)
        if p_start < 0:
            p_start = status_idx

        # Конец блока — </div> сразу после закрытия <p>…ОНЛАЙН</p> и его контейнера
        online_idx = text.find("ОНЛАЙН</span>", status_idx)
        online_close = text.find("</p>", online_idx)         # </p> после спан
        after_p = text.find("</div>", online_close)           # внешний контейнер
        # Возьмём ближайший </div> — это конец flex-контейнера статуса
        end = after_p + len("</div>")
        block = text[p_start:end]
        print(f"  i блок для замены ({len(block)} chars):")
        print(f"     {block[:200].replace(chr(10), ' ')}…")
        print(f"     →→")

        # Строим замену — <BallIndicator /> без f-string проблем
        replacement = '<BallIndicator lane={lane} />'
        text = text[:p_start] + replacement + text[end:]
        applied += 1
        print("  v Статус/ОНЛАЙН → <BallIndicator lane={lane} />")
    else:
        print("  = Статус/ОНЛАЙН уже заменены (или отсутствуют)")

    # ─── 1.2 Убрать «Кегли (FBox32)» ───
    pin_label = ">Кегли (FBox32)</p>"
    if pin_label in text:
        idx = text.find(pin_label)
        p_start = text.rfind("<p", 0, idx)
        if p_start < 0:
            p_start = idx
        end = idx + len(pin_label)
        text = text[:p_start] + "{/* 'Кегли (FBox32)' убран (v5.6.2) */}" + text[end:]
        applied += 1
        print("  v 'Кегли (FBox32)' убран")
    else:
        print("  = 'Кегли (FBox32)' уже убран")

    if applied > 0 and not dry:
        _backup(rel)
        p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0


HEADER_CSS = '''

/* ═══════════════════════════════════════════════════════════════════
   v5.6.2: Ball Indicator — inline в шапке (правый верхний угол)
   ═══════════════════════════════════════════════════════════════════ */
.tv-ball-indicator {
  position: static !important;
  top: auto !important;
  bottom: auto !important;
  left: auto !important;
  right: auto !important;
  transform: none !important;
  animation: none !important;
  z-index: auto !important;
  padding: 4px 12px !important;
  font-size: 0.8rem !important;
  gap: 8px !important;
  box-shadow: var(--ball-glow, 0 2px 8px rgba(0,0,0,0.25)) !important;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}
.tv-ball-indicator .tv-ball-emoji { font-size: 1.3em !important; }
.tv-ball-indicator .tv-ball-num {
  min-width: 1.7em !important; height: 1.7em !important; font-size: 0.9em !important;
}
.tv-ball-indicator.tv-ball-bonus {
  font-size: 0.86rem !important;
  animation: ball-bonus-pulse 1.1s ease-in-out infinite !important;
}
.tv-ball-indicator.tv-ball-bonus .tv-ball-emoji {
  animation: ball-bonus-spin 1.8s linear infinite !important;
}
@media (max-width: 1024px) {
  .tv-ball-indicator {
    padding: 3px 8px !important; font-size: 0.72rem !important; gap: 6px !important;
  }
  .tv-ball-indicator .tv-ball-emoji { font-size: 1.15em !important; }
}
'''


def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    # Удалить старые override-блоки
    for marker in ["v5.6.1-fix: Ball Indicator в НИЖНЕМ ФУТЕРЕ",
                   "v5.6.1-tune: Ball Indicator",
                   "v5.6.2: Ball Indicator — в шапке"]:
        pattern = re.compile(
            r'\n/\* ═+\n   ' + re.escape(marker) + r'[\s\S]*?(?=\n/\* ═+|\Z)',
            re.MULTILINE
        )
        text = pattern.sub('', text)
    text = text.rstrip() + "\n"

    if "v5.6.2: Ball Indicator — inline в шапке" in text:
        print("  = header CSS уже есть")
        return 0, 1, 0

    new_text = text + HEADER_CSS
    if not dry:
        _backup(rel)
        p.write_text(new_text, encoding="utf-8")
    print("  v +CSS header (static, inline в шапке)")
    return 1, 0, 0


def main(dry):
    print("v5.6.2: индикатор → правый верхний угол + убрать 'Кегли (FBox32)'")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)

    ta = ts = te = 0
    for title, fn in [
        ("TvPanel.tsx: Статус/ОНЛАЙН → BallIndicator + убрать 'Кегли (FBox32)'", patch_tvpanel),
        ("tv-extra.css: header position",                                          patch_css),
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
        print("  # Сброс SW: DevTools → Application → Service Workers → Unregister")
        print("  #            Application → Storage → Clear site data")
        print("  #            Ctrl+Shift+R")


if __name__ == "__main__":
    import sys
    main("--dry-run" in sys.argv)
