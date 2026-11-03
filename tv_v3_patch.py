#!/usr/bin/env python3
"""tv_v3_patch.py — BoWSys TV Panel v3 patch.

  T1  import new CSS (src/tv-extra.css)
  T2  header padding: py-2 → py-1 (compact)
  T3  timer font 4x smaller normally, same when <5 min
  T4  active row: add tv-row-active class (scale + glow)
  T5  banner stuck fix: single timer, cleanup proper
  T6  BANNER_VARIANTS: expand to 6-7 per type + add QUAD/FIVE_PLUS/TURKEY chains
  T7  EFFECT_VARIANTS: expand with new animations
  T8  banner font-size: better width response

Usage:
  python3 tv_v3_patch.py            # dry-run
  python3 tv_v3_patch.py --apply
  python3 tv_v3_patch.py --verify
  python3 tv_v3_patch.py --rollback
"""

import argparse, json, re, shutil, sys
from datetime import datetime
from pathlib import Path

def now_ts(): return datetime.now().strftime("%Y%m%d-%H%M%S")
def read(p): return p.read_text(encoding="utf-8")
def write(p, c): p.write_text(c, encoding="utf-8")

def backup(p, bdir):
    bdir.mkdir(parents=True, exist_ok=True)
    b = bdir / (p.name + ".bak." + now_ts())
    shutil.copy2(p, b); return b

def h(t):
    print()
    print("═" * 72)
    print(f"  {t}")
    print("═" * 72)

# ---- New BANNER_VARIANTS ----
NEW_BANNER_VARIANTS = '''const BANNER_VARIANTS: Record<string, string[]> = {
  STRIKE:    ["СТРАЙК!", "ВСЁ СБИТО!", "10 ИЗ 10!", "ЧИСТО!", "ОТЛИЧНО!", "ИДЕАЛЬНО!", "БИНГО!"],
  SPARE:     ["СПЭР!", "ДОБИЛ!", "ДОЖАЛ!", "ВСЁ!", "МОЛОДЕЦ!", "КРАСАВА!", "ДОБИЛ-ТАКИ!"],
  DOUBLE:    ["ДУБЛЬ!", "ДВА ПОДРЯД!", "СЕРИЯ!", "ТАК ДЕРЖАТЬ!", "ПОШЛО-ПОЕХАЛО!", "ПРОДОЛЖАЙ!"],
  TRIPLE:    ["3 СТРАЙКА!", "ХЕТ-ТРИК!", "ТРИ ПОДРЯД!", "РАЗГОН!", "МОЩНО!", "ПУШКА!"],
  TURKEY:    ["TURKEY! 🦃", "ТРИ СТРАЙКА!", "3 В РЯД!", "ХЕТ-ТРИК!", "ЖГЁШЬ!", "ГОРИМ!"],
  QUAD:      ["4 СТРАЙКА!", "КВАДРА! 🎯", "ХАМБОУН!", "4 В РЯД!", "ОГОНЬ!", "БЕЗУМИЕ!", "ЖАРА!"],
  FIVE_PLUS: ["5+ СТРАЙКОВ!", "НЕОСТАНОВИМ!", "ФАНТАСТИКА!", "ЛЕГЕНДА!", "БОГ БОУЛИНГА!", "МАШИНА!"],
  PERFECT:   ["PERFECT GAME!", "ИДЕАЛЬНАЯ ИГРА!", "300!", "МАСТЕР!", "ЛЕГЕНДА БОУЛИНГА!", "НЕВОЗМОЖНОЕ!"],
  FOUL:      ["ФОЛ!", "ЗАСТУП!", "ОЙ...", "НЕ ЗАСЧИТАНО", "МИМО ЛИНИИ", "УВЫ..."],
  GUTTER:    ["В ЖЁЛОБ!", "МИМО!", "ГУТТЕР!", "ЭХ...", "0 КЕГЕЛЬ", "НУ НЕ СЕГОДНЯ"],
  SPLIT:     ["СПЛИТ!", "РАЗБИЛИ!", "НЕПРОСТО!", "СПЛИТ", "СЛОЖНО", "ЗАДАЧКА!"],
  MISS:      ["ПРОМАХ", "МИМО", "0 КЕГЕЛЬ", "ЭХ...", "НЕУДАЧА", "БЫВАЕТ"],
  CAMERA_FAILED: ["КАМЕРА НЕ ВИДИТ", "ОШИБКА КАМЕРЫ", "НЕТ СИГНАЛА"],
};'''

