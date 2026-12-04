#!/usr/bin/env python3
"""Диагностика: FX Pack v1 (epic effects) + пост-игра по темам."""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
def _exists(rel): return (ROOT / rel).is_file()
def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _line(text, pos): return text[:pos].count("\n") + 1

print("=" * 72)
print("1. TVPANEL — EFFECT_VARIANTS / FX Layer")
print("=" * 72)

if _exists("src/modules/TvPanel/TvPanel.tsx"):
    tv = _r("src/modules/TvPanel/TvPanel.tsx")
    
    # 1.1 Какие эффекты в EFFECT_VARIANTS
    epic_effects = ["bullet", "crossbow", "sniper-scope", "earthquake", "lava-pour",
                    "volcano", "tsunami", "fireworks", "money-rain", "skull-rain",
                    "trophy-rise", "shooting-star", "boxing-glove", "fist-punch",
                    "fatality", "pog", "headshot", "noscope"]
    print("Epic effects в EFFECT_VARIANTS:")
    ev_start = tv.find("const EFFECT_VARIANTS")
    ev_end = tv.find("};", ev_start) + 2 if ev_start >= 0 else 0
    ev_block = tv[ev_start:ev_end] if ev_start >= 0 else ""
    for ef in epic_effects:
        present = f'"{ef}"' in ev_block
        print(f"  {'v' if present else 'x'} {ef}")
    
    # 1.2 ADULT_EFFECT_VARIANTS
    print()
    print("ADULT_EFFECT_VARIANTS:")
    if "ADULT_EFFECT_VARIANTS" in tv:
        idx = tv.find("const ADULT_EFFECT_VARIANTS")
        print(f"  v есть (строка {_line(tv, idx)})")
        # Что в нём?
        m = re.search(r'const ADULT_EFFECT_VARIANTS[^{]*\{([\s\S]*?)\};', tv)
        if m:
            block = m.group(1)
            for event in ["STRIKE", "TURKEY", "QUAD", "PERFECT", "FOUL", "GUTTER", "MISS", "SPLIT"]:
                em = re.search(rf'{event}\s*:\s*\[([^\]]*)\]', block)
                if em:
                    print(f"    {event}: {em.group(1).strip()}")
    else:
        print(f"  x НЕТ — soft memes не работают")
    
    # 1.3 THEME_FX_OVERRIDES
    print()
    print("THEME_FX_OVERRIDES (тематические эффекты):")
    if "THEME_FX_OVERRIDES" in tv:
        print(f"  v есть")
        for theme in ["minecraft", "russia", "labubu", "handoff", "popit"]:
            if theme in tv:
                print(f"    v {theme}")
            else:
                print(f"    x {theme}")
    else:
        print(f"  x НЕТ — тематических эффектов нет")
    
    # 1.4 HEAVY_EFFECTS (quality gating)
    print()
    print("HEAVY_EFFECTS (quality >= 4):")
    if "HEAVY_EFFECTS" in tv:
        print(f"  v есть")
        m = re.search(r'const HEAVY_EFFECTS\s*=\s*new Set\(\[([^\]]*)\]', tv)
        if m:
            items = re.findall(r'"([^"]+)"', m.group(1))
            print(f"    {len(items)} эффектов: {', '.join(items[:8])}{'...' if len(items)>8 else ''}")
    else:
        print(f"  x НЕТ — все эффекты на любом quality")
    
    # 1.5 FxLayer case
    print()
    print("FxLayer — case для новых эффектов:")
    fx_start = tv.find("function FxLayer")
    fx_end = tv.find("\n    default:", fx_start) if fx_start >= 0 else 0
    fx_block = tv[fx_start:fx_end] if fx_start >= 0 else ""
    new_cases = ["bullet", "crossbow", "sniper-scope", "shuriken", "axe",
                 "earthquake", "lava-pour", "volcano", "tsunami", "fireworks",
                 "money-rain", "coin-rain", "skull-rain", "crying", "trophy-rise",
                 "shooting-star", "boxing-glove", "fist-punch", "fatality",
                 "pog", "headshot", "noscope", "minecraft-tnt",
                 "russia-matryoshka", "labubu-bear", "handoff-goal", "popit-burst",
                 "supernova", "aurora", "prism", "vortex", "meteor", "pixels",
                 "freeze", "spotlight", "electric"]
    missing = [c for c in new_cases if f'case "{c}"' not in fx_block]
    present_count = len(new_cases) - len(missing)
    print(f"  {present_count} / {len(new_cases)} case на месте")
    if missing:
        print(f"  x ОТСУТСТВУЮТ: {', '.join(missing)}")
    
    # 1.6 Quality gating в EventBanner
    print()
    print("Quality gating в EventBanner:")
    if "quality < 4" in tv or "HEAVY_EFFECTS.has" in tv:
        print(f"  v есть (quality filter перед pickRandom)")
    else:
        print(f"  x НЕТ — quality не фильтрует")
    
    # 1.7 FxLayer quality param
    print()
    print("FxLayer quality param:")
    if "quality = 3 }: { variant: string; color: string; quality" in tv:
        print(f"  v есть")
    else:
        print(f"  x НЕТ — quality не передаётся в FxLayer")

    # 1.8 eventAnimations check
    print()
    print("eventAnimations (глобальный выключатель):")
    if "eventAnimations" in tv:
        # Где?
        for m in re.finditer(r'eventAnimations', tv):
            print(f"  найдено на строке {_line(tv, m.start())}")
    else:
        print(f"  ~ не используется в TvPanel (эффекты всегда включены)")

