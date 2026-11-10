#!/usr/bin/env python3
"""BoWSys — единый патч критических исправлений."""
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
    "server/modules/settings_manager.py": [
        ("DEFAULT_SETTINGS: pulse/bounce/countdown",
         '        "pwrSleepWhileBusy": True,\n        "autoStopOnTimeout": True,\n        "extendGraceMin": 5,\n    },',
         '        "pwrSleepWhileBusy": True,\n        "autoStopOnTimeout": True,\n        "extendGraceMin": 5,\n'
         '        "pulseCycleMs": 700,\n        "pulseHalfCycleMs": 700,\n        "pulseStrikeMs": 700,\n'
         '        "bounceWindowMs": 5000,\n'
         '        "foulCountdownEnabled": True,\n        "foulCountdownTickMs": 100,\n    },'),
        ("module-level pulse_ms()",
         "def _deep_merge(base, update):",
         '_PULSE_DEFAULTS = {"cycle": 700, "half": 700, "strike": 700}\n'
         '_PULSE_KEYS = {"cycle": "pulseCycleMs", "half": "pulseHalfCycleMs", "strike": "pulseStrikeMs"}\n\n\n'
         'def pulse_ms(settings_mgr: "SettingsManager", kind: str) -> int:\n'
         '    default = _PULSE_DEFAULTS.get(kind, 700)\n'
         '    key = _PULSE_KEYS.get(kind)\n'
         '    if not key:\n        return default\n'
         '    try:\n        gs = settings_mgr.get().get("gameSettings") or {}\n        return max(50, int(gs.get(key, default)))\n'
         '    except Exception:\n        return default\n\n\n'
         "def _deep_merge(base, update):"),
    ],
    "server/modules/udp_sender.py": [
        ("strike_pulse: ms",
         '    def strike_pulse(self, ip: str) -> bool:\n        """CYC 300ms → gap → лампа G15 (страйк, пропуск 2-го броска)."""\n        return self.send_command(ip, "STRIKE_PULSE")',
         '    def strike_pulse(self, ip: str, duration_ms: Optional[int] = None) -> bool:\n'
         '        """Импульс страйка: только PIN_LAMP (G15) на duration_ms."""\n'
         '        try:\n            d = int(duration_ms) if duration_ms else 0\n        except Exception:\n            d = 0\n'
         '        cmd = f"STRIKE_PULSE:{d}" if d > 0 else "STRIKE_PULSE"\n        return self.send_command(ip, cmd)'),
    ],
    "server/modules/udp_listener.py": [
        ("HB: parse did/drops",
         '        mac = event.params.get("mac", "")\n        inputs = {',
         '        mac = event.params.get("mac", "")\n        did = event.params.get("did", "")\n'
         '        try:\n            drops = int(event.params.get("drops", 0) or 0)\n        except Exception:\n            drops = 0\n'
         '        inputs = {'),
        ("HB: pass did/drops",
         '            registry_mgr.process_heartbeat(lane_str, source_ip, up, r, ver, mac=mac, inputs=inputs, rssi=rssi)',
         '            try:\n                registry_mgr.process_heartbeat(lane_str, source_ip, up, r, ver, mac=mac, inputs=inputs, rssi=rssi, did=did, drops=drops)\n'
         '            except TypeError:\n                registry_mgr.process_heartbeat(lane_str, source_ip, up, r, ver, mac=mac, inputs=inputs, rssi=rssi)'),
    ],
    "server/modules/shot_controller.py": [
        ("helper _pulse_ms",
         "    def _foul_window_sec(self) -> int:",
         '    def _pulse_ms(self, kind: str) -> int:\n'
         '        defaults = {"cycle": 700, "half": 700, "strike": 700}\n'
         '        keys = {"cycle": "pulseCycleMs", "half": "pulseHalfCycleMs", "strike": "pulseStrikeMs"}\n'
         '        try:\n            if self._settings_mgr is None:\n                from .settings_manager import SettingsManager\n                self._settings_mgr = SettingsManager("data/settings.json")\n'
         '            gs = self._settings_mgr.get().get("gameSettings") or {}\n            return max(50, int(gs.get(keys[kind], defaults[kind])))\n'
         '        except Exception:\n            return defaults[kind]\n\n'
         "    def _foul_window_sec(self) -> int:"),
        ("early guard pulse",
         '            if guard_cmd == "CYCLE":\n                self.udp_sender.cycle(fbox_ip, 500)\n            else:\n                self.udp_sender.half_cycle(fbox_ip, 1000)',
         '            if guard_cmd == "CYCLE":\n                self.udp_sender.cycle(fbox_ip, self._pulse_ms("cycle"))\n            else:\n                self.udp_sender.half_cycle(fbox_ip, self._pulse_ms("half"))'),
        ("SHOT_NOW pulse",
         '                if guard_cmd == "CYCLE":\n                    self.udp_sender.cycle(fbox_ip, 500)\n                else:\n                    self.udp_sender.half_cycle(fbox_ip, 1000)',
         '                if guard_cmd == "CYCLE":\n                    self.udp_sender.cycle(fbox_ip, self._pulse_ms("cycle"))\n                else:\n                    self.udp_sender.half_cycle(fbox_ip, self._pulse_ms("half"))'),
        ("foul=half_cycle if standing=10",
         '            action = "standard"\n            if is_foul:\n                action = "standard"                   # фол: пинспоттер завершает стандартный цикл\n            elif ball_in_frame_before == 1:',
         '            action = "standard"\n            if is_foul:\n                action = "half_cycle" if len(standing_pins) == 10 else "standard"\n            elif ball_in_frame_before == 1:'),
        ("strike в 10-м фрейме",
         '                if knocked_down >= 10:\n                    # страйк в 1-м броске: в 10-м фрейме нужен полный сброс для бонусных бросков\n                    action = "strike_pulse" if frame_before < max_frames else "standard"',
         '                if knocked_down >= 10:\n                    action = "strike_pulse"'),
        ("ball=3 branch",
         '            else:  # второй бросок\n                if knocked_down == 0 and len(prev_standing) == 10:\n                    action = "half_cycle"             # 0 + 0, кегли не тронуты\n                else:\n                    action = "standard"               # спэр/добивание — стандартный цикл',
         '            elif ball_in_frame_before == 2:\n                if knocked_down == 0 and len(prev_standing) == 10:\n                    action = "half_cycle"\n                else:\n                    action = "standard"\n'
         '            else:  # ball=3\n                if knocked_down >= len(prev_standing) and len(standing_pins) == 0:\n                    action = "strike_pulse"\n'
         '                elif knocked_down == 0 and len(prev_standing) == 10:\n                    action = "half_cycle"\n                else:\n                    action = "standard"'),
        ("STRIKE_PULSE ms",
         '                    self.udp_sender.strike_pulse(fbox_ip)',
         '                    self.udp_sender.strike_pulse(fbox_ip, self._pulse_ms("strike"))'),
        ("HALF_CYCLE final ms",
         '                        self.udp_sender.half_cycle(fbox_ip, 1000)',
         '                        self.udp_sender.half_cycle(fbox_ip, self._pulse_ms("half"))'),
    ],
    "server/api/fastapi_app.py": [
        ("import pulse_ms",
         "from ..modules.settings_manager import SettingsManager",
         "from ..modules.settings_manager import SettingsManager, pulse_ms"),
        ("preflight CYCLE ms",
         "            udp_sender.cycle(ip, 500)\n            await asyncio.sleep(max(0.4, min(delay_ms, 5000) / 1000.0))",
         '            udp_sender.cycle(ip, pulse_ms(settings_mgr, "cycle"))\n            await asyncio.sleep(max(0.4, min(delay_ms, 5000) / 1000.0))'),
        ("preflight HALF_CYCLE ms",
         '                udp_sender.half_cycle(ip, 1000)\n                action = "half_cycle"',
         '                udp_sender.half_cycle(ip, pulse_ms(settings_mgr, "half"))\n                action = "half_cycle"'),
        ("preflight CYCLE reset ms",
         '                udp_sender.cycle(ip, 500)\n                action = "full_cycle_reset"',
         '                udp_sender.cycle(ip, pulse_ms(settings_mgr, "cycle"))\n                action = "full_cycle_reset"'),
    ],
    "fbox32/Fbox7/Fbox7.ino": [
        ("boot banner v6.3.0",
         'Serial.println("[BOOT] === AMF F-Box v6.1.7 ===");',
         'Serial.println("[BOOT] === AMF F-Box v6.3.0 ===");'),
        ("startHalfCycle(halfMs)",
         "bool startHalfCycle() {\n  return startSequence(PIN_CYC, HALF_CYC_CYC_MS, HALF_CYC_GAP_MS, PIN_1_2, HALF_CYC_HALF_MS);\n}",
         "bool startHalfCycle(uint32_t halfMs) {\n  uint32_t durHalf = halfMs ? halfMs : HALF_CYC_HALF_MS;\n  if (durHalf < 100) durHalf = 100;\n  if (durHalf > RELAY_MAX_PULSE_MS) durHalf = RELAY_MAX_PULSE_MS;\n  return startSequence(PIN_CYC, HALF_CYC_CYC_MS, HALF_CYC_GAP_MS, PIN_1_2, durHalf);\n}"),
        ("HALF_CYCLE handler param",
         '    if (!startHalfCycle()) {\n      Serial.println("[HALF_CYCLE] rejected: seq busy or relay limit");\n      return;\n    }',
         '    uint32_t halfMs = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : 0;\n    if (!startHalfCycle(halfMs)) {\n      Serial.println("[HALF_CYCLE] rejected: seq busy or relay limit");\n      return;\n    }'),
        ("startStrikePulse(lampMs)",
         "bool startStrikePulse() {\n  if (_seq.active) {\n    Serial.println(\"[STRIKE_PULSE] rejected: sequence active\");\n    return false;\n  }\n  if (!pinWrite(PIN_LAMP, true)) return false;\n  _lampOffAt = millis() + STRIKE_LAMP_MS;\n  return true;\n}",
         "bool startStrikePulse(uint32_t lampMs) {\n  if (_seq.active) {\n    Serial.println(\"[STRIKE_PULSE] rejected: sequence active\");\n    return false;\n  }\n  if (!pinWrite(PIN_LAMP, true)) return false;\n  uint32_t dur = lampMs ? lampMs : STRIKE_LAMP_MS;\n  if (dur < 50) dur = 50;\n  if (dur > RELAY_MAX_PULSE_MS) dur = RELAY_MAX_PULSE_MS;\n  _lampOffAt = millis() + dur;\n  return true;\n}"),
        ("STRIKE_PULSE handler param",
         '    if (!startStrikePulse()) {\n      Serial.println("[STRIKE_PULSE] rejected: seq busy or relay limit");\n      return;\n    }',
         '    uint32_t lampMs = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : 0;\n    if (!startStrikePulse(lampMs)) {\n      Serial.println("[STRIKE_PULSE] rejected: seq busy or relay limit");\n      return;\n    }'),
    ],
}

def _backup(rel):
    src = ROOT / rel; dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(src, dst)

def _apply(rel, edits, dry):
    fp = ROOT / rel
    if not fp.is_file():
        print(f"  ✗ {rel}: НЕ НАЙДЕН"); return 0, 0, len(edits)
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
    print(f"BoWSys патч. Корень: {ROOT}")
    print(f"Режим: {'DRY-RUN' if dry else 'APPLY'}   Бэкап: {BACKUP_DIR}\n" + "─" * 70)
    ta = ts = te = 0
    for rel, edits in PATCHES.items():
        print(f"\n▶ {rel}")
        a, s, e = _apply(rel, edits, dry); ta += a; ts += s; te += e
    print("\n" + "═" * 70)
    print(f"Итого: ✓ {ta} применено · = {ts} уже было · ✗ {te} ошибок")
    if te:
        print("\n⚠ Проверь ✗ вручную — возможно, файл уже в другой версии.")
    if not dry and ta:
        print(f"\nБэкап: {BACKUP_DIR}\nОткатить: python3 apply_bowsys_patches.py --revert")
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
    p = argparse.ArgumentParser(description="BoWSys критический патч")
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)

if __name__ == "__main__":
    sys.exit(main())
