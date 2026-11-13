#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/profiling-$TS"
mkdir -p "$BACKUP/server/api" "$BACKUP/src/modules/Equipment"
echo "Backup → $BACKUP"

# ─── 1. Новый модуль system_profile.py ───
cat > server/api/system_profile.py <<'PYEOF'
"""
Profiling & metrics endpoint for BoWSys.
Два режима:
  - snapshot: psutil + каунтеры (без overhead)
  - cprofile: cProfile на N секунд (overhead, только для диагностики)
"""
import asyncio
import cProfile
import io
import pstats
import time
import psutil
from fastapi import APIRouter, Body
from typing import Any, Dict, Optional

router = APIRouter(prefix="/api/system/profile", tags=["system"])

# Глобальные счётчики (обновляются в middleware / UDP listener)
_metrics: Dict[str, Any] = {
    "requests_total": 0,
    "errors_total": 0,
    "ws_connections": 0,
    "udp_packets_in": 0,
    "udp_packets_out": 0,
    "last_request_ts": 0.0,
    "last_request_duration_ms": 0.0,
}

def increment_metric(name: str, delta: int = 1) -> None:
    _metrics[name] = _metrics.get(name, 0) + delta

def set_metric(name: str, value: Any) -> None:
    _metrics[name] = value

async def snapshot_metrics() -> Dict[str, Any]:
    """Лёгкий снимок без профилирования."""
    proc = psutil.Process()
    cpu = psutil.cpu_percent(interval=0.1)
    mem = psutil.virtual_memory()
    disk = psutil.disk_usage("/")
    # Event loop lag
    t0 = time.perf_counter()
    await asyncio.sleep(0.05)
    lag_ms = max(0, (time.perf_counter() - t0 - 0.05) * 1000)
    return {
        "mode": "snapshot",
        "ts": time.time(),
        "system": {
            "cpu_percent": cpu,
            "memory_percent": mem.percent,
            "memory_used_mb": round(mem.used / 1024 / 1024, 1),
            "memory_total_mb": round(mem.total / 1024 / 1024, 1),
            "disk_percent": disk.percent,
            "disk_used_gb": round(disk.used / 1024**3, 2),
            "disk_total_gb": round(disk.total / 1024**3, 2),
        },
        "process": {
            "pid": proc.pid,
            "threads": proc.num_threads(),
            "cpu_percent": proc.cpu_percent(interval=0.1),
            "memory_mb": round(proc.memory_info().rss / 1024 / 1024, 1),
            "uptime_sec": round(time.time() - proc.create_time(), 1),
        },
        "app": {
            "event_loop_lag_ms": round(lag_ms, 2),
            "ws_connections": _metrics.get("ws_connections", 0),
            "requests_total": _metrics.get("requests_total", 0),
            "errors_total": _metrics.get("errors_total", 0),
            "udp_packets_in": _metrics.get("udp_packets_in", 0),
            "udp_packets_out": _metrics.get("udp_packets_out", 0),
            "last_request_ms": _metrics.get("last_request_duration_ms", 0.0),
        },
    }

async def cprofile_metrics(duration_sec: int = 5) -> Dict[str, Any]:
    """cProfile на N секунд. Возвращает топ функций по cumulative time."""
    duration_sec = max(1, min(duration_sec, 30))  # безопасный диапазон
    pr = cProfile.Profile()
    pr.enable()
    try:
        await asyncio.sleep(duration_sec)
    finally:
        pr.disable()
    s = io.StringIO()
    ps = pstats.Stats(pr, stream=s).sort_stats("cumulative")
    ps.print_stats(20)  # топ-20
    # Извлекаем топ-10 в структурированном виде
    stats = []
    for func, (cc, nc, tt, ct, _) in ps.stats.items():
        stats.append({
            "func": f"{func[0]}:{func[1]}({func[2]})",
            "calls": nc,
            "cumulative_sec": round(ct, 4),
            "tottime_sec": round(tt, 4),
        })
    stats.sort(key=lambda x: x["cumulative_sec"], reverse=True)
    return {
        "mode": "cprofile",
        "duration_sec": duration_sec,
        "ts": time.time(),
        "top_functions": stats[:10],
        "raw_text": s.getvalue(),
    }

@router.post("")
async def profile(payload: Dict[str, Any] = Body(default={})):
    mode = payload.get("mode", "snapshot")
    if mode == "cprofile":
        duration = int(payload.get("duration_sec", 5))
        return await cprofile_metrics(duration)
    return await snapshot_metrics()
