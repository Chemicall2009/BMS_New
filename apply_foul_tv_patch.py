#!/usr/bin/env python3
"""BoWSys — патч фол-логики и ТВ-отсчёта.

Патчит:
  • data/settings.json                       — foulsEnabled=true, foulLockMs=400
  • server/modules/settings_manager.py       — те же значения в DEFAULT_SETTINGS
  • server/modules/shot_controller.py        — payload FOUL + pins_knocked/standing/tone
  • src/**/TvPanel.tsx                       — WS FOUL_WARNING/FOUL_COUNTDOWN (drift-safe)

Запуск:
    python3 apply_foul_tv_patch.py --dry-run
    python3 apply_foul_tv_patch.py
    python3 apply_foul_tv_patch.py --revert
"""
from __future__ import annotations
import argparse, json, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS


def _backup(rel: str) -> None:
    src = ROOT / rel
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def _find(name: str, start: Path) -> Path | None:
    for p in start.rglob(name):
        s = str(p)
        if "node_modules" in s or "_patch_backups" in s:
            continue
        return p
    return None


# ─── 1. data/settings.json ────────────────────────────────────────────
def patch_settings_json(dry: bool) -> tuple[int, int, int]:
    fp = ROOT / "data/settings.json"
    if not fp.is_file():
        print("  ✗ data/settings.json: НЕ НАЙДЕН")
        return 0, 0, 1
    try:
        data = json.loads(fp.read_text(encoding="utf-8"))
    except Exception as e:
        print(f"  ✗ data/settings.json: parse error: {e}")
        return 0, 0, 1
    gs = data.setdefault("gameSettings", {})
    applied = skipped = 0

    cur = gs.get("foulsEnabled")
    if cur is True:
        print("  = foulsEnabled уже true")
        skipped += 1
    else:
        gs["foulsEnabled"] = True
        print(f"  {'~' if dry else '✓'} foulsEnabled {cur} → True")
        applied += 1

    cur = gs.get("foulLockMs")
    if cur == 400:
        print("  = foulLockMs уже 400")
        skipped += 1
    else:
        gs["foulLockMs"] = 400
        print(f"  {'~' if dry else '✓'} foulLockMs {cur} → 400")
        applied += 1

    if applied and not dry:
        _backup("data/settings.json")
        fp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("    (файл перезаписан с indent=2 — ключи сохранены)")
    return applied, skipped, 0


# ─── 2. settings_manager.py (DEFAULT_SETTINGS) ────────────────────────
def patch_settings_manager(dry: bool) -> tuple[int, int, int]:
    fp = ROOT / "server/modules/settings_manager.py"
    if not fp.is_file():
        print("  ✗ settings_manager.py: НЕ НАЙДЕН")
        return 0, 0, 1
    text = fp.read_text(encoding="utf-8")
    a = s = 0

    if '"foulsEnabled": True' in text:
        print("  = DEFAULT foulsEnabled уже True")
        s += 1
    elif '"foulsEnabled": False' in text:
        text = text.replace('"foulsEnabled": False', '"foulsEnabled": True', 1)
        print(f"  {'~' if dry else '✓'} DEFAULT foulsEnabled False → True")
        a += 1
    else:
        print("  ✗ DEFAULT foulsEnabled: не найдено")
        return a, s, 1

    if '"foulLockMs": 400' in text:
        print("  = DEFAULT foulLockMs уже 400")
        s += 1
    elif '"foulLockMs": 800' in text:
        text = text.replace('"foulLockMs": 800', '"foulLockMs": 400', 1)
        print(f"  {'~' if dry else '✓'} DEFAULT foulLockMs 800 → 400")
        a += 1
    else:
        print("  ~ DEFAULT foulLockMs: не 800 (не 400) — пропуск")

    if a and not dry:
        _backup("server/modules/settings_manager.py")
        fp.write_text(text, encoding="utf-8")
    return a, s, 0


# ─── 3. shot_controller.py (FOUL payload) ─────────────────────────────
def patch_shot_controller(dry: bool) -> tuple[int, int, int]:
    fp = ROOT / "server/modules/shot_controller.py"
    if not fp.is_file():
        print("  ✗ shot_controller.py: НЕ НАЙДЕН")
        return 0, 0, 1
    text = fp.read_text(encoding="utf-8")

    # Уже пропатчено? (маркер — "pins_knocked": 0 внутри FOUL payload)
    idx_foul = text.find('"type": "FOUL"')
    idx_pk = text.find('"pins_knocked": 0,')
    if idx_foul != -1 and idx_pk != -1 and abs(idx_pk - idx_foul) < 500:
        print("  = FOUL payload уже расширен")
        return 0, 1, 0

    old = (
        'lane["event_banner"] = {\n'
        '            "type": "FOUL",\n'
        '            "triggered_at": time.time(),\n'
        '            "payload": {"reason": reason},\n'
        '        }'
    )
    new = (
        'lane["event_banner"] = {\n'
        '            "type": "FOUL",\n'
        '            "triggered_at": time.time(),\n'
        '            "payload": {\n'
        '                "reason": reason,\n'
        '                "pins_knocked": 0,\n'
        '                "standing": list(lane.get("standing_pins") or []),\n'
        '                "tone": lane.get("tone", "standard"),\n'
        '            },\n'
        '        }'
    )
    if old not in text:
        print("  ✗ _confirm_foul payload: точная подстрока не найдена")
        return 0, 0, 1
    text = text.replace(old, new, 1)
    if not dry:
        _backup("server/modules/shot_controller.py")
        fp.write_text(text, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} _confirm_foul: FOUL payload + pins_knocked/standing/tone")
    return 1, 0, 0