# ---- New EFFECT_VARIANTS ----
NEW_EFFECT_VARIANTS = '''const EFFECT_VARIANTS: Record<string, string[]> = {
  STRIKE:    ["shockwave", "lightning", "rays", "explosion", "starburst", "shine"],
  SPARE:     ["sweep", "sparkle", "bubbles", "shine"],
  DOUBLE:    ["rays", "confetti", "pulse-waves", "shine"],
  TRIPLE:    ["flames", "shockwave", "matrix", "starburst"],
  TURKEY:    ["flames", "confetti", "explosion", "hearts", "matrix"],
  QUAD:      ["explosion", "tornado", "starburst", "confetti"],
  FIVE_PLUS: ["tornado", "explosion", "matrix", "hearts", "starburst", "confetti"],
  PERFECT:   ["rays", "confetti", "shockwave", "tornado", "explosion", "starburst", "spiral"],
  FOUL:      ["shake", "glitch", "vignette", "slashes"],
  GUTTER:    ["slowmo", "flash-red", "rain"],
  SPLIT:     ["crack", "slashes", "pulse-waves"],
  MISS:      ["rain", "snow", "glitch"],
};'''


def patch_tvpanel(root, dry, bdir, mf):
    p = root / "src/modules/TvPanel/TvPanel.tsx"
    if not p.exists():
        return False, "TvPanel.tsx not found"
    c = read(p)
    orig = c
    changes = []

    # ── T1: import CSS ──────────────────────────────────────────────────
    if "tv-extra.css" not in c:
        # Find last import line
        lines = c.split("\n")
        last_import = -1
        for i, ln in enumerate(lines):
            if ln.startswith("import "):
                last_import = i
        if last_import >= 0:
            lines.insert(last_import + 1, 'import "../../tv-extra.css";')
            c = "\n".join(lines)
            changes.append("T1 CSS import")

    # ── T2: header compact ──────────────────────────────────────────────
    if 'className={cn("relative z-10 flex items-center justify-between px-8 py-2 border-b border-white/5 backdrop-blur-xl", theme.headerBg)}' in c:
        c = c.replace(
            'className={cn("relative z-10 flex items-center justify-between px-8 py-2 border-b border-white/5 backdrop-blur-xl", theme.headerBg)}',
            'className={cn("tv-panel-header relative z-10 flex items-center justify-between px-8 border-b border-white/5 backdrop-blur-xl", theme.headerBg)}'
        )
        changes.append("T2 header compact")

    # ── T3: timer font (normal 4x smaller, critical stays) ──────────────
    # The timer text span — need to find and add class based on isCritical
    old_timer = '''<span className={cn("font-black tabular-nums tracking-tighter leading-none", theme.timerText)}>
              {timerStr}
            </span>'''
    new_timer = '''<span className={cn(
              "font-black tabular-nums tracking-tighter leading-none",
              isCritical ? "tv-timer-value-critical" : "tv-timer-value-normal",
              theme.timerText
            )}>
              {timerStr}
            </span>'''
    if old_timer in c:
        c = c.replace(old_timer, new_timer)
        changes.append("T3 timer size")
    elif 'tv-timer-value-normal' in c:
        changes.append("T3 timer already patched")

    # ── T4: active row magnifier ────────────────────────────────────────
    if "tv-row-active" not in c:
        # Add tv-row-active to active row class
        # Look for the row className with isCurrent
        old_active = 'isCurrent ? theme.tableRowActive + " shadow-lg shadow-black/30 relative z-10" : theme.tableRowHover'
        new_active = 'isCurrent ? theme.tableRowActive + " tv-row-active shadow-lg shadow-black/30 relative z-10" : theme.tableRowHover'
        if old_active in c:
            c = c.replace(old_active, new_active)
            changes.append("T4 active row magnifier")

    # ── T5: banner stuck fix ────────────────────────────────────────────
    # Remove the two competing timers, unify into one
    old_banner_effect = '''  useEffect(() => {
    const eb = (lane as any)?.event_banner;
    if (eb && eb.triggered_at) {
      // v6.2.1: skip stale banner (server should filter, but safety net)
      const age = Date.now() / 1000 - Number(eb.triggered_at);
      if (age > 5) return;
      const key = `${eb.type}-${eb.triggered_at}`;
      if (key !== lastBannerKeyRef.current) {
        lastBannerKeyRef.current = key;
        setActiveBanner({ type: eb.type, key });
        const t = setTimeout(() => setActiveBanner(null), 3000);
        return () => clearTimeout(t);
      }
    }
  }, [lane]);'''
    new_banner_effect = '''  // v3: unified banner effect — single timer, no stuck
  useEffect(() => {
    const eb = (lane as any)?.event_banner;
    if (!eb || !eb.triggered_at) return;
    const age = Date.now() / 1000 - Number(eb.triggered_at);
    if (age > 5) return;
    const key = `${eb.type}-${eb.triggered_at}`;
    if (key === lastBannerKeyRef.current) return;
    lastBannerKeyRef.current = key;
    setActiveBanner({ type: eb.type, key });
    const dur = (tvSettings?.bannerDurationSec ?? 3) * 1000;
    const t = setTimeout(() => setActiveBanner(null), dur);
    return () => clearTimeout(t);
  }, [lane, tvSettings?.bannerDurationSec]);

  // v3: hard reset on game change (prevent stuck between games)
  useEffect(() => {
    if (!lane || lane.status === "free" || postGameVisible) {
      setActiveBanner(null);
      lastBannerKeyRef.current = "";
    }
  }, [lane?.id, lane?.status, postGameVisible]);'''
    if old_banner_effect in c:
        c = c.replace(old_banner_effect, new_banner_effect)
        changes.append("T5 banner stuck fix")

    # Remove the second (duplicate) timer effect
    old_second = '''  // v6.2.28: Dedicated banner hide timer (fixes stuck banners)
  useEffect(() => {
    if (!activeBanner) return;
    const t = setTimeout(() => setActiveBanner(null), (tvSettings?.bannerDurationSec ?? 2.5) * 1000);
    return () => clearTimeout(t);
  }, [activeBanner?.key]);

'''
    if old_second in c:
        c = c.replace(old_second, "")
        changes.append("T5b duplicate timer removed")

    # ── T6: BANNER_VARIANTS ────────────────────────────────────────────
    old_bv = re.search(r'const BANNER_VARIANTS: Record<string, string\[\]> = \{[^}]+\};', c, re.DOTALL)
    if old_bv:
        c = c[:old_bv.start()] + NEW_BANNER_VARIANTS + c[old_bv.end():]
        changes.append("T6 BANNER_VARIANTS expanded")

    # ── T7: EFFECT_VARIANTS ────────────────────────────────────────────
    old_ev = re.search(r'const EFFECT_VARIANTS: Record<string, string\[\]> = \{[^}]+\};', c, re.DOTALL)
    if old_ev:
        c = c[:old_ev.start()] + NEW_EFFECT_VARIANTS + c[old_ev.end():]
        changes.append("T7 EFFECT_VARIANTS expanded")

    # ── T8: banner font-size formula (better for HD) ─────────────────────
    old_fs = 'fontSize: `clamp(48px, min(22vh, ${Math.max(10, Math.min(26, 150 / Math.max(text.length, 4)))}vw), 240px)`,'
    new_fs = 'fontSize: `clamp(32px, min(20vh, ${Math.max(9, Math.min(22, 100 / Math.max(text.length, 4)))}vw), 200px)`,'
    if old_fs in c:
        c = c.replace(old_fs, new_fs)
        changes.append("T8 banner font responsive")

    if c == orig:
        return False, "no changes (already patched?)"

    if dry:
        return True, f"dry-run ({len(changes)} changes)"
    b = backup(p, bdir)
    write(p, c)
    mf["tvpanel"] = {"file": str(p.relative_to(root)), "backup": str(b), "changes": changes}
    return True, f"applied {len(changes)} changes (backup: {b.name})"


