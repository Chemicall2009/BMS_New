import React, { useEffect, useRef, useState } from "react";
import { FBoxSnapshot, FBoxInputState, FBoxRelayState, DebugScenarioName } from "../../types";

const MaterialIcon = ({ name, className }: { name: string; className?: string }) => (
  <span className={`material-symbols-outlined ${className || ""}`}>{name}</span>
);

type LogLine = { t: number; source: string; text: string };

const INPUT_LABELS: Array<{ key: keyof FBoxInputState; pin: string; hint: string }> = [
  { key: "BD1", pin: "GPIO16", hint: "шар №1" },
  { key: "BD2", pin: "GPIO17", hint: "шар №2" },
  { key: "FOL", pin: "GPIO27", hint: "заступ (active LOW)" },
  { key: "2ND", pin: "GPIO32", hint: "2-й бросок (active LOW)" },
];

const RELAY_LABELS: Array<{ key: keyof FBoxRelayState; pin: string; label: string; latched: boolean }> = [
  { key: "PWR", pin: "GPIO12", label: "PWR", latched: true },
  { key: "CYC", pin: "GPIO13", label: "CYC", latched: false },
  { key: "1_2", pin: "GPIO14", label: "1/2", latched: false },
];

const SCENARIOS: Array<{ id: DebugScenarioName; label: string; icon: string }> = [
  { id: "strike", label: "Strike", icon: "🎳" },
  { id: "spare", label: "Spare", icon: "✓" },
  { id: "gutter", label: "Gutter", icon: "⚪" },
  { id: "open", label: "Open", icon: "◯" },
  { id: "split", label: "Split", icon: "⚠️" },
  { id: "tap7", label: "Tap 7", icon: "7️⃣" },
  { id: "tap10", label: "Tap 10", icon: "🔟" },
  { id: "foul_in_window", label: "Foul + shot", icon: "🚫" },
  { id: "foul_strike", label: "Foul + strike", icon: "🚫🎳" },
  { id: "camera_dead", label: "Camera dead", icon: "📵" },
  { id: "perfect_game", label: "Perfect Game", icon: "👑" },
];