else:
    print("  x TvPanel.tsx не найден")

print()
print("=" * 72)
print("2. ПОСТ-ИГРА — стиль и темы")
print("=" * 72)

if _exists("src/modules/TvPanel/TvPanel.tsx"):
    tv = _r("src/modules/TvPanel/TvPanel.tsx")
    
    # 2.1 Класс post-game контейнера
    print("Post-game контейнер:")
    m = re.search(r'\{postGameVisible && \(\s*<div className="([^"]+)"', tv)
    if m:
        classes = m.group(1)
        print(f"  class = {classes[:100]}{'...' if len(classes)>100 else ''}")
        # Проверка на хардкод bg-slate
        has_hardcoded = "bg-slate-950" in classes or "bg-slate-900" in classes
        print(f"  {'x хардкод bg-slate' if has_hardcoded else 'v без хардкод bg-slate'}")
        # Проверка на tv-postgame класс
        has_pg = "tv-postgame" in classes
        print(f"  {'v' if has_pg else 'x'} класс 'tv-postgame'")
    else:
        print(f"  x post-game блок не найден")
    
    # 2.2 Inline style
    m2 = re.search(r'\{postGameVisible && \(\s*<div[^>]*style=\{\{([^}]+)\}\}', tv)
    if m2:
        print(f"  x inline style: {m2.group(1).strip()[:80]}")
    else:
        print(f"  v inline style отсутствует")

print()
print("=" * 72)
print("3. CSS — пост-игра и эффекты")
print("=" * 72)

css_files = []
for base in [ROOT / "src", ROOT / "public"]:
    if not base.exists():
        continue
    for p in base.rglob("*.css"):
        if "node_modules" in str(p) or "_patch_backups" in str(p):
            continue
        css_files.append(p)

print(f"CSS файлов: {len(css_files)}")
for css in css_files:
    txt = css.read_text()
    rel = css.relative_to(ROOT)
    checks = {
        "post-game контраст (russia)": ".tv-theme-russia .tv-postgame" in txt,
        "post-game контраст (kids)": ".tv-theme-kids-cartoon .tv-postgame" in txt,
        "post-game контраст (labubu)": ".tv-theme-labubu .tv-postgame" in txt,
        "post-game контраст (popit)": ".tv-theme-popit .tv-postgame" in txt,
        "bullet keyframes": "@keyframes tvFxBullet" in txt or "@keyframes tvFxCrosshair" in txt,
        "earthquake keyframes": "@keyframes tvFxEarthquake" in txt,
        "lava-pour keyframes": "@keyframes tvFxLavaPour" in txt,
        "money-rain keyframes": "@keyframes tvFxFall" in txt,
        "fatality keyframes": "@keyframes tvFxFatality" in txt,
        "entry spin-in": ".tv-fx-enter-spin-in" in txt,
        "entry flip-in": ".tv-fx-enter-flip-in" in txt,
    }
    v = sum(1 for v in checks.values() if v)
    print(f"\n{rel} ({len(txt)} симв, {v}/{len(checks)} checks):")
    for name, ok in checks.items():
        print(f"  {'v' if ok else 'x'} {name}")

print()
print("=" * 72)
print("4. SETTINGS — quality / eventAnimations")
print("=" * 72)

if _exists("data/settings.json"):
    try:
        sj = json.loads(_r("data/settings.json"))
        tv_s = sj.get("tvSettings", {})
        print(f"  quality: {tv_s.get('quality', '—')}  (для epic нужен >= 2, для тяжёлых >= 4)")
        print(f"  eventAnimations: {tv_s.get('eventAnimations', '—')}")
        print(f"  themeId: {tv_s.get('themeId', '—')}")
        # Рекомендация
        q = tv_s.get("quality", 3)
        if isinstance(q, int) and q < 2:
            print(f"  ! ВНИМАНИЕ: quality={q} → эпичные эффекты НЕ ПОКАЗЫВАЮТСЯ (нужно >= 2)")
        elif isinstance(q, int) and q < 4:
            print(f"  ! quality={q} → тяжёлые (earthquake, lava-pour, fireworks, volcano) НЕ показываются (нужно >= 4)")
        ea = tv_s.get("eventAnimations")
        if ea is False:
            print(f"  ! eventAnimations=false — эффекты не показываются вообще")
    except Exception as e:
        print(f"  x parse error: {e}")
else:
    print("  x data/settings.json не найден")

print()
print("=" * 72)
print("5. ВЕРСИИ")
print("=" * 72)

if _exists("src/version.ts"):
    txt = _r("src/version.ts")
    m = re.search(r'APP_VERSION = "([^"]+)"', txt)
    print(f"  APP_VERSION: {m.group(1) if m else '?'}")
    if m and m.group(1) in ("5.2.0", "5.1.0"):
        print(f"  ! Старая версия → apply_fx_pack_v1.py НЕ применялся (ожидается 5.3.0+)")

if _exists("server/api/fastapi_app.py"):
    txt = _r("server/api/fastapi_app.py")
    m = re.search(r'SERVER_VERSION\s*=\s*"([^"]+)"', txt)
    print(f"  SERVER_VERSION: {m.group(1) if m else '?'}")

if _exists("public/sw.js"):
    txt = _r("public/sw.js")
    m = re.search(r'bowsys-v([0-9.]+)', txt)
    print(f"  SW CACHE: bowsys-v{m.group(1) if m else '?'}")

print()
print("=" * 72)
print("ГОТОВО. Пришли ВЕСЬ вывод — соберу точный патч.")
print("=" * 72)
