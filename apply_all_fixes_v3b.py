#!/usr/bin/env python3
"""BoWSys v3b - dorabotka: shot_now Section B, _send_mod_12, Fbox MOD_1_2.

Ispol'zuet gibkie regex / markery, kotorye ne zavisjat ot tochnyh strok logov.
"""
from __future__ import annotations
import argparse, re, shutil, sys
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

def _ok(msg, dry):
    print(f"  {'~' if dry else 'v'} {msg}")
    return 1, 0, 0

def _skip(msg):
    print(f"  = {msg}")
    return 0, 1, 0

def _fail(msg):
    print(f"  x {msg}")
    return 0, 0, 1


# ── Poisk granic metoda po imeni ────────────────────────────────────────
def find_method_bounds(text, name):
    """Najti (start, end) metoda po imeni s uchyotom indentacii 4."""
    pat = re.compile(
        r'^    (?:async )?def ' + re.escape(name) + r'\([^\n]*\n',
        re.MULTILINE,
    )
    m = pat.search(text)
    if not m:
        return None
    start = m.start()
    nxt = re.compile(r'^    (?:async )?def |^    @', re.MULTILINE)
    n = nxt.search(text, m.end())
    end = n.start() if n else len(text)
    return start, end


# ═══════════════════════════════════════════════════════════════════════
# 1. shot_controller.py: Section B (modifier timing) + _send_mod_12 + BD1 log
# ═══════════════════════════════════════════════════════════════════════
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
                logger.info("Lane %d: MOD_1_2 (1/2 pulse only, no CYC) at T=%.0f ms",
                            lane_id, actual_ms)
                self._send_mod_12(fbox_ip)
        elif action == "standard":
            logger.info("Lane %d: standard - pinsetter completes cycle (no modifier)", lane_id)

        # отслеживаем возврат грабель в исходное положение (только после броска)
        _timeout = 15.0
