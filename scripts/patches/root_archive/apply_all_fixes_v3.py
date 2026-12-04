#!/usr/bin/env python3
"""BoWSys v3 - unitarnyj patch:
  1. Preflight v2 (ne shlem pustoj CYCLE, STR tol'ko kogda nuzhno)
  2. Strike timing v2 (CYCLE at SHOT_NOW, modifier v okne 2500-3000ms)
  3. MOD_1_2 komanda v FBox (tol'ko 1/2 impul's, bez CYC)
  4. TV speed fix (lane.spdCms vmesto lane.spd_cms)
  5. 2nd ball: log/mismatch/badge
  6. Novyj setting: strikeModifierWindowMs (default 2600)
"""
from __future__ import annotations
import argparse, json, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel):
    return (ROOT / rel).read_text(encoding="utf-8")

def _w(rel, text):
    (ROOT / rel).write_text(text, encoding="utf-8")

def _fail(msg):
    print(f"  x {msg}")
    return 0, 0, 1

def _ok(msg, dry):
    print(f"  {'~' if dry else 'v'} {msg}")
    return 1, 0, 0

def _skip(msg):
    print(f"  = {msg}")
    return 0, 1, 0

# ═══════════════════════════════════════════════════════════════════════
# 1. Preflight v2
# ═══════════════════════════════════════════════════════════════════════
NEW_PREFLIGHT = '''async def _run_preflight(lane_id: int) -> Dict[str, Any]:
        """BoWSys preflight v2: umnaya proverka kegel' pered novoj igroj.

        Pravila:
        - 1st + 10 pins (camera OK): SKIP, nichego ne shlem
        - 1st + <10 pins (camera OK): CYC + modifier window + STR (LAMP) -> svezhyj komplekt, flag 1st
        - 2nd ball (lyubye): CYC -> standartnyj cikl, flag -> 1st
        - camera offline + 1st: SKIP (doverjaem flag pinsettera)
        - camera offline + 2nd: CYC (sbros)

        Ne shlem pustoj CYCLE - inache flag 2nd perekluchitsya i 1-j brosok ujdet kak 2-j.
        """
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            return {"ok": False, "error": "lane not found"}
        if lane.get("status") != "busy" or int(lane.get("current_frame", 1) or 1) != 1 or int(lane.get("ball_in_frame", 1) or 1) != 1:
            return {"ok": True, "skipped": True, "reason": "not_new_game",
                    "frame": lane.get("current_frame"), "ball": lane.get("ball_in_frame")}
        gs = settings_mgr.get().get("gameSettings") or {}
        if not bool(gs.get("rakeControlEnabled", True)):
            return {"ok": True, "skipped": True, "reason": "rake_control_off"}
        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if not ip:
            return {"ok": False, "error": "fbox not found"}

        pulse_cycle = pulse_ms(settings_mgr, "cycle")
        pulse_strike = pulse_ms(settings_mgr, "strike")
        full_cycle_s = float(gs.get("preflightCycleWaitSec", 5.0) or 5.0)
        window_ms = int(gs.get("strikeModifierWindowMs", 2600))

        was_2nd = bool(lane.get("pinsetter_2nd"))

        # Snimok DO cikla (esli kamera est')
        standing = None
        camera_ok = camera_client is not None
        if camera_ok:
            try:
                standing = await asyncio.wait_for(camera_client.get_standing_pins(lane_id), timeout=3.0)
            except Exception as e:
                logger.warning("preflight lane %d camera pre-check error: %s", lane_id, e)
                camera_ok = False

        all_stand = bool(standing is not None and sorted(set(int(x) for x in standing)) == list(range(1, 11)))

        lane["preflight"] = {"running": True, "started_at": time.time(),
                             "was_2nd": was_2nd, "camera_ok": camera_ok,
                             "pins_before": standing}
        await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": lane_to_camel(lane)})

        action = "skip"
        try:
            if was_2nd:
                logger.info("Lane %d: preflight was_2nd=True -> CYCLE (2nd->1st)", lane_id)
                udp_sender.cycle(ip, pulse_cycle)
                await asyncio.sleep(full_cycle_s)
                lane["pinsetter_2nd"] = False
                action = "cycle_2nd_to_1st"
            elif camera_ok and all_stand:
                logger.info("Lane %d: preflight 1st + 10 pins -> SKIP (no CYCLE)", lane_id)
                action = "skip_1st_all_standing"
            elif camera_ok and standing is not None and not all_stand:
                logger.info("Lane %d: preflight 1st + %d pins -> CYC + STR at %d ms",
                            lane_id, len(standing), window_ms)
                udp_sender.cycle(ip, pulse_cycle)
                await asyncio.sleep(window_ms / 1000.0)
                udp_sender.strike_pulse(ip, pulse_strike)
                remaining = max(0.0, full_cycle_s - window_ms / 1000.0)
                await asyncio.sleep(remaining)
                lane["pinsetter_2nd"] = False
                action = "cycle_plus_strike_1st_%d_pins" % len(standing)
            else:
                logger.info("Lane %d: preflight camera offline + 1st -> SKIP (trusting flag)", lane_id)
                action = "skip_camera_offline_1st"

            standing_after = None
            if camera_ok and action.startswith("cycle_"):
                try:
                    standing_after = await asyncio.wait_for(camera_client.get_standing_pins(lane_id), timeout=3.0)
                except Exception:
                    pass

            lane["preflight"] = {
                "running": False, "was_2nd": was_2nd, "camera_ok": camera_ok,
                "pins_before": standing, "pins_after": standing_after,
                "action": action, "at": time.time(),
            }
            logger.info("Lane %d: preflight done was_2nd=%s action=%s before=%s after=%s",
                        lane_id, was_2nd, action, standing, standing_after)
            await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
            return {"ok": True, "was_2nd": was_2nd, "action": action,
                    "pins_before": standing, "pins_after": standing_after}
        except Exception as e:
            lane["preflight"] = {"running": False, "error": str(e), "at": time.time()}
            logger.warning("Lane %d: preflight failed: %s", lane_id, e)
            return {"ok": False, "error": str(e)}

'''

