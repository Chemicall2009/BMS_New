#!/usr/bin/env python3
"""BoWSys v5.6.0 — настройка полярности датчиков (BD1, BD2, FOL, 2ND) из админки."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t): (ROOT / rel).write_text(t, encoding="utf-8")
def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


# ═══════════════════════════════════════════════════════════════════════
# 1. settings_manager.py — sensorPolarity
# ═══════════════════════════════════════════════════════════════════════
def patch_settings(dry):
    rel = "server/modules/settings_manager.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "sensorPolarity" in text:
        return _skip("settings already has sensorPolarity")

    anchors = [
        '        "guardDownDelayMs": 1800,\n',
        '        "guardDownDelayMs": 1300,\n',
        '        "rakeReturnTimeoutSec": 15,\n',
        '        "rakeReturnTimeoutSec": 8,\n',
    ]
    found = None
    for a in anchors:
        if a in text:
            found = a; break
    if not found:
        return _fail("guardDownDelayMs / rakeReturnTimeoutSec anchor not found")

    inject = (
        f'{found}'
        '        # v5.6.0: полярность датчиков (HIGH/LOW, применяется на FBox через SET_POLARITY)\n'
        '        "sensorPolarity": {\n'
        '            "bd1": "high",   # активный = HIGH (NPN idle ON → LOW, при шаре HIGH)\n'
        '            "bd2": "high",\n'
        '            "fol": "low",    # NPN idle OFF → HIGH, при + сигнале LOW\n'
        '            "2nd": "low",\n'
        '        },\n'
    )
    text = text.replace(found, inject, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("settings: +sensorPolarity{bd1,bd2,fol,2nd}", dry)


# ═══════════════════════════════════════════════════════════════════════
# 2. udp_sender.py — set_polarity()
# ═══════════════════════════════════════════════════════════════════════
def patch_udp_sender(dry):
    rel = "server/modules/udp_sender.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "def set_polarity" in text:
        return _skip("udp_sender already has set_polarity()")

    anchor = "    def set_lane(self, ip: str, lane_id: str) -> bool:"
    if anchor not in text:
        return _fail("set_lane anchor not found in udp_sender.py")

    method = (
        '    def set_polarity(self, ip: str, bd1: str = None, bd2: str = None,\n'
        '                     fol: str = None, nd2: str = None) -> bool:\n'
        '        """Устанавливает полярность датчиков на FBox (FW 6.5.0+).\n'
        '\n'
        '        Формат: SET_POLARITY:bd1=high:fol=low:...\n'
        '        Каждый параметр опционален. Значения: "high" | "low".\n'
        '        """\n'
        '        parts = []\n'
        '        for key, val in (("bd1", bd1), ("bd2", bd2), ("fol", fol), ("2nd", nd2)):\n'
        '            if val is not None:\n'
        '                v = str(val).lower().strip()\n'
        '                if v not in ("high", "low"):\n'
        '                    logger.warning("[POLARITY] invalid %s=%s (skip)", key, val)\n'
        '                    continue\n'
        '                parts.append(f"{key}={v}")\n'
        '        if not parts:\n'
        '            return False\n'
        '        return self.send_command(ip, "SET_POLARITY:" + ":".join(parts))\n'
        '\n'
    )
    text = text.replace(anchor, method + anchor, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("udp_sender: +set_polarity()", dry)


# ═══════════════════════════════════════════════════════════════════════
# 3. registry_manager.py — применить полярность при старте / смене настроек
# ═══════════════════════════════════════════════════════════════════════
def patch_registry_apply(dry):
    rel = "server/modules/registry_manager.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "apply_sensor_polarity" in text:
        return _skip("registry_manager already has apply_sensor_polarity")

    # Добавим метод в класс — ищем последний def в классе или конец
    cls_m = re.search(r'class RegistryManager[^:]*:\s*\n', text)
    if not cls_m:
        return _fail("RegistryManager class not found")

    # Найдём последний метод (по паттерну "\n    def "), вставим перед ним следующий или в конце
    methods = list(re.finditer(r'\n    (?:async )?def ', text[cls_m.end():]))
    if not methods:
        return _fail("no methods in RegistryManager")

    # Вставим в конец класса — найдём последний метод и его конец
    # Проще: вставим сразу после __init__ (метод самодостаточен)
    init_m = re.search(r'\n    def __init__\(self[^)]*\)[^:]*:', text[cls_m.end():])
    if not init_m:
        return _fail("__init__ not found")

    # Найдём конец __init__ (следующий "\n    def " на уровне класса)
    after_init = text[cls_m.end() + init_m.end():]
    nxt = re.search(r'\n    (?:async )?def ', after_init)
    if not nxt:
        return _fail("cannot find end of __init__")
    insert_pos = cls_m.end() + init_m.end() + nxt.start()

    method = (
        '\n    def apply_sensor_polarity(self, udp_sender, settings_mgr) -> int:\n'
        '        """Отправляет SET_POLARITY на все FBox при старте/изменении.\n'
        '\n'
        '        Возвращает: сколько устройств обновлено.\n'
        '        """\n'
        '        try:\n'
        '            gs = settings_mgr.get().get("gameSettings", {})\n'
        '            pol = gs.get("sensorPolarity") or {}\n'
        '        except Exception:\n'
        '            pol = {}\n'
        '        if not isinstance(pol, dict) or not pol:\n'
        '            return 0\n'
        '        count = 0\n'
        '        for key, dev in list(self.devices.items()):\n'
        '            ip = dev.get("ip")\n'
        '            if not ip:\n'
        '                continue\n'
        '            try:\n'
        '                ok = udp_sender.set_polarity(\n'
        '                    ip,\n'
        '                    bd1=pol.get("bd1"), bd2=pol.get("bd2"),\n'
        '                    fol=pol.get("fol"), nd2=pol.get("2nd"),\n'
        '                )\n'
        '                if ok:\n'
        '                    count += 1\n'
        '                    logger.info("[POLARITY] %s (%s): bd1=%s bd2=%s fol=%s 2nd=%s",\n'
        '                                key, ip, pol.get("bd1"), pol.get("bd2"),\n'
        '                                pol.get("fol"), pol.get("2nd"))\n'
        '            except Exception as e:\n'
        '                logger.warning("[POLARITY] %s: %s", key, e)\n'
        '        return count\n'
        '\n'
    )
    text = text[:insert_pos] + method + text[insert_pos:]
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("registry_manager: +apply_sensor_polarity()", dry)


# ═══════════════════════════════════════════════════════════════════════
# 4. fastapi_app.py — PUT /api/settings hook + POST /debug/reapply_polarity
# ═══════════════════════════════════════════════════════════════════════
def patch_fastapi(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    applied = 0

    # 4.1 Хук при PUT /api/settings — если меняется sensorPolarity, применить
    if "reapply_polarity_on_settings" not in text:
        # Ищем endpoint PUT /api/settings
        m = re.search(r'@app\.put\("/api/settings"\)\s*\n\s*async def \w+\([^)]*\)[^:]*:\s*\n', text)
        if m:
            # Найдём конец функции (следующий @app.)
            after = text[m.end():]
            nxt = re.search(r'\n    @app\.', after)
            fn_end = m.end() + (nxt.start() if nxt else len(after))
            # Вставим в конец body: перед return, применим полярность
            body = text[m.end():fn_end]
            # Ищем "return " на последнем уровне
            ret_m = list(re.finditer(r'\n(\s{4})return ', body))
            if ret_m:
                ret_pos = ret_m[-1].start()
                hook = (
                    '\n        # v5.6.0: reapply polarity if changed\n'
                    '        try:\n'
                    '            _new_pol = (payload.get("gameSettings") or {}).get("sensorPolarity") if isinstance(payload, dict) else None\n'
                    '            if _new_pol is not None and hasattr(registry_mgr, "apply_sensor_polarity"):\n'
                    '                _n = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr)\n'
                    '                logger.info("[POLARITY] re-applied to %d device(s) after settings change", _n)\n'
                    '        except Exception as _e:\n'
                    '            logger.warning("[POLARITY] reapply on PUT /api/settings failed: %s", _e)\n'
                )
                body = body[:ret_pos] + hook + body[ret_pos:]
                text = text[:m.end()] + body + text[fn_end:]
                print(f"  {'~' if dry else 'v'} fastapi: +hook в PUT /api/settings")
                applied += 1
        else:
            print(f"  ! PUT /api/settings endpoint не найден")

    # 4.2 POST /api/debug/lanes/{id}/reapply_polarity — принудительно
    if "reapply_polarity_endpoint" not in text:
        anchor = '    @app.get("/api/version")\n'
        if anchor not in text:
            anchor = '    @app.get("/api/health")\n'
        if anchor in text:
            ep = (
                '    # ═══════ BoWSys 5.6.0: Sensor polarity ═══════\n'
                '    @app.post("/api/debug/reapply_polarity")\n'
                '    async def reapply_polarity_endpoint():\n'
                '        """Принудительно применить sensorPolarity на все FBox."""\n'
                '        if not hasattr(registry_mgr, "apply_sensor_polarity"):\n'
                '            raise HTTPException(500, "apply_sensor_polarity not implemented")\n'
                '        n = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr)\n'
                '        return {"ok": True, "devices_updated": n}\n'
                '\n'
            )
            text = text.replace(anchor, ep + anchor, 1)
            print(f"  {'~' if dry else 'v'} fastapi: +POST /api/debug/reapply_polarity")
            applied += 1

    if applied == 0:
        return _skip("fastapi already patched")
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 5. main.py — применить полярность при старте сервера
# ═══════════════════════════════════════════════════════════════════════
def patch_main_boot(dry):
    rel = "server/main.py"
    text = _r(rel)
    if "apply_sensor_polarity" in text:
        return _skip("main.py already applies polarity at boot")

    # Hook после udp_sender.set_transport(...) или после создания shot_controller
    anchors = [
        '    udp_sender.set_transport(udp_transport)\n',
        '    shot_controller = ShotController(',
    ]
    insert_pos = None; anchor_used = None
    for a in anchors:
        p = text.find(a)
        if p != -1:
            if a.startswith('    udp_sender'):
                insert_pos = p + len(a)
            else:
                # после закрывающей скобки ShotController
                depth = 0; i = p
                while i < len(text):
                    if text[i] == '(': depth += 1
                    elif text[i] == ')':
                        depth -= 1
                        if depth == 0:
                            nl = text.find('\n', i)
                            insert_pos = nl + 1 if nl != -1 else len(text)
                            break
                    i += 1
            anchor_used = a[:40]
            break
    if insert_pos is None:
        return _fail("no anchor for polarity boot apply")

    hook = (
        '\n    # v5.6.0: применить полярность датчиков на всех FBox при старте\n'
        '    try:\n'
        '        _pol_n = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr)\n'
        '        if _pol_n:\n'
        '            logger.info("[BOOT] Sensor polarity applied to %d FBox device(s)", _pol_n)\n'
        '    except Exception as _e:\n'
        '        logger.warning("[BOOT] apply_sensor_polarity failed: %s", _e)\n'
    )
    text = text[:insert_pos] + hook + text[insert_pos:]
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok(f"main.py: +polarity at boot ({anchor_used})", dry)


# ═══════════════════════════════════════════════════════════════════════
# 6. Fbox7.ino — SET_POLARITY handler (FW 6.5.0)
# ═══════════════════════════════════════════════════════════════════════
def patch_firmware(dry):
    rel = "fbox32/Fbox7/Fbox7.ino"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "SET_POLARITY" in text:
        return _skip("firmware already has SET_POLARITY handler")

    # 6.1 Добавить runtime-переменные перед setup (после глобальных переменных)
    # Ищем "void setup() {"
    setup_m = re.search(r'\nvoid setup\(\)\s*\{', text)
    if not setup_m:
        return _fail("setup() not found")
    globals_block = (
        '\n// ─── v6.5.0: runtime polarity (NVS) ───\n'
        'int _polBD1 = PIN_BD_ACTIVE_LEVEL;\n'
        'int _polBD2 = PIN_BD_ACTIVE_LEVEL;\n'
        'int _polFOL = PIN_FOL_ACTIVE_LEVEL;\n'
        'int _pol2ND = PIN_FOL_ACTIVE_LEVEL;\n'
        'uint32_t _lastPolLog = 0;\n'
        '\n'
        'inline int _activeLevelFor(int pin) {\n'
        '  if (pin == PIN_BD1) return _polBD1;\n'
        '  if (pin == PIN_BD2) return _polBD2;\n'
        '  if (pin == PIN_FOL) return _polFOL;\n'
        '  if (pin == PIN_2ND) return _pol2ND;\n'
        '  return HIGH;\n'
        '}\n'
        '\n'
        'inline int _levelFromStr(const char* s) {\n'
        '  if (!s) return -1;\n'
        '  if (strcasecmp(s, "high") == 0) return HIGH;\n'
        '  if (strcasecmp(s, "low") == 0) return LOW;\n'
        '  return -1;\n'
        '}\n'
        '\n'
        'void _persistPolarity() {\n'
        '  prefs.begin("bowsys", false);\n'
        '  prefs.putInt("pol_bd1", _polBD1);\n'
        '  prefs.putInt("pol_bd2", _polBD2);\n'
        '  prefs.putInt("pol_fol", _polFOL);\n'
        '  prefs.putInt("pol_2nd", _pol2ND);\n'
        '  prefs.end();\n'
        '}\n'
        '\n'
        'void _loadPolarity() {\n'
        '  prefs.begin("bowsys", true);\n'
        '  _polBD1 = prefs.getInt("pol_bd1", PIN_BD_ACTIVE_LEVEL);\n'
        '  _polBD2 = prefs.getInt("pol_bd2", PIN_BD_ACTIVE_LEVEL);\n'
        '  _polFOL = prefs.getInt("pol_fol", PIN_FOL_ACTIVE_LEVEL);\n'
        '  _pol2ND = prefs.getInt("pol_2nd", PIN_FOL_ACTIVE_LEVEL);\n'
        '  prefs.end();\n'
        '  Serial.printf("[POLARITY] loaded: bd1=%d bd2=%d fol=%d 2nd=%d\\n",\n'
        '                _polBD1, _polBD2, _polFOL, _pol2ND);\n'
        '}\n'
        '\n'
        'void _reattachInterrupts() {\n'
        '  detachInterrupt(digitalPinToInterrupt(PIN_BD1));\n'
        '  detachInterrupt(digitalPinToInterrupt(PIN_BD2));\n'
        '  detachInterrupt(digitalPinToInterrupt(PIN_FOL));\n'
        '  detachInterrupt(digitalPinToInterrupt(PIN_2ND));\n'
        '  int modeBD = (_polBD1 == HIGH) ? RISING : FALLING;\n'
        '  int modeFOL = (_polFOL == HIGH) ? RISING : FALLING;\n'
        '  attachInterrupt(digitalPinToInterrupt(PIN_BD1), isrBD1, modeBD);\n'
        '  attachInterrupt(digitalPinToInterrupt(PIN_BD2), isrBD2, modeBD);\n'
        '  attachInterrupt(digitalPinToInterrupt(PIN_FOL), isrFOL, modeFOL);\n'
        '  attachInterrupt(digitalPinToInterrupt(PIN_2ND), isr2ND, modeFOL);\n'
        '}\n'
        '\n'
    )
    text = text[:setup_m.start()] + globals_block + text[setup_m.start():]

    # 6.2 В setup() заменить attachInterrupt блок на _loadPolarity + _reattachInterrupts
    old_irq = re.search(
        r'(// BoWSys 6\.4\.0[^\n]*\n'
        r'\s*attachInterrupt\(digitalPinToInterrupt\(PIN_BD1\)[^\n]*\n'
        r'\s*attachInterrupt\(digitalPinToInterrupt\(PIN_BD2\)[^\n]*\n'
        r'\s*attachInterrupt\(digitalPinToInterrupt\(PIN_FOL\)[^\n]*\n'
        r'\s*attachInterrupt\(digitalPinToInterrupt\(PIN_2ND\)[^\n]*\n)',
        text
    )
    if not old_irq:
        # Fallback: любые attachInterrupt подряд
        old_irq = re.search(
            r'(attachInterrupt\(digitalPinToInterrupt\(PIN_BD1\)[^\n]*\n'
            r'\s*attachInterrupt\(digitalPinToInterrupt\(PIN_BD2\)[^\n]*\n'
            r'\s*attachInterrupt\(digitalPinToInterrupt\(PIN_FOL\)[^\n]*\n'
            r'\s*attachInterrupt\(digitalPinToInterrupt\(PIN_2ND\)[^\n]*\n)',
            text
        )
    if old_irq:
        replacement = (
            '// v6.5.0: polarities loaded from NVS, attach based on them\n'
            '  _loadPolarity();\n'
            '  _reattachInterrupts();\n'
        )
        text = text[:old_irq.start()] + replacement + text[old_irq.end():]
        print(f"  {'~' if dry else 'v'} firmware: setup() → _loadPolarity + _reattachInterrupts")
    else:
        print(f"  ! firmware: attachInterrupt block не найден (проверь вручную)")

    # 6.3 Заменить все `digitalRead(PIN_X) == PIN_*_ACTIVE_LEVEL` на `_activeLevelFor(PIN_X)`
    # и `.== HIGH`/`== LOW` варианты для FOL/2ND
    replacements = [
        (r'digitalRead\(PIN_BD1\)\s*==\s*PIN_BD_ACTIVE_LEVEL', 'digitalRead(PIN_BD1) == _polBD1'),
        (r'digitalRead\(PIN_BD2\)\s*==\s*PIN_BD_ACTIVE_LEVEL', 'digitalRead(PIN_BD2) == _polBD2'),
        (r'digitalRead\(PIN_FOL\)\s*==\s*PIN_FOL_ACTIVE_LEVEL', 'digitalRead(PIN_FOL) == _polFOL'),
        (r'digitalRead\(PIN_2ND\)\s*==\s*PIN_FOL_ACTIVE_LEVEL', 'digitalRead(PIN_2ND) == _pol2ND'),
        (r'digitalRead\(PIN_2ND\)\s*==\s*HIGH', 'digitalRead(PIN_2ND) == _pol2ND'),
        (r'digitalRead\(PIN_FOL\)\s*==\s*HIGH', 'digitalRead(PIN_FOL) == _polFOL'),
        (r'digitalRead\(PIN_BD1\)\s*==\s*HIGH', 'digitalRead(PIN_BD1) == _polBD1'),
        (r'digitalRead(PIN_BD2)\s*==\s*HIGH', 'digitalRead(PIN_BD2) == _polBD2'),
    ]
    n_repl = 0
    for pat, repl in replacements:
        new_text, cnt = re.subn(pat, repl, text)
        if cnt: n_repl += cnt; text = new_text
    print(f"  {'~' if dry else 'v'} firmware: {n_repl} digitalRead заменены на runtime polarity")

    # 6.4 Добавить обработчик команды SET_POLARITY
    # Ищем блок "else if (strcmp(buf, \"SET_TIMERS\") == 0)"
    cmd_anchor = re.search(r'(else if \(strncmp\(buf, "SET_TIMERS"[^)]*\) == 0[^{]*\{)', text)
    if not cmd_anchor:
        # Fallback — ищем любой "else if (strcmp(buf,"
        cmd_anchor = re.search(r'(else if \(strcmp\(buf, "SET_LANE"\) == 0[^{]*\{)', text)
    if cmd_anchor:
        handler = (
            'else if (strncmp(buf, "SET_POLARITY", 12) == 0) {\n'
            '      // v6.5.0: SET_POLARITY:bd1=high:bd2=high:fol=low:2nd=low\n'
            '      const char* rest = buf + 12;\n'
            '      if (*rest == \':\') rest++;\n'
            '      int changed = 0;\n'
            '      char tmp[80];\n'
            '      strncpy(tmp, rest, sizeof(tmp) - 1); tmp[sizeof(tmp) - 1] = 0;\n'
            '      char* saveptr = nullptr;\n'
            '      char* tok = strtok_r(tmp, ":", &saveptr);\n'
            '      while (tok) {\n'
            '        char* eq = strchr(tok, \'=\');\n'
            '        if (eq) {\n'
            '          *eq = 0;\n'
            '          const char* key = tok;\n'
            '          const char* val = eq + 1;\n'
            '          int lv = _levelFromStr(val);\n'
            '          if (lv >= 0) {\n'
            '            if (strcasecmp(key, "bd1") == 0 && _polBD1 != lv) { _polBD1 = lv; changed++; }\n'
            '            else if (strcasecmp(key, "bd2") == 0 && _polBD2 != lv) { _polBD2 = lv; changed++; }\n'
            '            else if (strcasecmp(key, "fol") == 0 && _polFOL != lv) { _polFOL = lv; changed++; }\n'
            '            else if (strcasecmp(key, "2nd") == 0 && _pol2ND != lv) { _pol2ND = lv; changed++; }\n'
            '          }\n'
            '        }\n'
            '        tok = strtok_r(nullptr, ":", &saveptr);\n'
            '      }\n'
            '      if (changed > 0) {\n'
            '        _persistPolarity();\n'
            '        _reattachInterrupts();\n'
            '        Serial.printf("[POLARITY] updated %d fields, persisted\\n", changed);\n'
            '      } else {\n'
            '        Serial.println("[POLARITY] no change");\n'
            '      }\n'
            '      queueUdp("POLARITY_SET");\n'
            '    }\n'
            '    ' + cmd_anchor.group(1)
        )
        text = text[:cmd_anchor.start()] + handler + text[cmd_anchor.end():]
        print(f"  {'~' if dry else 'v'} firmware: +SET_POLARITY handler")
    else:
        print(f"  ! firmware: SET_LANE handler не найден, SET_POLARITY не вставлен")

    try:
        # Базовая проверка скобок
        if text.count("{") != text.count("}"):
            return _fail(f"brace mismatch: {{={text.count('{')} }}={text.count('}')}")
    except Exception:
        pass
    if not dry: _backup(rel); _w(rel, text)
    return _ok("firmware: SET_POLARITY + NVS persistence", dry)


# ═══════════════════════════════════════════════════════════════════════
# 7. config.h — FW_VERSION 6.5.0
# ═══════════════════════════════════════════════════════════════════════
def patch_config(dry):
    rel = "fbox32/Fbox7/config.h"
    text = _r(rel)
    if 'FW_VERSION          "6.5.0"' in text or 'FW_VERSION "6.5.0"' in text:
        return _skip("config.h already 6.5.0")
    new = re.sub(r'#define\s+FW_VERSION\s+"[^"]+"', '#define FW_VERSION          "6.5.0"', text, count=1)
    if new == text:
        return _fail("FW_VERSION not found")
    if not dry: _backup(rel); _w(rel, new)
    return _ok("config.h: FW_VERSION 6.5.0", dry)


# ═══════════════════════════════════════════════════════════════════════
# 8. EquipmentPanel.tsx — секция полярности в TimersPanel
# ═══════════════════════════════════════════════════════════════════════
def patch_equipment_ui(dry):
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "sensorPolarity" in text:
        return _skip("EquipmentPanel already has sensorPolarity UI")

    # Ищем anchor — заголовок "Фол" в TimersPanel
    m = re.search(r'<h[2-4][^>]*>\s*(?:<[^>]*>)?[^<]*Фол', text)
    if not m:
        # Fallback — "Защитные"
        m = re.search(r'<h[2-4][^>]*>\s*(?:<[^>]*>)?[^<]*Защитн', text)
    if not m:
        return _fail("TimersPanel: anchor 'Фол'/'Защитн' не найден")

    insert_pos = m.start()
    pol_block = (
        '{/* v5.6.0: полярность датчиков */}\n'
        '          <div className="border-t pt-3 mt-3">\n'
        '            <div className="text-xs font-bold text-slate-600 mb-2">⚡ Полярность датчиков</div>\n'
        '            <p className="text-[10px] text-slate-400 mb-2">\n'
        '              Активный уровень сигнала. Применяется на FBox через <code>SET_POLARITY</code> (FW ≥ 6.5.0).\n'
        '            </p>\n'
        '            {(["bd1", "bd2", "fol", "2nd"] as const).map(key => {\n'
        '              const labels: Record<string, {name: string, hint: string}> = {\n'
        '                bd1: { name: "BD1", hint: "1-й датчик шара" },\n'
        '                bd2: { name: "BD2", hint: "2-й датчик шара" },\n'
        '                fol: { name: "FOL", hint: "линия заступа" },\n'
        '                "2nd": { name: "2ND", hint: "флаг 2-го броска" },\n'
        '              };\n'
        '              const cur = (settings?.gameSettings?.sensorPolarity?.[key] || "high").toLowerCase();\n'
        '              return (\n'
        '                <div key={key} className="flex items-center gap-2 mb-1.5 text-xs">\n'
        '                  <span className="w-12 font-mono font-bold text-slate-700">{labels[key].name}</span>\n'
        '                  <span className="w-32 text-[10px] text-slate-400">{labels[key].hint}</span>\n'
        '                  <div className="flex gap-1">\n'
        '                    {(["high", "low"] as const).map(lv => (\n'
        '                      <button key={lv} type="button"\n'
        '                              onClick={() => onUpdateSettings?.({ gameSettings: { ...(settings?.gameSettings || {}), sensorPolarity: { ...(settings?.gameSettings?.sensorPolarity || {}), [key]: lv } } })}\n'
        '                              className={cn("px-3 py-1 rounded text-[10px] font-black uppercase border transition-all",\n'
        '                                cur === lv\n'
        '                                  ? (lv === "high" ? "bg-emerald-500 text-white border-emerald-600" : "bg-rose-500 text-white border-rose-600")\n'
        '                                  : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"\n'
        '                              )}>\n'
        '                        {lv}\n'
        '                      </button>\n'
        '                    ))}\n'
        '                  </div>\n'
        '                </div>\n'
        '              );\n'
        '            })}\n'
        '            <button type="button"\n'
        '                    onClick={async () => {\n'
        '                      try {\n'
        '                        const r = await fetch("/api/debug/reapply_polarity", { method: "POST" });\n'
        '                        const j = await r.json();\n'
        '                        alert(`Полярность отправлена на ${j.devices_updated || 0} устройств(а)`);\n'
        '                      } catch (e) { alert("Ошибка: " + e); }\n'
        '                    }}\n'
        '                    className="mt-2 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-600">\n'
        '              📡 Применить на FBox\n'
        '            </button>\n'
        '          </div>\n'
        '          '
    )
    text = text[:insert_pos] + pol_block + text[insert_pos:]

    if not dry: _backup(rel); _w(rel, text)
    return _ok("EquipmentPanel: +полярность датчиков (TimersPanel)", dry)


# ═══════════════════════════════════════════════════════════════════════
# 9. versions → 5.6.0
# ═══════════════════════════════════════════════════════════════════════
def patch_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.6.0"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.6.0"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.6.0'),
    ]:
        if not (ROOT / rel).is_file(): continue
        t = _r(rel)
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry: _backup(rel); _w(rel, new)
            print(f"  {'~' if dry else 'v'} {rel} → 5.6.0")
            applied += 1
    return (1 if applied else 0), 0, 0


def cmd_apply(dry):
    print("BoWSys v5.6.0 — полярность датчиков из админки")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("settings_manager: +sensorPolarity",       patch_settings),
        ("udp_sender: +set_polarity()",             patch_udp_sender),
        ("registry_manager: +apply_sensor_polarity", patch_registry_apply),
        ("fastapi: +hook +/reapply_polarity",       patch_fastapi),
        ("main.py: boot apply",                      patch_main_boot),
        ("Fbox7.ino: SET_POLARITY + NVS",           patch_firmware),
        ("config.h: FW 6.5.0",                      patch_config),
        ("EquipmentPanel: UI полярности",           patch_equipment_ui),
        ("versions → 5.6.0",                        patch_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        import subprocess
        for f in ["server/modules/settings_manager.py", "server/modules/udp_sender.py",
                  "server/modules/registry_manager.py", "server/api/fastapi_app.py",
                  "server/main.py"]:
            if (ROOT / f).is_file():
                r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{f}').read())"],
                                  cwd=str(ROOT), capture_output=True, text=True)
                print(f"  {'v' if r.returncode == 0 else 'x'} {f}: syntax")
                if r.returncode != 0: print(f"    {r.stderr[:300]}")
        print("\n" + "!" * 72)
        print("ВАЖНО: прошейте FBox FW 6.5.0, иначе SET_POLARITY будет проигнорирован")
        print("!" * 72)
        print("  npx vite build")
        print("  arduino-cli compile --fqbn esp32:esp32:esp32 --build-path /tmp/fboxbuild fbox32/Fbox7")
        print("  # → OTA залить fbox7-v6.5.0.bin")
        print("  sudo systemctl restart bowsys")
        print("  Сбросить SW в браузере")
    return 1 if te else 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
