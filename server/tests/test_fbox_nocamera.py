#!/usr/bin/env python3
"""BoWSys — FBox FOL test without camera or physical sensor.

Шлёт FOL_DETECTED и BD1_TRIP прямо в UDP :8888 от 127.0.0.1.
Сервер обрабатывает как настоящие события FBox → WS → TV.

  TEST B: FOL без шара  → должен появиться countdown и через 8 с cancel
  TEST A: FOL + BD1     → должен подтвердиться FOUL (foul=true)

Логи читаются из runtime/logs/server.log. Камера не участвует.
"""
import argparse, asyncio, json, re, socket, sys, time, urllib.request
from pathlib import Path

SERVER = "127.0.0.1"
EVT_PORT = 8888
API = f"http://{SERVER}:3000"
LOG = Path("runtime/logs/server.log")


def api(path, method="GET", body=None):
    req = urllib.request.Request(f"{API}{path}", method=method)
    data = json.dumps(body).encode() if body is not None else None
    if data:
        req.add_header("Content-Type", "application/json")
    with urllib.request.urlopen(req, data, timeout=5) as r:
        return json.loads(r.read())


def udp(msg):
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.sendto(msg.encode(), (SERVER, EVT_PORT))
    s.close()
    print(f"  → UDP {SERVER}:{EVT_PORT}  {msg}")


def log_pos():
    return len(LOG.read_text(errors="replace").splitlines()) if LOG.is_file() else 0


def log_since(n, pattern):
    if not LOG.is_file():
        return []
    lines = LOG.read_text(errors="replace").splitlines()[n:]
    rx = re.compile(pattern, re.I)
    return [l for l in lines if rx.search(l) and "HB:" not in l]


async def run(lane):
    print(f"=== FBox FOL test (lane {lane}, БЕЗ камеры, эмуляция UDP) ===\n")

    h = api("/api/health")
    print(f"[0] Server: {h['status']} v{h['version']}, WS clients: {h['ws_subscribers']}")
    gs = api("/api/settings")["settings"]["gameSettings"]
    print(f"    foulsEnabled = {gs.get('foulsEnabled')}, foulLockMs = {gs.get('foulLockMs')}")
    if not gs.get("foulsEnabled"):
        print("    (enabling fouls...)")
        api("/api/settings", "PUT", {"gameSettings": {"foulsEnabled": True}})

    print(f"\n[1] Start game on lane {lane}")
    api(f"/api/lanes/{lane}/start", "POST",
        {"players": ["Test"], "duration": 10, "mode": "time"})
    time.sleep(1.5)
    st = api(f"/api/lanes/{lane}")["lane"].get("status")
    print(f"    status = {st}")
    if st != "busy":
        print("  FAIL: lane не busy")
        return 1

    # ── TEST B: FOL без шара ─────────────────────────────────────────
    print(f"\n[2] TEST B: FOL без шара (ожидаем countdown → cancel через 8 с)")
    n0 = log_pos()
    udp("FOL_DETECTED")
    await asyncio.sleep(2.0)

    d = api(f"/api/display/lane/{lane}")
    fp = d.get("foul_countdown") or d.get("foulCountdown")
    print(f"    через 2s: foul_countdown = {fp}")
    has_countdown = bool(fp and fp.get("active"))
    has_pending = bool(d.get("foul_pending") or d.get("foulPending"))

    await asyncio.sleep(8.0)
    lane_after = api(f"/api/lanes/{lane}")["lane"]
    fp_after = lane_after.get("foulPending") or lane_after.get("foul_pending")
    foul_after = lane_after.get("foul")
    print(f"    через 10s: foul_pending = {fp_after}, foul = {foul_after}")

    logs_b = log_since(n0, r"foul|FOL")
    print(f"    лог ({len(logs_b)}):")
    for l in logs_b[-6:]:
        print(f"      {l[:130]}")

    ok_b = has_pending and not fp_after and not foul_after

    # ── TEST A: FOL + BD1 ────────────────────────────────────────────
    print(f"\n[3] TEST A: FOL + BD1 через 1s (ожидаем FOUL CONFIRMED)")
    n1 = log_pos()
    udp("FOL_DETECTED")
    await asyncio.sleep(1.0)
    udp("BD1_TRIP")
    await asyncio.sleep(2.5)

    lane_c = api(f"/api/lanes/{lane}")["lane"]
    foul_confirmed = lane_c.get("foul")
    fp_c = lane_c.get("foulPending") or lane_c.get("foul_pending")
    print(f"    foul = {foul_confirmed}, foul_pending = {fp_c}")

    logs_a = log_since(n1, r"foul|FOL")
    print(f"    лог ({len(logs_a)}):")
    for l in logs_a[-8:]:
        print(f"      {l[:130]}")

    ok_a = foul_confirmed is True

    print(f"\n[4] Stop game")
    api(f"/api/lanes/{lane}/stop", "POST")

    print("\n" + "═" * 52)
    print(f"ИТОГО:  TEST B (cancel) {'✓ PASS' if ok_b else '✗ FAIL'}   ·   TEST A (confirm) {'✓ PASS' if ok_a else '✗ FAIL'}")
    print("═" * 52)
    if ok_a and ok_b:
        print(f"\nСерверная фол-логика работает.")
        print(f"Теперь открой /tv/{lane} в браузере и повтори заступ физически —")
        print("на ТВ должна появиться пилюля ЗАСТУП + баннер FOUL при подтверждении.")
    return 0 if (ok_a and ok_b) else 1


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--lane", type=int, default=1)
    a = p.parse_args()
    return asyncio.run(run(a.lane))


if __name__ == "__main__":
    sys.exit(main())
