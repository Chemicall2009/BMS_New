#!/usr/bin/env python3
"""stickers_ru.py — заменяет STICKERS на русские."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "stickers_ru_backups"
BDIR.mkdir(parents=True, exist_ok=True)

COMP = ROOT / "src/modules/Admin/LaneEmojiButton.tsx"

def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

NEW_STICKERS = '''const STICKERS: { emoji: string; label: string; bg: string }[] = [
  { emoji: "🏆", label: "ПОБЕДИТЕЛЬ",   bg: "from-amber-500 to-yellow-600"   },
  { emoji: "🔥", label: "В ОГНЕ",       bg: "from-red-600 to-orange-600"     },
  { emoji: "💯", label: "ИДЕАЛЬНО",     bg: "from-emerald-600 to-teal-600"   },
  { emoji: "🎯", label: "В ЯБЛОЧКО",    bg: "from-rose-600 to-pink-600"      },
  { emoji: "👑", label: "КОРОЛЬ",       bg: "from-yellow-500 to-amber-600"   },
  { emoji: "💎", label: "ЛЕГЕНДА",      bg: "from-cyan-500 to-blue-600"      },
  { emoji: "⚡", label: "СКОРОСТЬ",     bg: "from-yellow-400 to-orange-500"  },
  { emoji: "🚀", label: "ПОЛЕТЕЛИ",     bg: "from-indigo-600 to-purple-600"  },
  { emoji: "🥳", label: "ТУСОВКА",      bg: "from-fuchsia-600 to-pink-600"   },
  { emoji: "❤️", label: "С ЛЮБОВЬЮ",    bg: "from-red-500 to-pink-600"       },
  { emoji: "🍀", label: "ПОВЕЗЛО",      bg: "from-green-600 to-emerald-600"  },
  { emoji: "🎊", label: "УРА!",         bg: "from-violet-600 to-purple-600"  },
  { emoji: "🎳", label: "БОУЛИНГ",      bg: "from-blue-600 to-indigo-600"    },
  { emoji: "🥇", label: "ЗОЛОТО",       bg: "from-amber-400 to-orange-500"   },
  { emoji: "💪", label: "СИЛА",         bg: "from-lime-600 to-green-600"     },
  { emoji: "🌟", label: "СИЯЙ",         bg: "from-yellow-400 to-pink-500"    },
  { emoji: "☄️", label: "КОМЕТА",       bg: "from-orange-600 to-red-600"     },
  { emoji: "🙌", label: "БРАВО!",       bg: "from-violet-500 to-fuchsia-600" },
  { emoji: "👏", label: "АПЛОДИСМЕНТЫ", bg: "from-sky-500 to-cyan-600"       },
  { emoji: "🎸", label: "РОК!",         bg: "from-slate-700 to-zinc-800"     },
  { emoji: "🏁", label: "ФИНИШ",        bg: "from-zinc-600 to-slate-700"     },
  { emoji: "🪩", label: "ДИСКОТЕКА",    bg: "from-purple-600 to-pink-600"    },
  { emoji: "🥂", label: "ЗА ЗДОРОВЬЕ!", bg: "from-amber-500 to-rose-500"     },
  { emoji: "🎆", label: "ФЕЙЕРВЕРК",    bg: "from-pink-600 to-rose-600"      },
  { emoji: "💥", label: "БУМ!",         bg: "from-red-600 to-orange-700"     },
  { emoji: "💖", label: "ОБОЖАЮ",       bg: "from-pink-500 to-rose-500"      },
  { emoji: "🥊", label: "В БОЙ",        bg: "from-red-700 to-rose-700"       },
  { emoji: "🎪", label: "ШОУ",          bg: "from-fuchsia-600 to-violet-600" },
  { emoji: "🎰", label: "ДЖЕКПОТ",      bg: "from-amber-500 to-red-600"      },
  { emoji: "🛡️", label: "ЩИТ",          bg: "from-blue-700 to-cyan-700"      },
  { emoji: "⚜️", label: "ЭЛИТА",        bg: "from-yellow-600 to-amber-700"   },
  { emoji: "🔮", label: "МАГИЯ",        bg: "from-indigo-600 to-violet-600"  },
  { emoji: "🎖️", label: "ПОЧЁТ",        bg: "from-emerald-600 to-green-700"  },
  { emoji: "⛳", label: "В ЛУНКУ",      bg: "from-green-500 to-emerald-600"  },
  { emoji: "🎮", label: "ИГРА",         bg: "from-slate-600 to-indigo-700"   },
  { emoji: "🚨", label: "ТРЕВОГА",      bg: "from-red-600 to-rose-700"       },
];'''

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply

    h(f"STICKERS → RU  ({'DRY-RUN' if dry else 'APPLY'})")

    if not COMP.exists():
        print(f"  ✗ {COMP} not found"); return 1

    c = COMP.read_text()

    if "ПОБЕДИТЕЛЬ" in c:
        print("  · already Russian"); return 0

    # Find existing STICKERS array
    m = re.search(
        r'const\s+STICKERS:\s*\{\s*emoji:\s*string;\s*label:\s*string;\s*bg:\s*string\s*\}\[\]\s*=\s*\[[\s\S]+?\];',
        c
    )
    if not m:
        print("  ✗ STICKERS array not found")
        print("  Grep:")
        for i, ln in enumerate(c.splitlines(), 1):
            if "STICKERS" in ln:
                print(f"    L{i}: {ln.strip()[:120]}")
        return 1

    if dry:
        print(f"  Found STICKERS at chars {m.start()}-{m.end()}")
        print(f"  Would replace with 36 Russian stickers")
        print(f"\n  Пример:")
        for line in NEW_STICKERS.splitlines()[1:6]:
            print(f"    {line.strip()}")
        print("  → python3 stickers_ru.py --apply")
        return 0

    # Backup
    b = BDIR / (COMP.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(COMP, b)

    c2 = c[:m.start()] + NEW_STICKERS + c[m.end():]
    COMP.write_text(c2)
    print(f"  ✓ Russian stickers applied (backup: {b.name})")

    h("BUILD")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT,
                       capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print("  ✗ BUILD FAILED:")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() or "TS" in ln:
                print(f"    {ln.strip()[:150]}")
        print(f"\n  → rollback: cp {b} {COMP}")
        shutil.copy2(b, COMP)
        print("  ✓ rolled back")
        return 1

    for ln in (r.stdout + r.stderr).splitlines():
        if "index-" in ln and ".js" in ln: print(f"  {ln.strip()}")
    print("  ✓ build OK")

    h("RESTART")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print("  ⚠ restart manually")
    else:
        import time; time.sleep(2); print("  ✓ restarted")

    h("ГОТОВО")
    print("  → Ctrl+Shift+R в админке")
    print("  → Карточка → 😀 → Стикеры → русские надписи")
    return 0

if __name__ == "__main__":
    sys.exit(main())
