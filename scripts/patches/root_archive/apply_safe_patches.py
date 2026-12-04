#!/usr/bin/env python3
"""BoWSys — ТОЛЬКО безопасные патчи.

Патчит:
  • fbox32/Fbox7/config.h          — DIST_* 30/260, FW 6.3.0
  • src/modules/Equipment/EquipmentPanel.tsx — ReferenceError: snap
  • fbox32/Fbox7/Fbox7.ino         — v6.3.0 баннер, HALF_CYCLE:<ms>, STRIKE_PULSE:<ms>

НЕ трогает: server/* — эти файлы уже содержат полные версии.
"""
from __future__ import annotations
import argparse, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

PATCHES = {
    "fbox32/Fbox7/config.h": [
        ("FW 6.1.7 → 6.3.0",
         '#define FW_VERSION          "6.1.7"',
         '#define FW_VERSION          "6.3.0"'),
        ("DIST_BD1_BD2_CM 300→30",
         "#define DIST_BD1_BD2_CM     300.0f",
         "#define DIST_BD1_BD2_CM     30.0f"),
        ("DIST_BD2_PINS_CM 2600→260",
         "#define DIST_BD2_PINS_CM    2600.0f",
         "#define DIST_BD2_PINS_CM    260.0f"),
    ],
    "src/modules/Equipment/EquipmentPanel.tsx": [
        ("WizardPanel: snap state",
         "  const [standTh, setStandTh] = React.useState(0.6);\n"
         "  const [fallTh, setFallTh] = React.useState(0.2);\n"
         "  const gs = settings?.gameSettings || {};",
         "  const [standTh, setStandTh] = React.useState(0.6);\n"
         "  const [fallTh, setFallTh] = React.useState(0.2);\n"
         '  const [snap, setSnap] = React.useState<string>("");\n'
         "  const gs = settings?.gameSettings || {};"),
        ("WizardPanel: reset snap on lane change",
         "React.useEffect(() => { setValidate(null); setRake(null); }, [lane]);",
         'React.useEffect(() => { setValidate(null); setRake(null); setSnap(""); }, [lane]);'),
    ],
    "fbox32/Fbox7/Fbox7.ino": [
        ("boot banner v6.3.0",
         'Serial.println("[BOOT] === AMF F-Box v6.1.7 ===");',
         'Serial.println("[BOOT] === AMF F-Box v6.3.0 ===");'),
        ("startHalfCycle(halfMs)",
         "bool startHalfCycle() {\n"
         "  return startSequence(PIN_CYC, HALF_CYC_CYC_MS, HALF_CYC_GAP_MS, PIN_1_2, HALF_CYC_HALF_MS);\n"
         "}",
         "bool startHalfCycle(uint32_t halfMs) {\n"
         "  uint32_t durHalf = halfMs ? halfMs : HALF_CYC_HALF_MS;\n"
         "  if (durHalf < 100) durHalf = 100;\n"
         "  if (durHalf > RELAY_MAX_PULSE_MS) durHalf = RELAY_MAX_PULSE_MS;\n"
         "  return startSequence(PIN_CYC, HALF_CYC_CYC_MS, HALF_CYC_GAP_MS, PIN_1_2, durHalf);\n"
         "}"),
        ("HALF_CYCLE handler param",
         '    if (!startHalfCycle()) {\n'
         '      Serial.println("[HALF_CYCLE] rejected: seq busy or relay limit");\n'
         '      return;\n'
         '    }',
         '    uint32_t halfMs = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : 0;\n'
         '    if (!startHalfCycle(halfMs)) {\n'
         '      Serial.println("[HALF_CYCLE] rejected: seq busy or relay limit");\n'
         '      return;\n'
         '    }'),
        ("startStrikePulse(lampMs)",
         "bool startStrikePulse() {\n"
         "  if (_seq.active) {\n"
         '    Serial.println("[STRIKE_PULSE] rejected: sequence active");\n'
         "    return false;\n"
         "  }\n"
         "  if (!pinWrite(PIN_LAMP, true)) return false;\n"
         "  _lampOffAt = millis() + STRIKE_LAMP_MS;\n"
         "  return true;\n"
         "}",
         "bool startStrikePulse(uint32_t lampMs) {\n"
         "  if (_seq.active) {\n"
         '    Serial.println("[STRIKE_PULSE] rejected: sequence active");\n'
         "    return false;\n"
         "  }\n"
         "  if (!pinWrite(PIN_LAMP, true)) return false;\n"
         "  uint32_t dur = lampMs ? lampMs : STRIKE_LAMP_MS;\n"
         "  if (dur < 50) dur = 50;\n"
         "  if (dur > RELAY_MAX_PULSE_MS) dur = RELAY_MAX_PULSE_MS;\n"
         "  _lampOffAt = millis() + dur;\n"
         "  return true;\n"
         "}"),
        ("STRIKE_PULSE handler param",
         '    if (!startStrikePulse()) {\n'
         '      Serial.println("[STRIKE_PULSE] rejected: seq busy or relay limit");\n'
         '      return;\n'
         '    }',
         '    uint32_t lampMs = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : 0;\n'
         '    if (!startStrikePulse(lampMs)) {\n'
         '      Serial.println("[STRIKE_PULSE] rejected: seq busy or relay limit");\n'
         '      return;\n'
         '    }'),
    ],
}

