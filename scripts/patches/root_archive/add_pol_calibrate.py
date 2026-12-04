#!/usr/bin/env python3
"""v5.10.0: /polarity-calibrate endpoint."""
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

EP = '''
    # ═══════ v5.10.0: Polarity calibration ═══════
    @app.post("/api/debug/lanes/{lane_id}/polarity-calibrate")
    async def polarity_calibrate(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """Читает RAW GPIO с FBox и предлагает полярность.

        Логика:
        - raw=HIGH (1) → idle=HIGH → active=LOW → рекомендую polarity=LOW
        - raw=LOW (0)  → idle=LOW  → active=HIGH → рекомендую polarity=HIGH
        """
        import asyncio as _asyncio
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if not ip:
            raise HTTPException(404, "FBox IP not found")

        # Отправить GET_PINS
        udp_sender.get_pins(ip)
        await _asyncio.sleep(1.5)

        # Найти последний PINS в логе (или через WS)
        # Проще — читаем последний PINS из runtime/logs/server.log
        from pathlib import Path as _P
        log_path = _P("runtime/logs/server.log")
        if not log_path.exists():
            raise HTTPException(500, "no log file")

        raw = {}
        try:
            with open(log_path, "r", encoding="utf-8", errors="replace") as f:
                lines = f.readlines()[-200:]  # последние 200 строк
            for line in reversed(lines):
                if "PINS:" in line:
                    # Парсим PINS:bd1=1:bd2=0:...:raw_bd1=1:...
                    for pair in line.split("PINS:")[1].split(":"):
                        if "=" in pair:
                            k, v = pair.strip().split("=", 1)
                            raw[k.strip()] = v.strip()
                    break
        except Exception as e:
            raise HTTPException(500, f"parse error: {e}")

        if not raw:
            raise HTTPException(503, "no PINS response from FBox — check HB")
        if "raw_bd1" not in raw:
            raise HTTPException(501,
                "raw_bd1 not in PINS — нужна прошивка 6.5.1+. "
                f"Текущий PINS: {raw}")

        # Вычислить рекомендации
        rec = {}
        for key, raw_key in (("bd1", "raw_bd1"), ("bd2", "raw_bd2"),
                              ("fol", "raw_fol"), ("2nd", "raw_2nd")):
            if raw_key in raw:
                idle_level = "HIGH" if raw[raw_key] == "1" else "LOW"
                active_level = "low" if idle_level == "HIGH" else "high"
                rec[key] = {
                    "raw": int(raw[raw_key]),
                    "idle_level": idle_level,
                    "recommended_polarity": active_level,
                    "current_polarity": (settings_mgr.get()
                        .get("gameSettings", {}).get("sensorPolarity", {}).get(key, "?")),
                }

        # Предупреждения
        warnings = []
        for key, r in rec.items():
            if r["recommended_polarity"] != r["current_polarity"]:
                warnings.append(
                    f"{key.upper()}: recommended={r['recommended_polarity']} "
                    f"(idle={r['idle_level']}), current={r['current_polarity']}"
                )

        # Проверка что все в покое
        if all(r["raw"] == 1 for r in rec.values() if r["idle_level"] == "HIGH"):
            pass  # ok для high-idle датчиков
        elif all(r["raw"] == 0 for r in rec.values() if r["idle_level"] == "LOW"):
            pass  # ok для low-idle датчиков

        return {
            "ok": True,
            "lane_id": lane_id,
            "ip": ip,
            "raw_pins": raw,
            "recommendations": rec,
            "warnings": warnings,
            "note": "Убедитесь что на дорожке нет шара и рук перед калибровкой",
        }

    @app.post("/api/debug/lanes/{lane_id}/polarity-apply")
    async def polarity_apply(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """Применяет полярности (сохраняет в settings + SET_POLARITY на FBox)."""
        pol = payload.get("polarity")
        if not isinstance(pol, dict):
            raise HTTPException(400, "polarity dict required")
        for k in ("bd1", "bd2", "fol", "2nd"):
            if k in pol and pol[k] not in ("high", "low"):
                raise HTTPException(400, f"invalid {k}: {pol[k]}")
        cur = dict(settings_mgr.get().get("gameSettings", {}).get("sensorPolarity", {}) or {})
        cur.update({k: v for k, v in pol.items() if v in ("high", "low")})
        settings_mgr.update({"gameSettings": {"sensorPolarity": cur}})
        n = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr)
        logger.info("[POLARITY-CAL] applied: %s → %d device(s)", cur, n)
        return {"ok": True, "sensorPolarity": cur, "devices_updated": n}

'''

def fix(dry):
    rel = "server/api/fastapi_app.py"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "/polarity-calibrate" in text:
        print("  = endpoint уже есть")
        return 0, 1, 0

    anchor = '    @app.get("/api/version")\n'
    if anchor not in text:
        anchor = '    @app.get("/api/health")\n'
    if anchor not in text:
        print("  ! anchor не найден")
        return 0, 0, 1

    text = text.replace(anchor, EP + anchor, 1)

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v +/polarity-calibrate + /polarity-apply")
    return 1, 0, 0

def main(dry):
    print("v5.10.0: polarity calibration endpoints")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print(f"\nItogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    return 0 if e == 0 else 1

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