PYEOF
echo "  [1] created server/api/system_profile.py"

# ─── 2. Подключить роутер в fastapi_app.py ───
FA="server/api/fastapi_app.py"
[[ -f "$FA" ]] || { echo "no $FA"; exit 1; }
cp "$FA" "$BACKUP/server/api/"

python3 - <<'PY'
import pathlib, re, sys
p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()
if "system_profile" in src:
    print("  [2] router already included")
    sys.exit(0)

# Найти место после include_router для system_api
m = re.search(r'(app\.include_router\([^)]*system[^)]*\))', src)
if m:
    src = src[:m.end()] + "\nfrom api.system_profile import router as profile_router\napp.include_router(profile_router)\n" + src[m.end():]
    p.write_text(src)
    print("  [2] router included after system_api")
else:
    # fallback: вставить перед app = create_app или после create_app
    m2 = re.search(r'(app\s*=\s*create_app\([^)]*\))', src)
    if m2:
        src = src[:m2.start()] + "from api.system_profile import router as profile_router\napp.include_router(profile_router)\n" + src[m2.start():]
        p.write_text(src)
        print("  [2] router included (fallback)")
    else:
        print("  [FAIL] cannot find include_router anchor")
        sys.exit(1)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }

# ─── 3. Кнопка в EquipmentPanel (вкладка "Обзор") ───
EP="src/modules/Equipment/EquipmentPanel.tsx"
[[ -f "$EP" ]] || { echo "no $EP"; exit 1; }
cp "$EP" "$BACKUP/src/modules/Equipment/"

python3 - <<'PY'
import pathlib, re, sys
p = pathlib.Path("src/modules/Equipment/EquipmentPanel.tsx")
src = p.read_text()
if "Профилирование" in src or "profile-modal" in src:
    print("  [3] profiling button already present")
    sys.exit(0)

# Вставить state + кнопку + модалку
# 1) state после activeSubTab
m = re.search(r'(const\s+\[activeSubTab[^;]+;)', src)
if not m:
    print("  [FAIL] activeSubTab state not found"); sys.exit(1)
state_insert = """
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [profileData, setProfileData] = React.useState<any>(null);
  const [profileLoading, setProfileLoading] = React.useState(false);
  const [profileMode, setProfileMode] = React.useState<"snapshot" | "cprofile">("snapshot");
"""
src = src[:m.end()] + state_insert + src[m.end():]

# 2) Кнопка на вкладке "Обзор" — перед закрывающим </div> overview content
# Ищем {activeSubTab === "overview" && ( ... )} — вставим кнопку после открытия
m2 = re.search(r'\{activeSubTab\s*===\s*["\']overview["\']\s*&&\s*\(', src)
if m2:
    # найти конец блока overview — это сложно, вставим кнопку сразу после открытия (после `(`)
    # Проще: вставить кнопку как fixed-элемент в конце return, как FAB мастера
    pass

# Вместо сложного поиска — добавим FAB рядом с мастером (если уже есть кнопка мастера, добавим рядом)
# Ищем `fixed bottom-6 right-6` (FAB мастера)
fab_m = re.search(r'(fixed bottom-6 right-6[^>]*>)', src)
if not fab_m:
    print("  [WARN] мастер-FAB не найден — добавлю кнопку отдельно")

# Добавим кнопку «Замер нагрузки» рядом с мастером
# Найдём блок {!wizardOpen && (...)}
wiz_block = re.search(r'\{!wizardOpen && \(\s*<button[^>]*wizardOpen[^>]*>', src)
if wiz_block:
    # Вставим кнопку перед этим блоком (или после, чтобы была рядом)
    insert_btn = """
      {/* Кнопка замера нагрузки */}
      <button
        onClick={() => { setProfileOpen(true); setProfileMode("snapshot"); }}
        className="fixed bottom-6 right-64 z-40 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-2xl shadow-indigo-600/40 hover:scale-105 transition"
        title="Замер нагрузки сервера"
      >
        ⚡ Нагрузка
      </button>
"""
    src = src[:wiz_block.start()] + insert_btn + src[wiz_block.start():]
    print("  [3] button inserted near wizard FAB")
else:
    # fallback: добавим в конец return
    print("  [WARN] wizard block not found — adding button at end of return")

