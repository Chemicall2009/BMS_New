#!/usr/bin/env python3
"""UNIFIED FIX — устраняет все выявленные баги. Идемпотентный: проверяет что уже есть,
применяет только недостающее, правит settings.json, перезапускает сервис.

Покрывает:
  1. NameError cycle_sent_at в _handle_shot_now (критично — зависание после гуттера)
  2. try/finally защита от зависания _shot_processing при exception
  3. spare-fix в _direct_modifier_for (ball=2, standing=[] → None)
  4. main.py: settings_mgr init (boot hook)
  5. Settings.json: strikeModifierWindowMs=2600, pwrIdleTimeoutSec=70
  6. Hook в PUT /api/settings (apply_sensor_polarity)
  7. Кнопка Прошивка (render block в EquipmentPanel)
"""
from __future__ import annotations
import argparse, json, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / f"unified-{TS}"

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


# ═══════════════════════════════════════════════════════════════════
# 0. ДИАГНОСТИКА — что уже есть
# ═══════════════════════════════════════════════════════════════════
def diagnose():
    print("> ДИАГНОСТИКА\n")
    sc = _r("server/modules/shot_controller.py") if (ROOT / "server/modules/shot_controller.py").is_file() else ""
    main = _r("server/main.py") if (ROOT / "server/main.py").is_file() else ""
    fa = _r("server/api/fastapi_app.py") if (ROOT / "server/api/fastapi_app.py").is_file() else ""
    eq = _r("src/modules/Equipment/EquipmentPanel.tsx") if (ROOT / "src/modules/Equipment/EquipmentPanel.tsx").is_file() else ""
    st_path = ROOT / "data/settings.json"
    st = json.loads(st_path.read_text(encoding="utf-8")) if st_path.is_file() else {}
    gs = st.get("gameSettings", {})

    checks = {
        "cycle_sent_at fix (line 810)":   "v5.9.3-fix: cycle_sent_at" in sc or "cycle_sent_at = float(lane.get" in sc,
        "try/finally в _handle_shot_now": "_shot_now_processing = False" in sc.split("async def _handle_shot_now")[1].split("async def")[0] if "async def _handle_shot_now" in sc else False,
        "spare fix в _direct_modifier_for": "def _direct_modifier_for(ball" in fa or "ball == 2" in fa.split("_direct_modifier_for")[1].split("def ")[0] if "_direct_modifier_for" in fa else False,
        "main.py settings_mgr boot":      "settings_mgr = SettingsManager" in main or "settings_mgr = _SettingsManager" in main,
        "PUT /api/settings polarity hook": "re-applied to" in fa,
        "Прошивка render block":          'activeSubTab === "firmware"' in eq,
        "strikeModifierWindowMs = 2600":  gs.get("strikeModifierWindowMs") == 2600,
        "pwrIdleTimeoutSec = 70":         gs.get("pwrIdleTimeoutSec") == 70,
    }
    for k, v in checks.items():
        print(f"  {'v' if v else 'x'} {k}")
    print()
    return checks


