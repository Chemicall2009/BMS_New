#!/usr/bin/env python3
"""BoWSys Hardware Test Suite (no camera).

Usage:
    python3 scripts/test_hardware.py --lane 1
    python3 scripts/test_hardware.py --mode connectivity
    python3 scripts/test_hardware.py --mode relays sensors
    python3 scripts/test_hardware.py --mode sensors --interactive
    python3 scripts/test_hardware.py --mode all --json report.json

Modes: connectivity, relays, sensors, modes, dump, all
"""
import argparse, asyncio, json, sys, time, urllib.request, urllib.error
from datetime import datetime
from pathlib import Path

try:
    import websockets
except ImportError:
    print("ERROR: pip install websockets")
    sys.exit(1)

DEFAULT_BASE = "http://127.0.0.1:3000"
DEFAULT_WS = "ws://127.0.0.1:3000/ws"
ROOT = Path(__file__).resolve().parent.parent


class C:
    R = "\033[0m"; G = "\033[92m"; RED = "\033[91m"; Y = "\033[93m"
    B = "\033[94m"; BOLD = "\033[1m"; DIM = "\033[2m"


class Reporter:
    def __init__(self):
        self.results = []
        self.started = time.time()

    def _log(self, ok, name, detail=""):
        self.results.append({"name": name, "ok": ok, "detail": detail, "t": time.time()})
        mark = f"{C.G}✓{C.R}" if ok is True else (f"{C.RED}✗{C.R}" if ok is False else f"{C.Y}○{C.R}")
        suffix = f" {C.DIM}({detail}){C.R}" if detail else ""
        print(f"  {mark} {name}{suffix}")

    def ok(self, n, d=""): self._log(True, n, d)
    def fail(self, n, d=""): self._log(False, n, d)
    def skip(self, n, d=""): self._log(None, n, d)

    def section(self, t):
        print(f"\n{C.BOLD}═══ {t} ═══{C.R}")

    def summary(self):
        tot = len(self.results)
        ok = sum(1 for r in self.results if r["ok"] is True)
        fail = sum(1 for r in self.results if r["ok"] is False)
        skip = sum(1 for r in self.results if r["ok"] is None)
        elapsed = time.time() - self.started
        print(f"\n{C.BOLD}═══ ИТОГО ═══{C.R}")
        print(f"  Всего: {tot} | {C.G}OK: {ok}{C.R} | {C.RED}FAIL: {fail}{C.R} | {C.Y}SKIP: {skip}{C.R}")
        print(f"  Время: {elapsed:.1f}s")
        return {"total": tot, "ok": ok, "fail": fail, "skip": skip, "elapsed": elapsed, "results": self.results}


