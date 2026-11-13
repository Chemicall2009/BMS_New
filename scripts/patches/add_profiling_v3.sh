#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

FA="server/api/fastapi_app.py"
EP="src/modules/Equipment/EquipmentPanel.tsx"
[[ -f "$FA" ]] && [[ -f "$EP" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/profiling-v3-$TS"
mkdir -p "$BACKUP/server/api" "$BACKUP/src/modules/Equipment"
cp "$FA" "$BACKUP/server/api/"
cp "$EP" "$BACKUP/src/modules/Equipment/"
echo "Backup → $BACKUP"

# ── 1. Endpoint в fastapi_app.py (с 5 пробелами) ──
echo ""
echo "── ПАТЧ fastapi_app.py (indent=5) ──"
FA="$FA" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FA"]); src = p.read_text()

if '/api/system/profile' in src:
    print("  [skip] endpoint already exists")
    sys.exit(0)

# Найти точный отступ monitor-v2
m = re.search(r'^(\s*)@app\.get\("/api/system/monitor-v2"\)', src, re.MULTILINE)
if not m:
    print("  [FAIL] monitor-v2 anchor not found")
    sys.exit(2)
indent = m.group(1)
print(f"  indent: {len(indent)} пробелов (repr={repr(indent)})")

# Endpoint с тем же отступом
I = indent  # 5 пробелов
endpoint = (
    f'{I}@app.post("/api/system/profile")\n'
    f'{I}async def api_system_profile(payload: Dict[str, Any] = Body(default={{}})):\n'
    f'{I}    """Замер нагрузки: snapshot (без overhead) или cprofile (5 сек)."""\n'
    f'{I}    import asyncio as _asyncio, cProfile as _cp, io as _io, pstats as _ps, time as _time\n'
    f'{I}    mode = (payload or {{}}).get("mode", "snapshot")\n'
    f'{I}    try:\n'
    f'{I}        import psutil as _psutil\n'
    f'{I}    except ImportError:\n'
    f'{I}        return {{"error": "psutil not installed", "mode": mode}}\n'
    f'{I}\n'
    f'{I}    if mode == "cprofile":\n'
    f'{I}        duration = max(1, min(int((payload or {{}}).get("duration_sec", 5)), 30))\n'
    f'{I}        pr = _cp.Profile()\n'
    f'{I}        pr.enable()\n'
    f'{I}        try:\n'
    f'{I}            await _asyncio.sleep(duration)\n'
    f'{I}        finally:\n'
    f'{I}            pr.disable()\n'
    f'{I}        s = _io.StringIO()\n'
    f'{I}        ps_obj = _ps.Stats(pr, stream=s).sort_stats("cumulative")\n'
    f'{I}        ps_obj.print_stats(20)\n'
    f'{I}        stats_list = []\n'
    f'{I}        for func, (cc, nc, tt, ct, _d) in ps_obj.stats.items():\n'
    f'{I}            stats_list.append({{\n'
    f'{I}                "func": f"{{func[0]}}:{{func[1]}}({{func[2]}})",\n'
    f'{I}                "calls": nc,\n'
    f'{I}                "cumulative_sec": round(ct, 4),\n'
    f'{I}                "tottime_sec": round(tt, 4),\n'
    f'{I}            }})\n'
    f'{I}        stats_list.sort(key=lambda x: x["cumulative_sec"], reverse=True)\n'
    f'{I}        return {{\n'
    f'{I}            "mode": "cprofile",\n'
    f'{I}            "duration_sec": duration,\n'
    f'{I}            "ts": _time.time(),\n'
    f'{I}            "top_functions": stats_list[:10],\n'
    f'{I}        }}\n'
    f'{I}\n'
    f'{I}    proc = _psutil.Process()\n'
    f'{I}    cpu = _psutil.cpu_percent(interval=0.1)\n'
    f'{I}    mem = _psutil.virtual_memory()\n'
    f'{I}    disk = _psutil.disk_usage("/")\n'
    f'{I}    t0 = _time.perf_counter()\n'
    f'{I}    await _asyncio.sleep(0.05)\n'
    f'{I}    lag_ms = max(0, (_time.perf_counter() - t0 - 0.05) * 1000)\n'
    f'{I}    return {{\n'
    f'{I}        "mode": "snapshot",\n'
    f'{I}        "ts": _time.time(),\n'
    f'{I}        "system": {{\n'
    f'{I}            "cpu_percent": cpu,\n'
    f'{I}            "memory_percent": mem.percent,\n'
    f'{I}            "memory_used_mb": round(mem.used / 1024 / 1024, 1),\n'
    f'{I}            "memory_total_mb": round(mem.total / 1024 / 1024, 1),\n'
    f'{I}            "disk_percent": disk.percent,\n'
    f'{I}            "disk_used_gb": round(disk.used / 1024**3, 2),\n'
    f'{I}            "disk_total_gb": round(disk.total / 1024**3, 2),\n'
    f'{I}        }},\n'
    f'{I}        "process": {{\n'
    f'{I}            "pid": proc.pid,\n'
    f'{I}            "threads": proc.num_threads(),\n'
    f'{I}            "cpu_percent": proc.cpu_percent(interval=0.1),\n'
    f'{I}            "memory_mb": round(proc.memory_info().rss / 1024 / 1024, 1),\n'
    f'{I}            "uptime_sec": round(_time.time() - proc.create_time(), 1),\n'
    f'{I}        }},\n'
    f'{I}        "app": {{\n'
    f'{I}            "event_loop_lag_ms": round(lag_ms, 2),\n'
    f'{I}        }},\n'
    f'{I}    }}\n'
    f'{I}\n'
)

src = src[:m.start()] + endpoint + src[m.start():]
p.write_text(src)
print(f"  [1] endpoint вставлен перед monitor-v2 (indent={len(I)})")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }

python3 -m py_compile "$FA" && echo "  ✅ syntax OK" || {
    echo "❌ syntax error:"
    python3 -c "import ast; ast.parse(open('$FA').read())" 2>&1 | head -5
    cp "$BACKUP/server/api/fastapi_app.py" "$FA"
    exit 1
}

# ── 2. EquipmentPanel: state + кнопка + модалка ──
echo ""
echo "── ПАТЧ EquipmentPanel.tsx ──"
EP="$EP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["EP"]); src = p.read_text()

if 'profileOpen' in src:
    print("  [skip] already patched")
    sys.exit(0)

# 2.1 State после wizardLane
m = re.search(r'(const\s+\[wizardLane[^;]+;)', src)
if not m:
    m = re.search(r'(const\s+\[wizardOpen[^;]+;)', src)
if not m:
    print("  [FAIL] wizardLane/wizardOpen state not found"); sys.exit(2)
state = (
    '\n  const [profileOpen, setProfileOpen] = React.useState(false);'
    '\n  const [profileData, setProfileData] = React.useState<any>(null);'
    '\n  const [profileLoading, setProfileLoading] = React.useState(false);'
    '\n  const [profileMode, setProfileMode] = React.useState<"snapshot" | "cprofile">("snapshot");\n'
)
src = src[:m.end()] + state + src[m.end():]
print("  [2.1] state added")

# 2.2 Кнопка — перед FAB мастера
fab_block = re.search(r'(\{!wizardOpen && \(\s*<button[^>]*>\s*🎯\s*Мастер калибровки)', src)
if not fab_block:
    print("  [FAIL] wizard FAB block not found"); sys.exit(3)

btn = (
    '\n      <button\n'
    '        onClick={() => { setProfileMode("snapshot"); setProfileData(null); setProfileOpen(true); }}\n'
    '        className="fixed bottom-6 right-72 z-40 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-2xl shadow-indigo-600/40 hover:scale-105 transition"\n'
    '        title="Замер нагрузки сервера"\n'
    '      >\n'
    '        ⚡ Нагрузка\n'
    '      </button>\n'
)
src = src[:fab_block.start()] + btn + src[fab_block.start():]
print("  [2.2] button added before wizard FAB")

# 2.3 Модалка — перед последним </div>);};
tail_m = re.search(r'(\n</div>\s*\n\s*\);\s*\n\};)', src)
if not tail_m:
    print("  [FAIL] cannot find tail"); sys.exit(4)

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
print("  [2.3] modal added")

p.write_text(src)
print("  [2] EquipmentPanel patched")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"; exit 1; }

# ── 3. Build ──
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

# ── 4. SW bump ──
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

# ── 5. Restart ──
echo ""
echo "── ПЕРЕЗАПУСК ──"
if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
    sleep 2
    systemctl status bowsys --no-pager -l | head -5
else
    echo "  ⚠️ перезапусти вручную: sudo systemctl restart bowsys"
fi

echo ""
echo "════════ ГОТОВО ════════"
echo "Проверка API:"
echo "  curl -s -X POST http://127.0.0.1:3000/api/system/profile \\"
echo "    -H 'Content-Type: application/json' -d '{\"mode\":\"snapshot\"}' | python3 -m json.tool"
echo ""
echo "UI: /equipment → ⚡ Нагрузка (рядом с мастером)"
