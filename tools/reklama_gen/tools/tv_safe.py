#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""tv_safe.py — валидатор + трансформер рекламных HTML для TV."""
import re
import sys
from pathlib import Path


def validate_ad_for_tv(html: str) -> list:
    out = []
    # 1. Блюры
    blur_count = len(re.findall(r"filter\s*:\s*blur", html, re.I))
    if blur_count > 1:
        out.append({"level": "err", "rule": 1, "msg": f"{blur_count} filter:blur() — оставь 1"})
    elif blur_count == 1:
        out.append({"level": "warn", "rule": 1, "msg": "1 filter:blur() — допустимо ≤ 300×300px"})
    # 2. backdrop-filter
    if "backdrop-filter" in html or "-webkit-backdrop-filter" in html:
        out.append({"level": "err", "rule": 2, "msg": "backdrop-filter — замени на rgba()"})
    # 3. mix-blend-mode
    if "mix-blend-mode" in html:
        out.append({"level": "err", "rule": 3, "msg": "mix-blend-mode — замени на opacity"})
    # 4. SVG-фильтры
    if any(k in html for k in ("feTurbulence", "feGaussianBlur", "feDisplacementMap")):
        out.append({"level": "err", "rule": 4, "msg": "SVG filter — используй PNG-шум"})
    if re.search(r"filter\s*:\s*url\(", html):
        out.append({"level": "err", "rule": 4, "msg": "filter: url(#) — SVG-фильтр, убивает FPS"})
    # 5. Animation count
    anim = html.count("animation:")
    if anim > 20:
        out.append({"level": "err", "rule": 5, "msg": f"{anim} animation — бюджет 7-10"})
    elif anim > 15:
        out.append({"level": "warn", "rule": 5, "msg": f"{anim} animation — на грани"})
    # 6. Fixed 1920×1080 без transform:scale
    if "1920px" in html and "1080px" in html:
        if "transform:scale" not in html.replace(" ", "") and "transform: scale" not in html:
            out.append({"level": "err", "rule": 6, "msg": "1920×1080 без transform:scale()"})
    # 7. will-change: ≤ 5
    wc = html.count("will-change")
    if wc > 5:
        out.append({"level": "warn", "rule": 7, "msg": f"{wc} will-change — лимит 5"})
    # 8. contain на .wrap
    if ".wrap" in html and "contain:" not in html:
        out.append({"level": "warn", "rule": 8, "msg": "нет contain на .wrap"})
    # 9. prefers-reduced-motion
    if "prefers-reduced-motion" not in html:
        out.append({"level": "warn", "rule": 9, "msg": "нет @media(prefers-reduced-motion)"})
    # 10. Длительность
    m = re.search(r"setInterval\(function\(\)\{location\.reload.*?\},\s*(\d+)\)", html)
    if m:
        sec = int(m.group(1)) / 1000
        if sec < 3 or sec > 60:
            out.append({"level": "err", "rule": 10, "msg": f"duration {sec:.0f}s — вне 3-60"})
        elif 5 <= sec <= 15:
            out.append({"level": "info", "rule": 10, "msg": f"duration {sec:.0f}s — стандарт ТВ"})
    return out


def transform_for_tv(html: str) -> str:
    r = html

    # ── 1. backdrop-filter → rgba ──
    r = re.sub(r"\s*backdrop-filter\s*:\s*[^;]+;", " background:rgba(255,255,255,0.15);", r)
    r = re.sub(r"\s*-webkit-backdrop-filter\s*:\s*[^;]+;", "", r)

    # ── 2. mix-blend-mode → opacity ──
    r = re.sub(r"\s*mix-blend-mode\s*:\s*[^;]+;", " opacity:0.85;", r)

    # ── 3. SVG-фильтры ──
    r = re.sub(r"<filter[^>]*>.*?</filter>", "", r, flags=re.DOTALL)
    r = re.sub(r"filter\s*:\s*url\([^)]+\)\s*;?", "", r)

    # ── 4. Классы с filter:blur — полностью скрыть ──
    BLUR_CLASSES = ["bk", "aurora", "sunset-glow", "flare", "steam", "godrays", "grain"]
    for cls in BLUR_CLASSES:
        r = re.sub(
            rf"\.{re.escape(cls)}(?![\w-])[^{{]*\{{[^}}]*\}}",
            f".{cls}{{display:none!important}}",
            r
        )
    # Дочистить оставшиеся filter:blur
    r = re.sub(r"filter\s*:\s*blur\([^)]+\)\s*;?\s*", "", r)

    # ── 5. Animations: kill particle/decorative (бюджет 8-10) ──
    ANIM_KILL = [
        "pt", "mt", "cf", "sn", "bb", "st", "spk", "sl", "ff", "dm",
        "hx", "tri", "dp", "rp", "glt", "str",
        "rays", "spot", "spiral", "rings", "fstrip", "halftone", "scan", "gbars",
        "qrbox",
    ]
    for cls in ANIM_KILL:
        def strip_anim(m):
            body = m.group(2)
            body = re.sub(r"animation\s*:\s*[^;]+;\s*", "", body)
            return m.group(1) + body + m.group(3)
        r = re.sub(
            rf"(\.{re.escape(cls)}(?![\w-])[^{{]*\{{)([^}}]*)(\}})",
            strip_anim,
            r
        )

    # ── 6. contain на .wrap ──
    if "contain:" not in r:
        r = r.replace(".wrap{", ".wrap{contain:layout style paint;isolation:isolate;", 1)

    # ── 7. will-change ≤ 5 ──
    ms = list(re.finditer(r"will-change\s*:\s*[^;]+;", r))
    if len(ms) > 5:
        for m in reversed(ms[5:]):
            r = r[:m.start()] + r[m.end():]

    # ── 8. prefers-reduced-motion ──
    if "prefers-reduced-motion" not in r:
        rm = (
            "@media (prefers-reduced-motion:reduce){"
            "*,*::before,*::after{"
            "animation-duration:.001s!important;"
            "animation-iteration-count:1!important;"
            "transition-duration:.001s!important}}"
        )
        r = r.replace("</style>", rm + "</style>", 1)

    return r


def _print_report(issues, title):
    errs = sum(1 for i in issues if i["level"] == "err")
    warns = sum(1 for i in issues if i["level"] == "warn")
    print(f"\n{'═' * 60}")
    print(f" {title}: {len(issues)} (err={errs}, warn={warns})")
    print(f"{'═' * 60}")
    icons = {"err": "❌", "warn": "⚠️ ", "info": "ℹ️ "}
    for i in issues:
        print(f"  {icons[i['level']]} [r{i['rule']}] {i['msg']}")
    return errs == 0


def main():
    args = sys.argv[1:]
    if not args:
        print("Usage: tv_safe.py <input.html> [output_tv.html]")
        sys.exit(1)
    inp = Path(args[0])
    if not inp.exists():
        print(f"❌ {inp} — не найден")
        sys.exit(1)
    html = inp.read_text(encoding="utf-8")
    issues = validate_ad_for_tv(html)
    ok = _print_report(issues, f"Валидация: {inp.name}")
    out = Path(args[1]) if len(args) > 1 else inp.with_name(inp.stem + "_tv.html")
    safe = transform_for_tv(html)
    out.write_text(safe, encoding="utf-8")
    print(f"\n✅ → {out}")
    remain = validate_ad_for_tv(safe)
    _print_report(remain, "После трансформации")
    if remain:
        print("\n⚠️  Осталось — правки в генераторе")


if __name__ == "__main__":
    main()