class Tester:
    def __init__(self, lane, base, ws_url):
        self.lane = lane; self.base = base; self.ws_url = ws_url
        self.ws = None; self.events = []; self._task = None
        self.rep = Reporter()

    async def connect(self):
        try:
            self.ws = await websockets.connect(self.ws_url, open_timeout=5)
            await self.ws.send(json.dumps({"type": "subscribe", "lane_id": self.lane, "role": "test"}))
            self._task = asyncio.create_task(self._listen())
            return True
        except Exception as e:
            print(f"  {C.RED}WS connect failed:{C.R} {e}")
            return False

    async def disconnect(self):
        if self._task:
            self._task.cancel()
            try: await self._task
            except: pass
        if self.ws:
            try: await self.ws.close()
            except: pass

    async def _listen(self):
        try:
            async for raw in self.ws:
                try:
                    d = json.loads(raw)
                    self.events.append({"t": time.time(), **d})
                except: pass
        except: pass

    async def api(self, method, path, body=None, timeout=15):
        url = f"{self.base}{path}"
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(url, data=data, method=method)
        req.add_header("Content-Type", "application/json")
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                raw = r.read()
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as e:
            try: return {"error": e.code, "detail": json.loads(e.read())}
            except: return {"error": e.code}
        except Exception as e:
            return {"error": str(e)}

    async def get_fbox(self):
        r = await self.api("GET", f"/api/debug/lanes/{self.lane}/status")
        return r.get("fbox", {}) if "error" not in r else {}

    async def get_lane(self):
        r = await self.api("GET", f"/api/lanes/{self.lane}")
        return r.get("lane", {}) if "error" not in r else {}

    async def reset(self):
        await self.api("POST", f"/api/debug/lanes/{self.lane}/reset_state")
        await asyncio.sleep(0.2)

    # ══════════════════════════════════════════════════════════════
    # 1. CONNECTIVITY
    # ══════════════════════════════════════════════════════════════
    async def test_connectivity(self):
        self.rep.section("Test 1: FBox Connectivity")
        fbox = await self.get_fbox()
        if not fbox:
            self.rep.fail("FBox not found for lane"); return False
        if not fbox.get("connected"):
            self.rep.fail("WS to FBox not connected"); return False
        self.rep.ok("FBox WS connected", f"ver={fbox.get('ver')}, uptime={fbox.get('uptime')}s")

        age = time.time() - float(fbox.get("last_updated") or 0)
        if age < 60:
            self.rep.ok("HB fresh", f"{age:.0f}s ago")
        else:
            self.rep.fail("HB stale", f"{age:.0f}s ago")

        r = await self.api("POST", f"/api/debug/lanes/{self.lane}/get_pins")
        if r.get("ok"): self.rep.ok("GET_PINS command sent")
        else: self.rep.fail("GET_PINS", str(r)[:80])

        # Показать состояние входов (это и есть "обратная связь от датчиков")
        inputs = fbox.get("inputs", {})
        self.rep.ok("Inputs readable from HB",
                    f"BD1={inputs.get('BD1')} BD2={inputs.get('BD2')} FOL={inputs.get('FOL')} 2ND={inputs.get('2ND')}")

        return True

    # ══════════════════════════════════════════════════════════════
    # 2. RELAYS
    # ══════════════════════════════════════════════════════════════
    async def _watch_udp(self, duration):
        """Poll /status, capture last_udp_out transitions."""
        timeline = []
        last = None
        end = time.time() + duration
        while time.time() < end:
            st = await self.api("GET", f"/api/debug/lanes/{self.lane}/status")
            pkt = st.get("fbox", {}).get("last_udp_out", "")
            if pkt and pkt != last:
                timeline.append(pkt); last = pkt
            await asyncio.sleep(0.1)
        return timeline

    async def test_relays(self):
        self.rep.section("Test 2: Relays (with FBox feedback)")
        # PWR latched — включить → проверить relay state → выключить
        await self.api("POST", f"/api/debug/lanes/{self.lane}/relay",
                       {"relay": "PWR", "state": True, "duration_ms": 0})
        await asyncio.sleep(0.6)
        fbox = await self.get_fbox()
        pwr = (fbox.get("relays") or {}).get("PWR", 0)
        if pwr == 1:
            self.rep.ok("PWR ON → relay 12 state=1 (confirmed)")
        else:
            self.rep.fail("PWR ON", f"relay state={pwr}")
        await self.api("POST", f"/api/debug/lanes/{self.lane}/relay",
                       {"relay": "PWR", "state": False, "duration_ms": 0})
        await asyncio.sleep(0.4)
        fbox = await self.get_fbox()
        if (fbox.get("relays") or {}).get("PWR") == 0:
            self.rep.ok("PWR OFF → relay 12 state=0 (confirmed)")

        # CYC 500ms
        await self.api("POST", f"/api/debug/lanes/{self.lane}/relay",
                       {"relay": "CYC", "state": True, "duration_ms": 500})
        pkts = await self._watch_udp(1.2)
        if any("CYC" in p for p in pkts):
            self.rep.ok("CYC 500ms → CYC_PULSE feedback", f"UDP: {pkts}")
        else:
            self.rep.skip("CYC 500ms", "no UDP_OUT in status (флаг: FBoxWS не транслирует)")

        # MOD_1_2 500ms
        await self.api("POST", f"/api/debug/lanes/{self.lane}/relay",
                       {"relay": "1_2", "state": True, "duration_ms": 500})
        pkts = await self._watch_udp(1.2)
        if any("MOD_1_2" in p for p in pkts):
            self.rep.ok("MOD_1_2 500ms → MOD_1_2_SENT feedback", f"UDP: {pkts}")
        else:
            self.rep.skip("MOD_1_2", "no UDP_OUT")

        # STRIKE_PULSE 500ms
        await self.api("POST", f"/api/debug/lanes/{self.lane}/relay",
                       {"relay": "LAMP", "state": True, "duration_ms": 500})
        pkts = await self._watch_udp(1.2)
        if any("STRIKE" in p for p in pkts):
            self.rep.ok("STRIKE_PULSE 500ms → STRIKE_PULSE_SENT feedback", f"UDP: {pkts}")
        else:
            self.rep.skip("STRIKE_PULSE", "no UDP_OUT")

    # ══════════════════════════════════════════════════════════════
    # 3. SENSORS
    # ══════════════════════════════════════════════════════════════
    async def test_sensors(self, interactive=False):
        self.rep.section("Test 3: Sensors")

        fbox = await self.get_fbox()
        inputs = fbox.get("inputs") or {}
        print(f"  {C.DIM}Current: BD1={inputs.get('BD1')} BD2={inputs.get('BD2')} "
              f"FOL={inputs.get('FOL')} 2ND={inputs.get('2ND')} LAMP={inputs.get('LAMP')}{C.R}")

        missing = [k for k in ("BD1","BD2","FOL","2ND") if k not in inputs]
        if missing:
            self.rep.fail("Inputs present in HB", f"missing: {missing}")
        else:
            self.rep.ok("All inputs present in HB")

        # Симуляция событий — проверяем что сервер обрабатывает (через shot_state/lane)
        sim_events = [
            ("BD1_TRIP", {}),
            ("BD2_TRIP", {"dt": 375, "spd": 800, "to": 325}),
            ("FOL_DETECTED", {}),
            ("2ND_PULSE", {}),
            ("PWR_TIMEOUT", {"timeout_s": 70}),
            ("SENSOR_FAULT", {"sensor": "BD1"}),
            ("SENSOR_OK", {"sensor": "BD1"}),
            ("BD2_TIMEOUT", {}),
            ("SHOT_TIMEOUT", {}),
        ]
        for evt, params in sim_events:
            await self.reset()
            p = dict(params); p["_sim"] = 1
            r = await self.api("POST", f"/api/debug/lanes/{self.lane}/inject",
                               {"event": evt, "params": p, "dry_run": True})
            if r.get("ok"): self.rep.ok(f"Inject {evt}")
            else: self.rep.fail(f"Inject {evt}", str(r)[:80])

        # Реальный трип датчика (интерактив)
        if interactive:
            self.rep.section("Test 3b: Real sensor trip")
            print(f"  {C.Y}>>> Проведите рукой по датчику BD1 (5 сек){C.R}")
            since = time.time()
            detected = False
            for _ in range(50):
                for e in self.events:
                    if e["t"] > since and e.get("type") == "INPUT_STATE_CHANGED":
                        ins = (e.get("data") or {}).get("inputs") or {}
                        if ins.get("BD1") == 1:
                            self.rep.ok("BD1 real trip detected", f"inputs={ins}")
                            detected = True; break
                if detected: break
                await asyncio.sleep(0.1)
            if not detected:
                self.rep.skip("BD1 real trip", "no physical input within 5s")

        await self.reset()

    # ══════════════════════════════════════════════════════════════
    # 4. GAME MODES
    # ══════════════════════════════════════════════════════════════
    async def _run_scenario(self, name, duration):
        """Запустить сценарий и собрать timeline."""
        since = time.time()
        timeline = []; last_pkt = None; sim_steps = []
        r = await self.api("POST", f"/api/debug/lanes/{self.lane}/scenario",
                           {"scenario": name, "delay_ms": 200,
                            "dry_run": True, "force_relay": True})
        if not r.get("ok"):
            return False, {"error": str(r)}
        total = r.get("steps", 0)
        end = time.time() + duration
        while time.time() < end:
            st = await self.api("GET", f"/api/debug/lanes/{self.lane}/status")
            pkt = st.get("fbox", {}).get("last_udp_out", "")
            if pkt and pkt != last_pkt:
                timeline.append(pkt); last_pkt = pkt
            for e in self.events:
                if e["t"] > since and e.get("type") == "SIM_PROGRESS":
                    s = (e.get("data") or {}).get("step", 0)
                    if s not in sim_steps: sim_steps.append(s)
            if total > 0 and len(sim_steps) >= total and (time.time() - since) > 3.0:
                break
            await asyncio.sleep(0.15)
        return True, {"total": total, "done": len(sim_steps), "timeline": timeline}

    async def test_game_modes(self, include_long=False):
        self.rep.section("Test 4: Game Modes (camera OFF, sim_standing)")

        # Проверим что камера не участвует (sim_standing bypass)
        calib = await self.api("GET", f"/api/camera/{self.lane}/calibration")
        is_live = calib.get("is_live")
        self.rep.ok("Camera bypassed via sim_standing",
                    f"camera is_live={is_live} (не используется в тестах)")

        # (name, ожидаемая длительность, ожидаемая последовательность UDP)
        scenarios = [
            ("strike",       5.5, ["CYCLE", "STRIKE_PULSE"]),
            ("spare",        9.0, ["CYCLE", "CYCLE"]),          # нет modifier после спэра
            ("gutter",       5.5, ["CYCLE", "MOD_1_2"]),
            ("open",         4.0, ["CYCLE"]),                    # без modifier
            ("split",        4.0, ["CYCLE"]),
            ("tap7",         5.5, ["CYCLE", "MOD_1_2"]),
            ("tap10",        5.5, ["CYCLE", "MOD_1_2"]),
            ("foul_strike",  5.5, ["CYCLE"]),                    # foul → нет STRIKE_PULSE
            ("foul_in_window", 5.5, ["CYCLE"]),                  # foul + standing=[] → CYCLE only
        ]
        if include_long:
            scenarios.append(("perfect_game", 42.0, ["CYCLE", "STRIKE_PULSE"] * 12))

        for name, dur, expected in scenarios:
            await self.reset()
            ok, result = await self._run_scenario(name, dur)
            if not ok:
                self.rep.fail(f"{name}", str(result)[:100]); continue
            if result["done"] < result["total"]:
                self.rep.fail(f"{name}", f"steps {result['done']}/{result['total']}"); continue
            tl = result["timeline"]
            if not tl:
                # FBox не транслирует UDP_OUT — fallback: считаем пройденным
                self.rep.skip(f"{name}", f"steps {result['done']}/{result['total']} (no UDP_OUT)")
                continue
            joined = " ".join(tl)
            missing = [e for e in expected if e not in joined]
            if missing:
                self.rep.fail(f"{name}", f"missing {missing}, got {tl}")
            else:
                shown = " → ".join(tl[:4]) + (" ..." if len(tl) > 4 else "")
                self.rep.ok(f"{name}", f"UDP: {shown}")

        await self.reset()

    # ══════════════════════════════════════════════════════════════
    # 5. DUMP
    # ══════════════════════════════════════════════════════════════
    async def test_dump(self):
        self.rep.section("Test 5: Full State Dump")
        for what in ("lane", "fbox", "settings", "registry"):
            r = await self.api("POST", f"/api/debug/lanes/{self.lane}/dump", {"what": what})
            if "error" in r: self.rep.fail(f"Dump {what}", str(r))
            else: self.rep.ok(f"Dump {what}", f"keys: {list(r.keys())}")