# Маркеры "файл уже полная версия" — на всякий случай, если кто-то добавит сюда server/*
FULL_MARKERS = {
    "server/modules/settings_manager.py": "_PULSE_KEYS = {",
    "server/modules/shot_controller.py":  "def _decide_action(self, ball",
    "server/modules/udp_sender.py":       "def strike_pulse(self, ip: str, duration_ms",
    "server/modules/udp_listener.py":     'did = event.params.get("did"',
    "server/api/fastapi_app.py":          "def _manual_decide_action",
}

def _backup(rel):
    src = ROOT / rel; dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(src, dst)

def _apply(rel, edits, dry):
    fp = ROOT / rel
    if not fp.is_file():
        print(f"  ✗ {rel}: НЕ НАЙДЕН"); return 0, 0, len(edits)
    if rel in FULL_MARKERS:
        marker = FULL_MARKERS[rel]
        if marker in fp.read_text(encoding="utf-8"):
            print(f"  ⊘ {rel}: уже полная версия (маркер найден) — пропуск")
            return 0, len(edits), 0
    text = fp.read_text(encoding="utf-8"); a = s = e = 0
    for name, old, new in edits:
        if new in text:
            print(f"  = {name}  (уже есть)"); s += 1; continue
        if old not in text:
            print(f"  ✗ {name}  (не найдено)"); e += 1; continue
        text = text.replace(old, new, 1); a += 1; print(f"  ✓ {name}")
    if a and not dry:
        _backup(rel); fp.write_text(text, encoding="utf-8")
    elif a and dry:
        print(f"  ⚠ DRY-RUN")
    return a, s, e

def cmd_apply(dry):
    print(f"BoWSys безопасный патч. Корень: {ROOT}")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}   Бэкап: {BACKUP_DIR}\n" + "─" * 70)
    ta = ts = te = 0
    for rel, edits in PATCHES.items():
        print(f"\n▶ {rel}")
        a, s, e = _apply(rel, edits, dry); ta += a; ts += s; te += e
    print("\n" + "═" * 70)
    print(f"Итого: ✓ {ta} применено · = {ts} уже было · ✗ {te} ошибок")
    print("\n⚠ server/*.py НЕ трогаются — там уже полные версии.")
    if not dry and ta:
        print(f"\nБэкап: {BACKUP_DIR}\nОткатить: python3 apply_safe_patches.py --revert")
    return 1 if te else 0

def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print(f"✗ Нет каталога {BACKUP_DIR.parent}"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands:
        print("✗ Бэкапов нет"); return 1
    latest = cands[-1]; print(f"Откат из: {latest}"); n = 0
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest); dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(fp, dst)
        print(f"  ↺ {rel}"); n += 1
    print(f"\nОткачено файлов: {n}"); return 0

def main():
    p = argparse.ArgumentParser(description="BoWSys безопасный патч")
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)

if __name__ == "__main__":
    sys.exit(main())
