import { useState, useEffect, useCallback, useRef } from 'react';
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { EquipmentState, ESP32Cam, BCM, SystemSettings, DiscoveredDevice, NetworkSettings, Lane } from "../../types";
import { CameraCalibrationModal } from "./CameraCalibrationModal";
import { AndroidTVPanel } from "./AndroidTVPanel";
import { CalibrationWizard } from "./CalibrationWizard";
import { CameraBindingModal } from "./CameraBindingModal";
import { FirmwarePanel } from "./FirmwarePanel";
import { LaneTimingCardV3 } from "./LaneTimingCardV3";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MaterialIcon = ({ name, className, onClick }: { name: string; className?: string; onClick?: () => void }) => (
  <span className={cn("material-symbols-outlined", className)} onClick={onClick}>{name}</span>
);


function laneNumber(raw: any): number {
  if (typeof raw === "number" && Number.isFinite(raw)) return Math.trunc(raw);
  const m = String(raw ?? "").match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

function formatUptime(sec: number): string {
  const v = Math.max(0, Math.floor(Number(sec) || 0));
  if (!v) return "—";
  const d = Math.floor(v / 86400), h = Math.floor((v % 86400) / 3600), m = Math.floor((v % 3600) / 60);
  return [d ? d + "д" : "", h ? h + "ч" : "", m + "м"].filter(Boolean).join(" ");
}


function RakeCalibrationCard() {
  const [lane, setLane] = React.useState(1);
  const [img, setImg] = React.useState<string | null>(null);
  const [natural, setNatural] = React.useState({ w: 1280, h: 800 });
  const [points, setPoints] = React.useState<{ x: number; y: number }[]>([]);
  const [state, setState] = React.useState<any>(null);
  const [msg, setMsg] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const load = async () => {
    setBusy(true); setMsg("");
    try {
      const r = await fetch(`/api/camera/${lane}/snapshot?t=${Date.now()}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j?.detail || "нет кадра");
      setImg(j.image);
      setPoints([]);
      setState(null);
    } catch (e: any) {
      setMsg(e?.message || "Камера недоступна");
    } finally { setBusy(false); }
  };
  React.useEffect(() => { load(); }, [lane]);

  const addPoint = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * natural.w);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * natural.h);
    setPoints(prev => (prev.length >= 4 ? prev : [...prev, { x, y }]));
  };

  const save = async () => {
    if (points.length === 0) { setMsg("Отметьте хотя бы 2 точки на граблях"); return; }
    setBusy(true); setMsg("");
    try {
      const r = await fetch(`/api/camera/${lane}/rake_calibration`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ points: points.map(p => ({ ...p, r: 16 })) }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j?.detail || "ошибка сохранения");
      setMsg("Метки сохранены");
    } catch (e: any) { setMsg(e?.message || "Ошибка"); }
    finally { setBusy(false); }
  };

  const check = async () => {
    setBusy(true); setMsg("");
    try {
      const r = await fetch(`/api/camera/${lane}/rake_state`);
      const j = await r.json();
      setState(j);
    } catch { setMsg("Не удалось проверить"); }
    finally { setBusy(false); }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-700 flex items-center gap-2">
            <MaterialIcon name="auto_awesome_motion" className="text-blue-600" /> Калибровка грабель
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">
            Отметьте 2–4 точки на граблях в верхнем (нулевом) положении. Если при игре метки смещаются — грабли в работе.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select value={lane} onChange={e => setLane(Number(e.target.value))}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-bold">
            {[1,2,3,4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
          </select>
          <button onClick={load} disabled={busy} className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold disabled:opacity-50">
            Обновить кадр
          </button>
          <button onClick={save} disabled={busy || points.length === 0} className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-50">
            Сохранить метки
          </button>
          <button onClick={check} disabled={busy} className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-50">
            Проверить
          </button>
        </div>
      </div>

      {state && (
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-black uppercase ${
          !state.configured ? "bg-slate-100 text-slate-500" : state.in_place ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
        }`}>
          <span className="size-2 rounded-full bg-current" />
          {!state.configured ? "Не откалибровано" : state.in_place ? "Грабли на месте" : "Грабли в работе"}
          {state.configured && typeof state.score === "number" ? ` · ${state.score}` : ""}
        </div>
      )}
      {msg && <p className="text-xs font-bold text-slate-500">{msg}</p>}

      <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-950 select-none">
        {img ? (
          <div className="relative cursor-crosshair" onClick={addPoint}>
            <img src={img} alt="rake" className="w-full h-auto opacity-90"
                 onLoad={e => setNatural({ w: (e.target as HTMLImageElement).naturalWidth || 1280, h: (e.target as HTMLImageElement).naturalHeight || 800 })} />
            {points.map((p, i) => (
              <div key={i} className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                   style={{ left: `${(p.x / natural.w) * 100}%`, top: `${(p.y / natural.h) * 100}%` }}>
                <div className="size-4 rounded-full border-2 border-white bg-blue-500 shadow-lg" />
                <span className="absolute left-5 -top-1 text-[10px] font-black text-white drop-shadow">{i + 1}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-48 flex items-center justify-center text-slate-500 text-xs font-bold uppercase">
            {busy ? "Загрузка кадра…" : "Кадр недоступен"}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span>Отмечено точек: {points.length} / 4 · клик по кадру добавляет метку</span>
        {points.length > 0 && (
          <button onClick={() => setPoints([])} className="font-bold hover:text-rose-600">Сбросить метки</button>
        )}
      </div>
    </div>
  );
}

function TimerNum({ label, hint, value, min, max, step, onChange }: any) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-0">
      <div>
        <p className="text-xs font-bold text-slate-700">{label}</p>
        {hint && <p className="text-[10px] text-slate-400">{hint}</p>}
      </div>
      <div className="flex items-center gap-1.5">
        <input type="number" min={min} max={max} step={step || 1} value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-20 px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-center font-bold outline-none" />
        <span className="text-[10px] text-slate-400 font-bold">{label.includes("сек") ? "сек" : label.includes("мс") ? "мс" : ""}</span>
      </div>
    </div>
  );
}



function LaneTimingCardV2({ settings, onUpdateSettings }: any) {
  const [selLane, setSelLane] = useState<number>(1);
  const [laneData, setLaneData] = useState<any>(null);
  const [camInfo, setCamInfo] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<number>(0);
  const [latencyBusy, setLatencyBusy] = useState<boolean>(false);
  const [latencyResult, setLatencyResult] = useState<any>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([
        fetch(`/api/lanes/${selLane}/timing-v2?t=${Date.now()}`).catch(() => null),
        fetch(`/api/camera/${selLane}/calibration?t=${Date.now()}`).catch(() => null),
      ]);
      if (r1 && r1.ok) setLaneData(await r1.json());
      if (r2 && r2.ok) setCamInfo(await r2.json());
      setLastUpdated(Date.now());
    } catch (e) { console.warn("timing refresh", e); }
    finally { setLoading(false); }
  }, [selLane]);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 5000);
    return () => clearInterval(t);
  }, [refresh]);

  const gs = settings?.gameSettings || {};
  const hybrid = laneData?.hybridEnabled ?? gs.hybridSnapshotEnabled ?? false;
  const knownLat = laneData?.cameraLatencyMs ?? gs.cameraLatencyMs ?? 0;
  const snapTimeout = laneData?.cameraSnapshotTimeoutMs ?? gs.cameraSnapshotTimeoutMs ?? 1500;
  const actualLat = laneData?.actualLatencyMs;
  const snapStatus = laneData?.snapStatus || "no_data";
  const guardDelay = laneData?.guardDownDelayMs ?? gs.guardDownDelayMs ?? 1300;
  const modWindow = laneData?.strikeModifierWindowMs ?? gs.strikeModifierWindowMs ?? 2600;
  const spd = Number(laneData?.spd_cms || 0);
  const toPins = Number(laneData?.to_pins_ms || 0);

  const setGs = (patch: any) => onUpdateSettings?.({ ...settings, gameSettings: { ...gs, ...patch } });

  const measureLatency = async () => {
    setLatencyBusy(true);
    try {
      const r = await fetch(`/api/camera/${selLane}/latency-test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: 20, save: true }),
      });
      const j = await r.json();
      setLatencyResult(j);
      if (j?.ok && j.saved_cameraLatencyMs !== undefined) {
        setGs({
          cameraLatencyMs: j.saved_cameraLatencyMs,
          cameraSnapshotTimeoutMs: j.saved_cameraSnapshotTimeoutMs,
        });
      }
      refresh();
    } catch (e) { console.error(e); }
    finally { setLatencyBusy(false); }
  };

  const warnings: string[] = [];
  if (camInfo && camInfo.is_live === false) {
    warnings.push("Камера возвращает эталон — проверь питание и URL");
  }
  if (hybrid && !knownLat) {
    warnings.push("Гибрид включён, но латентность не задана (0). Нажми «Замерить латентность».");
  }
  if (hybrid && knownLat && snapTimeout < knownLat * 1.2) {
    warnings.push(`Таймаут ${snapTimeout} мс < известной латентности ${knownLat}×1.2 — снимки будут падать`);
  }
  if (snapStatus === "slow") {
    warnings.push(`Реальная латентность ${Math.round(actualLat)} мс > 1.5× известной (${knownLat}) — риск пропуска окна модификатора`);
  }
  if (snapStatus === "warm") {
    warnings.push(`Латентность ${Math.round(actualLat)} мс незначительно выше известной (${knownLat}) — следи за стабильностью`);
  }

  const snapStatusColor =
    snapStatus === "ok" ? "bg-emerald-500" :
    snapStatus === "warm" ? "bg-amber-500" :
    snapStatus === "slow" ? "bg-rose-500" : "bg-slate-400";
  const snapStatusLabel =
    snapStatus === "ok" ? "OK" :
    snapStatus === "warm" ? "WARM" :
    snapStatus === "slow" ? "SLOW" : "—";

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="font-black text-lg">Камера и тайминги</h3>
          <p className="text-xs text-slate-500">
            Визуальный контроль снимков — подстраивай таймеры в реальном времени
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selLane}
            onChange={e => setSelLane(Number(e.target.value))}
            className="px-2 py-1 text-xs border rounded"
          >
            {[1, 2, 3, 4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
          </select>
          {camInfo?.is_live ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white uppercase">● LIVE</span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-300 text-slate-600 uppercase">OFFLINE</span>
          )}
          {lastUpdated > 0 && (
            <span className="text-[10px] text-slate-400 font-mono">
              {new Date(lastUpdated).toLocaleTimeString("ru-RU")}
            </span>
          )}
          <button
            onClick={refresh}
            disabled={loading}
            className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-bold disabled:opacity-40"
          >
            {loading ? "..." : "Обновить"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
        <div className="bg-slate-50 rounded-lg p-2">
          <div className="text-[10px] text-slate-500 uppercase font-bold">Разрешение</div>
          <div className="font-mono font-bold">
            {camInfo?.width && camInfo?.height ? `${camInfo.width}×${camInfo.height}` : "—"}
          </div>
        </div>
        <div className="bg-slate-50 rounded-lg p-2">
          <div className="text-[10px] text-slate-500 uppercase font-bold">Скорость</div>
          <div className="font-mono font-bold">{spd} см/с</div>
        </div>
        <div className="bg-slate-50 rounded-lg p-2">
          <div className="text-[10px] text-slate-500 uppercase font-bold">До кегль</div>
          <div className="font-mono font-bold">{toPins} мс</div>
        </div>
        <div className="bg-slate-50 rounded-lg p-2">
          <div className="text-[10px] text-slate-500 uppercase font-bold">Снимок в</div>
          <div className="font-mono font-bold">
            {laneData?.lastSnapshotAt
              ? new Date(laneData.lastSnapshotAt * 1000).toLocaleTimeString("ru-RU")
              : "—"}
          </div>
        </div>
      </div>

      <div className={`rounded-xl p-3 border-2 ${hybrid ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-slate-50"}`}>
        <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${hybrid ? "bg-emerald-600 text-white" : "bg-slate-400 text-white"}`}>
              {hybrid ? "ГИБРИД" : "LEGACY"}
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-black text-white ${snapStatusColor}`}>
              SNAP: {snapStatusLabel}
            </span>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={!!hybrid}
                onChange={e => setGs({ hybridSnapshotEnabled: e.target.checked })}
              />
              <span className="text-xs font-bold">Снимок ДО CYCLE</span>
            </label>
          </div>
          {hybrid && (
            <button
              onClick={measureLatency}
              disabled={latencyBusy}
              className="px-3 py-1 rounded bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold disabled:opacity-40"
            >
              {latencyBusy ? "Замер..." : "Замерить латентность"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-500 uppercase font-bold">Латентность камеры (мс)</span>
            <input
              type="number"
              min={0}
              max={10000}
              step={50}
              value={knownLat}
              onChange={e => setGs({ cameraLatencyMs: Number(e.target.value) })}
              className="px-2 py-1 border rounded text-xs font-mono"
            />
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-500 uppercase font-bold">Таймаут снимка (мс)</span>
            <input
              type="number"
              min={300}
              max={8000}
              step={100}
              value={snapTimeout}
              onChange={e => setGs({ cameraSnapshotTimeoutMs: Number(e.target.value) })}
              className="px-2 py-1 border rounded text-xs font-mono"
            />
          </label>
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-500 uppercase font-bold">Реальная латентность</span>
            <div className="px-2 py-1 border rounded text-xs font-mono bg-white">
              {actualLat != null ? `${Math.round(actualLat)} мс` : "—"}
            </div>
          </div>
        </div>

        <div className="mt-3">
          <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Последовательность</div>
          <div className="flex items-center gap-1 text-[10px] font-mono flex-wrap">
            {hybrid ? (
              <>
                <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">SHOT_NOW</span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-800 font-bold">
                  СНИМОК ~{actualLat != null ? Math.round(actualLat) : knownLat || "?"} мс
                </span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">CYCLE</span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                  +{modWindow} мс → модификатор
                </span>
              </>
            ) : (
              <>
                <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">SHOT_NOW</span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">CYCLE</span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                  пауза {guardDelay} мс
                </span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-800 font-bold">СНИМОК</span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                  +{modWindow} мс → модификатор
                </span>
              </>
            )}
          </div>
        </div>

        {latencyResult?.ok && (
          <div className="mt-2 text-[10px] font-mono bg-white border rounded p-2 space-y-0.5">
            <div>
              p50: <b>{latencyResult.p50_ms}ms</b> · p95: <b className="text-cyan-700">{latencyResult.p95_ms}ms</b>
              {" · "} p99: <b>{latencyResult.p99_ms}ms</b> · max: {latencyResult.max_ms}ms
            </div>
            {latencyResult.saved_cameraLatencyMs !== undefined && (
              <div className="text-emerald-700">
                ✓ сохранено: latency={latencyResult.saved_cameraLatencyMs}ms, timeout={latencyResult.saved_cameraSnapshotTimeoutMs}ms
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
        <label className={`flex flex-col gap-0.5 ${hybrid ? "opacity-50" : ""}`}>
          <span className="text-[10px] text-slate-500 uppercase font-bold">
            Пауза до снимка (мс){hybrid ? " — только legacy" : ""}
          </span>
          <input
            type="number"
            min={200}
            max={6000}
            step={100}
            value={guardDelay}
            disabled={hybrid}
            onChange={e => setGs({ guardDownDelayMs: Number(e.target.value) })}
            className="px-2 py-1 border rounded text-xs font-mono disabled:bg-slate-100"
          />
        </label>
        <label className="flex flex-col gap-0.5">
          <span className="text-[10px] text-slate-500 uppercase font-bold">Окно модификатора (мс)</span>
          <input
            type="number"
            min={2000}
            max={3500}
            step={100}
            value={modWindow}
            onChange={e => setGs({ strikeModifierWindowMs: Number(e.target.value) })}
            className="px-2 py-1 border rounded text-xs font-mono"
          />
        </label>
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] text-slate-500 uppercase font-bold">Режим</span>
          <div className={`px-2 py-1 rounded text-xs font-bold text-center ${hybrid ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
            {hybrid ? "HYBRID" : "LEGACY"}
          </div>
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="space-y-1">
          {warnings.map((w, i) => (
            <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <span>⚠️</span>
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


function LaneTimingCard({ settings, onUpdateSettings }: any) {
  const [selectedLane, setSelectedLane] = React.useState(1);
  const [timing, setTiming] = React.useState<any>(null);
  const [flash, setFlash] = React.useState(false);
  const [lastSeenShotState, setLastSeenShotState] = React.useState<string>("");
  const lastSnapRef = React.useRef<number>(0);
  const gs = settings?.gameSettings || {};

  React.useEffect(() => {
    let alive = true;
    const poll = async () => {
      try {
        const r = await fetch(`/api/lanes/${selectedLane}/timing?t=${Date.now()}`);
        if (!r.ok) return;
        const j = await r.json();
        if (!alive) return;
        setTiming(j);
        const snapAt = Number(j.last_snapshot_at || 0);
        if (snapAt > lastSnapRef.current) {
          lastSnapRef.current = snapAt;
          setFlash(true);
          setTimeout(() => setFlash(false), 900);
        }
        if (j.shot_state && j.shot_state !== lastSeenShotState) {
          setLastSeenShotState(j.shot_state);
        }
      } catch {}
    };
    poll();
    const t = setInterval(poll, 1500);
    return () => { alive = false; clearInterval(t); };
  }, [selectedLane]);

  const postImpact = Number(gs.postImpactMs ?? 2600);
  const guardDelay = Number(gs.guardDownDelayMs ?? 1300);
  const modWindow = Number(gs.strikeModifierWindowMs ?? 2600);
  const toPins = Number(timing?.to_pins_ms || 0);
  const spd = Number(timing?.spd_cms || 0);
  const hasLive = toPins > 0;

  // Тайминги относительно BD2 (T=0). Если снимков не было — берём типичное 325 мс.
  const tPins = hasLive ? toPins : 325;
  const tShotNow = tPins + postImpact;
  const tCycle = tShotNow;
  const tCamera = tCycle + guardDelay;
  const tModifier = tCycle + modWindow;
  const totalT = Math.max(tModifier, 1);
  const pShot = (tShotNow / totalT) * 100;
  const pCam = (tCamera / totalT) * 100;

  const setGs = (patch: any) => onUpdateSettings?.({ ...settings, gameSettings: { ...gs, ...patch } });

  const shotState = timing?.shot_state || "IDLE";
  const stateColor =
    shotState === "SHOT_READY" ? "bg-emerald-500" :
    shotState === "GUARD_DOWN" ? "bg-amber-500" :
    shotState === "BD1_WAIT" || shotState === "BD2_WAIT" ? "bg-blue-500" :
    shotState === "AWAIT_MANUAL" ? "bg-rose-500" : "bg-slate-300";

  return (
    <div className={cn(
      "bg-white p-6 rounded-2xl border shadow-sm transition-all duration-200",
      flash ? "border-emerald-500 ring-4 ring-emerald-200 scale-[1.005]" : "border-slate-200"
    )}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-700 flex items-center gap-2">
            <MaterialIcon name="photo_camera" className={flash ? "text-emerald-500" : "text-blue-600"} />
            Камера и тайминги
            {flash && (
              <span className="text-emerald-500 font-black animate-pulse text-[10px] px-2 py-0.5 bg-emerald-100 rounded">
                📸 СНИМОК
              </span>
            )}
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">
            Визуальный контроль снимков камеры — подстраивай таймеры в реальном времени
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase", stateColor, "text-white")}>
            <span className="size-1.5 bg-white rounded-full" />
            {shotState}
          </span>
          <select
            value={selectedLane}
            onChange={(e) => setSelectedLane(Number(e.target.value))}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold outline-none"
          >
            {[1,2,3,4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
          </select>
        </div>
      </div>

      {/* Live статусы */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
          <p className="text-[10px] font-bold uppercase text-slate-400">Скорость</p>
          <p className="text-lg font-black text-slate-800 tabular-nums">
            {spd > 0 ? `${(spd * 0.036).toFixed(1)} км/ч` : '—'}
          </p>
          <p className="text-[10px] text-slate-400">{toPins > 0 ? `до кеглей ${toPins} мс` : 'нет броска'}</p>
        </div>
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
          <p className="text-[10px] font-bold uppercase text-slate-400">SHOT_NOW / CYCLE</p>
          <p className="text-lg font-black text-slate-800 tabular-nums">{tShotNow} мс</p>
          <p className="text-[10px] text-slate-400">BD2 + {postImpact}</p>
        </div>
        <div className={cn(
          "p-3 rounded-lg border transition-all",
          flash ? "bg-emerald-50 border-emerald-300" : "bg-slate-50 border-slate-100"
        )}>
          <p className="text-[10px] font-bold uppercase text-slate-400">📸 Камера</p>
          <p className="text-lg font-black text-slate-800 tabular-nums">{tCamera} мс</p>
          <p className="text-[10px] text-slate-400">CYC + {guardDelay}</p>
        </div>
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
          <p className="text-[10px] font-bold uppercase text-slate-400">Модификатор</p>
          <p className="text-lg font-black text-slate-800 tabular-nums">{tModifier} мс</p>
          <p className="text-[10px] text-slate-400">CYC + {modWindow}</p>
        </div>
      </div>

      {/* Timeline bar */}
      <div className="mb-4">
        <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">
          <span>BD2</span>
          <span className="text-blue-500">SHOT_NOW / CYC</span>
          <span className="text-emerald-600">📸 Камера</span>
          <span className="text-amber-600">Модификатор</span>
        </div>
        <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden">
          <div className="absolute top-0 left-0 h-full bg-blue-400/70"
               style={{ width: `${pShot}%` }} />
          <div className="absolute top-0 h-full bg-emerald-400/80"
               style={{ left: `${pShot}%`, width: `${pCam - pShot}%` }} />
          <div className="absolute top-0 h-full bg-amber-400/80"
               style={{ left: `${pCam}%`, width: `${100 - pCam}%` }} />
          {flash && (
            <div className="absolute top-0 h-full w-1.5 bg-white shadow-[0_0_12px_3px_rgba(255,255,255,0.95)]"
                 style={{ left: `${pCam}%`, transform: "translateX(-50%)" }} />
          )}
          {/* Маркер BD2 (начало) */}
          <div className="absolute top-0 left-0 h-full w-0.5 bg-slate-900" />
        </div>
        <div className="flex justify-between text-[10px] text-slate-400 mt-1 tabular-nums">
          <span>0</span>
          <span>{tShotNow}</span>
          <span>{tCamera}</span>
          <span>{tModifier} мс</span>
        </div>
      </div>

      {/* Редактируемые таймеры */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
        <TimerNum
          label="Post impact (BD2 → SHOT_NOW), мс"
          hint="Пауза после удара, чтобы кегли улеглись"
          value={postImpact}
          min={100} max={5000} step={100}
          onChange={(v: number) => setGs({ postImpactMs: v })}
        />
        <TimerNum
          label="Guard delay (SHOT_NOW → камера), мс"
          hint="Опускание грабель перед снимком"
          value={guardDelay}
          min={200} max={3000} step={100}
          onChange={(v: number) => setGs({ guardDownDelayMs: v })}
        />
        <TimerNum
          label="Окно модификатора (CYC → STR/1-2), мс"
          hint="Должно быть 2500–3000 для шасси"
          value={modWindow}
          min={1000} max={3500} step={100}
          onChange={(v: number) => setGs({ strikeModifierWindowMs: v })}
        />
      </div>
    </div>
  );
}

function TimersPanel({ settings, onUpdateSettings }: { settings: any; onUpdateSettings?: (s: any) => void }) {
  const gs = settings?.gameSettings || {};
  const tv = settings?.tvSettings || {};
  const setGame = (patch: any) => onUpdateSettings?.({ ...settings, gameSettings: { ...gs, ...patch } });
  const setTv = (patch: any) => onUpdateSettings?.({ ...settings, tvSettings: { ...tv, ...patch } });

  // v5.10.0: polarity auto-calibration
  const [polCalibrating, setPolCalibrating] = React.useState(false);
  const [polResult, setPolResult] = React.useState<any>(null);
  const [polLane, setPolLane] = React.useState(1);
  const runPolCalibrate = async () => {
    setPolCalibrating(true);
    try {
      const r = await fetch(`/api/debug/lanes/${polLane}/polarity-calibrate`, {
        method: 'POST', headers: {'Content-Type':'application/json'}, body: '{}'
      });
      const j = await r.json();
      if (r.ok) setPolResult(j);
      else alert('Ошибка: ' + (j.detail || 'unknown'));
    } catch (e) { alert('Ошибка: ' + e); }
    finally { setPolCalibrating(false); }
  };
  const applyPolCalibrate = async () => {
    if (!polResult?.recommendations) return;
    const pol: any = {};
    for (const k of ['bd1','bd2','fol','2nd']) {
      if (polResult.recommendations[k]) pol[k] = polResult.recommendations[k].recommended_polarity;
    }
    const r = await fetch(`/api/debug/lanes/${polLane}/polarity-apply`, {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ polarity: pol })
    });
    const j = await r.json();
    if (r.ok) {
      alert('✓ Применено на ' + j.devices_updated + ' устройство(а)');
      setPolResult(null);
      onUpdateSettings?.({...settings, gameSettings: {...gs, sensorPolarity: j.sensorPolarity}});
    } else alert('Ошибка: ' + (j.detail || 'unknown'));
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-black uppercase italic tracking-tight text-slate-900">Таймеры и задержки</h3>
        <p className="text-xs text-slate-400">Все значения сохраняются сразу и применяются сервером без перезапуска.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h4 className="text-[11px] font-black uppercase tracking-widest text-blue-600 mb-2">Бросок / грабли</h4>
          <div className="flex items-center justify-between gap-3 py-2 border-b border-slate-100">
            <div>
              <p className="text-xs font-bold text-slate-700">Проверка кегль при старте</p>
              <p className="text-[10px] text-slate-400">Гард → снимок → 10/10 кегль; иначе пересчёт</p>
            </div>
            <input type="checkbox" checked={Boolean(gs.preflightEnabled ?? true)}
              onChange={(e) => setGame({ preflightEnabled: e.target.checked })}
              className="size-5 accent-emerald-600" />
          </div>
          <div className="flex items-center justify-between gap-3 py-2 border-b border-slate-100">
            <div>
              <p className="text-xs font-bold text-slate-700">Учитывать грабли</p>
              <p className="text-[10px] text-slate-400">Выкл. — сервер не шлёт CYCLE/HALF/STRIKE, FBox работает сам; на ТВ только информация</p>
            </div>
            <input type="checkbox" checked={Boolean(gs.rakeControlEnabled ?? true)}
              onChange={(e) => setGame({ rakeControlEnabled: e.target.checked })}
              className="size-5 accent-blue-600" />
          </div>
          <div className="flex items-center justify-between gap-3 py-2 border-b border-slate-100">
            <div>
              <p className="text-xs font-bold text-slate-700">Команда гарда</p>
              <p className="text-[10px] text-slate-400">Что отправлять после удара</p>
            </div>
            <select value={gs.guardDownCommand || "CYCLE"} onChange={(e) => setGame({ guardDownCommand: e.target.value })}
              className="px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold">
              <option value="CYCLE">CYCLE (стандарт)</option>
              <option value="HALF_CYCLE">HALF_CYCLE</option>
              <option value="NONE">Не отправлять</option>
            </select>
          </div>
          <TimerNum label="Пауза до снимка, мс" hint="Ожидание опускания гарда" value={Number(gs.guardDownDelayMs ?? 1800)} min={200} max={6000} step={100}
               onChange={(v: number) => setGame({ guardDownDelayMs: v })} />
          <TimerNum label="Ожидание возврата грабель, сек" hint="Сколько ждать грабли в исходном положении" value={Number(gs.rakeReturnTimeoutSec ?? 15)} min={5} max={60}
               onChange={(v: number) => setGame({ rakeReturnTimeoutSec: v })} />
          <TimerNum label="Порог датчика грабель" hint="Больше — грабли считаются не в исходном положении" value={Number(gs.rakeThreshold ?? 60)} min={10} max={150}
               onChange={(v: number) => setGame({ rakeThreshold: v })} />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h4 className="text-[11px] font-black uppercase tracking-widest text-violet-600 mb-2">Защитные таймеры FBox (sensor fault / safety)</h4>
          <p className="text-[10px] text-amber-600 font-bold mb-2">Таймеры датчиков/прошивки применяются на FBox после прошивки 6.2.1; серверные задержки (гард, снимок) — сразу.</p>
          <TimerNum label="Ожидание BD2 (sensor fault), мс" hint="BD1 без BD2 → синтетический бросок по safety-таймеру"
               value={Number(gs.sensorFaultWaitMs ?? 4000)} min={500} max={15000} step={100}
               onChange={(v: number) => setGame({ sensorFaultWaitMs: v })} />
          <TimerNum label="Неизвестная скорость → до кегль, мс" hint="Защитное время, если скорость не посчитана"
               value={Number(gs.safetyToPinsMs ?? 3500)} min={500} max={15000} step={100}
               onChange={(v: number) => setGame({ safetyToPinsMs: v })} />
          <TimerNum label="Время после удара (post impact), мс" hint="Пауза перед запросом SHOT_NOW"
               value={Number(gs.postImpactMs ?? 2600)} min={300} max={10000} step={100}
               onChange={(v: number) => setGame({ postImpactMs: v })} />
          <TimerNum label="Блокировка команд после фола, мс" hint="CYCLE/HALF/STRIKE игнорируются после FOL"
               value={Number(gs.foulLockMs ?? 800)} min={0} max={5000} step={100}
               onChange={(v: number) => setGame({ foulLockMs: v })} />
          <TimerNum label="Аварийное опускание гарда, мс" hint="Если сервер не ответил после SHOT_NOW"
               value={Number(gs.safeGuardMs ?? 2500)} min={500} max={10000} step={100}
               onChange={(v: number) => setGame({ safeGuardMs: v })} />
          <TimerNum label="Гард после подлёта шара, мс" hint="Через сколько после достижения кегль опускать грабли"
               value={Number(gs.guardLeadMs ?? 150)} min={0} max={3000} step={50}
               onChange={(v: number) => setGame({ guardLeadMs: v })} />
          <TimerNum label="Коэффициент скорости шара" hint="1.0 = норма; 0.1 если скорость завышена в 10 раз"
               value={Number(gs.ballSpeedScale ?? 1)} min={0.01} max={10} step={0.01}
               onChange={(v: number) => setGame({ ballSpeedScale: v })} />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          {/* v5.5.1: гибридная логика снимка */}
          <div className="border-t pt-3 mt-3">
            <div className="text-xs font-bold text-slate-600 mb-2">📸 Гибридный режим камеры</div>
            <label className="flex items-center gap-2 text-xs mb-2 cursor-pointer">
              <input type="checkbox"
                     checked={!!(settings?.gameSettings?.hybridSnapshotEnabled)}
                     onChange={e => onUpdateSettings?.({ gameSettings: { ...(settings?.gameSettings||{}), hybridSnapshotEnabled: e.target.checked } })} />
              <span>Снимок ДО CYCLE (гибрид)</span>
            </label>
            <label className="flex items-center gap-2 text-xs mb-1">
              <span className="w-48">Латентность камеры (мс):</span>
              <input type="number" min={0} max={10000} step={50}
                     value={Number(settings?.gameSettings?.cameraLatencyMs ?? 0)}
                     onChange={e => onUpdateSettings?.({ gameSettings: { ...(settings?.gameSettings||{}), cameraLatencyMs: Number(e.target.value) } })}
                     className="w-24 px-2 py-1 border rounded text-xs" />
              <span className="text-slate-400 text-[10px]">0 = авто</span>
            </label>
            <label className="flex items-center gap-2 text-xs">
              <span className="w-48">Таймаут снимка (мс):</span>
              <input type="number" min={300} max={8000} step={100}
                     value={Number(settings?.gameSettings?.cameraSnapshotTimeoutMs ?? 1500)}
                     onChange={e => onUpdateSettings?.({ gameSettings: { ...(settings?.gameSettings||{}), cameraSnapshotTimeoutMs: Number(e.target.value) } })}
                     className="w-24 px-2 py-1 border rounded text-xs" />
            </label>
          </div>
{/* v5.6.0: полярность датчиков */}
          <div className="border-t pt-3 mt-3">
            <div className="text-xs font-bold text-slate-600 mb-2">⚡ Полярность датчиков</div>
            <p className="text-[10px] text-slate-400 mb-2">
              Активный уровень сигнала. Применяется на FBox через <code>SET_POLARITY</code> (FW ≥ 6.5.0).
            </p>
            {(["bd1", "bd2", "fol", "2nd"] as const).map(key => {
              const labels: Record<string, {name: string, hint: string}> = {
                bd1: { name: "BD1", hint: "1-й датчик шара" },
                bd2: { name: "BD2", hint: "2-й датчик шара" },
                fol: { name: "FOL", hint: "линия заступа" },
                "2nd": { name: "2ND", hint: "флаг 2-го броска" },
              };
              const cur = (settings?.gameSettings?.sensorPolarity?.[key] || "high").toLowerCase();
              return (
                <div key={key} className="flex items-center gap-2 mb-1.5 text-xs">
                  <span className="w-12 font-mono font-bold text-slate-700">{labels[key].name}</span>
                  <span className="w-32 text-[10px] text-slate-400">{labels[key].hint}</span>
                  <div className="flex gap-1">
                    {(["high", "low"] as const).map(lv => (
                      <button key={lv} type="button"
                              onClick={() => onUpdateSettings?.({ gameSettings: { ...(settings?.gameSettings || {}), sensorPolarity: { ...(settings?.gameSettings?.sensorPolarity || {}), [key]: lv } } })}
                              className={cn("px-3 py-1 rounded text-[10px] font-black uppercase border transition-all",
                                cur === lv
                                  ? (lv === "high" ? "bg-emerald-500 text-white border-emerald-600" : "bg-rose-500 text-white border-rose-600")
                                  : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"
                              )}>
                        {lv}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            <button type="button"
                    onClick={async () => {
                      try {
                        const r = await fetch("/api/debug/reapply_polarity", { method: "POST" });
                        const j = await r.json();
                        alert(`Полярность отправлена на ${j.devices_updated || 0} устройств(а)`);
                      } catch (e) { alert("Ошибка: " + e); }
                    }}
                    className="mt-2 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-600">
              📡 Применить на FBox
            </button>

            {/* v5.10.0: авто-калибровка полярности */}
            <div className="mt-3 pt-3 border-t border-slate-200">
              <div className="text-xs font-bold text-slate-600 mb-2">📐 Калибровка полярности (авто)</div>
              <p className="text-[10px] text-slate-500 mb-2">
                1. Убери шар с дорожки, не касайся датчиков.<br/>
                2. Нажми «Зафиксировать покой» — прочитаю raw GPIO и предложу полярность.
              </p>
              <div className="flex items-center gap-2 mb-2">
                <select value={polLane} onChange={e => setPolLane(Number(e.target.value))}
                        className="px-2 py-1 rounded border border-slate-200 text-xs font-bold">
                  {[1,2,3,4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
                </select>
                <button type="button" onClick={runPolCalibrate} disabled={polCalibrating}
                        className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-[10px] font-black uppercase disabled:opacity-40">
                  {polCalibrating ? 'Читаю...' : '📐 Зафиксировать покой'}
                </button>
              </div>
              {polResult?.recommendations && (
                <div className="bg-slate-50 border border-slate-200 rounded p-2 text-[10px] font-mono space-y-1">
                  <div className="font-black text-slate-700 mb-1">Рекомендации:</div>
                  {['bd1','bd2','fol','2nd'].map(k => {
                    const r = polResult.recommendations[k];
                    if (!r) return null;
                    const changed = r.recommended_polarity !== r.current_polarity;
                    return (
                      <div key={k} className={changed ? 'text-amber-700 font-black' : 'text-slate-600'}>
                        {k.toUpperCase()}: idle={r.idle_level} → recommend=<b>{String(r.recommended_polarity).toUpperCase()}</b>
                        {' '}(текущая: {String(r.current_polarity).toUpperCase()})
                        {changed && ' ⚠'}
                      </div>
                    );
                  })}
                  {polResult.warnings?.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-slate-300 text-rose-700">
                      ⚠ Отличий: {polResult.warnings.length} — применить?
                    </div>
                  )}
                  <button type="button" onClick={applyPolCalibrate}
                          className="w-full mt-2 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase">
                    ✓ Применить рекомендованные
                  </button>
                </div>
              )}
            </div>
          </div>
          <h4 className="text-[11px] font-black uppercase tracking-widest text-rose-600 mb-2">Фол</h4>
          <TimerNum label="Окно подтверждения фола, сек" hint="Если шар не прошёл за это время — фол отменяется"
               value={Number(gs.foulConfirmWindowSec ?? 5)} min={1} max={30}
               onChange={(v: number) => setGame({ foulConfirmWindowSec: v })} />
          <div className="flex items-center justify-between gap-3 py-2">
            <div>
              <p className="text-xs font-bold text-slate-700">Учитывать фолы</p>
              <p className="text-[10px] text-slate-400">В детском режиме игнорируется всегда</p>
            </div>
            <input type="checkbox" checked={Boolean(gs.foulsEnabled)}
              onChange={(e) => setGame({ foulsEnabled: e.target.checked })}
              className="size-5 accent-rose-600" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h4 className="text-[11px] font-black uppercase tracking-widest text-amber-600 mb-2">Питание PWR</h4>
          <TimerNum label="Сон при простое, сек" hint="Бездействие → POWER_OFF" value={Number(gs.pwrIdleTimeoutSec ?? 30)} min={10} max={3600} step={5}
               onChange={(v: number) => setGame({ pwrIdleTimeoutSec: v })} />
          <div className="flex items-center justify-between gap-3 py-2">
            <div>
              <p className="text-xs font-bold text-slate-700">Сон во время игры</p>
              <p className="text-[10px] text-slate-400">Разбудит первый бросок</p>
            </div>
            <input type="checkbox" checked={Boolean(gs.pwrSleepWhileBusy)}
              onChange={(e) => setGame({ pwrSleepWhileBusy: e.target.checked })}
              className="size-5 accent-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h4 className="text-[11px] font-black uppercase tracking-widest text-cyan-600 mb-2">ТВ-панель</h4>
          <TimerNum label="Предупреждение об окончании, мин" hint="Жёлтый режим warning" value={Number(tv.warnMinutes ?? 5)} min={1} max={60}
               onChange={(v: number) => setTv({ warnMinutes: v })} />
          <TimerNum label="Сон дорожки, мин" hint="Свободная дорожка уходит в sleep" value={Number(tv.sleepTimeoutMin ?? 30)} min={5} max={1440}
               onChange={(v: number) => setTv({ sleepTimeoutMin: v })} />
        </div>
      </div>

      {/* EMI_NOISE_SETTINGS_UI_V1 */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-xs font-black uppercase text-emerald-700">
              🛡️ Фильтр помех (EMI) — FBox FW ≥ 6.5.7
            </div>
            <div className="text-[10px] text-emerald-600/80 mt-0.5">
              Защита от искрения автоматов и контакторов. Сохраняется в NVS контроллера.
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              try {
                const r = await fetch("/api/debug/reapply_noise", { method: "POST" });
                const j = await r.json();
                alert(`Параметры фильтра отправлены на ${j.devices_updated || 0} устройств(а)`);
              } catch (e) {
                alert("Ошибка: " + e);
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-black uppercase"
          >
            📡 Применить на FBox
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <TimerNum label="Мин. импульс BD1/BD2, мкс" hint="500 мкс отсекает искры, пропускает быстрый шар"
            value={Number(gs.noiseMinBdUs ?? 500)} min={100} max={10000} step={50}
            onChange={(v: number) => setGame({ noiseMinBdUs: v })} />
          <TimerNum label="Мин. импульс FOL, мкс" hint="Реальный заступ > 50 мс"
            value={Number(gs.noiseMinFolUs ?? 2000)} min={200} max={20000} step={100}
            onChange={(v: number) => setGame({ noiseMinFolUs: v })} />
          <TimerNum label="Мин. импульс 2ND, мкс" hint="Фильтр линии флага 2-го броска"
            value={Number(gs.noiseMin2ndUs ?? 500)} min={100} max={10000} step={50}
            onChange={(v: number) => setGame({ noiseMin2ndUs: v })} />
          <TimerNum label="Маска входов после реле, мс" hint="Блокировка BD1/BD2 после CYC / 1-2 / LAMP"
            value={Number(gs.inputBlankRelayMs ?? 350)} min={0} max={2000} step={50}
            onChange={(v: number) => setGame({ inputBlankRelayMs: v })} />
          <TimerNum label="Мин. время BD1→BD2, мс" hint="12 мс = до 90 км/ч, быстрее — помеха"
            value={Number(gs.minDtMs ?? 12)} min={5} max={100} step={1}
            onChange={(v: number) => setGame({ minDtMs: v })} />
        </div>
        <label className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white px-3 py-2 cursor-pointer">
          <div>
            <div className="text-[11px] font-bold">Автопробуждение PWR по BD1</div>
            <div className="text-[10px] text-slate-500">Включать питание пинспоттера при пролёте шара</div>
          </div>
          <input type="checkbox" checked={Boolean(gs.pwrAutoWake ?? true)}
            onChange={(e) => setGame({ pwrAutoWake: e.target.checked })}
            className="size-5 accent-emerald-600" />
        </label>
      </div>
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 text-[11px] text-slate-500 leading-relaxed">
        <p className="font-black uppercase tracking-widest text-slate-600 mb-1">Таймеры прошивки FBox (справочно)</p>
        <p>BD1→BD2 окно скорости: 20–3500 мс · защитное ожидание BD2: 4000 мс · неизвестная скорость: 3500 мс до кегль · после удара: 2600 мс · окно ожидания BD2: 7000 мс.</p>
        <p className="mt-1">Меняются только перепрошивкой (config.h); серверные таймеры выше применяются на лету.</p>
      </div>
    </div>
  );
}

function WizardPanel({ settings, onUpdateSettings, cameraConfig, bcms, onOpenCalibration, onOpenBinding }: any) {
  const [lane, setLane] = React.useState(1);
  const [busy, setBusy] = React.useState<boolean>(false);
  const [busyProgress, setBusyProgress] = React.useState<{ step: number, total: number } | null>(null);
  const [timing, setTiming] = React.useState<any>(null);
  const [validate, setValidate] = React.useState<any>(null);
  const [rake, setRake] = React.useState<any>(null);
  const [lastChecked, setLastChecked] = React.useState<number>(0);
  const [msg, setMsg] = React.useState<string>("");
  const [msgType, setMsgType] = React.useState<"ok" | "err" | "info">("info");
  const [latencyBusy, setLatencyBusy] = React.useState<boolean>(false);
  const [latencyResult, setLatencyResult] = React.useState<any>(null);
  const [showRake, setShowRake] = React.useState<boolean>(false);
  const [now, setNow] = React.useState<number>(Date.now());

  const gs = settings?.gameSettings || {};
  const bcm: any = (bcms || []).find((b: any) => Number(b.laneId) === Number(lane));

  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(t);
  }, []);

  const setGs = (patch: any) => onUpdateSettings?.({ ...settings, gameSettings: { ...gs, ...patch } });

  const showMsg = (text: string, type: "ok" | "err" | "info" = "info") => {
    setMsg(text); setMsgType(type);
    setTimeout(() => setMsg(""), 4000);
  };

  const runAll = React.useCallback(async () => {
    setBusy(true);
    setBusyProgress({ step: 0, total: 3 });
    setLatencyResult(null);
    let done = 0;
    const inc = () => { done++; setBusyProgress({ step: done, total: 3 }); };

    const tasks = [
      (async () => {
        try {
          const r = await fetch(`/api/lanes/${lane}/timing-v2?t=${Date.now()}`);
          if (r.ok) setTiming(await r.json());
        } catch {}
        finally { inc(); }
      })(),
      (async () => {
        try {
          const r = await fetch(`/api/camera/${lane}/validate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              standing_threshold: Number(gs.standingThreshold ?? 0.6),
              fallen_threshold: Number(gs.fallenThreshold ?? 0.2),
            }),
          });
          if (r.ok) setValidate(await r.json());
          else setValidate({ error: true });
        } catch { setValidate({ error: true }); }
        finally { inc(); }
      })(),
      (async () => {
        try {
          const r = await fetch(`/api/camera/${lane}/rake_state`);
          if (r.ok) setRake(await r.json());
        } catch {}
        finally { inc(); }
      })(),
    ];
    await Promise.allSettled(tasks);
    setLastChecked(Date.now());
    setBusy(false);
    setBusyProgress(null);
  }, [lane, gs.standingThreshold, gs.fallenThreshold]);

  React.useEffect(() => {
    setTiming(null); setValidate(null); setRake(null); setShowRake(false);
    runAll();
  }, [lane, runAll]);

  const measureLatency = async () => {
    setLatencyBusy(true);
    try {
      const r = await fetch(`/api/camera/${lane}/latency-test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: 20, save: true }),
      });
      const j = await r.json();
      setLatencyResult(j);
      if (j?.ok) {
        setGs({
          cameraLatencyMs: j.saved_cameraLatencyMs,
          cameraSnapshotTimeoutMs: j.saved_cameraSnapshotTimeoutMs,
        });
        showMsg(`Латентность замерена: p95 = ${j.p95_ms} мс`, "ok");
        setTimeout(runAll, 1200);
      }
    } catch { showMsg("Ошибка замера латентности", "err"); }
    finally { setLatencyBusy(false); }
  };

  const checks = {
    camera: timing?.hybridEnabled ? (timing?.snapStatus === "ok" || timing?.snapStatus === "warm") : !!validate?.live,
    pins: !!(validate && validate.live && !validate.error && (validate.warnings?.length === 0) && !validate.detection?.uncertain),
    rake: !!(rake?.configured && rake?.in_place),
    timers: true,
    fbox: !!bcm,
  };
  const okCount = Object.values(checks).filter(Boolean).length;
  const totalSteps = 5;
  const warnCount = totalSteps - okCount;

  const summaryItems = [
    {
      id: "camera", title: "Камера", ok: checks.camera,
      detail: timing ? (
        timing.snapStatus === "ok" ? "OK" :
        timing.snapStatus === "warm" ? "WARM" :
        timing.snapStatus === "slow" ? "SLOW" :
        (timing.hybridEnabled ? "нет данных" : "legacy")
      ) : "нет данных",
    },
    {
      id: "pins", title: "Кегли", ok: checks.pins,
      detail: validate?.detection ? `${validate.detection.standing_pins?.length ?? 0}/10` : "нет данных",
    },
    {
      id: "rake", title: "Грабли", ok: checks.rake,
      detail: rake?.in_place ? "на месте" : (rake?.configured ? "в работе" : "не откалиброваны"),
    },
    {
      id: "timers", title: "Таймеры", ok: checks.timers,
      detail: `CYC ${gs.pulseCycleMs ?? 700} · guard ${gs.guardDownDelayMs ?? 1300} · mod ${gs.strikeModifierWindowMs ?? 2600}`,
    },
    {
      id: "fbox", title: "FBox", ok: checks.fbox,
      detail: bcm?.firmwareVersion || "не найден",
    },
  ];

  const copyReport = () => {
    try {
      const report = {
        checked_at: new Date(lastChecked).toISOString(),
        lane,
        timing,
        validate,
        rake,
        bcm: bcm ? {
          ver: bcm.firmwareVersion,
          ip: bcm.ipAddress,
          rssi: bcm.rssi,
          uptime: bcm.uptimeSec,
          inputs: bcm.inputs,
        } : null,
        gameSettings: {
          hybridSnapshotEnabled: gs.hybridSnapshotEnabled,
          cameraLatencyMs: gs.cameraLatencyMs,
          cameraSnapshotTimeoutMs: gs.cameraSnapshotTimeoutMs,
          postImpactMs: gs.postImpactMs,
          guardDownDelayMs: gs.guardDownDelayMs,
          strikeModifierWindowMs: gs.strikeModifierWindowMs,
          pulseCycleMs: gs.pulseCycleMs,
          pulseHalfCycleMs: gs.pulseHalfCycleMs,
          pulseStrikeMs: gs.pulseStrikeMs,
        },
        summary: summaryItems,
      };
      navigator.clipboard.writeText(JSON.stringify(report, null, 2));
      showMsg("✓ Отчёт скопирован в буфер обмена", "ok");
    } catch { showMsg("Не удалось скопировать", "err"); }
  };

  const relTime = (ts: number) => {
    if (!ts) return "—";
    const s = Math.floor((now - ts) / 1000);
    if (s < 10) return "только что";
    if (s < 60) return `${s} сек назад`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m} мин назад`;
    return `${Math.floor(m / 60)} ч назад`;
  };

  const StepStatus = ({ ok }: { ok: boolean }) => (
    <span className={cn(
      "size-7 rounded-full flex items-center justify-center text-[11px] font-black shrink-0",
      ok ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"
    )}>
      {ok ? "✓" : "!"}
    </span>
  );

  const WarnItem = ({ children }: { children: React.ReactNode }) => (
    <div className="flex items-start gap-2 p-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
      <span className="shrink-0">⚠️</span>
      <span>{children}</span>
    </div>
  );

  const MiniNum = ({ label, k, min, max, step, hint }: any) => (
    <label className="flex flex-col gap-0.5">
      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{label}</span>
      <input
        type="number"
        min={min} max={max} step={step ?? 1}
        value={Number(gs[k] ?? 0)}
        onChange={(e) => setGs({ [k]: Number(e.target.value) })}
        className="px-2 py-1 border border-slate-200 rounded-lg text-xs font-mono outline-none focus:border-blue-500"
      />
      {hint && <span className="text-[9px] text-slate-400">{hint}</span>}
    </label>
  );

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 text-white flex items-center justify-center shadow-lg">
              <MaterialIcon name="auto_fix_high" className="text-2xl" />
            </div>
            <div>
              <h3 className="text-lg font-black uppercase italic tracking-tight text-slate-900">Мастер настройки</h3>
              <p className="text-[11px] text-slate-500">
                {lastChecked > 0 ? `Проверено ${relTime(lastChecked)}` : "Автопроверка…"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={lane}
              onChange={(e) => setLane(Number(e.target.value))}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white"
            >
              {[1,2,3,4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
            </select>
            <button
              onClick={runAll}
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase disabled:opacity-50 flex items-center gap-2"
            >
              <MaterialIcon name={busy ? "sync" : "refresh"} className={cn("text-base", busy && "animate-spin")} />
              {busy ? "Проверяю…" : "Проверить всё"}
            </button>
            <button
              onClick={copyReport}
              disabled={!validate && !timing}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold disabled:opacity-40 flex items-center gap-1.5"
              title="Скопировать JSON с полным отчётом"
            >
              <MaterialIcon name="content_copy" className="text-base" />
              Отчёт
            </button>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {[
            { n: 1, label: "Камера", ok: checks.camera },
            { n: 2, label: "Кегли", ok: checks.pins },
            { n: 3, label: "Грабли", ok: checks.rake },
            { n: 4, label: "Таймеры", ok: checks.timers },
            { n: 5, label: "FBox", ok: checks.fbox },
          ].map(s => (
            <div key={s.n} className={cn(
              "flex items-center gap-2 p-2 rounded-xl border-2 transition-all",
              s.ok ? "bg-emerald-50 border-emerald-300" : "bg-amber-50 border-amber-300"
            )}>
              <span className={cn(
                "size-6 rounded-full flex items-center justify-center text-[10px] font-black shrink-0",
                s.ok ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"
              )}>
                {s.ok ? "✓" : s.n}
              </span>
              <span className={cn(
                "text-[10px] font-black uppercase tracking-wider truncate",
                s.ok ? "text-emerald-800" : "text-amber-800"
              )}>{s.label}</span>
            </div>
          ))}
        </div>

        {busyProgress && (
          <div>
            <div className="flex justify-between text-[10px] text-slate-500 font-bold mb-1">
              <span>Проверка…</span>
              <span>{busyProgress.step}/{busyProgress.total}</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all"
                style={{ width: `${(busyProgress.step / busyProgress.total) * 100}%` }}
              />
            </div>
          </div>
        )}

        {!busy && lastChecked > 0 && (
          <div className={cn(
            "flex items-center gap-3 p-3 rounded-xl border-2",
            warnCount === 0 ? "bg-emerald-50 border-emerald-300" : "bg-amber-50 border-amber-300"
          )}>
            <MaterialIcon
              name={warnCount === 0 ? "check_circle" : "warning"}
              className={cn("text-2xl shrink-0", warnCount === 0 ? "text-emerald-600" : "text-amber-600")}
            />
            <div className="flex-1 min-w-0">
              <p className={cn("text-sm font-black", warnCount === 0 ? "text-emerald-900" : "text-amber-900")}>
                {warnCount === 0 ? "Готово к игре" : `${okCount}/${totalSteps} OK · ${warnCount} требуют внимания`}
              </p>
              <p className="text-[11px] text-slate-600 truncate">
                {summaryItems.filter(s => !s.ok).map(s => s.title).join(", ") || "Все проверки пройдены"}
              </p>
            </div>
          </div>
        )}

        {msg && (
          <div className={cn(
            "text-[11px] font-bold px-3 py-1.5 rounded-lg",
            msgType === "ok" ? "bg-emerald-50 text-emerald-700" :
            msgType === "err" ? "bg-rose-50 text-rose-700" :
            "bg-blue-50 text-blue-700"
          )}>{msg}</div>
        )}
      </div>

      <div className={cn(
        "bg-white rounded-2xl border p-5 space-y-3",
        checks.camera ? "border-emerald-200" : "border-amber-200"
      )}>
        <div className="flex items-center gap-3">
          <StepStatus ok={checks.camera} />
          <h4 className="text-sm font-black uppercase tracking-wider text-slate-800">1. Камера</h4>
          <span className="ml-auto flex items-center gap-2">
            {timing?.snapStatus && (
              <span className={cn(
                "px-2 py-0.5 rounded-full text-[9px] font-black uppercase text-white",
                timing.snapStatus === "ok" ? "bg-emerald-500" :
                timing.snapStatus === "warm" ? "bg-amber-500" :
                timing.snapStatus === "slow" ? "bg-rose-500" : "bg-slate-400"
              )}>{timing.snapStatus}</span>
            )}
            {timing?.hybridEnabled && (
              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-blue-100 text-blue-800">
                hybrid
              </span>
            )}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <div className="bg-slate-50 rounded-lg p-2">
            <div className="text-[9px] text-slate-500 uppercase font-black">Статус</div>
            <div className="font-bold">
              {validate?.live ? <span className="text-emerald-600">LIVE</span> : <span className="text-rose-600">OFFLINE</span>}
            </div>
          </div>
          <div className="bg-slate-50 rounded-lg p-2">
            <div className="text-[9px] text-slate-500 uppercase font-black">Разрешение</div>
            <div className="font-mono font-bold">
              {validate?.resolution ? `${validate.resolution[0]}×${validate.resolution[1]}` : "—"}
            </div>
          </div>
          <div className="bg-slate-50 rounded-lg p-2">
            <div className="text-[9px] text-slate-500 uppercase font-black">Латентность</div>
            <div className="font-mono font-bold">{gs.cameraLatencyMs || "0"} мс</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-2">
            <div className="text-[9px] text-slate-500 uppercase font-black">Реальная</div>
            <div className="font-mono font-bold">
              {timing?.actualLatencyMs != null ? `${Math.round(timing.actualLatencyMs)} мс` : "—"}
            </div>
          </div>
        </div>

        {validate?.snapshot && (
          <img
            src={validate.snapshot}
            alt="camera"
            className="w-full rounded-xl border border-slate-200 max-h-40 object-cover"
          />
        )}

        {timing?.hybridEnabled && !gs.cameraLatencyMs && (
          <WarnItem>Гибрид включён, но латентность не задана (0 мс). Нажми «Замерить латентность».</WarnItem>
        )}
        {timing?.snapStatus === "slow" && (
          <WarnItem>Реальная латентность {Math.round(timing.actualLatencyMs)} мс &gt; 1.5× известной ({gs.cameraLatencyMs} мс) — риск пропуска окна модификатора.</WarnItem>
        )}
        {validate && !validate.live && (
          <WarnItem>Камера offline — проверь питание, кабель, URL и аутентификацию.</WarnItem>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => window.open(`/admin/camera-live?lane=${lane}`, "_blank")}
            className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-black uppercase"
          >
            <MaterialIcon name="videocam" className="text-sm mr-1" /> Live view
          </button>
          {timing?.hybridEnabled && (
            <button
              onClick={measureLatency}
              disabled={latencyBusy}
              className="px-3 py-1.5 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-800 text-[10px] font-black uppercase disabled:opacity-50"
            >
              {latencyBusy ? "Замер..." : "Замерить латентность"}
            </button>
          )}
          {onOpenBinding && (
            <button
              onClick={() => onOpenBinding(lane)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black uppercase"
            >
              <MaterialIcon name="link" className="text-sm mr-1" /> Перенастроить
            </button>
          )}
        </div>

        {latencyResult?.ok && (
          <div className="text-[10px] font-mono bg-emerald-50 border border-emerald-200 rounded-lg p-2">
            p50: <b>{latencyResult.p50_ms}ms</b> · p95: <b className="text-emerald-700">{latencyResult.p95_ms}ms</b> · p99: {latencyResult.p99_ms}ms · max: {latencyResult.max_ms}ms
            {latencyResult.saved_cameraLatencyMs !== undefined && (
              <div className="text-emerald-700 mt-1">✓ сохранено: latency={latencyResult.saved_cameraLatencyMs}ms, timeout={latencyResult.saved_cameraSnapshotTimeoutMs}ms</div>
            )}
          </div>
        )}
      </div>

      <div className={cn(
        "bg-white rounded-2xl border p-5 space-y-3",
        checks.pins ? "border-emerald-200" : "border-amber-200"
      )}>
        <div className="flex items-center gap-3">
          <StepStatus ok={checks.pins} />
          <h4 className="text-sm font-black uppercase tracking-wider text-slate-800">2. Кегли и чувствительность</h4>
          {validate?.detection && (
            <span className="ml-auto text-[10px] font-bold text-slate-500">
              {validate.detection.standing_pins?.length ?? 0}/10 стоят
            </span>
          )}
        </div>

        {validate?.detection ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
            <div className="bg-slate-50 rounded-lg p-2">
              <div className="text-[9px] text-slate-500 uppercase font-black">Стоят</div>
              <div className="font-mono font-bold text-emerald-700">
                {validate.detection.standing_pins?.join(", ") || "—"}
              </div>
            </div>
            <div className="bg-slate-50 rounded-lg p-2">
              <div className="text-[9px] text-slate-500 uppercase font-black">Сбиты</div>
              <div className="font-mono font-bold text-rose-700">
                {validate.detection.fallen_pins?.join(", ") || "—"}
              </div>
            </div>
            <div className="bg-slate-50 rounded-lg p-2">
              <div className="text-[9px] text-slate-500 uppercase font-black">Неуверенные</div>
              <div className="font-bold">
                {validate.detection.uncertain ? <span className="text-amber-600">есть</span> : <span className="text-emerald-600">нет</span>}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-slate-400">Нет данных — камера недоступна.</p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <div className="text-[11px]">
            <span className="text-slate-500 font-bold">Порог «стоит»: </span>
            <b>{Math.round((gs.standingThreshold ?? 0.6) * 100)}%</b>
          </div>
          <div className="text-[11px]">
            <span className="text-slate-500 font-bold">Порог «сбита»: </span>
            <b>{Math.round((gs.fallenThreshold ?? 0.2) * 100)}%</b>
          </div>
        </div>

        {validate?.warnings?.map((w: string, i: number) => (
          <WarnItem key={i}>{w}</WarnItem>
        ))}

        {onOpenCalibration && (
          <button
            onClick={() => onOpenCalibration(lane)}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black uppercase"
          >
            <MaterialIcon name="tune" className="text-sm mr-1" /> Настроить пороги / ROI
          </button>
        )}
      </div>

      <div className={cn(
        "bg-white rounded-2xl border p-5 space-y-3",
        checks.rake ? "border-emerald-200" : "border-amber-200"
      )}>
        <div className="flex items-center gap-3">
          <StepStatus ok={checks.rake} />
          <h4 className="text-sm font-black uppercase tracking-wider text-slate-800">3. Грабли</h4>
        </div>

        {rake ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
            <div className="bg-slate-50 rounded-lg p-2">
              <div className="text-[9px] text-slate-500 uppercase font-black">Калибровка</div>
              <div className="font-bold">
                {rake.configured ? <span className="text-emerald-600">есть</span> : <span className="text-rose-600">нет</span>}
              </div>
            </div>
            <div className="bg-slate-50 rounded-lg p-2">
              <div className="text-[9px] text-slate-500 uppercase font-black">Положение</div>
              <div className="font-bold">
                {rake.in_place ? <span className="text-emerald-600">в исходном</span> : <span className="text-rose-600">в работе</span>}
              </div>
            </div>
            <div className="bg-slate-50 rounded-lg p-2">
              <div className="text-[9px] text-slate-500 uppercase font-black">Score</div>
              <div className="font-mono font-bold">{rake.score ?? "—"}</div>
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-slate-400">Нет данных.</p>
        )}

        {!rake?.configured && (
          <WarnItem>Грабли не откалиброваны — сервер не сможет определить, вернулись ли они в исходное положение.</WarnItem>
        )}

        <button
          onClick={() => setShowRake(s => !s)}
          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black uppercase"
        >
          <MaterialIcon name="straighten" className="text-sm mr-1" />
          {showRake ? "Скрыть калибровку" : "Открыть калибровку грабель"}
        </button>

        {showRake && (
          <div className="mt-3">
            <RakeCalibrationCard />
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center gap-3">
          <StepStatus ok={checks.timers} />
          <h4 className="text-sm font-black uppercase tracking-wider text-slate-800">4. Таймеры</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-blue-600 mb-2">🎳 Бросок</p>
            <div className="grid grid-cols-2 gap-2">
              <MiniNum label="Post impact, мс" k="postImpactMs" min={300} max={5000} step={100} hint="удар → SHOT_NOW" />
              <MiniNum label="Guard delay, мс" k="guardDownDelayMs" min={200} max={6000} step={100} hint="SHOT_NOW → снимок" />
              <MiniNum label="Окно модиф., мс" k="strikeModifierWindowMs" min={2000} max={3500} step={100} hint="CYC → STR/1-2" />
              <MiniNum label="Guard lead, мс" k="guardLeadMs" min={0} max={3000} step={50} hint="(legacy)" />
            </div>
          </div>

          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-amber-600 mb-2">⚡ Импульсы</p>
            <div className="grid grid-cols-2 gap-2">
              <MiniNum label="CYCLE, мс" k="pulseCycleMs" min={100} max={5000} step={50} hint="реле 13" />
              <MiniNum label="MOD_1_2, мс" k="pulseHalfCycleMs" min={100} max={5000} step={50} hint="реле 14" />
              <MiniNum label="STRIKE, мс" k="pulseStrikeMs" min={100} max={5000} step={50} hint="реле 15" />
            </div>
          </div>

          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-violet-600 mb-2">🛡️ Защита</p>
            <div className="grid grid-cols-2 gap-2">
              <MiniNum label="Sensor fault, мс" k="sensorFaultWaitMs" min={500} max={15000} step={100} hint="BD1 без BD2" />
              <MiniNum label="Safety to pins, мс" k="safetyToPinsMs" min={500} max={15000} step={100} hint="неизв. скор." />
              <MiniNum label="Foul lock, мс" k="foulLockMs" min={0} max={5000} step={100} hint="после FOL" />
              <MiniNum label="Safe guard, мс" k="safeGuardMs" min={500} max={10000} step={100} hint="авто-сброс" />
            </div>
          </div>

          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-cyan-600 mb-2">📸 Камера</p>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-600">Гибрид</span>
                <input
                  type="checkbox"
                  checked={!!gs.hybridSnapshotEnabled}
                  onChange={(e) => setGs({ hybridSnapshotEnabled: e.target.checked })}
                  className="size-4 accent-blue-600"
                />
              </label>
              <MiniNum label="Latency, мс" k="cameraLatencyMs" min={0} max={10000} step={50} hint="известная" />
              <MiniNum label="Snap timeout, мс" k="cameraSnapshotTimeoutMs" min={300} max={8000} step={100} hint="макс. ожидание" />
            </div>
          </div>
        </div>
      </div>

      <div className={cn(
        "bg-white rounded-2xl border p-5 space-y-3",
        checks.fbox ? "border-emerald-200" : "border-rose-200"
      )}>
        <div className="flex items-center gap-3">
          <StepStatus ok={checks.fbox} />
          <h4 className="text-sm font-black uppercase tracking-wider text-slate-800">5. F-Box и пины</h4>
        </div>

        {bcm ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              <div className="bg-slate-50 rounded-lg p-2">
                <div className="text-[9px] text-slate-500 uppercase font-black">Прошивка</div>
                <div className="font-mono font-bold">v{bcm.firmwareVersion || "—"}</div>
              </div>
              <div className="bg-slate-50 rounded-lg p-2">
                <div className="text-[9px] text-slate-500 uppercase font-black">Uptime</div>
                <div className="font-mono font-bold">{formatUptime(bcm.uptimeSec || 0)}</div>
              </div>
              <div className="bg-slate-50 rounded-lg p-2">
                <div className="text-[9px] text-slate-500 uppercase font-black">RSSI</div>
                <div className="font-mono font-bold">
                  {typeof bcm.rssi === "number" ? `${bcm.rssi} dBm` : "—"}
                </div>
              </div>
              <div className="bg-slate-50 rounded-lg p-2">
                <div className="text-[9px] text-slate-500 uppercase font-black">UDP drops</div>
                <div className="font-mono font-bold">{bcm.drops ?? 0}</div>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {[
                { key: "BD1", label: "BD1" },
                { key: "BD2", label: "BD2" },
                { key: "LAMP", label: "STRIKE" },
                { key: "FOL", label: "FOL" },
                { key: "2ND", label: "2ND" },
              ].map((p) => {
                const on = Number(bcm.inputs?.[p.key] || 0) === 1;
                return (
                  <div key={p.key} className={cn(
                    "p-2 rounded-lg border text-center transition-all",
                    on ? "bg-emerald-50 border-emerald-300" : "bg-slate-50 border-slate-200"
                  )}>
                    <div className="text-[9px] font-black uppercase text-slate-600">{p.label}</div>
                    <div className={cn(
                      "mx-auto mt-1 size-2.5 rounded-full",
                      on ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" : "bg-slate-300"
                    )} />
                  </div>
                );
              })}
            </div>

            {Number(bcm.inputs?.FOL) === 1 && (
              <WarnItem>FOL = 1 (ACTIVE) — если на датчике нет помехи, проверь полярность или провод.</WarnItem>
            )}
            {(bcm.drops ?? 0) > 10 && (
              <WarnItem>UDP drops = {bcm.drops} — возможно, слабая связь с FBox.</WarnItem>
            )}
            {(!bcm.inputs || Object.keys(bcm.inputs).length === 0) && (
              <WarnItem>Нет телеметрии пинов — нужна прошивка ≥ 6.1.8.</WarnItem>
            )}
          </>
        ) : (
          <WarnItem>FBox для дорожки {lane} не найден в реестре. Проверь сеть или привяжи вручную.</WarnItem>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => window.open(`/admin/fbox-debug?lane=${lane}`, "_blank")}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black uppercase"
          >
            <MaterialIcon name="monitor_heart" className="text-sm mr-1" /> FBox Debug
          </button>
        </div>
      </div>
    </div>
  );
}



export const EquipmentPanel = ({ 
  equipment,
  pendingDevices = [],
  settings,
  onUpdateSettings,
  lanes = {}
}: { 
  equipment: EquipmentState;
  pendingDevices?: any[];
  settings?: SystemSettings;
  onUpdateSettings?: (settings: SystemSettings) => void;
  lanes?: Record<number, Lane>;
}) => {
  // ─── v6: SAFE ARRAYS (backend may omit cameras/bcms) ─────────────
  const camerasSafe: ESP32Cam[] = ((equipment as any)?.cameras as ESP32Cam[]) || [];
  const bcmsSafe: BCM[] = ((equipment as any)?.bcms as BCM[]) || [];
  // ──────────────────────────────────────────────────────────────────

  const [activeSubTab, setActiveSubTab] = useState<"overview" | "cameras" | "bcms" | "discovery" | "network" | "timers" | "wizard" | "firmware" | "android-tv">("overview");
  const [wizardOpen, setWizardOpen] = React.useState(false);
  const [wizardLane, setWizardLane] = React.useState<number>(1);
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [profileData, setProfileData] = React.useState<any>(null);
  const [profileLoading, setProfileLoading] = React.useState(false);
  const [profileMode, setProfileMode] = React.useState<"snapshot" | "cprofile">("snapshot");


  const [manualIp, setManualIp] = React.useState("");
  const [manualLane, setManualLane] = React.useState(1);
  const [scanCidr, setScanCidr] = React.useState("");
  const [camCidr, setCamCidr] = React.useState("");
  const [camFound, setCamFound] = React.useState<any[]>([]);
  const [manualCamUrl, setManualCamUrl] = React.useState<string>("");
  const [manualCamUser, setManualCamUser] = React.useState<string>("");
  const [manualCamPass, setManualCamPass] = React.useState<string>("");
  const [manualCamMsg, setManualCamMsg] = React.useState<string>("");
  const [manualCamBusy, setManualCamBusy] = React.useState<string>("");
  const [camScanning, setCamScanning] = React.useState(false);
  const [camTargetLane, setCamTargetLane] = React.useState(1);
  const [bindingInitialUrl, setBindingInitialUrl] = React.useState<string>("");
  const [calibratingCamId, setCalibratingCamId] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [bindingDevice, setBindingDevice] = useState<DiscoveredDevice | null>(null);
  const [targetLaneForBinding, setTargetLaneForBinding] = useState<number>(1);
  const [scanMessage, setScanMessage] = useState<string | null>(null);

  // Camera Subsystem State
  const [cameraConfig, setCameraConfig] = useState<{
    enabled: boolean;
    mode: "classic" | "mock";
    timeout_ms: number;
    axis_url: string;
    lanes: Record<string, { lane_id: number; url: string; is_calibrated: boolean; calibrated_at?: string; pin_radius_px: number }>;
  }>({
    enabled: true,
    mode: "classic",
    timeout_ms: 800,
    axis_url: "http://192.168.2.151/axis-cgi/jpg/image.cgi",
    lanes: {}
  });

  const [activeCalibLane, setActiveCalibLane] = useState<number | null>(null);
  const [activeBindingLane, setActiveBindingLane] = useState<number | null>(null);
  const [laneTestResults, setLaneTestResults] = useState<Record<number, any>>({});
  const [laneTesting, setLaneTesting] = useState<Record<number, boolean>>({});

  const laneCount = settings?.laneCount || Object.keys(lanes).length || 4;
  const laneList = Array.from({ length: Math.max(4, laneCount) }, (_, i) => i + 1);

  const refreshCameraConfig = () => {
    fetch("/api/camera/config")
      .then(res => res.json())
      .then(data => {
        if (data && data.lanes) {
          setCameraConfig(data);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    refreshCameraConfig();
  }, []);

  const handleSaveCameraSettings = (newSettings: { enabled: boolean; mode: "classic" | "mock"; timeout_ms: number; axis_url: string }) => {
    fetch("/api/camera/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newSettings)
    })
      .then(res => res.json())
      .then(() => {
        setCameraConfig(prev => ({ ...prev, ...newSettings }));
        setScanMessage("Настройки подсистемы распознавания сохранены!");
        setTimeout(() => setScanMessage(null), 3000);
      })
      .catch(() => {
        setScanMessage("Ошибка при сохранении настроек камеры.");
      });
  };

  const handleTestLaneRecognition = (laneId: number) => {
    setLaneTesting(prev => ({ ...prev, [laneId]: true }));
    fetch(`/api/camera/${laneId}/test`, { method: "POST" })
      .then(res => res.json())
      .then(data => {
        setLaneTestResults(prev => ({ ...prev, [laneId]: data }));
        if (data.success) {
          const count = data.standing_pins?.length ?? 0;
          setScanMessage(`Дорожка ${laneId}: распознано ${count} стоящих кеглей за ${data.elapsed_ms || 0} мс`);
          setTimeout(() => setScanMessage(null), 4000);
        }
      })
      .catch(() => {
        setScanMessage(`Ошибка при тестировании камеры дорожки ${laneId}`);
      })
      .finally(() => {
        setLaneTesting(prev => ({ ...prev, [laneId]: false }));
      });
  };

  // Default network settings fallback
  const netSettings: NetworkSettings = settings?.networkSettings || {
    canonicalIp: "192.168.2.20",
    subnetMask: "255.255.255.0",
    gateway: "192.168.2.1",
    broadcastIp: "192.168.2.255",
    udpEventsPort: 8888,
    udpCommandsPort: 8890,
    restWsPort: 8000,
    autoDiscoveryEnabled: true,
    discoveryIntervalSec: 30,
    mdnsPrefix: "bowsys-lane",
    wifi: {
      enabled: true,
      mode: "ap",
      ssid: "Keenetic",
      password: "Gas9404009",
      channel: 6,
      hidden: false,
      ipAddress: "192.168.2.1",
      netmask: "255.255.255.0",
      autoReconnect: true
    },
    ethernet: {
      interfaceName: "enp3s0",
      dhcpMode: "static",
      ipAddress: "192.168.2.20",
      netmask: "255.255.255.0",
      gateway: "192.168.2.1",
      dns1: "192.168.2.1",
      dns2: "8.8.8.8"
    },
    dhcpServer: {
      enabled: true,
      startIp: "192.168.2.100",
      endIp: "192.168.2.200",
      leaseHours: 24
    }
  };

  const [localNet, setLocalNet] = useState<NetworkSettings>(netSettings);

  const [discoveredDevices, setDiscoveredDevices] = useState<DiscoveredDevice[]>([]);

  const mapRegistryToDiscoveredDevices = (registry: any) => {
    return Object.entries(registry).map(([key, dev]: [string, any]) => ({
      id: key,
      deviceType: (dev.type === "fbox" || key.startsWith("fbox")) ? "FBox32" : "ESP32-CAM",
      macAddress: dev.mac || "00:00:00:00:00:00",
      ipAddress: dev.ip || "",
      firmwareVersion: dev.version || "5.1.0",
      laneId: dev.lane_id ? laneNumber(dev.lane_id) : null,
      status: dev.status === "ok" ? "online" : dev.status === "offline" ? "offline" : "unbound",
      lastSeen: new Date(dev.last_seen * 1000).toISOString(),
      rssi: dev.rssi || -60
    }));
  };

  const refreshRegistry = () => {
    Promise.all([
      fetch("/api/registry").then(res => res.json()),
      fetch("/api/registry/pending").then(res => res.json())
    ]).then(([registryData, pendingData]) => {
      const registered = registryData.devices ? mapRegistryToDiscoveredDevices(registryData.devices) : [];
      const pending = pendingData.devices ? pendingData.devices.map(([ip, info]: [string, any]) => ({
        id: `pending-${ip}`,
        deviceType: "FBox32",
        macAddress: info?.mac || "—",
        ipAddress: Array.isArray(ip) ? ip[0] : String(ip),
        firmwareVersion: info?.version || info?.ver || "6.5.6",
        laneId: null,
        status: "unbound",
        lastSeen: new Date(info.discovered_at * 1000).toISOString(),
        rssi: -60,
        discoveryState: info.state,
        error: info.error
      })) : [];
      
      setDiscoveredDevices([...registered, ...pending]);
    }).catch(() => {});
  };

  useEffect(() => {
    refreshRegistry();
  }, []);

  // Update discoveredDevices whenever equipment prop changes (synced via WebSocket in App.tsx)
  useEffect(() => {
    refreshRegistry();
  }, [equipment]);

  const calibratingCam = ((equipment as any)?.cameras || []).find((c: any) => c.id === calibratingCamId);

  const handleStartScan = () => {
    setIsScanning(true);
    setScanMessage(`Отправка UDP Broadcast PING на ${localNet.broadcastIp}:${localNet.udpCommandsPort}...`);
    
    fetch("/api/discovery/scan", { method: "POST" })
      .then(() => {
        // Wait a bit for devices to respond and registry to update
        setTimeout(() => {
          setScanMessage("Пассивный сбор Heartbeat пакетов и mDNS ответов...");
        }, 1200);

        setTimeout(() => {
          setIsScanning(false);
          setScanMessage("Сканирование завершено.");
        }, 2500);
      })
      .catch(() => {
        setIsScanning(false);
        setScanMessage("Ошибка при запуске сканирования.");
      });
  };

  const handleBindDevice = (device: DiscoveredDevice, laneId: number) => {
    fetch("/api/registry/bind", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ macAddress: device.macAddress, ipAddress: device.ipAddress, laneId, deviceType: device.deviceType })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        setScanMessage(`Устройство ${device.ipAddress} успешно привязано к дорожке ${laneId}`);
        refreshRegistry();
        setTimeout(() => setScanMessage(null), 3000);
      } else {
        setScanMessage(data?.detail || "Ошибка привязки");
      }
    })
    .catch(() => {
      setScanMessage("Ошибка при привязке устройства.");
    });

    setBindingDevice(null);
  };

  const handleSaveNetworkSettings = () => {
    if (settings && onUpdateSettings) {
      onUpdateSettings({
        ...settings,
        networkSettings: localNet
      });
      setScanMessage("Настройки сети и сервера успешно сохранены!");
      setTimeout(() => setScanMessage(null), 3000);
    }
  };

  const renderStatusBadge = (status: "online" | "offline" | "unbound") => (
    <div className={cn(
      "px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5",
      status === "online" && "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20",
      status === "unbound" && "bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse",
      status === "offline" && "bg-rose-500/10 text-rose-500 border border-rose-500/20"
    )}>
      <div className={cn(
        "size-1.5 rounded-full",
        status === "online" && "bg-emerald-500 animate-pulse",
        status === "unbound" && "bg-amber-500",
        status === "offline" && "bg-rose-500"
      )} />
      {status === "unbound" ? "Не привязано" : status}
    </div>
  );

  const renderCameraCard = (cam: ESP32Cam) => (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
            <MaterialIcon name="videocam" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">ESP32-CAM #{cam.id}</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Дорожка {cam.laneId}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <button onClick={() => window.open(`/admin/camera-live?lane=${cam.laneId || cam.lane_id || 1}`, "_blank")}
                  title="Live view — настройка оптики/зума"
                  className="px-2 py-1 mr-2 rounded text-[10px] font-bold bg-rose-100 text-rose-700 hover:bg-rose-200 flex items-center gap-1">
            <MaterialIcon name="videocam" className="text-sm" /> Live
          </button>
          {renderStatusBadge(cam.status)}
          {cam.lastResult && typeof cam.lastResult.confidence === 'number' && !isNaN(cam.lastResult.confidence) && (
            <div className={cn(
              "text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md",
              cam.lastResult.confidence > 0.8 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
            )}>
              Conf: {(cam.lastResult.confidence * 100).toFixed(0)}%
            </div>
        
          )}
        </div>
      </div>

      <div className="aspect-video bg-slate-900 rounded-xl mb-4 overflow-hidden relative flex items-center justify-center group/stream">
        {cam.status === "online" ? (
          <div className="absolute inset-0 flex items-center justify-center">
             {cam.streamUrl ? (
               <img src={cam.streamUrl} alt="Stream" className="w-full h-full object-cover opacity-80" referrerPolicy="no-referrer" />
             ) : (
               <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-800 to-slate-950 text-slate-500">
                 <span className="material-symbols-outlined text-3xl">videocam_off</span>
                 <span className="text-[10px] font-bold uppercase tracking-widest">Нет видеопотока</span>
               </div>
             )}
             <div className="absolute top-3 left-3 px-2 py-1 bg-black/50 backdrop-blur-md rounded text-[9px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
               <div className="size-1.5 bg-rose-500 rounded-full animate-pulse" />
               LIVE
             </div>
             <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/stream:opacity-100 transition-opacity flex items-center justify-center gap-3">
               <button 
                 onClick={() => setCalibratingCamId(cam.id)}
                 className="bg-white text-slate-900 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-transform"
               >
                 <MaterialIcon name="tune" className="text-sm" /> Калибровка
               </button>
             </div>
          </div>
        ) : (
          <div className="text-center space-y-2">
            <MaterialIcon name="videocam_off" className="text-slate-700 text-4xl" />
            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Сигнал отсутствует</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">IP Адрес</p>
          <p className="text-xs font-mono text-slate-600">{cam.ipAddress}</p>
        </div>
        <div>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Задержка</p>
          <p className="text-xs font-mono text-slate-600">{cam.settings.recognitionDelay}ms</p>
        </div>
      </div>
    </div>
  );

  const renderBCMCard = (bcm: BCM) => (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-amber-50 group-hover:text-amber-600 transition-colors">
            <MaterialIcon name="settings_input_component" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">FBox32 / BCM #{bcm.laneId || "—"}</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{bcm.laneId ? `Дорожка ${bcm.laneId}` : "Не привязан"} • FW v{bcm.firmwareVersion || "5.1.0"}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {renderStatusBadge(bcm.status)}
          {/* EQUIPMENT_UI_V4: unbind/delete */}
          <button
            onClick={async (e) => {
              e.stopPropagation();
              const _key = (bcm as any).registryKey || bcm.id;
              if (!confirm(`Отвязать FBox (${_key}) от дорожки ${bcm.laneId || "—"}?`)) return;
              try {
                const r = await fetch(`/api/registry/${encodeURIComponent(_key)}/unbind`, { method: "POST" });
                const j = await r.json().catch(() => ({}));
                if (!r.ok) throw new Error(j.detail || "unbind " + r.status);
                window.dispatchEvent(new CustomEvent("bowsys:toast", {
                  detail: { text: `Отвязан: ${bcm.id}`, kind: "success" }
                }));
                setTimeout(() => window.location.reload(), 600);
              } catch (err) {
                window.dispatchEvent(new CustomEvent("bowsys:toast", {
                  detail: { text: "Ошибка: " + (err?.message || err), kind: "error" }
                }));
              }
            }}
            className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-400 hover:text-amber-600 transition-colors"
            title="Отвязать от дорожки (SET_LANE:none)"
          >
            <MaterialIcon name="link_off" className="text-[18px]" />
          </button>
          <button
            onClick={async (e) => {
              e.stopPropagation();
              const _key = (bcm as any).registryKey || bcm.id;
              if (!confirm(`УДАЛИТЬ FBox (${_key})? Устройство будет отвязано и заблокировано на 5 мин.`)) return;
              try {
                const r = await fetch(`/api/registry/${encodeURIComponent(_key)}`, { method: "DELETE" });
                const j = await r.json().catch(() => ({}));
                if (!r.ok) throw new Error(j.detail || "delete " + r.status);
                window.dispatchEvent(new CustomEvent("bowsys:toast", {
                  detail: { text: `Удалён: ${bcm.id}`, kind: "success" }
                }));
                setTimeout(() => window.location.reload(), 600);
              } catch (err) {
                window.dispatchEvent(new CustomEvent("bowsys:toast", {
                  detail: { text: "Ошибка: " + (err?.message || err), kind: "error" }
                }));
              }
            }}
            className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
            title="Удалить из registry (blacklist 5 мин)"
          >
            <MaterialIcon name="delete" className="text-[18px]" />
          </button>
          <button onClick={() => window.open(`/admin/fbox-debug?lane=${bcm.laneId}`, "_blank")}
                  title="FBox Monitor: live входы/реле/симуляция/латентность"
                  className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors">
            <MaterialIcon name="monitor_heart" className="text-[18px]" />
          </button>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Состояние реле</p>
        <div className="grid grid-cols-2 gap-2">
          {bcm.relays.map(relay => (
            <div key={relay.id} className={cn(
              "p-2 rounded-lg border flex items-center justify-between transition-all",
              relay.state ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-slate-50 border-slate-100 text-slate-400"
            )}>
              <span className="text-[10px] font-bold uppercase tracking-tight">{relay.name}</span>
              <div className={cn("size-2 rounded-full", relay.state ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-300")} />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Статусы пинов</p>
        <div className="grid grid-cols-5 gap-1.5">
          {[
            { key: "BD1", label: "BD1" },
            { key: "BD2", label: "BD2" },
            { key: "LAMP", label: "STRIKE" },
            { key: "FOL", label: "FOUL" },
            { key: "2ND", label: "2ND" },
          ].map(pin => {
            const on = Number((bcm as any).inputs?.[pin.key] || 0) === 1;
            return (
              <div key={pin.key} className={cn("p-1.5 rounded-lg border text-center",
                on ? "bg-emerald-50 border-emerald-200" : "bg-slate-50 border-slate-100")}>
                <p className="text-[8px] font-black uppercase tracking-wider text-slate-500">{pin.label}</p>
                <div className={cn("mx-auto mt-1 size-2 rounded-full", on ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,.6)]" : "bg-slate-300")} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4">
        <div>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">IP Адрес</p>
          <p className="text-xs font-mono text-slate-600">{bcm.ipAddress}</p>
        </div>
        <div>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Сигнал Wi-Fi</p>
          {(() => {
            const rssi = (bcm as any).rssi;
            if (typeof rssi !== "number") return <p className="text-xs text-slate-400">—</p>;
            const bars = rssi > -55 ? 4 : rssi > -65 ? 3 : rssi > -75 ? 2 : 1;
            return (
              <div className="flex items-center gap-2">
                <div className="flex items-end gap-0.5 h-4">
                  {[1,2,3,4].map(n => (
                    <div key={n} className={cn("w-1 rounded-sm", n <= bars ? "bg-emerald-500" : "bg-slate-200")}
                         style={{ height: `${n * 25}%` }} />
                  ))}
                </div>
                <span className="text-[10px] font-mono text-slate-500">{rssi} dBm</span>
              </div>
            );
          })()}
        </div>
      </div>
      <div className="pt-2">
        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Uptime</p>
        <p className="text-xs font-mono text-slate-600">{formatUptime((bcm as any).uptimeSec || 0)}</p>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <header className="equip-header h-16 flex items-center justify-between px-8 bg-white border-b border-slate-200 sticky top-0 z-10 shrink-0">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Управление оборудованием и сетью</h2>
          <p className="text-[11px] text-slate-500 font-medium uppercase tracking-widest">
            {camerasSafe.length} Камер • {bcmsSafe.length} Контроллеров • Сервер {localNet.canonicalIp}
          </p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
          <button 
            onClick={() => setActiveSubTab("overview")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "overview" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="dashboard" className="text-sm" /> Обзор
          </button>
          <button 
            onClick={() => setActiveSubTab("cameras")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "cameras" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="videocam" className="text-sm" /> ESP32-CAM
          </button>
          <button 
            onClick={() => setActiveSubTab("bcms")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "bcms" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="settings_input_component" className="text-sm" /> BCM / FBox32
          </button>
          <button 
            onClick={() => setActiveSubTab("discovery")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "discovery" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="radar" className="text-sm" /> Автопоиск
          </button>
          <button 
            onClick={() => setActiveSubTab("network")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "network" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="router" className="text-sm" /> Сеть и Сервер
          </button>
          <button
            onClick={() => setActiveSubTab("timers")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "timers" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="timer" className="text-sm" /> Таймеры
          </button>
          <button
            onClick={() => setActiveSubTab("wizard")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "wizard" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="auto_fix_high" className="text-sm" /> Мастер
          </button>
          <button
            onClick={() => setActiveSubTab("android-tv")}
            className={activeSubTab === "android-tv" ? "bg-white text-blue-600 shadow-sm px-4 py-2 rounded-lg text-xs font-bold" : "text-slate-500 hover:text-slate-900 px-4 py-2 rounded-lg text-xs font-bold"}
          >
            📺 Android TV
          </button><button
            onClick={() => setActiveSubTab("firmware")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "firmware" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="system_update" className="text-sm" /> Прошивка
          </button>
        </div>
      </header>

      <div className="equip-content p-8 flex-1 overflow-y-auto space-y-6">
        {scanMessage && (
          <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <MaterialIcon name="info" className="text-base text-blue-600" />
              <span>{scanMessage}</span>
            </div>
            <button onClick={() => setScanMessage(null)} className="text-blue-500 hover:text-blue-900">
              <MaterialIcon name="close" className="text-sm" />
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {activeSubTab === "firmware" && (
            <motion.div key="firmware" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <FirmwarePanel />
            </motion.div>
          )}
          {activeSubTab === "android-tv" && (
            <AndroidTVPanel />
          )}

          {activeSubTab === "timers" && (
          <TimersPanel settings={settings as any} onUpdateSettings={onUpdateSettings} />
        )}

        {activeSubTab === "wizard" && (
          <WizardPanel
            settings={settings as any}
            onUpdateSettings={onUpdateSettings}
            cameraConfig={cameraConfig}
            bcms={bcmsSafe}
            onOpenCalibration={(lane) => setActiveCalibLane(lane)}
            onOpenBinding={(lane: number) => { setBindingInitialUrl(""); setActiveBindingLane(lane); }}
            />
        )}

        {activeSubTab === "overview" && (
            <motion.div 
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="size-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <MaterialIcon name="videocam" className="text-2xl" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">ESP32-CAM</p>
                      <p className="text-2xl font-black text-slate-900">{camerasSafe.filter(c => c.status === "online").length} / {camerasSafe.length}</p>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600" style={{ width: `${camerasSafe.length > 0 ? (camerasSafe.filter(c => c.status === "online").length / camerasSafe.length) * 100 : 0}%` }} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="size-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <MaterialIcon name="settings_input_component" className="text-2xl" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">FBox32 / BCM</p>
                      <p className="text-2xl font-black text-slate-900">{bcmsSafe.filter(b => b.status === "online").length} / {bcmsSafe.length}</p>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500" style={{ width: `${bcmsSafe.length > 0 ? (bcmsSafe.filter(b => b.status === "online").length / bcmsSafe.length) * 100 : 0}%` }} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="size-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <MaterialIcon name="lan" className="text-2xl" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Сервер сети</p>
                      <p className="text-xl font-mono font-bold text-slate-900">{localNet.canonicalIp}</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">UDP Listener :8888 • Commands :8890</p>
                </div>
              </div>

              <LaneTimingCardV3 settings={settings} onUpdateSettings={onUpdateSettings} />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <MaterialIcon name="videocam" className="text-lg" /> Камеры
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    {camerasSafe.length === 0 ? (
                      <div className="border border-dashed border-slate-200 rounded-2xl p-8 text-center space-y-2">
                        <span className="material-symbols-outlined text-3xl text-slate-300">videocam_off</span>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Камеры не подключены</p>
                        <p className="text-[11px] text-slate-400">Запустите автопоиск или привяжите камеру вручную</p>
                      </div>
                    ) : (
                      camerasSafe.slice(0, 2).map(cam => <React.Fragment key={cam.id}>{renderCameraCard(cam)}</React.Fragment>)
                    )}
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <MaterialIcon name="settings_input_component" className="text-lg" /> Контроллеры
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    {bcmsSafe.slice(0, 2).map(bcm => <React.Fragment key={bcm.id}>{renderBCMCard(bcm)}</React.Fragment>)}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === "cameras" && (
            <motion.div 
              key="cameras"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >

              <RakeCalibrationCard />

              {/* Поиск камер в сети */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-700 flex items-center gap-2">
                      <MaterialIcon name="videocam" className="text-blue-600" /> Поиск камер в сети
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1">Универсальный поиск: Axis, Hikvision, Dahua, ONVIF, RTSP и любые HTTP-камеры (порты 80/8080/8000/81/554/8554).</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input value={camCidr} onChange={(e) => setCamCidr(e.target.value)}
                           placeholder={`${localNet.canonicalIp.split(".").slice(0,3).join(".")}.0/24`}
                           className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono w-44" />
                    <select value={camTargetLane} onChange={(e) => setCamTargetLane(Number(e.target.value))}
                            className="px-2 py-2 rounded-lg border border-slate-200 text-xs font-bold">
                      {[1,2,3,4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
                    </select>
                    <button
                      onClick={async () => {
                        setCamScanning(true);
                        try {
                          const r = await fetch("/api/camera/discover", {
                            method: "POST", headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ cidr: camCidr.trim() || undefined }),
                          });
                          const j = await r.json();
                          setCamFound(Array.isArray(j?.found) ? j.found : []);
                        } catch { setCamFound([]); }
                        finally { setCamScanning(false); }
                      }}
                      className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase"
                    >{camScanning ? "Сканирую…" : "Найти камеры"}</button>
                  </div>
                </div>
                {camFound.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {camFound.map((c) => (
                      <div key={c.ip} className="flex items-center gap-3 p-3 rounded-xl border border-emerald-200 bg-emerald-50/50">
                        <span className="material-symbols-outlined text-emerald-600">videocam</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-mono text-xs font-bold text-slate-800">{c.ip}</p>
                          <p className="text-[10px] text-slate-500 truncate">
                            {c.vendor || c.kind || "камера"} · HTTP {c.status ?? "—"}
                            {Array.isArray(c.rtsp_ports) && c.rtsp_ports.length > 0 && ` · RTSP ${c.rtsp_ports.join(",")}`}
                          </p>
                        </div>
                        <button
                          onClick={() => { setBindingInitialUrl(c.snapshot_url || `http://${c.ip}/`); setActiveBindingLane(camTargetLane); }}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[10px] font-black uppercase shrink-0"
                        >Привязать</button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">{camScanning ? "Идёт сканирование подсети…" : "Камеры не найдены. Укажите CIDR и запустите поиск."}</p>
                )}
              </div>
              {/* Ручное добавление камеры */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-700 flex items-center gap-2">
                  <MaterialIcon name="add_a_photo" className="text-blue-600" /> Добавить камеру вручную
                </h3>
                <p className="text-[11px] text-slate-400">Любая IP-камера: HTTP JPEG-снимок или RTSP-поток. Можно указать логин/пароль.</p>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                  <input value={manualCamUrl} onChange={(e) => setManualCamUrl(e.target.value)}
                         placeholder="http://192.168.1.10/snapshot.jpg или rtsp://..."
                         className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono" />
                  <input value={manualCamUser} onChange={(e) => setManualCamUser(e.target.value)} placeholder="Логин"
                         className="px-3 py-2 rounded-lg border border-slate-200 text-xs" />
                  <input value={manualCamPass} onChange={(e) => setManualCamPass(e.target.value)} placeholder="Пароль" type="password"
                         className="px-3 py-2 rounded-lg border border-slate-200 text-xs" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select value={camTargetLane} onChange={(e) => setCamTargetLane(Number(e.target.value))}
                          className="px-2 py-2 rounded-lg border border-slate-200 text-xs font-bold">
                    {[1,2,3,4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
                  </select>
                  <button onClick={async () => {
                      setManualCamBusy("probe"); setManualCamMsg("");
                      try {
                        const r = await fetch("/api/camera/probe", { method: "POST", headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ url: manualCamUrl.trim() }) });
                        const j = await r.json();
                        setManualCamMsg(j.ok ? `Кадр получен: ${j.width}×${j.height}` : `Ошибка: ${j.error || "нет кадра"}`);
                      } catch { setManualCamMsg("Нет связи с сервером"); }
                      finally { setManualCamBusy(""); }
                    }} disabled={!manualCamUrl.trim() || !!manualCamBusy}
                    className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-black uppercase disabled:opacity-40">
                    {manualCamBusy === "probe" ? "Проверяю…" : "Проверить кадр"}
                  </button>
                  <button onClick={async () => {
                      setManualCamBusy("bind"); setManualCamMsg("");
                      try {
                        const r = await fetch("/api/camera/bind", { method: "POST", headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ laneId: camTargetLane, url: manualCamUrl.trim(),
                                                 username: manualCamUser.trim() || undefined,
                                                 password: manualCamPass || undefined, auth_type: "digest" }) });
                        const j = await r.json();
                        if (r.ok) { setManualCamMsg(`Привязано к дорожке ${camTargetLane}`); refreshCameraConfig(); }
                        else setManualCamMsg(j?.detail || "Ошибка привязки");
                      } catch { setManualCamMsg("Нет связи с сервером"); }
                      finally { setManualCamBusy(""); }
                    }} disabled={!manualCamUrl.trim() || !!manualCamBusy}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-black uppercase disabled:opacity-40">
                    {manualCamBusy === "bind" ? "Привязываю…" : "Привязать"}
                  </button>
                  {manualCamMsg && <span className="text-[11px] font-bold text-slate-500">{manualCamMsg}</span>}
                </div>
              </div>

              {/* Camera Subsystem Control Banner */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="size-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <MaterialIcon name="photo_camera" className="text-2xl" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900 uppercase">
                        IP-камеры распознавания кеглей (AXIS P3304)
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        VAPIX HTTP Snapshot API • Компьютерное зрение (OpenCV) • Время отклика ≤ 500 мс
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Status Pill */}
                    <div className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 border",
                      cameraConfig.enabled 
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                        : "bg-slate-100 border-slate-200 text-slate-500"
                    )}>
                      <div className={cn("size-2 rounded-full", cameraConfig.enabled ? "bg-emerald-500 animate-pulse" : "bg-slate-400")} />
                      {cameraConfig.enabled ? "Детектор активен" : "Детектор отключен"}
                    </div>

                    <button
                      onClick={() => handleSaveCameraSettings({
                        enabled: !cameraConfig.enabled,
                        mode: cameraConfig.mode,
                        timeout_ms: cameraConfig.timeout_ms,
                        axis_url: cameraConfig.axis_url
                      })}
                      className={cn(
                        "px-4 py-2 rounded-xl text-xs font-bold transition-all border",
                        cameraConfig.enabled
                          ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                          : "bg-blue-600 hover:bg-blue-700 text-white border-transparent"
                      )}
                    >
                      {cameraConfig.enabled ? "Отключить детектор" : "Включить детектор"}
                    </button>
                  </div>
                </div>

                {/* Subsystem settings grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-slate-100">
                  {/* Mode selector */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      Алгоритм распознавания
                    </label>
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                      {(["classic", "mock"] as const).map(mode => (
                        <button
                          key={mode}
                          onClick={() => handleSaveCameraSettings({ ...cameraConfig, mode })}
                          className={cn(
                            "flex-1 py-1.5 rounded-lg text-xs font-bold capitalize transition-all",
                            cameraConfig.mode === mode
                              ? "bg-white text-blue-600 shadow-sm"
                              : "text-slate-500 hover:text-slate-900"
                          )}
                        >
                          {mode === "classic" ? "Classic CV" : "Mock (Тест)"}
                        </button>
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-400">
                      {cameraConfig.mode === "classic"
                        ? "Офлайн-детекция: порог яркости в круговых зонах-мишенях (без нейросетей)"
                        : "Эмуляция для тестирования и отладки (без камеры)"}
                    </p>
                  </div>

                  {/* Timeout */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Таймаут снимка (Timeout)
                      </label>
                      <span className="text-xs font-mono font-bold text-blue-600">{cameraConfig.timeout_ms} мс</span>
                    </div>
                    <input
                      type="range"
                      min="200"
                      max="2000"
                      step="50"
                      value={cameraConfig.timeout_ms ?? 800}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 800;
                        setCameraConfig(prev => ({ ...prev, timeout_ms: val }));
                      }}
                      onMouseUp={() => handleSaveCameraSettings(cameraConfig)}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                    <p className="text-[10px] text-slate-400">
                      Целевое время ответа: ≤ 500 мс (макс 800–1200 мс при загрузке сети)
                    </p>
                  </div>

                  {/* Default URL pattern */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      URL по умолчанию (AXIS VAPIX)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={cameraConfig.axis_url ?? ""}
                        onChange={(e) => setCameraConfig(prev => ({ ...prev, axis_url: e.target.value }))}
                        onBlur={() => handleSaveCameraSettings(cameraConfig)}
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-700 outline-none focus:border-blue-500"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400">
                      HTTP эндпоинт JPEG снимка: http://&lt;ip&gt;/axis-cgi/jpg/image.cgi
                    </p>
                  </div>
                </div>
              </div>

              {/* Lane Cameras Section */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <MaterialIcon name="videocam" className="text-base text-blue-600" />
                    Камеры дорожек ({laneList.length})
                  </h4>
                  <span className="text-xs text-slate-500 font-medium">
                    Привязано: {(Object.values(cameraConfig.lanes) as Array<{ url?: string }>).filter(l => Boolean(l.url)).length} / {laneList.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {laneList.map(laneNum => {
                    const laneKey = String(laneNum);
                    const laneCam = cameraConfig.lanes[laneKey] || {
                      lane_id: laneNum,
                      url: `http://192.168.2.${150 + laneNum}/axis-cgi/jpg/image.cgi`,
                      is_calibrated: false,
                      pin_radius_px: 25
                    };
                    const testRes = laneTestResults[laneNum];
                    const isTestingThis = laneTesting[laneNum];

                    return (
                      <div key={laneNum} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                              <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-black text-sm">
                                #{laneNum}
                              </div>
                              <div>
                                <h4 className="text-sm font-bold text-slate-900">Дорожка {laneNum}</h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">AXIS P3304</p>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1">
                              <span className={cn(
                                "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-1",
                                laneCam.is_calibrated 
                                  ? "bg-emerald-50 text-emerald-600 border border-emerald-200" 
                                  : "bg-amber-50 text-amber-600 border border-amber-200"
                              )}>
                                <div className={cn("size-1.5 rounded-full", laneCam.is_calibrated ? "bg-emerald-500" : "bg-amber-500")} />
                                {laneCam.is_calibrated ? "Откалибрована" : "Не откалибрована"}
                              </span>
                            </div>
                          </div>

                          {/* Image preview box */}
                          <div className="aspect-[16/10] bg-slate-900 rounded-xl overflow-hidden relative border border-slate-800 flex items-center justify-center">
                            {testRes?.annotated_image ? (
                              <img src={testRes.annotated_image} alt={`Lane ${laneNum} detection`} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 p-4 text-center">
                                <MaterialIcon name="videocam" className="text-3xl text-slate-600 mb-1" />
                                <span className="text-[10px] font-mono text-slate-400 truncate max-w-full px-2">
                                  {laneCam.url || "URL не задан"}
                                </span>
                              </div>
                            )}

                            <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded text-[9px] font-mono text-white uppercase tracking-wider">
                              1280×800 • R={laneCam.pin_radius_px || 25}px
                            </div>

                            {testRes?.elapsed_ms && (
                              <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/70 backdrop-blur-md rounded text-[9px] font-mono font-bold text-emerald-400">
                                {testRes.elapsed_ms} мс
                              </div>
                            )}
                          </div>

                          {/* Test results banner if available */}
                          {testRes && (
                            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                              <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase">
                                <span>Стоящие кегли:</span>
                                <span className="text-emerald-600 font-mono font-black">
                                  {testRes.standing_pins?.length ? testRes.standing_pins.join(", ") : "0 (Страйк)"}
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>Сбиты:</span>
                                <span>{testRes.fallen_pins?.length ? testRes.fallen_pins.join(", ") : "—"}</span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="pt-4 border-t border-slate-100 space-y-2 mt-4">
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => setActiveCalibLane(laneNum)}
                              className="w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <MaterialIcon name="tune" className="text-sm" />
                              Калибровка
                            </button>

                            <button
                              onClick={() => handleTestLaneRecognition(laneNum)}
                              disabled={isTestingThis}
                              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                            >
                              <MaterialIcon name={isTestingThis ? "sync" : "play_arrow"} className={cn("text-sm", isTestingThis && "animate-spin")} />
                              {isTestingThis ? "Тест..." : "Тест"}
                            </button>
                          </div>

                          <button
                            onClick={() => setActiveBindingLane(laneNum)}
                            className="w-full py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                          >
                            <MaterialIcon name="link" className="text-sm" />
                            Привязать камеру / Изменить URL
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === "bcms" && (
            <motion.div 
              key="bcms"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {bcmsSafe.map(bcm => <React.Fragment key={bcm.id}>{renderBCMCard(bcm)}</React.Fragment>)}
            </motion.div>
          )}

          {/* АВТОПОИСК ОБОРУДОВАНИЯ */}
          {activeSubTab === "discovery" && (
            <motion.div 
              key="discovery"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Сканер панель */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <MaterialIcon name="radar" className="text-blue-600 text-2xl" /> Сканер автопоиска подсети
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                      Широковещательный адрес: <span className="font-mono font-bold text-slate-700">{localNet.broadcastIp}:{localNet.udpCommandsPort}</span> • Сервер: <span className="font-mono font-bold text-slate-700">{localNet.canonicalIp}</span>
                    </p>
                  </div>
                  <button 
                    onClick={handleStartScan}
                    disabled={isScanning}
                    className={cn(
                      "px-6 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest text-white shadow-lg transition-all flex items-center gap-2",
                      isScanning ? "bg-slate-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20"
                    )}
                  >
                    <MaterialIcon name={isScanning ? "sync" : "search"} className={cn("text-lg", isScanning && "animate-spin")} />
                    {isScanning ? "Сканирование подсети..." : "Запустить автопоиск"}
                  </button>
                </div>

                {isScanning && (
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-xs font-bold text-slate-500">
                      <span>Отправка UDP Broadcast PING пакетов...</span>
                      <span>65%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 animate-pulse rounded-full" style={{ width: "65%" }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Ручная привязка и скан другой подсети */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MaterialIcon name="settings_ethernet" className="text-blue-600" /> Другая сеть / ручная привязка
                </h3>
                <p className="text-[11px] text-slate-500">
                  Если FBox в другой подсети и не виден в автопоиске — укажите его IP вручную или просканируйте нужный диапазон.
                </p>
                <div className="flex flex-wrap items-end gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Дорожка</label>
                    <select value={manualLane} onChange={(e) => setManualLane(Number(e.target.value))}
                            className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-bold">
                      {[1,2,3,4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
                    </select>
                  </div>
                  <div className="flex-1 min-w-[180px]">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">IP FBox32</label>
                    <input value={manualIp} onChange={(e) => setManualIp(e.target.value)}
                           placeholder="192.168.2.95"
                           className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono" />
                  </div>
                  <button
                    onClick={async () => {
                      if (!manualIp.trim()) { setScanMessage("Укажите IP"); return; }
                      try {
                        const r = await fetch("/api/registry/bind", {
                          method: "POST", headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ ipAddress: manualIp.trim(), laneId: manualLane }),
                        });
                        let j = await r.json();
                        if (r.status === 409 && window.confirm(`${j?.detail || "Устройство не ответило"}\n\nПривязать принудительно?`)) {
                          const r2 = await fetch("/api/registry/bind", {
                            method: "POST", headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ ipAddress: manualIp.trim(), laneId: manualLane, force: true }),
                          });
                          j = await r2.json();
                          setScanMessage(r2.ok ? `Привязано принудительно: ${manualIp} → дорожка ${manualLane}` : (j?.detail || "Ошибка привязки"));
                          if (r2.ok) refreshRegistry();
                        } else {
                          setScanMessage(r.ok ? `Привязано: ${manualIp} → дорожка ${manualLane}` : (j?.detail || "Ошибка привязки"));
                          if (r.ok) refreshRegistry();
                        }
                      } catch { setScanMessage("Ошибка сети при привязке"); }
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase"
                  >Привязать по IP</button>

                  <div className="flex-1 min-w-[200px]">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Сканировать подсеть (CIDR)</label>
                    <input value={scanCidr} onChange={(e) => setScanCidr(e.target.value)}
                           placeholder="192.168.3.0/24"
                           className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono" />
                  </div>
                  <button
                    onClick={async () => {
                      try {
                        setIsScanning(true);
                        const r = await fetch("/api/discovery/scan", {
                          method: "POST", headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ cidr: scanCidr.trim() || undefined, sweep: !scanCidr.trim() }),
                        });
                        const j = await r.json();
                        setScanMessage(`Просканировано: ${j?.subnet || "—"} (${(j?.targets || []).length} адресов)`);
                        refreshRegistry();
                      } catch { setScanMessage("Ошибка сканирования подсети"); }
                      finally { setIsScanning(false); }
                    }}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase"
                  >Сканировать</button>
                </div>
                {scanMessage && <p className="text-[11px] font-bold text-slate-500">{scanMessage}</p>}
              </div>

              {/* Таблица обнаруженных устройств */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <MaterialIcon name="devices" className="text-blue-600" /> Обнаруженные устройства ({discoveredDevices.length})
                  </h4>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                    Не привязано: {discoveredDevices.filter(d => d.status === "unbound").length}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/30 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        <th className="p-4">Тип</th>
                        <th className="p-4">IP Адрес</th>
                        <th className="p-4">Состояние / Ошибка</th>
                        <th className="p-4">Прошивка</th>
                        <th className="p-4">Дорожка</th>
                        <th className="p-4">Статус</th>
                        <th className="p-4 text-right">Действие</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs font-semibold">
                      {discoveredDevices.map(device => (
                        <tr key={device.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-4 flex items-center gap-2 font-bold text-slate-900">
                            <MaterialIcon 
                              name={device.deviceType === "FBox32" ? "settings_input_component" : device.deviceType === "ESP32-CAM" ? "videocam" : "tv"} 
                              className="text-slate-500" 
                            />
                            {device.deviceType}
                          </td>
                          <td className="p-4 font-mono text-slate-700">{device.ipAddress}</td>
                          <td className="p-4">
                             {device.status === "unbound" ? (
                               <div className="flex flex-col">
                                 <span className={cn(
                                   "px-2 py-0.5 rounded text-[10px] uppercase font-black tracking-tighter w-fit",
                                   device.discoveryState === "pong_received" && "bg-blue-100 text-blue-700",
                                   device.discoveryState === "set_server_sent" && "bg-amber-100 text-amber-700 animate-pulse",
                                   device.discoveryState === "server_set_acked" && "bg-emerald-100 text-emerald-700",
                                   device.discoveryState === "error" && "bg-rose-100 text-rose-700"
                                 )}>
                                   {device.discoveryState || "detected"}
                                 </span>
                                 {device.error && <span className="text-[9px] text-rose-500 font-bold mt-1 line-clamp-1">{device.error}</span>}
                               </div>
                             ) : (
                               <span className="text-slate-400 font-normal italic">Сконфигурирован</span>
                             )}
                          </td>
                          <td className="p-4 text-slate-600">v{device.firmwareVersion}</td>
                          <td className="p-4">
                            {device.laneId ? (
                              <span className="font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">Дорожка {device.laneId}</span>
                            ) : (
                              <span className="text-slate-400 font-normal">Не назначена</span>
                            )}
                          </td>
                          <td className="p-4">
                            {renderStatusBadge(device.status)}
                          </td>
                          <td className="p-4 text-right">
                            <button 
                              onClick={() => setBindingDevice(device)}
                              className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm"
                            >
                              Привязать
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Карточки с описанием алгоритмов автопоиска */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    1
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">Пассивный UDP Heartbeat (8888)</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Все контроллеры FBox32 при включении регулярно слают `HB:laneX:up=...:ver=5.1.0` на порт 8888. Сервер автоматически регистрирует их IP и статус в реестре `registry/registry.json`.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="size-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                    2
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">Активный Broadcast PING (8890)</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Сервер отправляет пакет `PING` на broadcast IP `192.168.2.255:8890`. Только FBox32 отвечает `PONG` (ESP32-CAM и Display не поддерживают активный PING по UDP).
                  </p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    3
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">mDNS / ZeroConf Аннонсирование</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    FBox32 и ESP32-CAM публикуют mDNS запись `_bowsys._udp.local`. Сервер подхватывает новые устройства в локальной сети и привязывает их к указанной дорожке.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* НАСТРОЙКИ СЕТИ И СЕРВЕРА */}
          {activeSubTab === "network" && (
            <motion.div 
              key="network"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-4xl space-y-8"
            >
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-4">
                  <MaterialIcon name="router" className="text-blue-600" /> Сетевой интерфейс сервера
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Каноничный IP Сервера</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      value={localNet.canonicalIp ?? ""}
                      onChange={(e) => setLocalNet({ ...localNet, canonicalIp: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Маска подсети</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      value={localNet.subnetMask ?? ""}
                      onChange={(e) => setLocalNet({ ...localNet, subnetMask: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Шлюз по умолчанию</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      value={localNet.gateway ?? ""}
                      onChange={(e) => setLocalNet({ ...localNet, gateway: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Broadcast Адрес</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      value={localNet.broadcastIp ?? ""}
                      onChange={(e) => setLocalNet({ ...localNet, broadcastIp: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-4">
                  <MaterialIcon name="tune" className="text-blue-600" /> Порты и Автопоиск
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">UDP События (FBox → Сервер)</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.udpEventsPort ?? 8888}
                      onChange={(e) => setLocalNet({ ...localNet, udpEventsPort: parseInt(e.target.value) || 8888 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">UDP Команды (Сервер → FBox)</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.udpCommandsPort ?? 8890}
                      onChange={(e) => setLocalNet({ ...localNet, udpCommandsPort: parseInt(e.target.value) || 8890 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">REST / WS Порт Сервера</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.restWsPort ?? 8000}
                      onChange={(e) => setLocalNet({ ...localNet, restWsPort: parseInt(e.target.value) || 8000 })}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Фоновый автопоиск устройств</h4>
                    <p className="text-xs text-slate-500">Автоматический сбор Heartbeat и аннонсов каждые {localNet.discoveryIntervalSec} сек</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={localNet.autoDiscoveryEnabled}
                      onChange={(e) => setLocalNet({ ...localNet, autoDiscoveryEnabled: e.target.checked })}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <button 
                  onClick={handleSaveNetworkSettings}
                  className="w-full py-4 bg-slate-900 hover:bg-black text-white rounded-2xl font-black uppercase tracking-widest shadow-xl transition-all flex items-center justify-center gap-2"
                >
                  <MaterialIcon name="save" className="text-sm" /> Сохранить основные сетевые настройки
                </button>
              </div>

              {/* НАСТРОЙКИ WIFI СЕТИ */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <MaterialIcon name="wifi" className="text-blue-600" /> Настройки Wi-Fi сети (wlan0)
                  </h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={localNet.wifi?.enabled}
                      onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, enabled: e.target.checked } })}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Режим работы Wi-Fi</label>
                    <select 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
                      value={localNet.wifi?.mode || "ap"}
                      onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, mode: e.target.value as any } })}
                    >
                      <option value="ap">Точка доступа (Access Point AP)</option>
                      <option value="sta">Клиент сети (Station STA)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Имя Wi-Fi сети (SSID)</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.wifi?.ssid || "Keenetic"}
                      onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, ssid: e.target.value } })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Пароль Wi-Fi (WPA2/WPA3)</label>
                    <input 
                      type="password" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.wifi?.password || "Gas9404009"}
                      onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, password: e.target.value } })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Канал</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="13" 
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                        value={localNet.wifi?.channel || 6}
                        onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, channel: parseInt(e.target.value) || 6 } })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">IP Интерфейса</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                        value={localNet.wifi?.ipAddress || "192.168.2.1"}
                        onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, ipAddress: e.target.value } })}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="rounded text-blue-600 focus:ring-blue-500"
                      checked={localNet.wifi?.hidden || false}
                      onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, hidden: e.target.checked } })}
                    />
                    <span className="text-xs font-semibold text-slate-700">Скрывать SSID (Hidden Network)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="rounded text-blue-600 focus:ring-blue-500"
                      checked={localNet.wifi?.autoReconnect || true}
                      onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, autoReconnect: e.target.checked } })}
                    />
                    <span className="text-xs font-semibold text-slate-700">Автоматическое переподключение</span>
                  </label>
                </div>
              </div>

              {/* НАСТРОЙКИ DHCP СЕРВЕРА */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <MaterialIcon name="dns" className="text-blue-600" /> DHCP Сервер для устройств FBox32 / CAM
                  </h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={localNet.dhcpServer?.enabled}
                      onChange={(e) => setLocalNet({ ...localNet, dhcpServer: { ...localNet.dhcpServer, enabled: e.target.checked } })}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Начальный IP адрес</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.dhcpServer?.startIp || "192.168.2.100"}
                      onChange={(e) => setLocalNet({ ...localNet, dhcpServer: { ...localNet.dhcpServer, startIp: e.target.value } })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Конечный IP адрес</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.dhcpServer?.endIp || "192.168.2.200"}
                      onChange={(e) => setLocalNet({ ...localNet, dhcpServer: { ...localNet.dhcpServer, endIp: e.target.value } })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Срок аренды (часов)</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.dhcpServer?.leaseHours || 24}
                      onChange={(e) => setLocalNet({ ...localNet, dhcpServer: { ...localNet.dhcpServer, leaseHours: parseInt(e.target.value) || 24 } })}
                    />
                  </div>
                </div>

                <button 
                  onClick={handleSaveNetworkSettings}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
                >
                  <MaterialIcon name="save" className="text-sm" /> Сохранить сетевую конфигурацию
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Модальное окно привязки устройства */}
      <AnimatePresence>
        {bindingDevice && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/95"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Привязка оборудования</h3>
                  <p className="text-xs text-slate-500 font-medium">Привязать {bindingDevice.deviceType} к дорожке</p>
                </div>
                <button onClick={() => setBindingDevice(null)} className="size-10 rounded-full flex items-center justify-center hover:bg-slate-200">
                  <MaterialIcon name="close" className="text-slate-500" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 font-mono text-xs">
                  <p><span className="text-slate-400">Тип:</span> {bindingDevice.deviceType}</p>
                  <p><span className="text-slate-400">IP:</span> {bindingDevice.ipAddress}</p>
                  <p><span className="text-slate-400">MAC:</span> {bindingDevice.macAddress}</p>
                  <p><span className="text-slate-400">Прошивка:</span> v{bindingDevice.firmwareVersion}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Выберите номер дорожки</label>
                  <select 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none"
                    value={targetLaneForBinding}
                    onChange={(e) => setTargetLaneForBinding(parseInt(e.target.value) || 1)}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(l => (
                      <option key={l} value={l}>Дорожка {l}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-6 bg-slate-50/50 border-t border-slate-100">
                <button 
                  onClick={() => handleBindDevice(bindingDevice, targetLaneForBinding)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-black uppercase tracking-widest transition-all"
                >
                  Подтвердить привязку
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calibration Modal */}
      <AnimatePresence>
        {calibratingCam && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/95"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col h-[90vh]"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight italic">Калибровка камеры #{calibratingCam.id}</h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Настройка ROI и параметров распознавания</p>
                </div>
                <button 
                  onClick={() => setCalibratingCamId(null)}
                  className="size-12 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors"
                >
                  <MaterialIcon name="close" className="text-slate-500 text-2xl" />
                </button>
              </div>

              <div className="flex-1 overflow-hidden flex">
                {/* Viewport */}
                <div className="flex-1 bg-slate-950 p-8 flex items-center justify-center relative overflow-hidden">
                  <div className="relative aspect-video w-full max-w-3xl bg-black rounded-xl overflow-hidden shadow-2xl border border-white/10 group">
                    {calibratingCam.streamUrl ? (
                      <img
                        src={calibratingCam.streamUrl}
                        className="w-full h-full object-cover opacity-60"
                        alt="Calibration Stream"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-900 to-black text-slate-600">
                        <span className="material-symbols-outlined text-4xl">videocam_off</span>
                        <span className="text-[10px] font-bold uppercase tracking-widest">Нет сигнала камеры</span>
                      </div>
                    )}
                    
                    {/* ROI Editor Overlay */}
                    <div className="absolute inset-0">
                      {calibratingCam.rois.map(roi => (
                        <motion.div 
                          key={roi.pinId}
                          drag
                          dragMomentum={false}
                          className="absolute border-2 border-blue-500 rounded-full flex items-center justify-center cursor-move group/roi"
                          style={{ 
                            left: `${roi.x}%`, 
                            top: `${roi.y}%`, 
                            width: `${roi.radius * 2}%`, 
                            height: `${roi.radius * 2}%`,
                            transform: 'translate(-50%, -50%)'
                          }}
                        >
                          <div className="absolute -top-6 bg-blue-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest opacity-0 group-hover/roi:opacity-100 transition-opacity">
                            Кегля {roi.pinId}
                          </div>
                          <div className="size-1 bg-blue-500 rounded-full" />
                        </motion.div>
                      ))}
                    </div>

                    <div className="absolute bottom-4 left-4 flex gap-2">
                       <div className="px-3 py-1.5 bg-black/50 backdrop-blur-md rounded-lg text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
                         <div className="size-2 bg-emerald-500 rounded-full" />
                         ROI: 10/10 OK
                       </div>
                    </div>
                  </div>
                </div>

                {/* Settings Sidebar */}
                <div className="w-80 border-l border-slate-100 p-8 overflow-y-auto space-y-8 bg-white">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Алгоритм</label>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">Median Filter</span>
                        <div className={cn("w-10 h-5 rounded-full p-1 transition-colors cursor-pointer", calibratingCam.settings.medianFilter ? "bg-blue-600" : "bg-slate-300")}>
                          <div className={cn("size-3 bg-white rounded-full transition-transform", calibratingCam.settings.medianFilter ? "translate-x-5" : "translate-x-0")} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8">
                    <button 
                      onClick={() => setCalibratingCamId(null)}
                      className="w-full py-4 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-emerald-600/20 hover:bg-emerald-700 transition-all"
                    >
                      Сохранить настройки
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AXIS P3304 10-Pin Interactive Calibration Modal */}
      <AnimatePresence>
        {activeCalibLane !== null && (
          <CameraCalibrationModal
            laneId={activeCalibLane}
            cameraUrl={cameraConfig.lanes[String(activeCalibLane)]?.url}
            onClose={() => setActiveCalibLane(null)}
            onSaved={() => {
              refreshCameraConfig();
              setActiveCalibLane(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* AXIS P3304 Camera Binding Modal */}
      <AnimatePresence>
        {activeBindingLane !== null && (
          <CameraBindingModal
            laneId={activeBindingLane}
            initialConfig={{
              ...(cameraConfig.lanes[String(activeBindingLane)] || {}),
              ...(bindingInitialUrl ? { url: bindingInitialUrl, username: "root", password: "" } : {}),
            }}
            onClose={() => { setActiveBindingLane(null); setBindingInitialUrl(""); }}
            onBound={() => {
              refreshCameraConfig();
              setActiveBindingLane(null);
              setBindingInitialUrl("");
            }}
          />
        )}
      </AnimatePresence>
    

      {wizardOpen && (
        <CalibrationWizard
          onClose={() => setWizardOpen(false)}
          initialLane={wizardLane}
        />
      )}
      {/* Кнопка замера нагрузки */}
      <button
        onClick={() => { setProfileMode("snapshot"); setProfileData(null); setProfileOpen(true); }}
        className="fixed bottom-6 right-72 z-40 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-2xl shadow-indigo-600/40 hover:scale-105 transition"
        title="Замер нагрузки сервера"
      >
        ⚡ Нагрузка
      </button>
      
      {!wizardOpen && (
        <button
          onClick={() => { setWizardLane(1); setWizardOpen(true); }}
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-2xl shadow-emerald-600/40 hover:scale-105 transition"
          title="Пошаговый мастер: камера → кегли → эталоны → тест → грабли → FBox"
        >
          🎯 Мастер калибровки
        </button>
      )}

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
</div>
  );
};