# ─── 4. TvPanel.tsx (WS FOUL handlers) ────────────────────────────────
def patch_tvpanel(dry: bool) -> tuple[int, int, int]:
    fp = _find("TvPanel.tsx", ROOT / "src")
    if not fp:
        print("  ✗ TvPanel.tsx: НЕ НАЙДЕН в src/")
        return 0, 0, 1
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")

    if "// WS: FOUL_WARNING / FOUL_COUNTDOWN" in text:
        print(f"  = {rel}: WS FOUL-обработчик уже есть")
        return 0, 1, 0

    anchor = (
        "  }, [foulPending?.token, foulPending?.deadline]);\n"
        '  const densityClass = tvResolution.startsWith("1280") ? "tv-res-hd"'
    )
    if anchor not in text:
        print(f"  ✗ {rel}: якорь для вставки не найден")
        return 0, 0, 1

    injection = (
        "  }, [foulPending?.token, foulPending?.deadline]);\n"
        "\n"
        "  // WS: FOUL_WARNING / FOUL_COUNTDOWN (drift-safe от server remaining_sec)\n"
        "  React.useEffect(() => {\n"
        "    const ws = (window as any).__bowsys_ws;\n"
        "    if (!ws || !lane?.id) return;\n"
        "    const handler = (ev: MessageEvent) => {\n"
        "      try {\n"
        "        const d = JSON.parse(ev.data);\n"
        "        if (!d?.data || Number(d.data.lane_id) !== Number(lane.id)) return;\n"
        '        if (d.type === "FOUL_WARNING") {\n'
        "          const deadline = Number(d.data.deadline) || (Date.now() / 1000 + Number(d.data.window_sec || 5));\n"
        "          setFoulLeft(Math.max(0, Math.ceil(deadline - Date.now() / 1000)));\n"
        '        } else if (d.type === "FOUL_COUNTDOWN") {\n'
        "          setFoulLeft(Math.max(0, Math.ceil(Number(d.data.remaining_sec) || 0)));\n"
        "        }\n"
        "      } catch {}\n"
        "    };\n"
        '    ws.addEventListener("message", handler);\n'
        '    return () => ws.removeEventListener("message", handler);\n'
        "  }, [lane?.id]);\n"
        "\n"
        '  const densityClass = tvResolution.startsWith("1280") ? "tv-res-hd"'
    )
    text = text.replace(anchor, injection, 1)
    if not dry:
        _backup(rel)
        fp.write_text(text, encoding="utf-8")
    print(f"  {'~' if dry else '✓'} {rel}: + WS FOUL_WARNING/FOUL_COUNTDOWN handler")
    return 1, 0, 0


# ─── main ─────────────────────────────────────────────────────────────
PATCHES = [
    ("data/settings.json",                                patch_settings_json),
    ("server/modules/settings_manager.py (DEFAULT)",      patch_settings_manager),
    ("server/modules/shot_controller.py (_confirm_foul)", patch_shot_controller),
    ("TvPanel.tsx (WS FOUL handlers)",                    patch_tvpanel),
]


def cmd_apply(dry: bool) -> int:
    print("BoWSys — патч фол-логики и ТВ-отсчёта")
    print(f"Корень: {ROOT}")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Бэкап: {BACKUP_DIR}")
    print("─" * 72)
    ta = ts = te = 0
    for title, fn in PATCHES:
        print(f"\n▶ {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "═" * 72)
    print(f"Итого: ✓ {ta} применено · = {ts} уже было · ✗ {te} ошибок")
    if te:
        print("\n⚠ Проверь ✗ вручную.")
    if not dry and ta:
        print(f"\nБэкап: {BACKUP_DIR}")
        print(f"Откатить: python3 {Path(__file__).name} --revert")
        print("\nДальше:")
        print("  1. npx vite build         # TvPanel.tsx")
        print("  2. systemctl restart bowsys")
        print("  3. Заступ на дорожке 1 — на ТВ должен появиться отсчёт")
    return 1 if te else 0


def cmd_revert() -> int:
    if not BACKUP_DIR.parent.is_dir():
        print(f"✗ Нет каталога {BACKUP_DIR.parent}")
        return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands:
        print("✗ Бэкапов нет")
        return 1
    latest = cands[-1]
    print(f"Откат из: {latest}")
    n = 0
    for fp in latest.rglob("*"):
        if not fp.is_file():
            continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  ↺ {rel}")
        n += 1
    print(f"\nОткачено файлов: {n}")
    return 0


def main() -> int:
    p = argparse.ArgumentParser(description="BoWSys: патч фол-логики и ТВ-отсчёта")
    p.add_argument("--dry-run", action="store_true", help="только показать")
    p.add_argument("--revert", action="store_true", help="откатить последний патч")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