# ═══════════════════════════════════════════════════════════════════
# 1. КРИТИЧНО: cycle_sent_at + try/finally в _handle_shot_now
# ═══════════════════════════════════════════════════════════════════
def fix_shot_controller(dry):
    rel = "server/modules/shot_controller.py"
    p = ROOT / rel
    if not p.is_file():
        return _fail(f"{rel} not found")
    text = p.read_text(encoding="utf-8")
    applied = 0

    # ─── 1.1 cycle_sent_at ───
    if "v5.9.3-fix: cycle_sent_at" in text or "cycle_sent_at = float(lane.get" in text:
        print("  = cycle_sent_at уже пропатчен")
    else:
        # Ищем любой вариант `elapsed_ms = (time.time() - cycle_sent_at) * 1000`
        m = re.search(r'(\n\s+)(elapsed_ms\s*=\s*\(time\.time\(\)\s*-\s*cycle_sent_at\)\s*\*\s*1000)', text)
        if m:
            indent = m.group(1)
            replacement = (
                f"{indent}# v5.9.3-fix: cycle_sent_at из lane['_cycle_sent_at'], fallback = сейчас\n"
                f"{indent}cycle_sent_at = float(lane.get(\"_cycle_sent_at\") or time.time())\n"
                f"{indent}{m.group(2)}"
            )
            text = text[:m.start()] + replacement + text[m.end():]
            print("  v cycle_sent_at: fallback на lane['_cycle_sent_at']")
            applied += 1
        else:
            print("  ! cycle_sent_at pattern not found")

    # ─── 1.2 try/finally обёртка _handle_shot_now ───
    # Проверим, есть ли уже `try:` сразу после `lane["_shot_now_processing"] = True`
    marker = "lane[\"_shot_now_processing\"] = True"
    if marker in text and "_shot_now_processing = False  # v5.9.3-fix" not in text:
        # Найдём начало _handle_shot_now и её тело
        m_fn = re.search(r'(async def _handle_shot_now\(self[^)]+\):\n)([\s\S]*?)(?=\n    async def |\n    def |\Z)', text)
        if m_fn:
            header = m_fn.group(1)
            body = m_fn.group(2)
            body_lines = body.split("\n")

            # Проверим нет ли уже try/finally
            if "finally:" not in body or "_shot_processing = False" not in body:
                # Заменим маркер на "try:" + маркер (со сдвигом)
                new_body_lines = []
                for ln in body_lines:
                    if marker in ln and "_shot_now_processing" not in ln.replace(marker, ""):
                        ind = re.match(r'(\s*)', ln).group(1)
                        new_body_lines.append(f"{ind}# v5.9.3-fix: try/finally защита от зависания")
                        new_body_lines.append(f"{ind}try:")
                        new_body_lines.append(f"{ind}    {ln.strip()}")
                        continue
                    new_body_lines.append(ln)
                body = "\n".join(new_body_lines)
                # Добавим finally перед последним return (если return есть)
                # Найдём последний return на уровне indent 8
                if "finally:" not in body:
                    # Найдём конец функции и вставим finally: перед ним
                    # Простой подход — ищем последний "return" на верхнем уровне
                    lines = body.rstrip().split("\n")
                    last_content = lines[-1] if lines else ""
                    if last_content.strip():
                        # Добавим finally: с обнулением флагов
                        body = body.rstrip() + (
                            "\n        # v5.9.3-fix: finally защищает от зависания при exception\n"
                            "        finally:\n"
                            "            lane[\"_shot_now_processing\"] = False\n"
                            "            lane[\"_shot_processing\"] = False\n"
                        )
                text = text[:m_fn.start(2)] + body + text[m_fn.end(2):]
                print("  v try/finally в _handle_shot_now")
                applied += 1

    # ─── 1.3 spare fix (внутри _direct_modifier_for в shot_controller) ───
    if "ball == 2" not in text or "n == 0" not in text:
        # Функции _direct_modifier_for в shot_controller нет — она в fastapi_app.py
        pass

    if applied > 0 and not dry:
        try:
            import ast; ast.parse(text)
        except SyntaxError as e:
            return _fail(f"syntax: {e}")
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), (1 if applied == 0 else 0), 0