'''

def patch_shot_now_section_b(dry):
    rel = "server/modules/shot_controller.py"
    text = _r(rel)

    if "BoWSys v2: wait to modifier window" in text:
        return _skip("shot_controller.py: Section B already patched")

    bounds = find_method_bounds(text, "_handle_shot_now")
    if not bounds:
        return _fail("_handle_shot_now method not found")
    ms, me = bounds
    method = text[ms:me]

    # Nachalo Section B: `if not self._rake_control_enabled():` vnutri metoda
    marker_start = "        if not self._rake_control_enabled():"
    pos = method.find(marker_start)
    if pos == -1:
        return _fail("Section B start marker 'if not self._rake_control_enabled()' not found in _handle_shot_now")

    # Konec: do `_timeout = 15.0` (nachalo sledujushhego bloka) ili do `self._start_rake_watch`
    end_marker = "        # отслеживаем возврат грабель в исходное положение (только после броска)\n        _timeout = 15.0\n"
    end_pos = method.find(end_marker, pos)
    if end_pos == -1:
        end_marker = "        _timeout = 15.0\n"
        end_pos = method.find(end_marker, pos)
    if end_pos == -1:
        end_marker = "        self._start_rake_watch("
        end_pos = method.find(end_marker, pos)
    if end_pos == -1:
        return _fail("Section B end marker '_timeout = 15.0' not found")

    new_method = method[:pos] + SEC_B_NEW + method[end_pos + len(end_marker):]
    new_text = text[:ms] + new_method + text[me:]

    try:
        import ast; ast.parse(new_text)
    except SyntaxError as e:
        return _fail(f"syntax after patch: {e}")

    if not dry:
        _backup(rel); _w(rel, new_text)
    return _ok("shot_controller.py: Section B (modifier window) replaced", dry)


def patch_send_strike_and_mod12(dry):
    rel = "server/modules/shot_controller.py"
    text = _r(rel)

    if "def _send_mod_12(self" in text:
        return _skip("shot_controller.py: _send_mod_12 already exists")

    bounds = find_method_bounds(text, "_send_strike")
    if not bounds:
        return _fail("_send_strike method not found")
    ms, me = bounds

    # Novyj _send_strike + _send_mod_12
    new_block = '''    def _send_strike(self, fbox_ip: str) -> None:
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
    new_text = text[:ms] + new_block + text[me:]
    try:
        import ast; ast.parse(new_text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(rel); _w(rel, new_text)
    return _ok("shot_controller.py: _send_strike rewritten + _send_mod_12 added", dry)


def patch_bd1_log(dry):
    rel = "server/modules/shot_controller.py"
    text = _r(rel)

    if "BoWSys: 2nd flag mismatch check" in text:
        return _skip("shot_controller.py: BD1 log already patched")

    # Nachodim lyubuyu stroku loga 'BD1 tripped' i zamenjaem
    pat = re.compile(
        r'(?P<ind>            )logger\.info\("Lane %d: BD1 tripped -> BD1_WAIT", lane_id\)\n',
    )
    m = pat.search(text)
    if not m:
        # Alternativnaja forma (mozhet byt' s drugimi probelami)
        pat2 = re.compile(r'^.*BD1 tripped[^\n]*\n', re.MULTILINE)
        m = pat2.search(text)
        if not m:
            return _fail("BD1 tripped log not found")
        indent = "            "
        new_line = (
            f'{indent}logger.info("Lane %d: BD1 tripped -> BD1_WAIT (pinsetter_2nd=%s ball_in_frame=%s)",\n'
            f'{indent}            lane_id, lane.get("pinsetter_2nd"), lane.get("ball_in_frame"))\n'
            f'{indent}# BoWSys: 2nd flag mismatch check\n'
            f'{indent}_ps2 = lane.get("pinsetter_2nd")\n'
            f'{indent}_bif = lane.get("ball_in_frame", 1)\n'
            f'{indent}if _ps2 is not None and bool(_ps2) != (_bif > 1):\n'
            f'{indent}    logger.warning("Lane %d: MISMATCH pinsetter_2nd=%s ball_in_frame=%s",\n'
            f'{indent}                   lane_id, _ps2, _bif)\n'
        )
        new_text = text[:m.start()] + new_line + text[m.end():]
    else:
        indent = m.group("ind")
        new_line = (
            f'{indent}logger.info("Lane %d: BD1 tripped -> BD1_WAIT (pinsetter_2nd=%s ball_in_frame=%s)",\n'
            f'{indent}            lane_id, lane.get("pinsetter_2nd"), lane.get("ball_in_frame"))\n'
            f'{indent}# BoWSys: 2nd flag mismatch check\n'
            f'{indent}_ps2 = lane.get("pinsetter_2nd")\n'
            f'{indent}_bif = lane.get("ball_in_frame", 1)\n'
            f'{indent}if _ps2 is not None and bool(_ps2) != (_bif > 1):\n'
            f'{indent}    logger.warning("Lane %d: MISMATCH pinsetter_2nd=%s ball_in_frame=%s",\n'
            f'{indent}                   lane_id, _ps2, _bif)\n'
        )
        new_text = text[:m.start()] + new_line + text[m.end():]

    try:
        import ast; ast.parse(new_text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(rel); _w(rel, new_text)
    return _ok("shot_controller.py: BD1 log + mismatch check", dry)


# ═══════════════════════════════════════════════════════════════════════
# 2. Fbox7.ino: MOD_1_2 (gibkie markery)
# ═══════════════════════════════════════════════════════════════════════
def patch_fbox(dry):
    rel = "fbox32/Fbox7/Fbox7.ino"
    fp = ROOT / rel
    if not fp.is_file():
        return _fail("Fbox7.ino not found")
    text = _r(rel)

    if 'strcmp(buf, "MOD_1_2")' in text:
        return _skip("Fbox7.ino: MOD_1_2 already")

    applied = 0

    # 1. Forward decl — vstavim pered '// ---------- ISR ----------'
    isr_marker = "// ---------- ISR ----------"
    if "bool startMod12(" not in text:
        if isr_marker in text:
            text = text.replace(
                isr_marker,
                "bool startMod12(uint32_t durMs);\n\n" + isr_marker,
                1,
            )
            print(f"  {'~' if dry else 'v'} forward decl before ISR marker")
            applied += 1
        else:
            return _fail("'// ---------- ISR ----------' marker not found for forward decl")

    # 2. Var _mod12OffAt — posle _lampOffAt
    if "_mod12OffAt" not in text:
        var_pat = re.compile(r'(uint32_t\s+_lampOffAt\s*=\s*0;)')
        m = var_pat.search(text)
        if not m:
            return _fail("uint32_t _lampOffAt = 0; not found")
        text = text[:m.end()] + "\nuint32_t _mod12OffAt = 0;" + text[m.end():]
        print(f"  {'~' if dry else 'v'} var _mod12OffAt")
        applied += 1

    # 3. Funkciya startMod12 — pered '// ---------- Broadcasts ----------'
    bcast_marker = "// ---------- Broadcasts ----------"
    if "bool startMod12(uint32_t durMs) {" not in text:
        if bcast_marker not in text:
            return _fail("'// ---------- Broadcasts ----------' marker not found")
        func = '''// BoWSys: MOD_1_2 - only 1/2 pulse, NO CYC. Modifier for CYC already in flight.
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

'''
        text = text.replace(bcast_marker, func + bcast_marker, 1)
        print(f"  {'~' if dry else 'v'} function startMod12")
        applied += 1

    # 4. Command handler — pered 'else if (strcmp(buf, "SHOT_ACK")'
    sh_ack_pat = re.compile(r'(\s*else if \(strcmp\(buf, "SHOT_ACK"\) == 0\) \{)')
    if 'strcmp(buf, "MOD_1_2")' not in text:
        m = sh_ack_pat.search(text)
        if not m:
            return _fail("'else if (strcmp(buf, \"SHOT_ACK\")' not found")
        handler = '''
  else if (strcmp(buf, "MOD_1_2") == 0) {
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
  }'''
        text = text[:m.start()] + handler + text[m.start():]
        print(f"  {'~' if dry else 'v'} command handler MOD_1_2")
        applied += 1

    # 5. Loop timer — posle _lampOffAt bloka
    lamp_block_pat = re.compile(
        r'(\s*if \(_lampOffAt && \(int32_t\)\(now - _lampOffAt\) >= 0\) \{\s*\n'
        r'[ \t]*pinWrite\(PIN_LAMP, false\);\s*\n'
        r'[ \t]*_lampOffAt = 0;\s*\n'
        r'[ \t]*Serial\.println\("\[LAMP\] STRIKE pulse complete"\);\s*\n'
        r'[ \t]*\})'
    )
    if "_mod12OffAt = 0;\n    Serial.println" not in text and '"[MOD_1_2] pulse complete"' not in text:
        m = lamp_block_pat.search(text)
        if not m:
            return _fail("_lampOffAt loop block not found")
        timer = '''
  if (_mod12OffAt && (int32_t)(now - _mod12OffAt) >= 0) {
    pinWrite(PIN_1_2, false);
    _mod12OffAt = 0;
    Serial.println("[MOD_1_2] pulse complete");
  }'''
        text = text[:m.end()] + timer + text[m.end():]
        print(f"  {'~' if dry else 'v'} loop timer MOD_1_2")
        applied += 1

    # 6. Reset cleanup — posle pinWrite(PIN_LAMP, false); _lampOffAt = 0;
    reset_pat = re.compile(
        r'(pinWrite\(PIN_LAMP, false\);\s*\n[ \t]*_lampOffAt = 0;)'
    )
    if "pinWrite(PIN_1_2, false);\n    _mod12OffAt = 0;" not in text:
        m = reset_pat.search(text)
        if m:
            text = text[:m.end()] + "\n    pinWrite(PIN_1_2, false);\n    _mod12OffAt = 0;" + text[m.end():]
            print(f"  {'~' if dry else 'v'} reset cleanup MOD_1_2")
            applied += 1
        else:
            print("  ~ reset cleanup: anchor not found (skip, non-critical)")

    if not dry:
        _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# CLI
# ═══════════════════════════════════════════════════════════════════════
PATCHES = [
    ("shot_controller.py: Section B (modifier)", patch_shot_now_section_b),
    ("shot_controller.py: _send_mod_12",         patch_send_strike_and_mod12),
    ("shot_controller.py: BD1 log + mismatch",   patch_bd1_log),
    ("Fbox7.ino: MOD_1_2",                       patch_fbox),
]

def cmd_apply(dry):
    print("BoWSys v3b - dorabotka")
    print(f"Root: {ROOT}")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in PATCHES:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. arduino-cli compile --fqbn esp32:esp32:esp32 fbox32/Fbox7")
        print("  2. systemctl restart bowsys")
        print("  3. Zalit' Fbox7.ino na FBox cherez ArduinoOTA")
    if te:
        print("\nEсли x - prishli:")
        print("  sed -n '<N>,<N+40>p' server/modules/shot_controller.py  # vokrug upavshego mesta")
    return 1 if te else 0

def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands:
        print("x Net bekapov"); return 1
    latest = cands[-1]
    print(f"Otkat iz: {latest}")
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
