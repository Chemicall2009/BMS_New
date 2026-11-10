#!/usr/bin/env python3
"""v5.11.3: kids-pop / kids-cartoon — rake indicator не перекрывает скорость."""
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

FIX_CSS = r'''

/* ═══════════════════════════════════════════════════════════════════
   v5.11.3: KIDS-темы — Rake indicator НЕ перекрывает скорость
   В kids-pop / kids-cartoon / labubu / popit футер крупнее,
   поднимаем индикатор выше и делаем компактнее (kids-friendly)
   ═══════════════════════════════════════════════════════════════════ */

/* ─── KIDS-POP: выше футера, компактнее ─── */
.tv-theme-kids-pop .tv-rake-indicator {
  right: 20px;
  bottom: 170px;
  padding: 12px 20px 12px 16px;
  font-size: clamp(15px, 1.15vw, 22px);
  gap: 10px;
  border-width: 4px;
}
.tv-theme-kids-pop .tv-rake-indicator::before {
  font-size: 1.9em;
}
.tv-theme-kids-pop .tv-rake-glow {
  right: 20px;
  bottom: 170px;
  width: 200px;
  height: 68px;
}

/* ─── KIDS-CARTOON: то же (максимум эмодзи) ─── */
.tv-theme-kids-cartoon .tv-rake-indicator {
  right: 20px;
  bottom: 170px;
  padding: 14px 22px 14px 18px;
  font-size: clamp(15px, 1.15vw, 22px);
  gap: 10px;
  border-width: 4px;
}
.tv-theme-kids-cartoon .tv-rake-indicator::before {
  font-size: 2.0em;
}
.tv-theme-kids-cartoon .tv-rake-glow {
  right: 20px;
  bottom: 170px;
  width: 210px;
  height: 72px;
}

/* ─── LABUBU / POPIT — тоже детские, могут быть крупные ─── */
.tv-theme-labubu .tv-rake-indicator,
.tv-theme-popit .tv-rake-indicator {
  right: 20px;
  bottom: 150px;
  padding: 12px 20px 12px 16px;
  font-size: clamp(15px, 1.15vw, 22px);
  gap: 10px;
}
.tv-theme-labubu .tv-rake-indicator::before,
.tv-theme-popit .tv-rake-indicator::before {
  font-size: 1.9em;
}
.tv-theme-labubu .tv-rake-glow,
.tv-theme-popit .tv-rake-glow {
  right: 20px;
  bottom: 150px;
  width: 200px;
  height: 68px;
}

/* ─── Desktop 1366 и меньше — компактнее ещё ─── */
@media (max-width: 1366px) {
  .tv-theme-kids-pop .tv-rake-indicator,
  .tv-theme-kids-cartoon .tv-rake-indicator {
    bottom: 140px;
    padding: 10px 16px 10px 12px;
    font-size: 13px;
    border-width: 3px;
  }
  .tv-theme-kids-pop .tv-rake-indicator::before,
  .tv-theme-kids-cartoon .tv-rake-indicator::before {
    font-size: 1.7em;
  }
  .tv-theme-kids-pop .tv-rake-glow,
  .tv-theme-kids-cartoon .tv-rake-glow {
    bottom: 140px;
    width: 160px;
    height: 56px;
  }
  .tv-theme-labubu .tv-rake-indicator,
  .tv-theme-popit .tv-rake-indicator {
    bottom: 120px;
    font-size: 12px;
    padding: 8px 14px 8px 10px;
  }
  .tv-theme-labubu .tv-rake-glow,
  .tv-theme-popit .tv-rake-glow {
    bottom: 120px;
    width: 150px;
    height: 50px;
  }
}

/* ─── 4K — крупнее, выше ─── */
@media (min-width: 2560px) {
  .tv-theme-kids-pop .tv-rake-indicator,
  .tv-theme-kids-cartoon .tv-rake-indicator {
    bottom: 320px;
    padding: 24px 40px 24px 30px;
    font-size: 36px;
    gap: 18px;
  }
  .tv-theme-kids-pop .tv-rake-indicator::before,
  .tv-theme-kids-cartoon .tv-rake-indicator::before {
    font-size: 2.2em;
  }
  .tv-theme-kids-pop .tv-rake-glow,
  .tv-theme-kids-cartoon .tv-rake-glow {
    bottom: 320px;
    width: 380px;
    height: 120px;
  }
  .tv-theme-labubu .tv-rake-indicator,
  .tv-theme-popit .tv-rake-indicator {
    bottom: 280px;
    font-size: 32px;
  }
  .tv-theme-labubu .tv-rake-glow,
  .tv-theme-popit .tv-rake-glow {
    bottom: 280px;
    width: 340px;
    height: 108px;
  }
}
'''

def patch_css(dry):
    rel = "src/tv-extra.css"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "v5.11.3: KIDS-темы — Rake indicator НЕ перекрывает скорость" in text:
        print("  = фикс уже есть")
        return 0, 1, 0
    new_text = text.rstrip() + "\n" + FIX_CSS
    if not dry:
        _backup(rel); p.write_text(new_text, encoding="utf-8")
    print("  v tv-extra.css: +kids overlap fix")
    return 1, 0, 0

def bump_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.11.3"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.11.3"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.11.3'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.11.3")
            applied += 1
    return (1 if applied else 0), 0, 0

def main(dry):
    print("v5.11.3: kids themes — rake vs speed overlap")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("tv-extra.css: +kids overlap fix",   patch_css),
        ("versions → 5.11.3",                  bump_versions),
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
        print("  # /tv/1?force-rake=1 → переключи kids-pop / kids-cartoon")

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
