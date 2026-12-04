#!/usr/bin/env python3
"""BoWSys v5.5.1-v2 — гибридная логика (минимальная инвазия) + latency test."""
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
# 1. settings_manager.py — 3 настройки
# ═══════════════════════════════════════════════════════════════════════
def patch_settings(dry):
    rel = "server/modules/settings_manager.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "hybridSnapshotEnabled" in text:
        return _skip("settings already have hybridSnapshotEnabled")

    anchor = '        "guardDownDelayMs": 1800,\n'
    if anchor not in text:
        anchor = '        "guardDownDelayMs": 1300,\n'
    if anchor not in text:
        return _fail("guardDownDelayMs anchor not found")

    inject = (
        f'{anchor}'
        '        # v5.5.1: гибридная логика снимка\n'
        '        "hybridSnapshotEnabled": False,\n'
        '        "cameraLatencyMs": 0,\n'
        '        "cameraSnapshotTimeoutMs": 1500,\n'
    )
    text = text.replace(anchor, inject, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("settings: +hybridSnapshotEnabled/cameraLatencyMs/cameraSnapshotTimeoutMs", dry)


# ═══════════════════════════════════════════════════════════════════════
# 2. fastapi_app.py — /latency-test
# ═══════════════════════════════════════════════════════════════════════
def patch_latency_endpoint(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if "/latency-test" in text:
        return _skip("latency-test endpoint already present")

    anchor = '    @app.get("/api/version")\n'
    if anchor not in text:
        anchor = '    @app.get("/api/health")\n'
    if anchor not in text:
        return _fail("no /api/version or /api/health anchor")

    ep = '''
    # ═══════ BoWSys 5.5.1: Camera latency test ═══════
    @app.post("/api/camera/{lane_id}/latency-test")
    async def camera_latency_test(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        count = max(3, min(100, int(payload.get("count", 20) or 20)))
        do_save = bool(payload.get("save", True))
        results: list = []
        errors: list = []
        for i in range(count):
            t0 = time.time()
            try:
                pins = await asyncio.wait_for(camera_client.get_standing_pins(lane_id), timeout=8.0)
                dt_ms = (time.time() - t0) * 1000.0
                if pins is None:
                    errors.append({"i": i, "reason": "None", "ms": round(dt_ms, 1)})
                else:
                    results.append(dt_ms)
            except asyncio.TimeoutError:
                errors.append({"i": i, "reason": "timeout>8s"})
            except Exception as e:
                errors.append({"i": i, "reason": str(e)[:100]})
        if not results:
            return {"ok": False, "count_requested": count, "errors": errors[:10]}
        results.sort()
        n = len(results)
        def _p(p): return results[min(n-1, int(n*p))]
        p50, p95, p99 = _p(0.50), _p(0.95), _p(0.99)
        out = {"ok": True, "count_ok": n, "count_requested": count,
               "count_errors": len(errors),
               "min_ms": round(results[0],1), "p50_ms": round(p50,1),
               "p95_ms": round(p95,1), "p99_ms": round(p99,1),
               "max_ms": round(results[-1],1), "errors": errors[:10]}
        if do_save:
            try:
                gs = dict(settings_mgr.get().get("gameSettings", {}))
                gs["cameraLatencyMs"] = int(round(p95))
                gs["cameraSnapshotTimeoutMs"] = max(int(gs.get("cameraSnapshotTimeoutMs", 1500)), int(p95 * 1.5))
                settings_mgr.update({"gameSettings": gs})
                out["saved_cameraLatencyMs"] = gs["cameraLatencyMs"]
                out["saved_cameraSnapshotTimeoutMs"] = gs["cameraSnapshotTimeoutMs"]
                logger.info("[LATENCY] lane %d: p50=%.0f p95=%.0f p99=%.0f max=%.0f → saved latency=%d timeout=%d",
                            lane_id, p50, p95, p99, results[-1], gs["cameraLatencyMs"], gs["cameraSnapshotTimeoutMs"])
            except Exception as e:
                out["save_error"] = str(e)
        return out

'''
    text = text.replace(anchor, ep + anchor, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("fastapi: +/api/camera/{lane}/latency-test", dry)


# ═══════════════════════════════════════════════════════════════════════
# 3. shot_controller.py — МИНИМАЛЬНЫЕ вставки (без замены большого блока)
# ═══════════════════════════════════════════════════════════════════════
def patch_shot_controller(dry):
    rel = "server/modules/shot_controller.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    applied = 0

    # 3.1 Проверим что старый (сломанный) helper НЕ вставлен
    if "_get_standing_pins_hybrid" in text:
        return _fail("обнаружен старый helper из v5.5.1-v1 — примени apply_v551_hybrid.py --revert")

    # 3.2 ВСТАВКА пре-снимка перед `if early:`
    old_pre = (
        "        if not early:\n"
        "            self._cancel_early_guard(lane_id)\n"
        "        if early:\n"
    )
    new_pre = (
        "        if not early:\n"
        "            self._cancel_early_guard(lane_id)\n"
        "\n"
        "        # ═══ v5.5.1 HYBRID: пре-снимок ДО CYCLE ═══\n"
        "        _hybrid_pre_snapshot = None\n"
        "        _hybrid_pre_error = None\n"
        "        _hybrid_enabled = bool(_gs.get(\"hybridSnapshotEnabled\", False))\n"
        "        _sim_override_pre = lane.get(\"_sim_override\")\n"
        "        _hybrid_can = (_hybrid_enabled and fbox_ip and not early\n"
        "                       and guard_cmd != \"NONE\" and self._rake_control_enabled()\n"
        "                       and _sim_override_pre is None)\n"
        "        if _hybrid_can:\n"
        "            _lat_ms = int(_gs.get(\"cameraLatencyMs\", 0) or 0)\n"
        "            _to_ms = int(_gs.get(\"cameraSnapshotTimeoutMs\", 1500) or 1500)\n"
        "            if _lat_ms > 0:\n"
        "                _to_ms = max(_to_ms, int(_lat_ms * 1.5))\n"
        "            _t0h = time.time()\n"
        "            try:\n"
        "                _hybrid_pre_snapshot = await asyncio.wait_for(\n"
        "                    self.camera_client.get_standing_pins(lane_id),\n"
        "                    timeout=max(0.3, _to_ms / 1000.0))\n"
        "                lane[\"_snapshot_latency_ms\"] = (time.time() - _t0h) * 1000\n"
        "                logger.info(\"[HYBRID] pre-snapshot OK %.0fms (timeout %dms) standing=%s\",\n"
        "                            lane[\"_snapshot_latency_ms\"], _to_ms, _hybrid_pre_snapshot)\n"
        "            except asyncio.TimeoutError:\n"
        "                _hybrid_pre_error = \"timeout\"\n"
        "                logger.warning(\"[HYBRID] pre-snapshot TIMEOUT %dms — fallback to legacy\", _to_ms)\n"
        "            except Exception as _e:\n"
        "                _hybrid_pre_error = str(_e)\n"
        "                logger.error(\"[HYBRID] pre-snapshot error: %s — fallback to legacy\", _e)\n"
        "\n"
        "        if early:\n"
    )
    if old_pre not in text:
        return _fail("anchor 'if not early: ... if early:' не найден")
    if "_hybrid_pre_snapshot = None" in text:
        print(f"  = pre-snapshot block уже вставлен")
    else:
        text = text.replace(old_pre, new_pre, 1)
        print(f"  v +pre-snapshot block (перед if early)")
        applied += 1

    # 3.3 Заменить guard_sent-логику: добавить _cycle_sent_at
    old_cyc = (
        "            guard_sent = True\n"
        "            logger.info(\"Lane %d: guard down sent (%s), wait %d ms before snapshot\",\n"
        "                        lane_id, guard_cmd, guard_delay_ms)\n"
    )
    new_cyc = (
        "            guard_sent = True\n"
        "            lane[\"_cycle_sent_at\"] = time.time()  # v5.5.1\n"
        "            logger.info(\"Lane %d: guard down sent (%s), wait %d ms before snapshot\",\n"
        "                        lane_id, guard_cmd, guard_delay_ms)\n"
    )
    if old_cyc in text:
        text = text.replace(old_cyc, new_cyc, 1)
        print(f"  v +lane[_cycle_sent_at] после _send_cycle")
        applied += 1
    else:
        print(f"  ! guard_sent anchor не найден (проверь вручную)")

    # 3.4 Sleep — пропустить при hybrid OK
    old_sleep = (
        "        if guard_delay_ms > 0:\n"
        "            await asyncio.sleep(guard_delay_ms / 1000.0)\n"
    )
    new_sleep = (
        "        if guard_delay_ms > 0 and _hybrid_pre_snapshot is None:\n"
        "            await asyncio.sleep(guard_delay_ms / 1000.0)\n"
    )
    cnt = text.count(old_sleep)
    if cnt == 1:
        text = text.replace(old_sleep, new_sleep, 1)
        print(f"  v sleep: skip при hybrid OK")
        applied += 1
    else:
        print(f"  ! sleep anchor встречается {cnt} раз (ожидалось 1) — проверь вручную")

    # 3.5 Блок snapshot — добавить hybrid первым
    old_snap = (
        "        camera_cfg = self.config.get(\"camera\", {})\n"
        "        lane[\"_last_snapshot_at\"] = time.time()\n"
        "        _sim_override = lane.pop(\"_sim_override\", None)\n"
        "        if _sim_override is not None:\n"
        "            standing_pins = _sim_override.get(\"standing\")\n"
        "            logger.info(\"[SIM] using override standing=%s\", standing_pins)\n"
        "        elif camera_cfg.get(\"mock_showcase\", False):\n"
        "            key = (lane.get(\"current_frame\", 1), ball_in_frame_before)\n"
        "            standing_pins = _SHOWCASE_MATCH.get(key, [])\n"
        "        else:\n"
        "            standing_pins = await self.camera_client.get_standing_pins(lane_id)\n"
    )
    new_snap = (
        "        camera_cfg = self.config.get(\"camera\", {})\n"
        "        lane[\"_last_snapshot_at\"] = time.time()\n"
        "        _sim_override = lane.pop(\"_sim_override\", None)\n"
        "        # v5.5.1: выбор источника (hybrid pre-snapshot → sim → mock → live)\n"
        "        if _hybrid_pre_snapshot is not None:\n"
        "            standing_pins = _hybrid_pre_snapshot\n"
        "            logger.info(\"[HYBRID] using pre-snapshot standing=%s\", standing_pins)\n"
        "        elif _sim_override is not None:\n"
        "            standing_pins = _sim_override.get(\"standing\")\n"
        "            logger.info(\"[SIM] using override standing=%s\", standing_pins)\n"
        "        elif camera_cfg.get(\"mock_showcase\", False):\n"
        "            key = (lane.get(\"current_frame\", 1), ball_in_frame_before)\n"
        "            standing_pins = _SHOWCASE_MATCH.get(key, [])\n"
        "        else:\n"
        "            standing_pins = await self.camera_client.get_standing_pins(lane_id)\n"
    )
    if old_snap in text:
        text = text.replace(old_snap, new_snap, 1)
        print(f"  v snapshot: +hybrid first-priority")
        applied += 1
    else:
        print(f"  ! snapshot anchor не найден")

    if applied == 0:
        return _fail("ни одна вставка не применилась")
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok(f"shot_controller: {applied} вставок (minimal)", dry)


# ═══════════════════════════════════════════════════════════════════════
# 4. FBoxMonitor.tsx — кнопка latency + lane из URL
# ═══════════════════════════════════════════════════════════════════════
def patch_fbox_monitor(dry):
    rel = "src/modules/Debug/FBoxMonitor.tsx"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    applied = 0

    # 4.1 lane из URL
    old = 'const [laneId, setLaneId] = useState<number>(1);'
    new = (
        'const [laneId, setLaneId] = useState<number>(() => {\n'
        '    try {\n'
        '      const n = Number(new URLSearchParams(location.search).get("lane") || "1");\n'
        '      return (n >= 1 && n <= 8) ? n : 1;\n'
        '    } catch { return 1; }\n'
        '  });'
    )
    if old in text and "URLSearchParams" not in text:
        text = text.replace(old, new, 1)
        print(f"  {'~' if dry else 'v'} FBoxMonitor: lane из URL")
        applied += 1

    # 4.2 state + handler + UI
    if "latency-test" not in text:
        # state
        if "latencyResult" not in text:
            text = text.replace(
                'const [simProgress, setSimProgress]',
                'const [latencyResult, setLatencyResult] = useState<any>(null);\n'
                '  const [latencyBusy, setLatencyBusy] = useState<boolean>(false);\n'
                '  const [simProgress, setSimProgress]',
                1)

        # handler
        anchor = '  const pressRelay = async'
        handler = (
            '  const runLatencyTest = async (count: number = 20) => {\n'
            '    setLatencyBusy(true);\n'
            '    try {\n'
            '      const r = await fetch(`/api/camera/${laneId}/latency-test`, {\n'
            '        method: "POST", headers: { "Content-Type": "application/json" },\n'
            '        body: JSON.stringify({ count, save: true }),\n'
            '      });\n'
            '      const j = await r.json();\n'
            '      setLatencyResult(j);\n'
            '      if (j?.ok) {\n'
            '        push("LAT", `p50=${j.p50_ms}ms p95=${j.p95_ms}ms p99=${j.p99_ms}ms max=${j.max_ms}ms`);\n'
            '        push("LAT", `saved latency=${j.saved_cameraLatencyMs}ms, timeout=${j.saved_cameraSnapshotTimeoutMs}ms`);\n'
            '      } else {\n'
            '        push("LAT", `FAIL: ${JSON.stringify(j?.errors?.[0] || j)}`);\n'
            '      }\n'
            '    } catch (e: any) { push("LAT", `ERR: ${e?.message || e}`); }\n'
            '    finally { setLatencyBusy(false); }\n'
            '  };\n\n'
            '  const pressRelay = async'
        )
        if anchor in text:
            text = text.replace(anchor, handler, 1)

        # UI после "Сервис"
        anchor2 = '          <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1">Сервис</h3>'
        if anchor2 in text:
            ui = (
                '          <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1 mt-3">Камера</h3>\n'
                '          <div className="space-y-1.5 mb-3">\n'
                '            <div className="flex gap-1.5">\n'
                '              <button onClick={() => runLatencyTest(20)} disabled={latencyBusy}\n'
                '                      className="flex-1 py-1.5 rounded bg-cyan-600 text-white text-[10px] font-black uppercase disabled:opacity-40">\n'
                '                {latencyBusy ? "Замер..." : "Замер латентности (20×)"}\n'
                '              </button>\n'
                '              <button onClick={() => runLatencyTest(50)} disabled={latencyBusy}\n'
                '                      className="py-1.5 px-2 rounded bg-cyan-700 text-white text-[10px] font-black disabled:opacity-40">50×</button>\n'
                '            </div>\n'
                '            {latencyResult?.ok && (\n'
                '              <div className="text-[10px] font-mono bg-slate-50 rounded p-2 space-y-0.5">\n'
                '                <div>p50: <b>{latencyResult.p50_ms}ms</b> · p95: <b className="text-cyan-700">{latencyResult.p95_ms}ms</b> · p99: <b>{latencyResult.p99_ms}ms</b></div>\n'
                '                <div>min: {latencyResult.min_ms}ms · max: {latencyResult.max_ms}ms · err: {latencyResult.count_errors}</div>\n'
                '                {latencyResult.saved_cameraLatencyMs !== undefined && (\n'
                '                  <div className="text-emerald-700">→ saved: latency={latencyResult.saved_cameraLatencyMs}ms, timeout={latencyResult.saved_cameraSnapshotTimeoutMs}ms</div>\n'
                '                )}\n'
                '              </div>\n'
                '            )}\n'
                '          </div>\n'
                + anchor2
            )
            text = text.replace(anchor2, ui, 1)
            print(f"  {'~' if dry else 'v'} FBoxMonitor: +latency test UI")
            applied += 1

    if applied == 0:
        return _skip("FBoxMonitor already patched")
    if not dry: _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 5. EquipmentPanel.tsx — кнопка в BCM card + TimersPanel
# ═══════════════════════════════════════════════════════════════════════
def patch_equipment_panel(dry):
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    applied = 0

    # 5.1 Кнопка в BCM card — anchor `{renderStatusBadge(bcm.status)}` перед `<div className="space-y-3 mb-4">`
    old_card = (
        "        {renderStatusBadge(bcm.status)}\n"
        "      </div>\n"
        "\n"
        "      <div className=\"space-y-3 mb-4\">\n"
    )
    new_card = (
        "        <div className=\"flex items-center gap-1.5\">\n"
        "          {renderStatusBadge(bcm.status)}\n"
        "          <button onClick={() => window.open(`/admin/fbox-debug?lane=${bcm.laneId}`, \"_blank\")}\n"
        "                  title=\"FBox Monitor: live входы/реле/симуляция/латентность\"\n"
        "                  className=\"p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors\">\n"
        "            <MaterialIcon name=\"monitor_heart\" className=\"text-[18px]\" />\n"
        "          </button>\n"
        "        </div>\n"
        "      </div>\n"
        "\n"
        "      <div className=\"space-y-3 mb-4\">\n"
    )
    if old_card in text and "fbox-debug" not in text:
        text = text.replace(old_card, new_card, 1)
        print(f"  {'~' if dry else 'v'} BCM card: +FBox Debug кнопка (рядом с badge)")
        applied += 1
    elif "fbox-debug" in text:
        print(f"  = BCM card уже имеет fbox-debug")
    else:
        print(f"  ! BCM card anchor не найден")

    # 5.2 TimersPanel — блок hybrid
    if "hybridSnapshotEnabled" not in text:
        # anchor — секция "Фол" в TimersPanel
        m = re.search(r'<h[2-4][^>]*>\s*(?:<[^>]*>)?[^<]*Фол', text)
        if not m:
            print(f"  ! TimersPanel: anchor 'Фол' не найден")
        else:
            insert_pos = m.start()
            block = (
                '{/* v5.5.1: гибридная логика снимка */}\n'
                '          <div className="border-t pt-3 mt-3">\n'
                '            <div className="text-xs font-bold text-slate-600 mb-2">📸 Гибридный режим камеры</div>\n'
                '            <label className="flex items-center gap-2 text-xs mb-2 cursor-pointer">\n'
                '              <input type="checkbox"\n'
                '                     checked={!!(settings?.gameSettings?.hybridSnapshotEnabled)}\n'
                '                     onChange={e => onUpdateSettings?.({ gameSettings: { ...(settings?.gameSettings||{}), hybridSnapshotEnabled: e.target.checked } })} />\n'
                '              <span>Снимок ДО CYCLE (гибрид)</span>\n'
                '            </label>\n'
                '            <label className="flex items-center gap-2 text-xs mb-1">\n'
                '              <span className="w-48">Латентность камеры (мс):</span>\n'
                '              <input type="number" min={0} max={10000} step={50}\n'
                '                     value={Number(settings?.gameSettings?.cameraLatencyMs ?? 0)}\n'
                '                     onChange={e => onUpdateSettings?.({ gameSettings: { ...(settings?.gameSettings||{}), cameraLatencyMs: Number(e.target.value) } })}\n'
                '                     className="w-24 px-2 py-1 border rounded text-xs" />\n'
                '              <span className="text-slate-400 text-[10px]">0 = авто</span>\n'
                '            </label>\n'
                '            <label className="flex items-center gap-2 text-xs">\n'
                '              <span className="w-48">Таймаут снимка (мс):</span>\n'
                '              <input type="number" min={300} max={8000} step={100}\n'
                '                     value={Number(settings?.gameSettings?.cameraSnapshotTimeoutMs ?? 1500)}\n'
                '                     onChange={e => onUpdateSettings?.({ gameSettings: { ...(settings?.gameSettings||{}), cameraSnapshotTimeoutMs: Number(e.target.value) } })}\n'
                '                     className="w-24 px-2 py-1 border rounded text-xs" />\n'
                '            </label>\n'
                '          </div>\n'
            )
            text = text[:insert_pos] + block + text[insert_pos:]
            print(f"  {'~' if dry else 'v'} TimersPanel: +hybrid block (перед 'Фол')")
            applied += 1
    else:
        print(f"  = TimersPanel уже имеет hybrid блок")

    if applied == 0:
        return _skip("EquipmentPanel already patched")
    if not dry: _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 6. versions → 5.5.1
# ═══════════════════════════════════════════════════════════════════════
def patch_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.5.1"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.5.1"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.5.1'),
    ]:
        if not (ROOT / rel).is_file(): continue
        t = _r(rel)
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry: _backup(rel); _w(rel, new)
            print(f"  {'~' if dry else 'v'} {rel} → 5.5.1")
            applied += 1
    return (1 if applied else 0), 0, 0


def cmd_apply(dry):
    print("BoWSys v5.5.1-v2 — гибрид (minimal) + latency test")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)

    ta = ts = te = 0
    for title, fn in [
        ("settings_manager.py",               patch_settings),
        ("fastapi: /latency-test",            patch_latency_endpoint),
        ("shot_controller: hybrid minimal",   patch_shot_controller),
        ("FBoxMonitor.tsx",                   patch_fbox_monitor),
        ("EquipmentPanel.tsx",                patch_equipment_panel),
        ("versions → 5.5.1",                  patch_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        import subprocess
        for f in ["server/modules/settings_manager.py", "server/api/fastapi_app.py",
                  "server/modules/shot_controller.py"]:
            if (ROOT / f).is_file():
                r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{f}').read())"],
                                  cwd=str(ROOT), capture_output=True, text=True)
                print(f"  {'v' if r.returncode == 0 else 'x'} {f}: syntax")
                if r.returncode != 0: print(f"    {r.stderr[:300]}")
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  Сбросить SW в браузере (DevTools → Unregister + Clear site data)")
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
