#!/usr/bin/env python3
"""v6.5.1: fix FOL=-1 (sensor fault), BD2 timeout, SET_TIMERS handler."""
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

def fix_ino(dry):
    rel = "fbox32/Fbox7/Fbox7.ino"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # ─── 1. Защита _reattachInterrupts для FOL=-1 ───
    old_ri = (
        "  int modeBD = (_polBD1 == HIGH) ? RISING : FALLING;\n"
        "  int modeFOL = (_polFOL == HIGH) ? RISING : FALLING;\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_BD1), isrBD1, modeBD);\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_BD2), isrBD2, modeBD);\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_FOL), isrFOL, modeFOL);\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_2ND), isr2ND, modeFOL);\n"
    )
    new_ri = (
        "  int modeBD = (_polBD1 == HIGH) ? RISING : FALLING;\n"
        "  int modeFOL = (_polFOL == HIGH) ? RISING : FALLING;\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_BD1), isrBD1, modeBD);\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_BD2), isrBD2, modeBD);\n"
        "#if PIN_FOL >= 0\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_FOL), isrFOL, modeFOL);\n"
        "#endif\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_2ND), isr2ND, modeFOL);\n"
    )
    if old_ri in text and "#if PIN_FOL >= 0" not in text:
        text = text.replace(old_ri, new_ri, 1)
        print("  v +attachInterrupt(FOL) под #if PIN_FOL>=0")
        applied += 1
    # detach тоже
    old_detach = "  detachInterrupt(digitalPinToInterrupt(PIN_FOL));\n"
    if old_detach in text:
        text = text.replace(
            old_detach,
            "#if PIN_FOL >= 0\n  detachInterrupt(digitalPinToInterrupt(PIN_FOL));\n#endif\n",
            1)
        print("  v +detachInterrupt(FOL) под #if")
        applied += 1

    # ─── 2. Защита pinMode(PIN_FOL) в setup ───
    old_pm = '  pinMode(PIN_FOL, INPUT_PULLUP);\n'
    if old_pm in text:
        text = text.replace(old_pm,
            "#if PIN_FOL >= 0\n  pinMode(PIN_FOL, INPUT_PULLUP);\n#endif\n", 1)
        print("  v +pinMode(FOL) под #if")
        applied += 1

    # ─── 3. Защита FOL stuck detection в loop() ───
    old_stuck = (
        "  // ---- 3. FOL stuck / clear ----\n"
        "  {\n"
        "    bool folRaw = (digitalRead(PIN_FOL) == _polFOL);  // FW 6.4.0: active LOW\n"
        "    if (folRaw && _folStuckSince == 0) _folStuckSince = millis();\n"
        "    if (!folRaw) {\n"
        "      _folStuckSince = 0;\n"
        "      if (_folStuckReported) {\n"
        "        _folStuckReported = false;\n"
        "        queueUdp(\"SENSOR_OK\");\n"
        "        Serial.println(\"[FOL] stuck cleared\");\n"
        "      }\n"
        "    } else if (!_folStuckReported && _folStuckSince && (millis() - _folStuckSince > 2000)) {\n"
        "      _folStuckReported = true;\n"
        "      queueUdp(\"SENSOR_FAULT:sensor=FOL\");\n"
        "      Serial.println(\"[FOL] STUCK/ACTIVE >2s — check sensor wiring/alignment\");\n"
        "    }\n"
        "  }\n"
    )
    new_stuck = (
        "  // ---- 3. FOL stuck / clear (только если PIN_FOL >= 0) ----\n"
        "#if PIN_FOL >= 0\n"
        "  {\n"
        "    bool folRaw = (digitalRead(PIN_FOL) == _polFOL);\n"
        "    if (folRaw && _folStuckSince == 0) _folStuckSince = millis();\n"
        "    if (!folRaw) {\n"
        "      _folStuckSince = 0;\n"
        "      if (_folStuckReported) {\n"
        "        _folStuckReported = false;\n"
        "        queueUdp(\"SENSOR_OK\");\n"
        "        Serial.println(\"[FOL] stuck cleared\");\n"
        "      }\n"
        "    } else if (!_folStuckReported && _folStuckSince && (millis() - _folStuckSince > 2000)) {\n"
        "      _folStuckReported = true;\n"
        "      queueUdp(\"SENSOR_FAULT:sensor=FOL\");\n"
        "      Serial.println(\"[FOL] STUCK/ACTIVE >2s — check sensor wiring/alignment\");\n"
        "    }\n"
        "  }\n"
        "#endif\n"
    )
    if old_stuck in text:
        text = text.replace(old_stuck, new_stuck, 1)
        print("  v +FOL stuck detection под #if PIN_FOL>=0")
        applied += 1

    # ─── 4. Защита fol_now в loop() (INPUTS section) ───
    old_inp = (
        "    bool fol_now   = (digitalRead(PIN_FOL) == _polFOL);\n"
        "    bool twond_now = (digitalRead(PIN_2ND) == _pol2ND);\n"
        "\n"
        "    if (bd1_now != inputs.bd1)     { inputs.bd1 = bd1_now;     broadcastInput(\"BD1\", bd1_now); }\n"
        "    if (bd2_now != inputs.bd2)     { inputs.bd2 = bd2_now;     broadcastInput(\"BD2\", bd2_now); }\n"
        "    if (fol_now != inputs.fol)     { inputs.fol = fol_now;     broadcastInput(\"FOL\", fol_now); }\n"
        "    if (twond_now != inputs.twond) { inputs.twond = twond_now; broadcastInput(\"2ND\", twond_now); }\n"
    )
    new_inp = (
        "#if PIN_FOL >= 0\n"
        "    bool fol_now   = (digitalRead(PIN_FOL) == _polFOL);\n"
        "#else\n"
        "    bool fol_now   = false;  // FOL отключён (PIN_FOL=-1)\n"
        "#endif\n"
        "    bool twond_now = (digitalRead(PIN_2ND) == _pol2ND);\n"
        "\n"
        "    if (bd1_now != inputs.bd1)     { inputs.bd1 = bd1_now;     broadcastInput(\"BD1\", bd1_now); }\n"
        "    if (bd2_now != inputs.bd2)     { inputs.bd2 = bd2_now;     broadcastInput(\"BD2\", bd2_now); }\n"
        "    if (fol_now != inputs.fol)     { inputs.fol = fol_now;     broadcastInput(\"FOL\", fol_now); }\n"
        "    if (twond_now != inputs.twond) { inputs.twond = twond_now; broadcastInput(\"2ND\", twond_now); }\n"
    )
    if old_inp in text:
        text = text.replace(old_inp, new_inp, 1)
        print("  v +fol_now защита для PIN_FOL=-1")
        applied += 1

    # ─── 5. BD2 timeout в loop() — ПОСЛЕ tickShot() ───
    old_tick = "  tickShot();\n\n  // ---- 3."
    new_tick = (
        "  tickShot();\n"
        "\n"
        "  // ---- 2b. BD2 timeout (v6.5.1): если BD1 без BD2 дольше _bd2WaitMs ----\n"
        "  if (shotState == SHOT_BD2_WIN && (millis() - shot.bd1At) > _bd2WaitMs) {\n"
        "    Serial.printf(\"[SHOT] BD2 TIMEOUT (%lums) — reset to IDLE\\n\",\n"
        "                  (unsigned long)(millis() - shot.bd1At));\n"
        "    queueUdp(\"BD2_TIMEOUT\");\n"
        "    shotState = SHOT_IDLE;\n"
        "    broadcastShot();\n"
        "  }\n"
        "\n"
        "  // ---- 3."
    )
    if "BD2 TIMEOUT" not in text:
        text = text.replace(old_tick, new_tick, 1)
        print("  v +BD2 timeout в loop()")
        applied += 1

    # ─── 6. SET_TIMERS handler в handleServerCommand ───
    old_mod = '  else if (strcmp(buf, "MOD_1_2") == 0) {'
    new_mod = '''  else if (strncmp(buf, "SET_TIMERS", 10) == 0) {
    // v6.5.1: SET_TIMERS:bd2=4600:safety=3500:post=2600:foul=800:guard=2500
    Serial.printf("[SET_TIMERS] cmd: %s\\n", cmd);
    const char* _rest = cmd + 10;
    if (*_rest == ':') _rest++;
    char _tmp[96];
    strncpy(_tmp, _rest, sizeof(_tmp) - 1); _tmp[sizeof(_tmp) - 1] = 0;
    char* _saveptr = nullptr;
    char* _tok = strtok_r(_tmp, ":", &_saveptr);
    while (_tok) {
      char* _eq = strchr(_tok, '=');
      if (_eq) {
        *_eq = 0;
        const char* _k = _tok;
        long _v = atol(_eq + 1);
        if (_v > 0 && _v < 60000) {
          if (strcasecmp(_k, "bd2") == 0)       _bd2WaitMs = (uint32_t)_v;
          else if (strcasecmp(_k, "safety") == 0) _safetyToPinsMs = (uint32_t)_v;
          else if (strcasecmp(_k, "post") == 0)   _postImpactMs = (uint32_t)_v;
          else if (strcasecmp(_k, "foul") == 0)   _foulLockMs = (uint32_t)_v;
          else if (strcasecmp(_k, "guard") == 0)  _safeGuardMs = (uint32_t)_v;
        }
      }
      _tok = strtok_r(nullptr, ":", &_saveptr);
    }
    prefs.begin("config", false);
    prefs.putUInt("t_bd2", _bd2WaitMs);
    prefs.putUInt("t_topins", _safetyToPinsMs);
    prefs.putUInt("t_post", _postImpactMs);
    prefs.putUInt("t_foul", _foulLockMs);
    prefs.putUInt("t_guard", _safeGuardMs);
    prefs.end();
    Serial.printf("[SET_TIMERS] applied: bd2=%lu safety=%lu post=%lu foul=%lu guard=%lu\\n",
                  (unsigned long)_bd2WaitMs, (unsigned long)_safetyToPinsMs,
                  (unsigned long)_postImpactMs, (unsigned long)_foulLockMs,
                  (unsigned long)_safeGuardMs);
    queueUdp("TIMERS_SET");
    return;
  }
  else if (strcmp(buf, "MOD_1_2") == 0) {'''
    if "SET_TIMERS" not in text:
        text = text.replace(old_mod, new_mod, 1)
        print("  v +SET_TIMERS handler")
        applied += 1

    # ─── 7. Защита GET_PINS (FOL) ───
    old_gp_fol = '      digitalRead(PIN_FOL) == _polFOL ? 1 : 0,\n'
    if old_gp_fol in text and "PIN_FOL >= 0\n      digitalRead(PIN_FOL)" not in text:
        text = text.replace(old_gp_fol,
            '#if PIN_FOL >= 0\n'
            '      digitalRead(PIN_FOL) == _polFOL ? 1 : 0,\n'
            '#else\n'
            '      0,  // FOL отключён\n'
            '#endif\n',
            1)
        print("  v +GET_PINS FOL защита")
        applied += 1

    # ─── 8. Защита HB (FOL) — оба блока ───
    old_hb_fol = '               digitalRead(PIN_FOL) == _polFOL ? 1 : 0,\n'
    cnt = text.count(old_hb_fol)
    if cnt > 0 and "#if PIN_FOL >= 0\n               digitalRead(PIN_FOL)" not in text:
        text = text.replace(old_hb_fol,
            '#if PIN_FOL >= 0\n'
            '               digitalRead(PIN_FOL) == _polFOL ? 1 : 0,\n'
            '#else\n'
            '               0,  // FOL отключён\n'
            '#endif\n')
        print(f"  v +HB FOL защита ({cnt} блоков)")
        applied += 1

    if applied == 0:
        print("  = ничего не изменено (уже применено?)")
        return 0, 1, 0

    if text.count("{") != text.count("}"):
        print(f"  x brace mismatch: {{={text.count('{')} }}={text.count('}')}")
        return 0, 0, 1

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0

def main(dry):
    print("v6.5.1: firmware fixes (FOL=-1, BD2 timeout, SET_TIMERS)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix_ino(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a > 0:
        print("\nДальше:")
        print("  arduino-cli compile --fqbn esp32:esp32:esp32 --build-path /tmp/fwbuild fbox32/Fbox7")
        print("  # → /tmp/fwbuild/Fbox7.ino.bin (~1.1 MB)")
        print("  # Залить через OTA (BoWSys → Equipment → Прошивка)")
    return 0 if e == 0 else 1

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