def verify(root):
    h("VERIFY")
    p = root / "src/modules/TvPanel/TvPanel.tsx"
    if not p.exists():
        print("  ✗ TvPanel.tsx missing"); return False
    c = read(p)
    checks = [
        ("CSS import", "tv-extra.css" in c),
        ("Header compact", "tv-panel-header" in c),
        ("Timer size", "tv-timer-value-normal" in c),
        ("Active magnifier", "tv-row-active" in c),
        ("Banner stuck fix", "v3: unified banner effect" in c),
        ("BANNER_VARIANTS", "СТРАЙК!" in c and "ХАМБОУН" in c),
        ("EFFECT_VARIANTS", "tornado" in c),
        ("Banner responsive", "100 / Math.max" in c),
    ]
    all_ok = True
    for name, ok_flag in checks:
        if ok_flag: print(f"  ✓ {name}")
        else: print(f"  ✗ {name}"); all_ok = False
    css = root / "src/tv-extra.css"
    if not css.exists():
        print("  ✗ src/tv-extra.css MISSING — create first"); all_ok = False
    else:
        print("  ✓ src/tv-extra.css exists")
    return all_ok


def rollback(root, bdir):
    h("ROLLBACK")
    manifests = sorted((root / "runtime").glob("tv_v3_manifest_*.json"))
    if not manifests:
        print("  ⚠ no manifest"); return False
    mf_path = manifests[-1]
    data = json.loads(read(mf_path))
    for k, v in data.items():
        if k.startswith("_"): continue
        bk = Path(v.get("backup", "")); tg = root / v["file"]
        if bk.exists() and tg.exists():
            shutil.copy2(bk, tg)
            print(f"  ✓ restored {v['file']}")
    print("\n  → npm run build && sudo systemctl restart bowsys.service")
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default="/home/rog/BoWSys")
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--verify", action="store_true")
    ap.add_argument("--rollback", action="store_true")
    args = ap.parse_args()
    root = Path(args.root).resolve()
    if not root.exists(): print(f"root not found"); return 2
    bdir = root / "runtime" / "tv_v3_backups"

    if args.verify: return 0 if verify(root) else 1
    if args.rollback: return 0 if rollback(root, bdir) else 1

    dry = not args.apply
    h(f"{'DRY-RUN' if dry else 'APPLY'}  TvPanel v3")

    # Ensure CSS exists
    css = root / "src/tv-extra.css"
    if not css.exists():
        print("  ⚠ src/tv-extra.css NOT FOUND — create it first (see bash snippet)")
        print("  Патчер всё равно применит T1-T8, но без стилей изменения не отрисуются")
        if not dry:
            # create empty placeholder
            css.write_text("/* created by patcher — replace with tv-extra.css */\n")
            print("  ⚠ created empty placeholder — замени содержимым из bash")

    mf = {"_ts": now_ts(), "_root": str(root)}
    ok_flag, msg = patch_tvpanel(root, dry, bdir, mf)
    print(f"  {'✓' if ok_flag else '✗'} TvPanel.tsx: {msg}")

    if not dry and ok_flag:
        (root / "runtime").mkdir(parents=True, exist_ok=True)
        mfp = root / "runtime" / f"tv_v3_manifest_{mf['_ts']}.json"
        mfp.write_text(json.dumps(mf, indent=2, ensure_ascii=False))
        print(f"\n  manifest: {mfp.relative_to(root)}")
        h("NEXT STEPS")
        print("  cd /home/rog/BoWSys")
        print("  npm run build")
        print("  sudo systemctl restart bowsys.service")
        print("  Ctrl+Shift+R in browser (TV / admin preview)")

    return 0 if ok_flag else 1


if __name__ == "__main__":
    sys.exit(main())
