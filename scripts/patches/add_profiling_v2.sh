#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

FA="server/api/fastapi_app.py"
EP="src/modules/Equipment/EquipmentPanel.tsx"
[[ -f "$FA" ]] && [[ -f "$EP" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/profiling-v2-$TS"
mkdir -p "$BACKUP/server/api" "$BACKUP/src/modules/Equipment"
cp "$FA" "$BACKUP/server/api/"
cp "$EP" "$BACKUP/src/modules/Equipment/"
echo "Backup → $BACKUP"

# ── 0. Проверить psutil ──
echo ""
echo "── psutil ──"
if python3 -c "import psutil; print('psutil', psutil.__version__)" 2>/dev/null; then
    echo "  ✅ psutil есть"
else
    echo "  ⚠️ psutil нет — установка..."
    pip install psutil 2>&1 | tail -3 || pip3 install psutil 2>&1 | tail -3 || {
        echo "  ❌ не удалось установить psutil. Поставь вручную: pip install psutil"
        exit 1
    }
fi

# ── 1. Удалить ненужный system_profile.py ──
[[ -f "server/api/system_profile.py" ]] && rm -f "server/api/system_profile.py" && echo "  [0] удалён system_profile.py (не нужен)"

# ── 2. Вставить endpoint в fastapi_app.py ──
echo ""
echo "── ПАТЧ fastapi_app.py ──"
FA="$FA" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FA"]); src = p.read_text()
orig = src

if '/api/system/profile' in src:
    print("  [skip] endpoint already exists")
    sys.exit(0)

# Найти @app.get("/api/system/monitor-v2")
m = re.search(r'(@app\.get\("/api/system/monitor-v2"\))', src)
if not m:
    print("  [FAIL] monitor-v2 anchor not found")
    sys.exit(2)

profile_endpoint = '''
    @app.post("/api/system/profile")
    async def api_system_profile(payload: Dict[str, Any] = Body(default={})):
        """Замер нагрузки: snapshot (без overhead) или cprofile (5 сек)."""
        import asyncio as _asyncio, cProfile as _cp, io as _io, pstats as _ps, time as _time
        mode = (payload or {}).get("mode", "snapshot")
        try:
            import psutil as _psutil
        except ImportError:
            return {"error": "psutil not installed", "mode": mode}

        if mode == "cprofile":
            duration = max(1, min(int((payload or {}).get("duration_sec", 5)), 30))
            pr = _cp.Profile()
            pr.enable()
            try:
                await _asyncio.sleep(duration)
            finally:
                pr.disable()
            s = _io.StringIO()
            ps_obj = _ps.Stats(pr, stream=s).sort_stats("cumulative")
            ps_obj.print_stats(20)
            stats_list = []
            for func, (cc, nc, tt, ct, _d) in ps_obj.stats.items():
                stats_list.append({
                    "func": f"{func[0]}:{func[1]}({func[2]})",
                    "calls": nc,
                    "cumulative_sec": round(ct, 4),
                    "tottime_sec": round(tt, 4),
                })
            stats_list.sort(key=lambda x: x["cumulative_sec"], reverse=True)
            return {
                "mode": "cprofile",
                "duration_sec": duration,
                "ts": _time.time(),
                "top_functions": stats_list[:10],
            }

        # snapshot
        proc = _psutil.Process()
        cpu = _psutil.cpu_percent(interval=0.1)
        mem = _psutil.virtual_memory()
        disk = _psutil.disk_usage("/")
        t0 = _time.perf_counter()
        await _asyncio.sleep(0.05)
        lag_ms = max(0, (_time.perf_counter() - t0 - 0.05) * 1000)
        return {
            "mode": "snapshot",
            "ts": _time.time(),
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
                "uptime_sec": round(_time.time() - proc.create_time(), 1),
            },
            "app": {
                "event_loop_lag_ms": round(lag_ms, 2),
            },
        }

'''

src = src[:m.start()] + profile_endpoint + src[m.start():]
p.write_text(src)
print("  [2] endpoint /api/system/profile вставлен в create_app")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }

python3 -m py_compile "$FA" && echo "  ✅ fastapi_app.py syntax OK" || {
    echo "❌ syntax error"
    cp "$BACKUP/server/api/fastapi_app.py" "$FA"
    exit 1
}

# ── 3. Кнопка + модалка в EquipmentPanel ──
echo ""
echo "── ПАТЧ EquipmentPanel.tsx ──"
EP="$EP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["EP"]); src = p.read_text()
orig = src

if 'profileOpen' in src:
    print("  [skip] already patched")
    sys.exit(0)

# 3.1 State — после wizardOpen
m = re.search(r'(const\s+\[wizardLane[^;]+;)', src)
if not m:
    m = re.search(r'(const\s+\[wizardOpen[^;]+;)', src)
if not m:
    print("  [FAIL] wizardOpen/wizardLane state not found")
    sys.exit(2)
state = '''
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [profileData, setProfileData] = React.useState<any>(null);
  const [profileLoading, setProfileLoading] = React.useState(false);
  const [profileMode, setProfileMode] = React.useState<"snapshot" | "cprofile">("snapshot");
'''
src = src[:m.end()] + state + src[m.end():]
print("  [3.1] state added")

# 3.2 Кнопка — рядом с FAB мастера (left-64 = 256px от правого края)
wiz_fab = re.search(
    r'(\{!wizardOpen && \(\s*<button[^>]*Мастер калибровки[^>]*>[\s\S]*?</button>\s*\)\})',
    src
)
if not wiz_fab:
    print("  [FAIL] wizard FAB block not found")
    sys.exit(3)

new_btn = '''
      {/* Кнопка замера нагрузки — рядом с мастером */}
      <button
        onClick={() => { setProfileMode("snapshot"); setProfileData(null); setProfileOpen(true); }}
        className="fixed bottom-6 right-72 z-40 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-2xl shadow-indigo-600/40 hover:scale-105 transition"
        title="Замер нагрузки сервера"
      >
        ⚡ Нагрузка
      </button>
'''
src = src[:wiz_fab.end()] + new_btn + src[wiz_fab.end():]
print("  [3.2] button added near wizard FAB")

# 3.3 Модалка — перед последним </div> (перед `);` в return)
# Найти последний `</div>\n  );\n};`
tail_m = re.search(r'(\n</div>\s*\n\s*\);\s*\n\};)', src)
if not tail_m:
    print("  [FAIL] cannot find tail </div>);};")
    sys.exit(4)

modal = '''
      {profileOpen && (
        <div className="fixed inset-0 z-[300] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !profileLoading && setProfileOpen(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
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
            {profileLoading && <p className="text-sm text-slate-500">Замер...</p>}
            {profileData && profileMode === "snapshot" && (
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">CPU system</div>
                  <div className="text-2xl font-black">{profileData.system?.cpu_percent ?? "—"}%</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">CPU process</div>
                  <div className="text-2xl font-black">{profileData.process?.cpu_percent ?? "—"}%</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">RAM system</div>
                  <div className="text-2xl font-black">{profileData.system?.memory_percent ?? "—"}%</div>
                  <div className="text-xs text-slate-500">{profileData.system?.memory_used_mb ?? "—"} / {profileData.system?.memory_total_mb ?? "—"} MB</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">RAM process</div>
                  <div className="text-2xl font-black">{profileData.process?.memory_mb ?? "—"} MB</div>
                  <div className="text-xs text-slate-500">threads: {profileData.process?.threads ?? "—"}</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Event loop lag</div>
                  <div className="text-2xl font-black">{profileData.app?.event_loop_lag_ms ?? "—"} ms</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Uptime</div>
                  <div className="text-2xl font-black">{Math.round((profileData.process?.uptime_sec ?? 0) / 60)} мин</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3 col-span-2">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Disk</div>
                  <div className="text-lg font-black">{profileData.system?.disk_percent ?? "—"}%</div>
                  <div className="text-xs text-slate-500">{profileData.system?.disk_used_gb ?? "—"} / {profileData.system?.disk_total_gb ?? "—"} GB</div>
                </div>
              </div>
            )}
            {profileData && profileMode === "cprofile" && (
              <div className="space-y-2 text-sm">
                <p className="text-xs text-slate-500">Топ-10 функций по cumulative time ({profileData.duration_sec} сек)</p>
                <table className="w-full text-xs">
                  <thead><tr className="text-left text-slate-400 border-b"><th className="py-1">Функция</th><th className="text-right">Calls</th><th className="text-right">Cumul (s)</th></tr></thead>
                  <tbody>
                    {(profileData.top_functions || []).map((f: any, i: number) => (
                      <tr key={i} className="border-b border-slate-100">
                        <td className="py-1 pr-2 font-mono text-[10px] break-all">{f.func}</td>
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
                } catch (e: any) { alert("Ошибка: " + (e?.message || e)); }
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
'''

src = src[:tail_m.start()] + modal + src[tail_m.start():]
print("  [3.3] modal added before tail </div>")

p.write_text(src)
print("  [3] EquipmentPanel patched")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"; exit 1; }

# ── 4. Build ──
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

# ── 5. SW bump ──
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

# ── 6. Перезапуск сервера ──
echo ""
echo "── ПЕРЕЗАПУСК СЕРВЕРА ──"
if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
    sleep 2
    systemctl status bowsys --no-pager -l | head -5
else
    echo "  ⚠️ systemd bowsys не активен. Перезапусти вручную:"
    echo "     sudo systemctl restart bowsys"
fi

echo ""
echo "════════ ГОТОВО ════════"
echo "На /equipment — кнопка «⚡ Нагрузка» рядом с мастером (справа, левее него)."
echo ""
echo "Можно проверить через API:"
echo "  curl -s -X POST http://127.0.0.1:3000/api/system/profile \\"
echo "    -H 'Content-Type: application/json' -d '{\"mode\":\"snapshot\"}' | python3 -m json.tool"
echo ""
echo "  curl -s -X POST http://127.0.0.1:3000/api/system/profile \\"
echo "    -H 'Content-Type: application/json' -d '{\"mode\":\"cprofile\",\"duration_sec\":5}' | python3 -m json.tool"