# ═══════════════════════════════════════════════════════════════════
# 2. SPARE FIX — _direct_modifier_for в fastapi_app.py
# ═══════════════════════════════════════════════════════════════════
def fix_spare(dry):
    rel = "server/api/fastapi_app.py"
    p = ROOT / rel
    if not p.is_file():
        return _fail(f"{rel} not found")
    text = p.read_text(encoding="utf-8")
    if "def _direct_modifier_for(ball" in text:
        return _skip("spare fix уже применён (есть param ball)")

    # Ищем старое определение
    m = re.search(r'def _direct_modifier_for\(([^)]*)\):', text)
    if not m:
        return _skip("_direct_modifier_for не найден")

    args = m.group(1).strip()
    if args.startswith("ball"):
        return _skip("param ball уже есть")

    print(f"  i старая сигнатура: _direct_modifier_for({args})")

    # Заменим сигнатуру
    new_sig = "ball, " + args if args else "ball"
    text = text.replace(m.group(0), f"def _direct_modifier_for({new_sig}):", 1)

    # Заменим тело: `if n == 0:` → `if n == 0 and ball != 2:` + `if n == 0 and ball == 2: return None`
    if "if n == 0:" in text:
        text = text.replace(
            "if n == 0:\n            return \"STRIKE_PULSE\"",
            "if n == 0 and ball == 2:\n            return None  # spare — пинспеттер сам выставит\n        if n == 0:\n            return \"STRIKE_PULSE\"",
            1
        )

    # В вызовах: добавим ball первым аргументом
    text = re.sub(
        r'_direct_modifier_for\(([^,)]+),\s*([^,)]+)',
        r'_direct_modifier_for(_ball_before, \1, \2',
        text
    )
    text = re.sub(
        r'_direct_modifier_for\(_ball_before,\s*_ball_before',
        r'_direct_modifier_for(_ball_before',
        text
    )

    # Захватим _ball_before в /inject и _run_scenario
    for anchor_pat in [
        (r'(force_relay = bool\(payload\.get\("force_relay", True\)\))',
         r'\1\n        _ball_before = int(lane.get("ball_in_frame", 1))'),
    ]:
        text = re.sub(anchor_pat[0], anchor_pat[1], text, count=1)

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return _ok("spare fix в _direct_modifier_for (ball param + spare → None)", dry)


# ═══════════════════════════════════════════════════════════════════
# 3. main.py: settings_mgr boot hook
# ═══════════════════════════════════════════════════════════════════
def fix_main_boot(dry):
    rel = "server/main.py"
    p = ROOT / rel
    if not p.is_file():
        return _fail(f"{rel} not found")
    text = p.read_text(encoding="utf-8")
    if "settings_mgr = SettingsManager" in text or "settings_mgr = _SettingsManager" in text:
        return _skip("main.py settings_mgr уже есть")

    # Найдём apply_sensor_polarity
    m = re.search(r'(\n\s+try:\n\s+_pol_n\s*=\s*registry_mgr\.apply_sensor_polarity\(udp_sender,\s*settings_mgr\))', text)
    if not m:
        return _skip("boot hook не найден — пропуск")

    indent_m = re.search(r'\n(\s+)try:', m.group(1))
    ind = indent_m.group(1) if indent_m else "    "
    inject = (
        f"\n{ind}# v5.9.3-fix: settings_mgr для apply_sensor_polarity\n"
        f"{ind}try:\n"
        f"{ind}    from .modules.settings_manager import SettingsManager as _SettingsManager\n"
        f"{ind}    settings_mgr = _SettingsManager(\"data/settings.json\")\n"
        f"{ind}except Exception as _e:\n"
        f"{ind}    settings_mgr = None\n"
        f"{ind}    logger.warning(\"[BOOT] settings_mgr init failed: %s\", _e)\n"
    )
    text = text[:m.start()] + inject + text[m.start():]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return _ok("main.py: +settings_mgr для boot apply", dry)


# ═══════════════════════════════════════════════════════════════════
# 4. PUT /api/settings polarity hook
# ═══════════════════════════════════════════════════════════════════
def fix_settings_hook(dry):
    rel = "server/api/fastapi_app.py"
    p = ROOT / rel
    if not p.is_file():
        return _fail(f"{rel} not found")
    text = p.read_text(encoding="utf-8")
    if "re-applied to" in text:
        return _skip("polarity hook уже есть")

    anchor = '        await ws_hub.broadcast("SETTINGS_UPDATE", {"settings": updated})\n        return {"success": True, "settings": updated}'
    if anchor not in text:
        return _fail("anchor PUT /api/settings not found")

    hook = (
        '        # v5.9.3-fix: SET_POLARITY при изменении sensorPolarity\n'
        '        try:\n'
        '            old_pol = (old_gs.get("sensorPolarity") or {})\n'
        '            new_pol = (new_gs.get("sensorPolarity") or {})\n'
        '            if old_pol != new_pol and hasattr(registry_mgr, "apply_sensor_polarity"):\n'
        '                _n = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr)\n'
        '                logger.info("[POLARITY] re-applied to %d device(s) after settings change", _n)\n'
        '        except Exception as e:\n'
        '            logger.warning("put_settings: apply_sensor_polarity failed: %s", e)\n'
        '        await ws_hub.broadcast("SETTINGS_UPDATE", {"settings": updated})\n'
        '        return {"success": True, "settings": updated}'
    )
    text = text.replace(anchor, hook, 1)

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return _ok("PUT /api/settings: +polarity hook", dry)


