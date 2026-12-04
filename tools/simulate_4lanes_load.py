#!/usr/bin/env python3
"""
30-минутный нагрузочный симулятор игры на 4 дорожках BoWSys с мониторингом ресурсов сервера.
"""
import json
import random
import signal
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime

SERVER = "http://192.168.2.134:3000"
LANES = [1, 2, 3, 4]
DURATION_SEC = 30 * 60  # 30 минут
THEMES = ["modern-dark", "mortal-kombat", "mario", "cyber-neon"]
PLAYER_POOLS = [
    ["Алексей", "Марина", "Дмитрий"],
    ["Иван", "Ольга", "Сергей", "Анна"],
    ["Максим", "Елена"],
    ["Артём", "Виктория", "Николай"],
]

stop_requested = False


def handle_sig(signum, frame):
    global stop_requested
    stop_requested = True
    print("\n🛑 Получен сигнал остановки, завершаем тестовые игры...", flush=True)


signal.signal(signal.SIGINT, handle_sig)
signal.signal(signal.SIGTERM, handle_sig)


def req(method: str, path: str, body: dict | None = None, timeout: float = 6.0):
    url = f"{SERVER}{path}"
    data = json.dumps(body).encode("utf-8") if body is not None else None
    headers = {"Content-Type": "application/json"} if data is not None else {}
    r = urllib.request.Request(url, data=data, headers=headers, method=method)
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(r, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            dt_ms = (time.perf_counter() - t0) * 1000.0
            return resp.status, json.loads(raw) if raw else {}, dt_ms
    except urllib.error.HTTPError as e:
        dt_ms = (time.perf_counter() - t0) * 1000.0
        try:
            err_body = json.loads(e.read().decode("utf-8", errors="replace"))
        except Exception:
            err_body = {"error": str(e)}
        return e.code, err_body, dt_ms
    except Exception as e:
        dt_ms = (time.perf_counter() - t0) * 1000.0
        return 0, {"error": str(e)}, dt_ms


def start_lane(lane_id: int):
    players = PLAYER_POOLS[(lane_id - 1) % len(PLAYER_POOLS)]
    theme = THEMES[(lane_id - 1) % len(THEMES)]
    req("POST", f"/api/display/lane/{lane_id}/theme", {"theme": theme})
    code, res, ms = req(
        "POST",
        f"/api/lanes/{lane_id}/start",
        {
            "players": players,
            "duration": 60,
            "mode": "time",
            "tariff": {"name": "Нагрузочный тест", "price": 1200},
            "payment_type": "prepaid",
        },
        timeout=15.0,
    )
    return code == 200, ms, res


def stop_all_lanes():
    for lid in LANES:
        req("POST", f"/api/lanes/{lid}/stop", {})


def sample_metrics():
    _, mon, _ = req("GET", "/api/system/monitor-v2")
    _, prof, _ = req("POST", "/api/system/profile", {"mode": "snapshot"})
    cpu = (mon.get("cpu") or {}).get("percent")
    load1 = ((mon.get("cpu") or {}).get("load_avg") or [None])[0]
    mem_pct = (mon.get("mem") or {}).get("percent")
    mem_used_mb = round(((mon.get("mem") or {}).get("used") or 0) / (1024 * 1024), 1)
    proc_rss_mb = (prof.get("process") or {}).get("memory_mb")
    lag_ms = (prof.get("app") or {}).get("event_loop_lag_ms")
    return {
        "cpu_pct": cpu,
        "load1": load1,
        "mem_pct": mem_pct,
        "mem_used_mb": mem_used_mb,
        "proc_rss_mb": proc_rss_mb,
        "lag_ms": lag_ms,
    }


def main():
    print(f"🚀 Старт 30-минутной симуляции игры на дорожках {LANES} ({SERVER})", flush=True)
    for lid in LANES:
        ok, ms, res = start_lane(lid)
        print(f"  🎳 Дорожка {lid}: старт={'OK' if ok else 'ERR'} ({ms:.0f} мс)", flush=True)

    t_start = time.time()
    t_end = t_start + DURATION_SEC
    next_metrics_at = t_start
    total_shots = 0
    total_games = len(LANES)
    errors = 0
    latencies = []
    metrics_history = []

    try:
        while not stop_requested and time.time() < t_end:
            now = time.time()
            if now >= next_metrics_at:
                m = sample_metrics()
                metrics_history.append(m)
                elapsed_min = int((now - t_start) // 60)
                rem_min = max(0, int((t_end - now) // 60))
                avg_lat = round(sum(latencies[-50:]) / len(latencies[-50:]), 1) if latencies else 0.0
                print(
                    f"[{datetime.now().strftime('%H:%M:%S')}] +{elapsed_min:02d}м (ост. {rem_min:02d}м) | "
                    f"Бросков: {total_shots} | Партий: {total_games} | Ошибок: {errors} | "
                    f"API avg: {avg_lat}мс | CPU: {m['cpu_pct']}% (load {m['load1']}) | "
                    f"RAM: {m['mem_used_mb']}МБ ({m['mem_pct']}%) | BoWSys RSS: {m['proc_rss_mb']}МБ | "
                    f"Loop lag: {m['lag_ms']}мс",
                    flush=True,
                )
                next_metrics_at = now + 30.0

            lid = random.choice(LANES)
            st_code, st_data, _ = req("GET", f"/api/lanes/{lid}")
            lane = (st_data or {}).get("lane") or {}

            if st_code != 200 or not lane:
                errors += 1
                time.sleep(1.0)
                continue

            if lane.get("status") != "busy" or lane.get("gameOver") or lane.get("game_over"):
                ok, ms, _ = start_lane(lid)
                if ok:
                    total_games += 1
                else:
                    errors += 1
                time.sleep(0.5)
                continue

            standing = lane.get("standingPins") or lane.get("standing_pins") or list(range(1, 11))
            avail = len(standing) if isinstance(standing, list) else 10
            if avail <= 0:
                avail = 10

            # Реалистичное распределение попаданий
            r = random.random()
            if r < 0.22:
                pins_hit = avail  # страйк или спэр
            elif r < 0.30:
                pins_hit = 0      # промах / жёлоб
            else:
                pins_hit = random.randint(1, avail)

            is_foul = random.random() < 0.03
            speed_cms = random.randint(520, 880)

            code, _, dt_ms = req(
                "POST",
                f"/api/lanes/{lid}/manual_shot",
                {"pins_hit": pins_hit, "is_foul": is_foul, "speed_cms": speed_cms},
            )
            latencies.append(dt_ms)
            if code == 200:
                total_shots += 1
            else:
                errors += 1

            # Пауза 1.2–2.4 сек между бросками в клубе (4 дорожки)
            time.sleep(random.uniform(1.2, 2.4))
    finally:
        print("\n🧹 Остановка тестовых сессий на дорожках 1..4...", flush=True)
        stop_all_lanes()

        max_cpu = max((x["cpu_pct"] or 0 for x in metrics_history), default=0)
        max_rss = max((x["proc_rss_mb"] or 0 for x in metrics_history), default=0)
        max_lag = max((x["lag_ms"] or 0 for x in metrics_history), default=0)
        avg_api = round(sum(latencies) / len(latencies), 1) if latencies else 0

        print("═══════════════════════════════════════════════════════════════", flush=True)
        print("📊 ИТОГИ 30-МИНУТНОГО НАГРУЗОЧНОГО ТЕСТА (4 ДОРОЖКИ)", flush=True)
        print(f"  • Всего выполнено бросков: {total_shots}", flush=True)
        print(f"  • Сыграно партий:          {total_games}", flush=True)
        print(f"  • Ошибок API:              {errors}", flush=True)
        print(f"  • Среднее время ответа API:{avg_api} мс", flush=True)
        print(f"  • Пиковая нагрузка CPU:    {max_cpu}%", flush=True)
        print(f"  • Пиковая память BoWSys:   {max_rss} МБ", flush=True)
        print(f"  • Пиковый Event Loop Lag:  {max_lag} мс", flush=True)
        print("═══════════════════════════════════════════════════════════════", flush=True)


if __name__ == "__main__":
    main()