export function FBoxMonitor() {
  const [laneId, setLaneId] = useState<number>(() => {
    try {
      const n = Number(new URLSearchParams(location.search).get("lane") || "1");
      return (n >= 1 && n <= 8) ? n : 1;
    } catch { return 1; }
  });
  const [snap, setSnap] = useState<FBoxSnapshot | null>(null);
  const [connected, setConnected] = useState<boolean>(false);
  const [log, setLog] = useState<LogLine[]>([]);
  const [dryRun, setDryRun] = useState<boolean>(false);
  const [forceRelay, setForceRelay] = useState<boolean>(true);
  const [delayMs, setDelayMs] = useState<number>(0);
  const [ignoreCamera, setIgnoreCamera] = useState<boolean>(false);
  const [busy, setBusy] = useState<string>("");
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [latencyResult, setLatencyResult] = useState<any>(null);
  const [latencyBusy, setLatencyBusy] = useState<boolean>(false);
  const [simProgress, setSimProgress] = useState<{ step: number; total: number; event: string } | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const push = (source: string, text: string) => {
    setLog(prev => [...prev.slice(-499), { t: Date.now(), source, text }]);
  };

  // Poll status every 500ms
  useEffect(() => {
    let alive = true;
    const poll = async () => {
      try {
        const r = await fetch(`/api/debug/lanes/${laneId}/status?t=${Date.now()}`);
        if (!r.ok) return;
        const j = await r.json();
        if (!alive) return;
        setSnap(j.fbox || null);
        setConnected(!!j.fbox?.connected);
      } catch {}
    };
    poll();
    const t = setInterval(poll, 500);
    return () => { alive = false; clearInterval(t); };
  }, [laneId]);

  // WS for live events
  useEffect(() => {
    let alive = true;
    let ws: WebSocket | null = null;
    const connect = () => {
      if (!alive) return;
      const proto = location.protocol === "https:" ? "wss:" : "ws:";
      ws = new WebSocket(`${proto}//${location.host}/ws`);
      wsRef.current = ws;
      ws.onopen = () => {
        try {
          ws!.send(JSON.stringify({ type: "subscribe", lane_id: laneId, role: "fbox-debug" }));
        } catch {}
      };
      ws.onmessage = (ev) => {
        try {
          const d = JSON.parse(ev.data);
          if (!d?.type) return;
          if (d.type === "SIM_PROGRESS") {
            setSimProgress({ step: d.data?.step, total: d.data?.total, event: d.data?.event });
            push("SIM", `step ${d.data?.step}/${d.data?.total}: ${d.data?.event}`);
          } else if (d.type === "INPUT_STATE_CHANGED") {
            push("HB", `inputs changed: ${JSON.stringify(d.data?.inputs)}`);
          } else if (d.type === "GAME_UPDATE") {
            // обновим snap через poll на след. тике
          }
        } catch {}
      };
      ws.onclose = () => { if (alive) setTimeout(connect, 2000); };
    };
    connect();
    return () => { alive = false; try { ws?.close(); } catch {} };
  }, [laneId]);

  // Scroll log
  useEffect(() => { logEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [log]);

  const callApi = async (path: string, body?: any, method = "POST") => {
    setBusy(path);
    try {
      const r = await fetch(path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const j = await r.json().catch(() => ({}));
      push("API", `${method} ${path} → ${r.ok ? "ok" : j?.detail || r.status}`);
      return j;
    } catch (e: any) {
      push("API", `ERR ${path}: ${e?.message || e}`);
      return null;
    } finally { setBusy(""); }
  };

  const runLatencyTest = async (count: number = 20) => {
    setLatencyBusy(true);
    try {
      const r = await fetch(`/api/camera/${laneId}/latency-test`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count, save: true }),
      });
      const j = await r.json();
      setLatencyResult(j);
      if (j?.ok) {
        push("LAT", `p50=${j.p50_ms}ms p95=${j.p95_ms}ms p99=${j.p99_ms}ms max=${j.max_ms}ms`);
        push("LAT", `saved latency=${j.saved_cameraLatencyMs}ms, timeout=${j.saved_cameraSnapshotTimeoutMs}ms`);
      } else {
        push("LAT", `FAIL: ${JSON.stringify(j?.errors?.[0] || j)}`);
      }
    } catch (e: any) { push("LAT", `ERR: ${e?.message || e}`); }
    finally { setLatencyBusy(false); }
  };

  const pressRelay = async (relay: string, state: boolean, duration_ms: number) => {
    await callApi(`/api/debug/lanes/${laneId}/relay`, { relay, state, duration_ms });
  };

  const runScenario = async (scenario: DebugScenarioName) => {
    await callApi(`/api/debug/lanes/${laneId}/scenario`, { scenario, delay_ms: delayMs, dry_run: dryRun, force_relay: forceRelay });
  };

  const sendEvent = async (event: string, params: any = {}, simStanding?: number[]) => {
    const body: any = { event, params, dry_run: dryRun, force_relay: forceRelay };
    if (simStanding !== undefined) body.sim_standing = simStanding;
    await callApi(`/api/debug/lanes/${laneId}/inject`, body);
  };

  const dot = (v: number) => (
    <span className={`inline-block w-3 h-3 rounded-full ${v ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" : "bg-slate-400"}`} />
  );

  return (
    <div className="h-full flex flex-col bg-slate-100 text-slate-900">
      {/* Header */}
      <header className="h-14 flex items-center justify-between px-6 bg-white border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-3">
          <MaterialIcon name="monitor_heart" className="text-blue-600 text-2xl" />
          <h1 className="text-lg font-black uppercase italic tracking-tight">FBox Monitor</h1>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${connected ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
            {connected ? "ONLINE" : "OFFLINE"}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-500">Дорожка</label>
          <select value={laneId} onChange={e => setLaneId(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold">
            {[1, 2, 3, 4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
          </select>
          {simProgress && (
            <span className="text-[10px] font-mono text-blue-600">
              SIM {simProgress.step}/{simProgress.total}: {simProgress.event}
            </span>
          )}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* INPUTS */}
        <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">Входы</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[9px] uppercase text-slate-400">
                <th className="text-left py-1">Pin</th>
                <th className="text-left">GPIO</th>
                <th className="text-center">Raw</th>
                <th className="text-center">Signal</th>
              </tr>
            </thead>
            <tbody>
              {INPUT_LABELS.map(it => {
                const on = snap?.inputs?.[it.key] || 0;
                return (
                  <tr key={it.key} className="border-t border-slate-100">
                    <td className="py-2 font-black text-slate-800">{it.key}</td>
                    <td className="text-xs font-mono text-slate-500">{it.pin}</td>
                    <td className="text-center">{dot(on)}</td>
                    <td className="text-center text-[10px] font-bold uppercase">
                      <span className={on ? "text-emerald-600" : "text-slate-400"}>{on ? "ACTIVE" : "off"}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="text-[10px] text-slate-400 mt-2">
            BD1/BD2 — active HIGH. FOL/2ND — active LOW (FW 6.4.0).
          </p>
          <div className="mt-3 pt-3 border-t border-slate-100 text-[10px] text-slate-500 grid grid-cols-2 gap-1">
            <div>shot: <b>{snap?.shot || "—"}</b></div>
            <div>spd: <b>{snap?.spd_cms || 0} см/с</b></div>
            <div>to_pins: <b>{snap?.to_pins || 0} мс</b></div>
            <div>t12: <b>{snap?.t12 || 0} мс</b></div>
            <div>uptime: <b>{snap?.uptime || 0} с</b></div>
            <div>ver: <b>{snap?.ver || "—"}</b></div>
            <div>rssi: <b>{snap?.rssi ?? "—"} dBm</b></div>
            <div>drops: <b>{snap?.drops ?? 0}</b></div>
          </div>
        </section>

        {/* RELAYS */}
        <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">Реле</h2>
          {RELAY_LABELS.map(it => {
            const on = snap?.relays?.[it.key] || 0;
            return (
              <div key={it.key} className="py-2 border-b border-slate-100 last:border-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    {dot(on)}
                    <span className="font-black text-sm">{it.label}</span>
                    <span className="text-[10px] font-mono text-slate-400">{it.pin}</span>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {it.latched ? (
                    <>
                      <button onClick={() => pressRelay(it.key, true, 0)}
                              className="flex-1 py-1.5 rounded bg-emerald-600 text-white text-[10px] font-black uppercase">ON</button>
                      <button onClick={() => pressRelay(it.key, false, 0)}
                              className="flex-1 py-1.5 rounded bg-slate-300 text-slate-700 text-[10px] font-black uppercase">OFF</button>
                    </>
                  ) : (
                    [500, 700, 1000].map(ms => (
                      <button key={ms} onClick={() => pressRelay(it.key, true, ms)}
                              className="flex-1 py-1.5 rounded bg-blue-600 text-white text-[10px] font-black">{ms}ms</button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
          <div className="py-2 border-b border-slate-100">
            <div className="flex items-center gap-2 mb-1">
              {dot(snap?.inputs?.LAMP || 0)}
              <span className="font-black text-sm">LAMP / STR</span>
              <span className="text-[10px] font-mono text-slate-400">GPIO15</span>
            </div>
            <div className="flex gap-1.5">
              {[500, 700, 1000].map(ms => (
                <button key={ms} onClick={() => pressRelay("LAMP", true, ms)}
                        className="flex-1 py-1.5 rounded bg-amber-600 text-white text-[10px] font-black">{ms}ms</button>
              ))}
            </div>
          </div>
          <button onClick={() => pressRelay("CYC", false, 0)}
                  className="w-full mt-2 py-2 rounded bg-rose-600 text-white text-[10px] font-black uppercase">
            ⚠ RESET ALL
          </button>
        </section>

        {/* SIM */}
        <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm xl:row-span-2">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">Симуляция</h2>

          {/* Параметры */}
          <div className="space-y-2 mb-3 p-2 bg-slate-50 rounded-lg text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={dryRun} onChange={e => setDryRun(e.target.checked)} />
              <span className="font-bold">Dry-run (не записывать в счёт)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={forceRelay} onChange={e => setForceRelay(e.target.checked)} />
              <span className="font-bold">Direct mode (CYCLE → 2600ms → modifier)</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="font-bold">Delay:</span>
              <select value={delayMs} onChange={e => setDelayMs(Number(e.target.value))}
                      className="flex-1 px-2 py-1 rounded border border-slate-200 text-xs">
                <option value={0}>мгновенно</option>
                <option value={1000}>1 с</option>
                <option value={2500}>2.5 с</option>
                <option value={3500}>3.5 с (реалистично)</option>
              </select>
            </div>
          </div>

          {/* L1 — одиночные события */}
          <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1">Одиночные</h3>
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            <button onClick={() => sendEvent("BD1_TRIP")}
                    className="py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">BD1_TRIP</button>
            <button onClick={() => sendEvent("BD2_TRIP", { dt: 375, spd: 800, to: 325 })}
                    className="py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">BD2_TRIP</button>
            <button onClick={() => sendEvent("SHOT_NOW", { spd: 800, to: 325 })}
                    className="py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">SHOT_NOW</button>
            <button onClick={() => sendEvent("FOL_DETECTED")}
                    className="py-1.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 text-[10px] font-bold">FOL_DETECTED</button>
            <button onClick={() => sendEvent("2ND_PULSE")}
                    className="py-1.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-700 text-[10px] font-bold">2ND_PULSE</button>
            <button onClick={() => sendEvent("PWR_TIMEOUT", { timeout_s: 70 })}
                    className="py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">PWR_TIMEOUT</button>
            <button onClick={() => sendEvent("SENSOR_FAULT", { sensor: "BD1" })}
                    className="py-1.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 text-[10px] font-bold">SENSOR_FAULT</button>
            <button onClick={() => sendEvent("SENSOR_OK", { sensor: "BD1" })}
                    className="py-1.5 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-[10px] font-bold">SENSOR_OK</button>
            <button onClick={() => sendEvent("BD2_TIMEOUT")}
                    className="py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">BD2_TIMEOUT</button>
            <button onClick={() => sendEvent("SHOT_TIMEOUT")}
                    className="py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">SHOT_TIMEOUT</button>
          </div>

          {/* L2/L3 — сценарии */}
          <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1">Сценарии</h3>
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            {SCENARIOS.map(sc => (
              <button key={sc.id} onClick={() => runScenario(sc.id)} disabled={!!busy}
                      className="py-2 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-black uppercase disabled:opacity-40">
                <span className="mr-1">{sc.icon}</span>{sc.label}
              </button>
            ))}
          </div>

          {/* L5 — сервис */}
          <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1 mt-3">Камера</h3>
          <div className="space-y-1.5 mb-3">
            <div className="flex gap-1.5">
              <button onClick={() => runLatencyTest(20)} disabled={latencyBusy}
                      className="flex-1 py-1.5 rounded bg-cyan-600 text-white text-[10px] font-black uppercase disabled:opacity-40">
                {latencyBusy ? "Замер..." : "Замер латентности (20×)"}
              </button>
              <button onClick={() => runLatencyTest(50)} disabled={latencyBusy}
                      className="py-1.5 px-2 rounded bg-cyan-700 text-white text-[10px] font-black disabled:opacity-40">50×</button>
            </div>
            {latencyResult?.ok && (
              <div className="text-[10px] font-mono bg-slate-50 rounded p-2 space-y-0.5">
                <div>p50: <b>{latencyResult.p50_ms}ms</b> · p95: <b className="text-cyan-700">{latencyResult.p95_ms}ms</b> · p99: <b>{latencyResult.p99_ms}ms</b></div>
                <div>min: {latencyResult.min_ms}ms · max: {latencyResult.max_ms}ms · err: {latencyResult.count_errors}</div>
                {latencyResult.saved_cameraLatencyMs !== undefined && (
                  <div className="text-emerald-700">→ saved: latency={latencyResult.saved_cameraLatencyMs}ms, timeout={latencyResult.saved_cameraSnapshotTimeoutMs}ms</div>
                )}
              </div>
            )}
          </div>
          
          <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1">Тест TV</h3>
          <div className="flex gap-1.5 mb-3">
            <button onClick={async () => {
              await fetch(`/api/debug/lanes/${laneId}/rake-indicator-toggle`,
                { method: 'POST', headers: {'Content-Type':'application/json'},
                  body: JSON.stringify({ enable: true, duration_sec: 30 }) });
              push('TEST', 'Rake indicator forced ON for 30s');
            }}
              className="flex-1 py-1.5 rounded bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black uppercase">
              🧹 Rake ON (30s)
            </button>
            <button onClick={async () => {
              await fetch(`/api/debug/lanes/${laneId}/rake-indicator-toggle`,
                { method: 'POST', headers: {'Content-Type':'application/json'},
                  body: JSON.stringify({ enable: false }) });
              push('TEST', 'Rake indicator OFF');
            }}
              className="flex-1 py-1.5 rounded bg-slate-500 hover:bg-slate-600 text-white text-[10px] font-black uppercase">
              OFF
            </button>
          </div>

<h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1">Сервис</h3>
          <div className="grid grid-cols-2 gap-1.5">
            <button onClick={() => callApi(`/api/debug/lanes/${laneId}/get_pins`)}
                    className="py-1.5 rounded bg-slate-100 text-[10px] font-bold">GET_PINS</button>
            <button onClick={() => callApi(`/api/debug/lanes/${laneId}/reset_state`)}
                    className="py-1.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">Reset state</button>
            <button onClick={() => callApi(`/api/debug/lanes/${laneId}/dump`, { what: "lane" })}
                    className="py-1.5 rounded bg-slate-100 text-[10px] font-bold">Dump lane</button>
            <button onClick={() => callApi(`/api/debug/lanes/${laneId}/dump`, { what: "fbox" })}
                    className="py-1.5 rounded bg-slate-100 text-[10px] font-bold">Dump FBox</button>
            <button onClick={() => callApi(`/api/debug/lanes/${laneId}/dump`, { what: "settings" })}
                    className="py-1.5 rounded bg-slate-100 text-[10px] font-bold">Dump settings</button>
            <button onClick={() => callApi(`/api/debug/lanes/${laneId}/dump`, { what: "registry" })}
                    className="py-1.5 rounded bg-slate-100 text-[10px] font-bold">Dump registry</button>
          </div>
        </section>

        {/* LOG */}
        <section className="xl:col-span-2 bg-slate-950 text-slate-200 rounded-xl border border-slate-800 p-3 overflow-hidden flex flex-col min-h-[300px]">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Лог</h2>
            <button onClick={() => setLog([])} className="text-[10px] font-bold text-slate-400 hover:text-white">Clear</button>
          </div>
          <div className="flex-1 overflow-y-auto font-mono text-[11px] leading-tight">
            {log.map((ln, i) => (
              <div key={i} className="py-0.5">
                <span className="text-slate-500">{new Date(ln.t).toLocaleTimeString("ru-RU")}</span>{" "}
                <span className={
                  ln.source === "SIM" ? "text-amber-400" :
                  ln.source === "API" ? "text-sky-400" :
                  ln.source === "HB" ? "text-emerald-400" : "text-slate-300"
                }>[{ln.source}]</span>{" "}
                <span>{ln.text}</span>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        </section>
      </div>
    </div>
  );
}