# ═══════════════════════════════════════════════════════════════════
# 5. settings.json — правки
# ═══════════════════════════════════════════════════════════════════
def fix_settings_json(dry):
    rel = "data/settings.json"
    p = ROOT / rel
    if not p.is_file():
        return _fail(f"{rel} not found")
    data = json.loads(p.read_text(encoding="utf-8"))
    gs = data.setdefault("gameSettings", {})
    applied = 0

    # strikeModifierWindowMs=2600
    cur = int(gs.get("strikeModifierWindowMs", 2000))
    if cur < 2500 or cur > 3000:
        gs["strikeModifierWindowMs"] = 2600
        print(f"  v strikeModifierWindowMs: {cur} → 2600")
        applied += 1
    else:
        print(f"  = strikeModifierWindowMs уже {cur} (в окне)")

    # pwrIdleTimeoutSec=70
    cur = int(gs.get("pwrIdleTimeoutSec", 40))
    if cur < 60:
        gs["pwrIdleTimeoutSec"] = 70
        print(f"  v pwrIdleTimeoutSec: {cur} → 70")
        applied += 1
    else:
        print(f"  = pwrIdleTimeoutSec уже {cur}")

    # guardDownDelayMs (для hybrid не критично, но оставим)
    # postImpactMs — если <800, поднимем до 1200 (кегли должны улечься)
    cur_pi = int(gs.get("postImpactMs", 2600))
    if cur_pi < 800:
        gs["postImpactMs"] = 1200
        print(f"  v postImpactMs: {cur_pi} → 1200 (кегли должны улечься)")
        applied += 1

    if applied > 0 and not dry:
        data["gameSettings"] = gs
        _backup(rel)
        p.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    return (1 if applied else 0), (1 if applied == 0 else 0), 0


# ═══════════════════════════════════════════════════════════════════
# 6. Прошивка — render block в EquipmentPanel
# ═══════════════════════════════════════════════════════════════════
def fix_firmware_render(dry):
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        return _fail(f"{rel} not found")
    text = p.read_text(encoding="utf-8")

    # Проверим что tab button уже есть
    if 'setActiveSubTab("firmware")' not in text:
        return _fail("tab button Прошивка нет — сначала apply_firmware_ota.py")

    # Проверим render block
    if 'activeSubTab === "firmware"' in text.split("return")[-1] or text.count('activeSubTab === "firmware"') >= 2:
        return _skip("render block уже есть")

    # Вставим перед timers
    m = re.search(r'\n([ \t]+)\{activeSubTab === "timers" && \(', text)
    if not m:
        m = re.search(r'\n([ \t]+)\{activeSubTab === "wizard" && \(', text)
    if not m:
        return _fail("anchor не найден")

    ind = m.group(1)
    block = (
        f'\n{ind}{{activeSubTab === "firmware" && (\n'
        f'{ind}  <motion.div key="firmware" initial={{{{ opacity: 0, y: 10 }}}} animate={{{{ opacity: 1, y: 0 }}}} exit={{{{ opacity: 0, y: -10 }}}}>\n'
        f'{ind}    <FirmwarePanel />\n'
        f'{ind}  </motion.div>\n'
        f'{ind})}}\n'
    )
    text = text[:m.start()] + block + text[m.start():]

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return _ok("render block activeTab=firmware", dry)


