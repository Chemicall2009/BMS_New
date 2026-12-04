#!/usr/bin/env python3
"""BoWSys v5.5.1 — гибридная логика (снимок до CYCLE) + замер латентности камеры."""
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
# 1. settings_manager.py — 4 настройки
# ═══════════════════════════════════════════════════════════════════════
def patch_settings(dry):
    rel = "server/modules/settings_manager.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "cameraLatencyMs" in text:
        return _skip("settings already have cameraLatencyMs")

    # Ищем блок "guardDownDelayMs": или "rakeReturnTimeoutSec": внутри DEFAULT_SETTINGS
    anchors = [
        '"guardDownDelayMs": 1300,',
        '"guardDownDelayMs": 1800,',
        '"rakeReturnTimeoutSec": 8,',
        '"rakeReturnTimeoutSec": 15,',
        '"rakeThreshold": 52,',
        '"rakeThreshold": 60,',
    ]
    found = None
    for a in anchors:
        if a in text:
            found = a
            break
    if not found:
        return _fail("guardDownDelayMs / rakeReturnTimeoutSec anchor not found")

    inject = (
        f'{found}\n'
        '        # v5.5.1: гибридная логика снимка\n'
        '        "hybridSnapshotEnabled": False,   # снимок ДО CYCLE, таймаут, fallback\n'
        '        "cameraLatencyMs": 0,             # известная латентность камеры (p95 из теста); 0 = авто\n'
        '        "cameraSnapshotTimeoutMs": 1500,  # таймаут снимка в гибридном режиме\n'
    )
    text = text.replace(found, inject, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("settings: +hybridSnapshotEnabled/cameraLatencyMs/cameraSnapshotTimeoutMs", dry)


# ═══════════════════════════════════════════════════════════════════════
# 2. fastapi_app.py — endpoint /api/camera/{lane}/latency-test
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
        """Замер латентности снимка камеры. Возвращает p50/p95/p99/max.
        Автосохраняет p95 в cameraLatencyMs (если payload.save != false).
        """
        count = int(payload.get("count", 20) or 20)
        count = max(3, min(100, count))
        do_save = bool(payload.get("save", True))
        results: list = []
        errors: list = []
        for i in range(count):
            t0 = time.time()
            try:
                pins = await asyncio.wait_for(
                    camera_client.get_standing_pins(lane_id),
                    timeout=8.0,
                )
                dt_ms = (time.time() - t0) * 1000.0
                if pins is None:
                    errors.append({"i": i, "reason": "None returned", "ms": round(dt_ms, 1)})
                else:
                    results.append(dt_ms)
            except asyncio.TimeoutError:
                errors.append({"i": i, "reason": "timeout >8s"})
            except Exception as e:
                errors.append({"i": i, "reason": str(e)[:100]})
        if not results:
            return {"ok": False, "errors": errors[:10], "count_requested": count}
        results.sort()
        n = len(results)
        def _pct(p): return results[min(n-1, int(n*p))]
        p50 = _pct(0.50)
        p95 = _pct(0.95)
        p99 = _pct(0.99)
        out = {
            "ok": True,
            "count_ok": n,
            "count_requested": count,
            "count_errors": len(errors),
            "min_ms": round(results[0], 1),
            "p50_ms": round(p50, 1),
            "p95_ms": round(p95, 1),
            "p99_ms": round(p99, 1),
            "max_ms": round(results[-1], 1),
            "errors": errors[:10],
        }
        if do_save:
            try:
                gs = dict(settings_mgr.get().get("gameSettings", {}))
                gs["cameraLatencyMs"] = int(round(p95))
                # Автоматически поднимаем таймаут снимка с запасом
                gs["cameraSnapshotTimeoutMs"] = max(int(gs.get("cameraSnapshotTimeoutMs", 1500)),
                                                    int(p95 * 1.5))
                settings_mgr.update({"gameSettings": gs})
                out["saved_cameraLatencyMs"] = gs["cameraLatencyMs"]
                out["saved_cameraSnapshotTimeoutMs"] = gs["cameraSnapshotTimeoutMs"]
                logger.info("[LATENCY] lane %d: p50=%.0f p95=%.0f p99=%.0f max=%.0f — saved p95=%d, timeout=%d",
                            lane_id, p50, p95, p99, results[-1],
                            gs["cameraLatencyMs"], gs["cameraSnapshotTimeoutMs"])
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
# 3. shot_controller.py — гибридная логика
# ═══════════════════════════════════════════════════════════════════════
def patch_shot_controller(dry):
    rel = "server/modules/shot_controller.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "_get_standing_pins_hybrid" in text:
        return _skip("shot_controller already has hybrid logic")

    # ── 3.1 Найти метод _handle_shot_now и его блок ──
    m_fn = re.search(r'(\n    async def _handle_shot_now\s*\([^)]*\)\s*:)', text)
    if not m_fn:
        return _fail("_handle_shot_now not found")
    fn_start = m_fn.start()
    fn_body_start = m_fn.end()
    # Найти конец метода: следующий "\n    async def " или "\n    def " на уровне класса
    nxt = re.search(r'\n    (async def |def )', text[fn_body_start:])
    fn_end = fn_body_start + (nxt.start() if nxt else len(text))
    body = text[fn_body_start:fn_end]

    # ── 3.2 Найти блок: self._send_cycle(...) ... await asyncio.sleep(...) ... get_standing_pins ──
    # Ищем _send_cycle (внутри _handle_shot_now есть и другие вызовы — берём первый до snapshot)
    snap_pos = body.find("get_standing_pins(lane_id)")
    if snap_pos == -1:
        return _fail("get_standing_pins(lane_id) not found in _handle_shot_now")
    cycle_before = body.rfind("_send_cycle(", 0, snap_pos)
    if cycle_before == -1:
        # Попробуем udp_sender.cycle напрямую
        cycle_before = body.rfind("self.udp_sender.cycle(", 0, snap_pos)
        if cycle_before == -1:
            return _fail("no _send_cycle/udp_sender.cycle before snapshot")
    # Найти начало строки с _send_cycle
    line_start = body.rfind("\n", 0, cycle_before) + 1
    # Найти конец строки со снапшотом
    snap_line_end = body.find("\n", snap_pos)
    if snap_line_end == -1:
        snap_line_end = len(body)

    old_block = body[line_start:snap_line_end]
    # Индекс отступов
    indent_m = re.search(r'^([ \t]+)', old_block)
    indent = indent_m.group(1) if indent_m else "        "

    # ── 3.3 Заменяем на вызов helper'а ──
    new_block = (
        f"{indent}# v5.5.1: гибридная логика — helper сам отправит CYCLE (после снимка или fallback)\n"
        f"{indent}standing_pins = await self._get_standing_pins_hybrid(lane_id, lane, fbox_ip)"
    )
    # Заменяем только этот диапазон
    body_new = body[:line_start] + new_block + body[snap_line_end:]
    text = text[:fn_body_start] + body_new + text[fn_end:]

    print(f"  v _handle_shot_now: старый блок ({len(old_block.splitlines())} строк) → helper")
    print(f"      было: {old_block.splitlines()[0].strip()[:60]} …")
    print(f"      стало: {new_block.splitlines()[0].strip()[:60]}")

    # ── 3.4 Добавить helper-метод сразу после _handle_shot_now ──
    # Пересчитываем позиции (текст изменился)
    m_fn2 = re.search(r'(\n    async def _handle_shot_now\s*\([^)]*\)\s*:)', text)
    fn2_start = m_fn2.start()
    fn2_body_start = m_fn2.end()
    nxt2 = re.search(r'\n    (async def |def )', text[fn2_body_start:])
    fn2_end = fn2_body_start + (nxt2.start() if nxt2 else len(text))

    helper = '''
    # ═══════════════════════════════════════════════════════════════════
    # v5.5.1: Гибридная детекция кегль
    # ═══════════════════════════════════════════════════════════════════
    async def _get_standing_pins_hybrid(self, lane_id: int, lane: dict, fbox_ip: str):
        """Гибридная логика снимка.

        hybridSnapshotEnabled=false (legacy):
            CYCLE уже отправлен вызывающим кодом (в _handle_shot_now или раньше).
            Здесь ждём guardDownDelayMs и снимаем — старое поведение.

        hybridSnapshotEnabled=true (v5.5.1):
            CYCLE ещё НЕ отправлен. Делаем снимок с таймаутом ДО CYCLE.
            - OK   → отправляем CYCLE, _cycle_sent_at=now
            - FAIL → отправляем CYCLE (fallback), возвращаем None (→ AWAIT_MANUAL)

        Возвращает: list[int] (стоящие кегли) | None (детекция не удалась).
        """
        import time as _t
        gs = self._get_gs() if hasattr(self, "_get_gs") else {}

        # 1. Симуляция (из FBox-debug) — override + CYCLE
        sim = lane.pop("_sim_override", None)
        if sim is not None:
            try:
                self._send_cycle(fbox_ip)
            except Exception:
                pass
            lane["_cycle_sent_at"] = _t.time()
            return sim.get("standing")

        # 2. Legacy (hybridSnapshotEnabled=false)
        if not bool(gs.get("hybridSnapshotEnabled", False)):
            try:
                delay = float(gs.get("guardDownDelayMs", 1300)) / 1000.0
                if delay > 0:
                    await asyncio.sleep(delay)
            except Exception:
                pass
            try:
                return await self.camera_client.get_standing_pins(lane_id)
            except Exception as e:
                logger.error("[LEGACY] snapshot failed: %s", e)
                return None

        # 3. Гибрид (hybridSnapshotEnabled=true)
        latency_ms = int(gs.get("cameraLatencyMs", 0) or 0)
        base_timeout = int(gs.get("cameraSnapshotTimeoutMs", 1500) or 1500)
        timeout_ms = max(base_timeout, int(latency_ms * 1.5)) if latency_ms > 0 else base_timeout
        timeout_s = max(0.3, timeout_ms / 1000.0)

        t0 = _t.time()
        standing_pins = None
        try:
            standing_pins = await asyncio.wait_for(
                self.camera_client.get_standing_pins(lane_id),
                timeout=timeout_s,
            )
            actual_ms = (_t.time() - t0) * 1000.0
            lane["_snapshot_latency_ms"] = actual_ms
            if latency_ms > 0 and actual_ms > latency_ms * 1.3:
                logger.warning("[HYBRID] snapshot slow: %.0fms > configured %dms*1.3",
                               actual_ms, latency_ms)
            else:
                logger.info("[HYBRID] snapshot %.0fms (timeout %.0fms)", actual_ms, timeout_ms)
        except asyncio.TimeoutError:
            logger.warning("[HYBRID] snapshot TIMEOUT %.0fms — fallback to AWAIT_MANUAL",
                           timeout_ms)
            standing_pins = None
        except Exception as e:
            logger.error("[HYBRID] snapshot exception: %s — fallback", e)
            standing_pins = None

        # 4. CYCLE после снимка (или fallback)
        try:
            self._send_cycle(fbox_ip)
        except Exception as e:
            logger.error("[HYBRID] CYCLE failed: %s", e)
        lane["_cycle_sent_at"] = _t.time()
        return standing_pins

'''
    text = text[:fn2_end] + helper + text[fn2_end:]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("shot_controller: hybrid + helper", dry)


# ═══════════════════════════════════════════════════════════════════════
# 4. FBoxMonitor.tsx — кнопка замера латентности
# ═══════════════════════════════════════════════════════════════════════
def patch_fbox_monitor(dry):
    rel = "src/modules/Debug/FBoxMonitor.tsx"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "latency-test" in text:
        return _skip("FBoxMonitor already has latency test")

    # 4.1 state
    if "latencyResult" not in text:
        text = text.replace(
            'const [simProgress, setSimProgress]',
            'const [latencyResult, setLatencyResult] = useState<any>(null);\n'
            '  const [latencyBusy, setLatencyBusy] = useState<boolean>(false);\n'
            '  const [simProgress, setSimProgress]',
            1)

    # 4.2 handler
    if "runLatencyTest" not in text:
        anchor = '  const pressRelay = async'
        handler = (
            '  const runLatencyTest = async (count: number = 20) => {\n'
            '    setLatencyBusy(true);\n'
            '    try {\n'
            '      const r = await fetch(`/api/camera/${laneId}/latency-test`, {\n'
            '        method: "POST",\n'
            '        headers: { "Content-Type": "application/json" },\n'
            '        body: JSON.stringify({ count, save: true }),\n'
            '      });\n'
            '      const j = await r.json();\n'
            '      setLatencyResult(j);\n'
            '      if (j?.ok) {\n'
            '        push("LAT", `p50=${j.p50_ms}ms p95=${j.p95_ms}ms p99=${j.p99_ms}ms max=${j.max_ms}ms`);\n'
            '        push("LAT", `saved cameraLatencyMs=${j.saved_cameraLatencyMs}, timeout=${j.saved_cameraSnapshotTimeoutMs}`);\n'
            '      } else {\n'
            '        push("LAT", `FAIL: ${JSON.stringify(j?.errors?.[0] || j)}`);\n'
            '      }\n'
            '    } catch (e: any) {\n'
            '      push("LAT", `ERR: ${e?.message || e}`);\n'
            '    } finally { setLatencyBusy(false); }\n'
            '  };\n\n'
            '  const pressRelay = async'
        )
        if anchor in text:
            text = text.replace(anchor, handler, 1)

    # 4.3 UI block — после "Сервис" секции (перед закрывающим </section>)
    anchor = '''          <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1">Сервис</h3>'''
    if anchor in text and "Замер латентности" not in text:
        ui = (
            '          <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1 mt-3">Камера</h3>\n'
            '          <div className="space-y-1.5 mb-3">\n'
            '            <div className="flex gap-1.5">\n'
            '              <button onClick={() => runLatencyTest(20)} disabled={latencyBusy}\n'
            '                      className="flex-1 py-1.5 rounded bg-cyan-600 text-white text-[10px] font-black uppercase disabled:opacity-40">\n'
            '                {latencyBusy ? "Замер..." : "Замер латентности (20×)"}\n'
            '              </button>\n'
            '              <button onClick={() => runLatencyTest(50)} disabled={latencyBusy}\n'
            '                      className="py-1.5 px-2 rounded bg-cyan-700 text-white text-[10px] font-black disabled:opacity-40">\n'
            '                50×\n'
            '              </button>\n'
            '            </div>\n'
            '            {latencyResult?.ok && (\n'
            '              <div className="text-[10px] font-mono bg-slate-50 rounded p-2 space-y-0.5">\n'
            '                <div>p50: <b>{latencyResult.p50_ms}ms</b> · p95: <b className="text-cyan-700">{latencyResult.p95_ms}ms</b> · p99: <b>{latencyResult.p99_ms}ms</b></div>\n'
            '                <div>min: {latencyResult.min_ms}ms · max: {latencyResult.max_ms}ms · err: {latencyResult.count_errors}</div>\n'
            '                {latencyResult.saved_cameraLatencyMs !== undefined && (\n'
            '                  <div className="text-emerald-700">→ сохранено: latency={latencyResult.saved_cameraLatencyMs}ms, timeout={latencyResult.saved_cameraSnapshotTimeoutMs}ms</div>\n'
            '                )}\n'
            '              </div>\n'
            '            )}\n'
            '          </div>\n'
            + anchor
        )
        text = text.replace(anchor, ui, 1)

    if not dry: _backup(rel); _w(rel, text)
    return _ok("FBoxMonitor: +кнопка замера латентности", dry)


# ═══════════════════════════════════════════════════════════════════════
# 5. EquipmentPanel.tsx — кнопка FBox Debug + поля TimersPanel
# ═══════════════════════════════════════════════════════════════════════
def patch_equipment_panel(dry):
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    applied = 0

    # 5.1 Кнопка "FBox Debug" в BCM-карточке (рядом с BCM заголовком)
    if "FBox Debug" not in text:
        # Ищем компонент renderBCMCard
        m = re.search(r'(const\s+renderBCMCard\s*=\s*\([^)]*\)\s*=>\s*\{|function\s+renderBCMCard\s*\()', text)
        if m:
            # Вставим кнопку в блок кнопок карточки — ищем anchor с кнопкой "Проверить" или "Ping"
            # Проще: найдём начало return-блока карточки
            card_start = text.find("<Card", m.end())
            if card_start != -1:
                # Ищем первый <div className="flex ... gap" после заголовка
                # Альтернатива: найти любой <button и вставить перед ним кнопку
                btn_anchor_m = re.search(r'<button[^>]*>\s*(Проверить|Ping|пинг|Тест)', text[m.end():m.end()+3000])
                if btn_anchor_m:
                    insert_pos = m.end() + btn_anchor_m.start()
                    btn = (
                        '<button onClick={() => window.open("/admin/fbox-debug", "_blank")}\n'
                        '                    className="px-2 py-1 rounded text-[10px] font-bold bg-blue-100 text-blue-700 hover:bg-blue-200"\n'
                        '                    title="Открыть FBox Monitor (live входы/реле/симуляция)">\n'
                        '              🔍 FBox Debug\n'
                        '            </button>\n'
                        '            '
                    )
                    text = text[:insert_pos] + btn + text[insert_pos:]
                    print(f"  {'~' if dry else 'v'} BCM card: +FBox Debug button (в карточке BCM)")
                    applied += 1
                else:
                    print(f"  ! BCM card: не найден anchor для кнопки (нет кнопки Проверить/Ping)")
        else:
            # Fallback: добавим в глобальную навигацию EquipmentPanel (сверху)
            nav_m = re.search(r'(<div[^>]*className="[^"]*header[^"]*"[^>]*>)', text)
            if nav_m:
                btn = (
                    '\n              <button onClick={() => window.open("/admin/fbox-debug", "_blank")}\n'
                    '                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">\n'
                    '                🔍 FBox Debug\n'
                    '              </button>'
                )
                text = text[:nav_m.end()] + btn + text[nav_m.end():]
                print(f"  {'~' if dry else 'v'} EquipmentPanel: +FBox Debug button (в шапке)")
                applied += 1
            else:
                print(f"  ! EquipmentPanel: не найден ни BCM card, ни header anchor")

    # 5.2 TimersPanel — поле cameraLatencyMs + cameraSnapshotTimeoutMs + hybrid checkbox
    if "hybridSnapshotEnabled" not in text:
        # Ищем секцию "Бросок / грабли" или "guardDownDelayMs" в TimersPanel
        # Поля TimersPanel используют компонент TimerNum или подобное
        # Найдём anchor: любой существующий таймер, например guardDownDelayMs
        anchors = [
            'guardDownDelayMs',
            'rakeReturnTimeoutSec',
            'foulConfirmWindowSec',
            'pwrIdleTimeoutSec',
        ]
        found_anchor = None
        for a in anchors:
            if a in text:
                found_anchor = a
                break
        if found_anchor:
            # Найдём позицию — последнее "label" перед найденным anchor'ом, чтобы вставить после
            # Проще: вставим перед "Фол" секцией или после "Бросок / грабли" — но не знаем точной структуры
            # Используем TimerNum / input-number — найдём шаблон
            # Ищем обёртку <div> с заголовком "Фол" или "PWR"
            for section_hint in ['Фол', 'PWR', 'Таймауты', 'Защитные FBox']:
                sm = re.search(rf'<h[2-4][^>]*>\s*[^<]*{section_hint}', text)
                if sm:
                    # Вставляем ПЕРЕД этой секцией (после предыдущей)
                    insert_pos = sm.start()
                    block = (
                        '{/* v5.5.1: гибридная логика снимка */}\n'
                        '          <div className="border-t pt-3 mt-3">\n'
                        '            <div className="text-xs font-bold text-slate-600 mb-2">📸 Гибридный режим камеры</div>\n'
                        '            <label className="flex items-center gap-2 text-xs mb-2">\n'
                        '              <input type="checkbox"\n'
                        '                     checked={!!settings?.gameSettings?.hybridSnapshotEnabled}\n'
                        '                     onChange={e => onUpdateSettings?.({ gameSettings: { ...settings?.gameSettings, hybridSnapshotEnabled: e.target.checked } })} />\n'
                        '              <span>Снимок ДО CYCLE (гибрид)</span>\n'
                        '            </label>\n'
                        '            <label className="flex items-center gap-2 text-xs mb-1">\n'
                        '              <span className="w-48">Латентность камеры (мс):</span>\n'
                        '              <input type="number" min={0} max={10000} step={50}\n'
                        '                     value={settings?.gameSettings?.cameraLatencyMs ?? 0}\n'
                        '                     onChange={e => onUpdateSettings?.({ gameSettings: { ...settings?.gameSettings, cameraLatencyMs: Number(e.target.value) } })}\n'
                        '                     className="w-24 px-2 py-1 border rounded text-xs" />\n'
                        '              <span className="text-slate-400 text-[10px]">0 = авто (из теста)</span>\n'
                        '            </label>\n'
                        '            <label className="flex items-center gap-2 text-xs">\n'
                        '              <span className="w-48">Таймаут снимка (мс):</span>\n'
                        '              <input type="number" min={300} max={8000} step={100}\n'
                        '                     value={settings?.gameSettings?.cameraSnapshotTimeoutMs ?? 1500}\n'
                        '                     onChange={e => onUpdateSettings?.({ gameSettings: { ...settings?.gameSettings, cameraSnapshotTimeoutMs: Number(e.target.value) } })}\n'
                        '                     className="w-24 px-2 py-1 border rounded text-xs" />\n'
                        '            </label>\n'
                        '            <button onClick={() => window.open("/admin/fbox-debug", "_blank")}\n'
                        '                    className="mt-2 px-2 py-1 rounded bg-cyan-100 text-cyan-700 text-[10px] font-bold">\n'
                        '              🔍 Замер латентности →\n'
                        '            </button>\n'
                        '          </div>\n'
                    )
                    text = text[:insert_pos] + block + text[insert_pos:]
                    print(f"  {'~' if dry else 'v'} TimersPanel: +hybrid checkbox + latency/timeout (перед '{section_hint}')")
                    applied += 1
                    break
            else:
                print(f"  ! TimersPanel: не найдена секция для вставки (Фол/PWR/...); поля вставлены не будут")
        else:
            print(f"  ! TimersPanel: нет anchor'ов (guardDownDelayMs и т.п.) — пропуск")

    if applied == 0:
        return _skip("EquipmentPanel already patched")
    if not dry: _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 6. version bump → 5.5.1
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
    print("BoWSys v5.5.1 — гибридная логика + latency test")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("settings_manager.py: +3 настройки",       patch_settings),
        ("fastapi: /latency-test",                   patch_latency_endpoint),
        ("shot_controller: hybrid логика",           patch_shot_controller),
        ("FBoxMonitor.tsx: latency test кнопка",     patch_fbox_monitor),
        ("EquipmentPanel.tsx: FBox Debug + Timers",  patch_equipment_panel),
        ("versions → 5.5.1",                         patch_versions),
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