def patch_preflight(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if "BoWSys preflight v2" in text:
        return _skip("fastapi_app.py: preflight v2 already")
    pattern = re.compile(
        r'async def _run_preflight\(lane_id: int\) -> Dict\[str, Any\]:.*?(?=\n    @app\.post\("/api/lanes/\{lane_id\}/preflight"\))',
        re.DOTALL,
    )
    m = pattern.search(text)
    if not m:
        return _fail("_run_preflight not found")
    new_text = text[:m.start()] + NEW_PREFLIGHT + text[m.end():]
    try:
        import ast; ast.parse(new_text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(rel); _w(rel, new_text)
    return _ok("fastapi_app.py: preflight v2", dry)


# ═══════════════════════════════════════════════════════════════════════
# 2. Remove early guard call
# ═══════════════════════════════════════════════════════════════════════
EARLY_OLD = '''        if lane.get("status") == "busy" and not lane.get("_suspected_reverse"):
            self._schedule_early_guard(lane_id, int(lane.get("to_pins_ms") or 0))
'''
EARLY_NEW = '''        # BoWSys v2: early guard removed - CYCLE sent at SHOT_NOW (see _handle_shot_now).
        # Window 2500-3000ms after CYC required for modifier (STR/1-2).
        # Early guard put CYC ~4s too early - outside hardware window.
'''

def patch_early_guard(dry):
    rel = "server/modules/shot_controller.py"
    text = _r(rel)
    if "BoWSys v2: early guard removed" in text:
        return _skip("shot_controller.py: early guard removed")
    if EARLY_OLD not in text:
        return _fail("early guard call not found (maybe different text)")
    text = text.replace(EARLY_OLD, EARLY_NEW, 1)
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("shot_controller.py: early guard call removed", dry)


# ═══════════════════════════════════════════════════════════════════════
# 3. _handle_shot_now v2: Section A (guard down) + Section B (modifier)
# ═══════════════════════════════════════════════════════════════════════
SEC_A_OLD = '''        game_cfg = self.config.get("game", {}) or {}
        _gs = self._get_gs()
        guard_cmd = str(_gs.get("guardDownCommand") or game_cfg.get("guard_down_command", "CYCLE")).upper()
        guard_delay_ms = int(_gs.get("guardDownDelayMs") or game_cfg.get("guard_down_delay_ms", 1800) or 0)
        guard_sent = False
        early = bool(lane.get("_guard_early_sent"))
        if not early:
            self._cancel_early_guard(lane_id)
        if early:
            elapsed_ms = int((time.time() - float(lane.get("_guard_sent_at") or time.time())) * 1000)
            guard_delay_ms = max(0, guard_delay_ms - elapsed_ms)
            guard_sent = True
            self._cancel_early_guard(lane_id)
            lane.pop("_guard_early_sent", None)
            lane.pop("_guard_sent_at", None)
            logger.info("Lane %d: guard already down early; remaining settle %d ms", lane_id, guard_delay_ms)
        elif fbox_ip and guard_cmd != "NONE" and self._rake_control_enabled():
            if guard_cmd == "CYCLE":
                self._send_cycle(fbox_ip)
            else:
                self._send_half_cycle(fbox_ip)
            guard_sent = True
            logger.info("Lane %d: guard down sent (%s), wait %d ms before snapshot",
                        lane_id, guard_cmd, guard_delay_ms)
        lane["shot_state"] = ShotStatus.GUARD_DOWN
        lane["rake_busy"] = True
        await self._notify("SHOT_EVENT", {"lane_id": lane_id, "state": "GUARD_DOWN"})
        await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
        if guard_delay_ms > 0:
            await asyncio.sleep(guard_delay_ms / 1000.0)
'''

SEC_A_NEW = '''        game_cfg = self.config.get("game", {}) or {}
        _gs = self._get_gs()
        guard_delay_ms = int(_gs.get("guardDownDelayMs") or game_cfg.get("guard_down_delay_ms", 1300) or 0)
        window_ms = int(_gs.get("strikeModifierWindowMs", 2600))

        # BoWSys v2: ONE CYCLE at SHOT_NOW. Modifier arrives after camera+wait, in 2500-3000ms window.
        self._cancel_early_guard(lane_id)
        lane.pop("_guard_early_sent", None)
        lane.pop("_guard_sent_at", None)
        cycle_sent_at = time.time()
        if fbox_ip and self._rake_control_enabled():
            self._send_cycle(fbox_ip)
            logger.info("Lane %d: SHOT_NOW -> CYCLE sent. Rake down %d ms, modifier window %d ms",
                        lane_id, guard_delay_ms, window_ms)
        lane["_cycle_sent_at"] = cycle_sent_at
        lane["shot_state"] = ShotStatus.GUARD_DOWN
        lane["rake_busy"] = True
        await self._notify("SHOT_EVENT", {"lane_id": lane_id, "state": "GUARD_DOWN"})
        await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
        if guard_delay_ms > 0:
            await asyncio.sleep(guard_delay_ms / 1000.0)
'''

SEC_B_OLD = '''        if not self._rake_control_enabled():
            logger.info("Lane %d: rake control OFF — no relay commands sent", lane_id)
            fbox_ip = None
        elif lane.get("status") in ("time_expired", "finished"):
            logger.info("Lane %d: time expired — no relay commands sent", lane_id)
            fbox_ip = None
        if fbox_ip and self._rake_control_enabled():
            if action == "strike_pulse":
                logger.info("Lane %d: STRIKE_PULSE (ball=%d, frame=%d)", lane_id, ball_in_frame_before, frame_before)
                self._send_strike(fbox_ip)
            elif action == "half_cycle":
                if guard_sent and guard_cmd == "HALF_CYCLE":
                    logger.info("Lane %d: no extra pulse — guard already HALF_CYCLE", lane_id)
                else:
                    logger.info("Lane %d: HALF_CYCLE (knocked=%d, standing=%s)", lane_id, knocked_down, standing_pins)
                    self._send_half_cycle(fbox_ip)
            else:
                logger.info("Lane %d: standard situation — pinsetter completes cycle", lane_id)
'''

SEC_B_NEW = '''        if not self._rake_control_enabled():
            logger.info("Lane %d: rake control OFF - no modifier", lane_id)
            fbox_ip = None
        elif lane.get("status") in ("time_expired", "finished"):
            logger.info("Lane %d: time expired - no modifier", lane_id)
            fbox_ip = None

        # BoWSys v2: wait to modifier window (2500-3000ms after CYCLE), then send STR or MOD_1_2
        if action in ("strike_pulse", "half_cycle") and fbox_ip:
            elapsed_ms = (time.time() - cycle_sent_at) * 1000
            wait_ms = max(0, window_ms - elapsed_ms)
            if wait_ms > 0:
                logger.info("Lane %d: waiting %.0f ms to reach modifier window (elapsed %.0f, target %d ms)",
                            lane_id, wait_ms, elapsed_ms, window_ms)
                await asyncio.sleep(wait_ms / 1000.0)
            actual_ms = (time.time() - cycle_sent_at) * 1000
            if action == "strike_pulse":
                logger.info("Lane %d: STRIKE_PULSE (LAMP only) at T=%.0f ms (window 2500-3000)",
                            lane_id, actual_ms)
                self._send_strike(fbox_ip)
            elif action == "half_cycle":
                logger.info("Lane %d: MOD_1_2 (1/2 pulse only, no CYC) at T=%.0f ms (window 2500-3000)",
                            lane_id, actual_ms)
                self._send_mod_12(fbox_ip)
        elif action == "standard":
            logger.info("Lane %d: standard - pinsetter completes cycle (no modifier)", lane_id)
'''

def patch_shot_now(dry):
    rel = "server/modules/shot_controller.py"
    text = _r(rel)
    if "BoWSys v2: ONE CYCLE at SHOT_NOW" in text and "BoWSys v2: wait to modifier window" in text:
        return _skip("shot_controller.py: shot_now v2 already")
    if SEC_A_OLD not in text:
        return _fail("Section A (guard down) not found")
    if SEC_B_OLD not in text:
        return _fail("Section B (modifier) not found")
    text = text.replace(SEC_A_OLD, SEC_A_NEW, 1)
    text = text.replace(SEC_B_OLD, SEC_B_NEW, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("shot_controller.py: _handle_shot_now v2 (Section A + B)", dry)


# ═══════════════════════════════════════════════════════════════════════
# 4. Add _send_mod_12 method + BD1 logging + mismatch check
# ═══════════════════════════════════════════════════════════════════════
SEND_STRIKE_ANCHOR = '''    def _send_strike(self, fbox_ip: str) -> None:
        ms = self._pulse_ms("strike")
        try:
            self.udp_sender.strike_pulse(fbox_ip, ms)
        except TypeError:
            self.udp_sender.strike_pulse(fbox_ip)
'''

SEND_STRIKE_PLUS_MOD12 = '''    def _send_strike(self, fbox_ip: str) -> None:
        ms = self._pulse_ms("strike")
        try:
            self.udp_sender.strike_pulse(fbox_ip, ms)
        except TypeError:
            self.udp_sender.strike_pulse(fbox_ip)

    def _send_mod_12(self, fbox_ip: str) -> None:
        """BoWSys: only 1/2 pulse (no CYC). Modifier for CYC already in flight."""
        ms = self._pulse_ms("half")
        try:
            self.udp_sender.mod_1_2(fbox_ip, ms)
        except TypeError:
            self.udp_sender.mod_1_2(fbox_ip)
'''

BD1_LOG_OLD = '''            logger.info("Lane %d: BD1 tripped -> BD1_WAIT", lane_id)
'''
BD1_LOG_NEW = '''            logger.info("Lane %d: BD1 tripped -> BD1_WAIT (pinsetter_2nd=%s ball_in_frame=%s)",
                        lane_id, lane.get("pinsetter_2nd"), lane.get("ball_in_frame"))
            # BoWSys: 2nd flag mismatch check
            _ps2 = lane.get("pinsetter_2nd")
            _bif = lane.get("ball_in_frame", 1)
            if _ps2 is not None and bool(_ps2) != (_bif > 1):
                logger.warning("Lane %d: MISMATCH pinsetter_2nd=%s ball_in_frame=%s",
                               lane_id, _ps2, _bif)
'''

def patch_shot_controller_helpers(dry):
    rel = "server/modules/shot_controller.py"
    text = _r(rel)
    applied = 0

    if "def _send_mod_12(self" in text:
        print("  = _send_mod_12 already")
    elif SEND_STRIKE_ANCHOR in text:
        text = text.replace(SEND_STRIKE_ANCHOR, SEND_STRIKE_PLUS_MOD12, 1)
        print(f"  {'~' if dry else 'v'} _send_mod_12 added")
        applied += 1
    else:
        print("  x _send_strike anchor not found")
        return 0, 0, 1

    if "BoWSys: 2nd flag mismatch check" in text:
        print("  = BD1 logging + mismatch already")
    elif BD1_LOG_OLD in text:
        text = text.replace(BD1_LOG_OLD, BD1_LOG_NEW, 1)
        print(f"  {'~' if dry else 'v'} BD1 logging + mismatch check")
        applied += 1
    else:
        print("  x BD1 tripped log not found")
        return 0, 0, 1

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if applied and not dry:
        _backup(rel); _w(rel, text)
    return 0 if applied == 0 else 1, 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 5. udp_sender.py: add mod_1_2 method
# ═══════════════════════════════════════════════════════════════════════
US_ANCHOR = '''    def shot_ack(self, ip: str) -> bool:
'''

US_WITH_MOD12 = '''    def mod_1_2(self, ip: str, duration_ms: Optional[int] = None) -> bool:
        """BoWSys: only 1/2 pulse, NO CYC. Modifier for CYC already in flight."""
        try:
            d = int(duration_ms) if duration_ms else 0
        except Exception:
            d = 0
        cmd = f"MOD_1_2:{d}" if d > 0 else "MOD_1_2"
        return self.send_raw(ip, cmd)

    def shot_ack(self, ip: str) -> bool:
'''

def patch_udp_sender(dry):
    rel = "server/modules/udp_sender.py"
    text = _r(rel)
    if "def mod_1_2(self" in text:
        return _skip("udp_sender.py: mod_1_2 already")
    if US_ANCHOR not in text:
        return _fail("shot_ack anchor not found")
    text = text.replace(US_ANCHOR, US_WITH_MOD12, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("udp_sender.py: mod_1_2 added", dry)


# ═══════════════════════════════════════════════════════════════════════
# 6. settings_manager.py: add strikeModifierWindowMs to DEFAULT_SETTINGS
# ═══════════════════════════════════════════════════════════════════════
SM_ANCHOR = '''        "pulseStrikeMs": 700,
'''
SM_WITH_WINDOW = '''        "pulseStrikeMs": 700,
        "strikeModifierWindowMs": 2600,
'''

def patch_settings_manager(dry):
    rel = "server/modules/settings_manager.py"
    text = _r(rel)
    if '"strikeModifierWindowMs"' in text:
        return _skip("settings_manager.py: strikeModifierWindowMs already")
    if SM_ANCHOR not in text:
        return _fail("pulseStrikeMs anchor not found")
    text = text.replace(SM_ANCHOR, SM_WITH_WINDOW, 1)
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("settings_manager.py: +strikeModifierWindowMs=2600", dry)


def patch_settings_json(dry):
    rel = "data/settings.json"
    fp = ROOT / rel
    if not fp.is_file():
        return _fail("data/settings.json not found")
    try:
        data = json.loads(fp.read_text(encoding="utf-8"))
    except Exception as e:
        return _fail(f"parse error: {e}")
    gs = data.setdefault("gameSettings", {})
    if gs.get("strikeModifierWindowMs") == 2600:
        return _skip("data/settings.json: strikeModifierWindowMs=2600 already")
    gs["strikeModifierWindowMs"] = 2600
    if not dry:
        _backup(rel)
        fp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return _ok("data/settings.json: +strikeModifierWindowMs=2600", dry)


# ═══════════════════════════════════════════════════════════════════════
# 7. Fbox7.ino: add MOD_1_2 command
# ═══════════════════════════════════════════════════════════════════════
INO_FWD_OLD = '''bool startStrikePulse(uint32_t lampMs);
'''
INO_FWD_NEW = '''bool startStrikePulse(uint32_t lampMs);
bool startMod12(uint32_t durMs);
'''

INO_VAR_OLD = '''uint32_t _lampOffAt = 0;
'''
INO_VAR_NEW = '''uint32_t _lampOffAt = 0;
uint32_t _mod12OffAt = 0;
'''

INO_FUNC_OLD = '''// ---------- Broadcasts ----------
'''
INO_FUNC_NEW = '''// BoWSys: MOD_1_2 - only 1/2 pulse, NO CYC. Modifier for CYC already in flight.
bool startMod12(uint32_t durMs) {
  if (_seq.active) {
    Serial.println("[MOD_1_2] rejected: sequence active");
    return false;
  }
  if (!pinWrite(PIN_1_2, true)) return false;
  uint32_t dur = durMs ? durMs : HALF_CYC_HALF_MS;
  if (dur < 100) dur = 100;
  if (dur > RELAY_MAX_PULSE_MS) dur = RELAY_MAX_PULSE_MS;
  _mod12OffAt = millis() + dur;
  Serial.printf("[MOD_1_2] PIN_1_2 ON for %lums\\n", (unsigned long)dur);
  return true;
}

// ---------- Broadcasts ----------
'''

INO_CMD_OLD = '''  else if (strcmp(buf, "SHOT_ACK") == 0) {
'''
INO_CMD_NEW = '''  else if (strcmp(buf, "MOD_1_2") == 0) {
    if (_foulCycAt != 0 && (millis() - _foulCycAt) < _foulLockMs) {
      Serial.println("[MOD_1_2] ignored: FOL lock active");
      return;
    }
    uint32_t dur = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : 0;
    if (!startMod12(dur)) {
      Serial.println("[MOD_1_2] rejected");
      return;
    }
    markActivity();
    queueUdp("MOD_1_2_SENT");
  }
  else if (strcmp(buf, "SHOT_ACK") == 0) {
'''

INO_LOOP_OLD = '''  if (_lampOffAt && (int32_t)(now - _lampOffAt) >= 0) {
    pinWrite(PIN_LAMP, false);
    _lampOffAt = 0;
    Serial.println("[LAMP] STRIKE pulse complete");
  }
'''
INO_LOOP_NEW = '''  if (_lampOffAt && (int32_t)(now - _lampOffAt) >= 0) {
    pinWrite(PIN_LAMP, false);
    _lampOffAt = 0;
    Serial.println("[LAMP] STRIKE pulse complete");
  }
  if (_mod12OffAt && (int32_t)(now - _mod12OffAt) >= 0) {
    pinWrite(PIN_1_2, false);
    _mod12OffAt = 0;
    Serial.println("[MOD_1_2] pulse complete");
  }
'''

INO_RESET_OLD = '''    pinWrite(PIN_LAMP, false);
    _lampOffAt = 0;
'''
INO_RESET_NEW = '''    pinWrite(PIN_LAMP, false);
    _lampOffAt = 0;
    pinWrite(PIN_1_2, false);
    _mod12OffAt = 0;
'''

def patch_fbox(dry):
    rel = "fbox32/Fbox7/Fbox7.ino"
    fp = ROOT / rel
    if not fp.is_file():
        return _fail("Fbox7.ino not found")
    text = _r(rel)
    if 'strcmp(buf, "MOD_1_2")' in text:
        return _skip("Fbox7.ino: MOD_1_2 already")
    applied = 0
    for old, new, name in [
        (INO_FWD_OLD, INO_FWD_NEW, "forward decl"),
        (INO_VAR_OLD, INO_VAR_NEW, "var _mod12OffAt"),
        (INO_FUNC_OLD, INO_FUNC_NEW, "function startMod12"),
        (INO_CMD_OLD, INO_CMD_NEW, "command handler"),
        (INO_LOOP_OLD, INO_LOOP_NEW, "loop timer"),
        (INO_RESET_OLD, INO_RESET_NEW, "reset cleanup"),
    ]:
        if old not in text:
            print(f"  x {name}: anchor not found")
            return 0, 0, 1
        text = text.replace(old, new, 1)
        print(f"  {'~' if dry else 'v'} {name}")
        applied += 1
    if not dry:
        _backup(rel); _w(rel, text)
    return 1, 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 8. TvPanel.tsx: fix speed + add 2nd badge
# ═══════════════════════════════════════════════════════════════════════
TV_SPEED_OLD = """  const rawSpdCms = typeof lane.spd_cms === 'number' && !isNaN(lane.spd_cms) ? lane.spd_cms : 700;
"""
TV_SPEED_NEW = """  const rawSpdCms = Number((lane as any).spdCms ?? (lane as any).spd_cms ?? 0);
"""

TV_BADGE_OLD = '''        <div className="flex items-center gap-4">
          {(lane as any)?.tone === "adult" && (
'''
TV_BADGE_NEW = '''        <div className="flex items-center gap-4">
          {(lane as any)?.pinsetter2nd && (
            <div className="tv-2nd-ball-badge" title="Pinsetter in 2nd ball position">
              <span>2ND</span>
            </div>
          )}
          {(lane as any)?.tone === "adult" && (
'''

def patch_tvpanel(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    fp = ROOT / rel
    if not fp.is_file():
        for p in (ROOT / "src").rglob("TvPanel.tsx"):
            s = str(p)
            if "node_modules" in s or "_patch_backups" in s: continue
            fp = p
            rel = str(fp.relative_to(ROOT))
            break
    text = _r(rel)
    applied = 0

    if "(lane as any).spdCms ?? (lane as any).spd_cms" in text:
        print("  = speed already fixed")
    elif TV_SPEED_OLD in text:
        text = text.replace(TV_SPEED_OLD, TV_SPEED_NEW, 1)
        print(f"  {'~' if dry else 'v'} speed: spdCms fallback")
        applied += 1
    else:
        print("  x speed anchor not found")
        return 0, 0, 1

    if "tv-2nd-ball-badge" in text:
        print("  = 2nd badge already")
    elif TV_BADGE_OLD in text:
        text = text.replace(TV_BADGE_OLD, TV_BADGE_NEW, 1)
        print(f"  {'~' if dry else 'v'} 2nd ball badge (JSX)")
        applied += 1
    else:
        print("  x 2nd badge anchor not found")

    if applied and not dry:
        _backup(rel); _w(rel, text)
    return 1 if applied else 0, 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 9. CSS: 2nd ball badge
# ═══════════════════════════════════════════════════════════════════════
CSS_BADGE = """
/* BoWSys 2nd ball badge */
.tv-2nd-ball-badge {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(251, 191, 36, 0.2);
    border: 2px solid #FBBF24;
    color: #FBBF24;
    font-weight: 900;
    font-size: 11px;
    letter-spacing: 1px;
    text-transform: uppercase;
    animation: tv2ndBallPulse 1.5s ease-in-out infinite;
}
@keyframes tv2ndBallPulse {
    0%, 100% { opacity: 0.75; }
    50% { opacity: 1; }
}
"""

def patch_css(dry):
    rel = "src/tv-extra.css"
    fp = ROOT / rel
    if not fp.is_file():
        for p in (ROOT / "src").rglob("tv-extra.css"):
            s = str(p)
            if "node_modules" in s or "_patch_backups" in s: continue
            fp = p
            rel = str(fp.relative_to(ROOT))
            break
    text = _r(rel)
    if ".tv-2nd-ball-badge" in text:
        return _skip("tv-extra.css: 2nd badge already")
    if not dry:
        _backup(rel)
        fp.write_text(text.rstrip() + "\n" + CSS_BADGE, encoding="utf-8")
    return _ok("tv-extra.css: 2nd badge styles", dry)


# ═══════════════════════════════════════════════════════════════════════
# CLI
# ═══════════════════════════════════════════════════════════════════════
PATCHES = [
    ("fastapi_app.py: preflight v2",          patch_preflight),
    ("settings_manager.py: +window setting",  patch_settings_manager),
    ("data/settings.json: +window setting",   patch_settings_json),
    ("shot_controller.py: early guard off",   patch_early_guard),
    ("shot_controller.py: shot_now v2",       patch_shot_now),
    ("shot_controller.py: mod12/BD1 log",     patch_shot_controller_helpers),
    ("udp_sender.py: mod_1_2 method",         patch_udp_sender),
    ("Fbox7.ino: MOD_1_2 command",            patch_fbox),
    ("TvPanel.tsx: speed + 2nd badge",        patch_tvpanel),
    ("tv-extra.css: 2nd badge CSS",           patch_css),
]

def cmd_apply(dry):
    print("BoWSys v3 — unitarnyj patch")
    print(f"Root: {ROOT}")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in PATCHES:
        print(f"\n> {title}")
        res = fn(dry)
        if res is None:
            continue
        a, s, e = res if len(res) == 3 else (0, 0, 0)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if te:
        print("\nProver' x vruchnuyu - fajly mogli byt' v drugom sostoyanii")
    if not dry and ta:
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. arduino-cli compile --fqbn esp32:esp32:esp32 fbox32/Fbox7")
        print("  3. systemctl restart bowsys")
        print("  4. Zalit' Fbox7.ino na FBox cherez ArduinoOTA")
        print("\nProverka:")
        print("  curl -X POST http://127.0.0.1:3000/api/lanes/1/start \\")
        print("       -H 'Content-Type: application/json' -d '{\"players\":[\"T\"],\"duration\":10}'")
        print("  tail -f runtime/logs/server.log | grep -iE 'preflight|CYCLE|STRIKE|MOD_1_2|modifier'")
    return 1 if te else 0

def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov")
        return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands:
        print("x Net bekapov")
        return 1
    latest = cands[-1]
    print(f"Otkat iz: {latest}")
    n = 0
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
        n += 1
    print(f"\nOtkat: {n}")
    return 0

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)

if __name__ == "__main__":
    sys.exit(main())