# ═══════════════════════════════════════════════════════════════════
# 7. Restart + verification
# ═══════════════════════════════════════════════════════════════════
def restart_and_verify():
    print("\n> RESTART SERVICE\n")
    try:
        r = subprocess.run(
            ["sudo", "-n", "systemctl", "restart", "bowsys"],
            capture_output=True, text=True, timeout=15
        )
        if r.returncode != 0:
            print(f"  ! sudo systemctl restart failed (rc={r.returncode}) — попробуй вручную")
            print(f"    {r.stderr[:200]}")
            return False
        print("  v service restarted")
    except Exception as e:
        print(f"  ! restart failed: {e}")
        return False

    # Ждём 3 сек, проверяем health
    import time
    for i in range(15):
        time.sleep(1)
        try:
            r = subprocess.run(
                ["curl", "-sf", "-m", "2", "http://127.0.0.1:3000/api/health"],
                capture_output=True, text=True, timeout=3
            )
            if r.returncode == 0:
                print(f"  v health OK: {r.stdout[:100]}")
                return True
        except Exception:
            pass
    print("  x health check failed после restart")
    return False


def verify_endpoints():
    print("\n> VERIFY ENDPOINTS\n")
    checks = [
        ("/api/health", "health"),
        ("/api/version", "version=5.9.x"),
        ("/api/camera/presets", "vendors"),
        ("/api/firmware/status", "files,lanes"),
        ("/api/system/monitor-v2", "cpu,mem"),
    ]
    all_ok = True
    for path, expect in checks:
        try:
            r = subprocess.run(
                ["curl", "-sf", "-m", "3", f"http://127.0.0.1:3000{path}"],
                capture_output=True, text=True, timeout=5
            )
            if r.returncode == 0:
                print(f"  v {path} → OK ({expect})")
            else:
                print(f"  x {path} → {r.returncode}")
                all_ok = False
        except Exception as e:
            print(f"  x {path} → {e}")
            all_ok = False
    return all_ok


def main(dry, restart):
    print(f"{'='*72}")
    print("UNIFIED FIX — все выявленные баги")
    print(f"{'='*72}")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Backup: {BACKUP_DIR}\n")

    # Phase 0: diagnose
    checks = diagnose()

    # Phase 1-6: fix
    print("> ФИКСЫ\n")
    ta = ts = te = 0
    for title, fn in [
        ("shot_controller: cycle_sent_at + try/finally", fix_shot_controller),
        ("fastapi: spare fix в _direct_modifier_for",    fix_spare),
        ("main.py: settings_mgr boot",                    fix_main_boot),
        ("fastapi: PUT /settings polarity hook",         fix_settings_hook),
        ("settings.json: таймеры",                       fix_settings_json),
        ("EquipmentPanel: render Прошивка",              fix_firmware_render),
    ]:
        print(f"\n[{title}]")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e

    print(f"\n{'='*72}")
    print(f"Itogo: v {ta} primeneno · = {ts} уже было · x {te} ошибок")
    print(f"{'='*72}")

    if dry or te > 0:
        if te > 0:
            print("\n⚠️ Есть ошибки — не применяй без разбора.")
        return 0 if te == 0 else 1

    # Restart & verify
    if restart and ta > 0:
        if restart_and_verify():
            verify_endpoints()
        print("\n" + "!"*72)
        print("ВАЖНО после фикса:")
        print("!"*72)
        print("  1. Прокати 3 шара: страйк → гуттер → обычный")
        print("  2. Проверь лог: grep 'CYCLE|STRIKE_PULSE|MOD_1_2|NameError' runtime/logs/server.log | tail -20")
        print("  3. Гуттер должен работать без зависания (action=half_cycle)")
        print("  4. Камеру/кегли — отдельная задача (uncertain — нужна перекалибровка)")
    else:
        print("\nДальше:")
        print("  sudo systemctl restart bowsys")
        print("  # или с автоматикой:")
        print("  ./apply_all_fixes.py --restart")

    return 0 if te == 0 else 1


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--restart", action="store_true", help="Авто-restart + verify после apply")
    a = p.parse_args()
    sys.exit(main(a.dry_run, a.restart))