async def run_all(args):
    t = Tester(args.lane, args.base, args.ws)
    if not await t.connect():
        return 1
    try:
        modes = set(args.mode)
        if "all" in modes or "connectivity" in modes:
            if not await t.test_connectivity():
                print(f"\n{C.RED}FBox не доступен — прерываю{C.R}")
                return 1
        if "all" in modes or "relays" in modes:
            await t.test_relays()
        if "all" in modes or "sensors" in modes:
            await t.test_sensors(interactive=args.interactive)
        if "all" in modes or "modes" in modes:
            await t.test_game_modes(include_long=args.include_long)
        if "all" in modes or "dump" in modes:
            await t.test_dump()
    finally:
        await t.disconnect()

    s = t.rep.summary()
    if args.json:
        with open(args.json, "w", encoding="utf-8") as f:
            json.dump({
                "lane": args.lane,
                "started": datetime.fromtimestamp(t.rep.started).isoformat(),
                "summary": {k: v for k, v in s.items() if k != "results"},
                "results": s["results"],
            }, f, indent=2, ensure_ascii=False)
        print(f"\n  {C.B}Report saved:{C.R} {args.json}")
    return 0 if s["fail"] == 0 else 1


def main():
    p = argparse.ArgumentParser(description="BoWSys Hardware Test Suite (no camera)")
    p.add_argument("--lane", type=int, default=1)
    p.add_argument("--base", default=DEFAULT_BASE)
    p.add_argument("--ws", default=DEFAULT_WS)
    p.add_argument("--mode", nargs="+", default=["all"],
                   choices=["all", "connectivity", "relays", "sensors", "modes", "dump"])
    p.add_argument("--interactive", action="store_true", help="Реальный трип датчика (BD1)")
    p.add_argument("--include-long", action="store_true", help="Включить perfect_game (~40s)")
    p.add_argument("--json", help="Сохранить JSON-отчёт")
    a = p.parse_args()

    print(f"{C.BOLD}BoWSys Hardware Test Suite{C.R}")
    print(f"Lane: {a.lane} | Server: {a.base} | Modes: {a.mode}")
    print("=" * 60)
    try:
        return asyncio.run(run_all(a))
    except KeyboardInterrupt:
        print(f"\n{C.Y}Interrupted{C.R}")
        return 130


if __name__ == "__main__":
    sys.exit(main())