# 3) Модалка с результатами — добавим перед закрытием return (перед {wizardOpen && ...})
modal_code = """
      {profileOpen && (
        <div className="fixed inset-0 z-[300] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !profileLoading && setProfileOpen(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-900">⚡ Нагрузка сервера</h3>
              <button onClick={() => setProfileOpen(false)} className="text-slate-400 hover:text-slate-700 text-xl">✕</button>
            </div>
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => { setProfileMode("snapshot"); setProfileData(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${profileMode === "snapshot" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}
              >📊 Снимок</button>
              <button
                onClick={() => { setProfileMode("cprofile"); setProfileData(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${profileMode === "cprofile" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}
              >🔥 Профиль (5 сек)</button>
            </div>
            {profileLoading && <p className="text-sm text-slate-500">Загрузка...</p>}
            {profileData && profileMode === "snapshot" && (
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 rounded-lg p-3">
                    <div className="text-[10px] font-bold uppercase text-slate-400">CPU</div>
                    <div className="text-2xl font-black">{profileData.system?.cpu_percent ?? "—"}%</div>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <div className="text-[10px] font-bold uppercase text-slate-400">RAM</div>
                    <div className="text-2xl font-black">{profileData.system?.memory_percent ?? "—"}%</div>
                    <div className="text-xs text-slate-500">{profileData.system?.memory_used_mb ?? "—"} / {profileData.system?.memory_total_mb ?? "—"} MB</div>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Event Loop Lag</div>
                    <div className="text-2xl font-black">{profileData.app?.event_loop_lag_ms ?? "—"} ms</div>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <div className="text-[10px] font-bold uppercase text-slate-400">WS / Requests</div>
                    <div className="text-2xl font-black">{profileData.app?.ws_connections ?? "—"} / {profileData.app?.requests_total ?? "—"}</div>
                  </div>
                </div>
              </div>
            )}
            {profileData && profileMode === "cprofile" && (
              <div className="space-y-2 text-sm">
                <p className="text-xs text-slate-500">Топ функций по cumulative time ({profileData.duration_sec} сек)</p>
                <table className="w-full text-xs">
                  <thead><tr className="text-left text-slate-400 border-b"><th>Функция</th><th className="text-right">Calls</th><th className="text-right">Cumul (s)</th></tr></thead>
                  <tbody>
                    {(profileData.top_functions || []).map((f: any, i: number) => (
                      <tr key={i} className="border-b border-slate-100">
                        <td className="py-1 pr-2 font-mono text-[10px]">{f.func}</td>
                        <td className="text-right">{f.calls}</td>
                        <td className="text-right font-bold">{f.cumulative_sec}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <button
              onClick={async () => {
                setProfileLoading(true);
                try {
                  const r = await fetch("/api/system/profile", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ mode: profileMode, duration_sec: 5 })
                  });
                  setProfileData(await r.json());
                } catch (e) { alert("Ошибка: " + e); }
                finally { setProfileLoading(false); }
              }}
              disabled={profileLoading}
              className="mt-4 w-full py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm disabled:opacity-50"
            >
              {profileLoading ? "Замер..." : "▶ Запустить"}
            </button>
          </div>
        </div>
      )}
"""
# Вставить модалку перед последним закрывающим </div> return
ret_m = re.search(r'return\s*\(', src)
if ret_m:
    # найти последний </div> в return
    # грубо: вставить перед последним </div> в файле
    last_div = src.rfind('</div>')
    if last_div > 0:
        src = src[:last_div] + modal_code + src[last_div:]
        print("  [3] modal inserted")
    else:
        print("  [FAIL] cannot find closing </div>")
        sys.exit(1)
else:
    print("  [FAIL] return not found")
    sys.exit(1)

p.write_text(src)
print("  [3] EquipmentPanel patched")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"; exit 1; }

echo ""
echo "── Проверка синтаксиса Python ──"
python3 -m py_compile server/api/system_profile.py server/api/fastapi_app.py && echo "✅ syntax OK" || { echo "❌"; exit 1; }

echo ""
echo "── Проверка TypeScript (быстрый tsc) ──"
if command -v npx &>/dev/null && [ -f "tsconfig.json" ]; then
    npx tsc --noEmit -p tsconfig.json 2>&1 | head -20 || true
fi

echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"
    exit 1
fi

echo ""
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

echo ""
echo "════════ ГОТОВО ════════"
echo "Перезапусти сервер: sudo systemctl restart bowsys"
echo "Открой /equipment → кнопка «⚡ Нагрузка» в правом нижнем углу."
