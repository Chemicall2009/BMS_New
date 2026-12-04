#!/usr/bin/env python3
"""v5.9.3: LaneTimingCardV3 — наглядная визуализация для настройки."""
from __future__ import annotations
import re, shutil
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

V3_TSX = r'''import { useState, useEffect, useCallback, useRef } from "react";

const MaterialIcon = ({ name, className }: { name: string; className?: string }) => (
  <span className={`material-symbols-outlined ${className || ""}`}>{name}</span>
);
function cn(...c: any[]) { return c.filter(Boolean).join(" "); }

const fmtMs = (ms: number) => `${Math.round(ms)} ms`;

// ────────────────────────────────────────────────────────────────
// SVG таймлайн: BD1 → BD2 → SHOT_NOW → CYCLE → снимок → модификатор
// ────────────────────────────────────────────────────────────────
function TimelineChart({
  toPinsMs,
  latencyMs,
  guardDelayMs,
  modifierWindowMs,
  hybrid,
  shotState,
  cycleSentAt,
  lastSnapshotAt,
}: any) {
  const W = 900;
  const H = 220;
  const trackY = 100;
  const trackH = 24;

  // Расчёт меток
  const tBd1 = 0;
  const tBd2 = 50;
  const tShotNow = tBd2 + (toPinsMs || 325);
  const tCycle = hybrid ? tShotNow + (latencyMs || 350) : tShotNow;
  const tSnapshot = hybrid ? tCycle : tCycle + (guardDelayMs || 1300);
  const tModifier = tCycle + (modifierWindowMs || 2600);
  const tWindowStart = tCycle + 2500;
  const tWindowEnd = tCycle + 3000;
  const tEnd = Math.max(tModifier + 200, tWindowEnd + 100);

  const x = (t: number) => 40 + ((t / tEnd) * (W - 80));

  const inWindow = (ms: number) => ms >= 2500 && ms <= 3000;

  const markers = [
    { t: tBd2, label: "BD2", color: "#3b82f6", icon: "" },
    { t: tShotNow, label: "SHOT_NOW", color: "#8b5cf6", icon: "" },
    { t: tCycle, label: "CYCLE", color: "#f59e0b", icon: "" },
    { t: tSnapshot, label: "СНИМОК", color: "#06b6d4", icon: "" },
    { t: tModifier, label: "MOD", color: "#10b981", icon: "" },
  ];

  // Real-time позиция
  let nowX = -1;
  if (cycleSentAt && shotState && shotState !== "IDLE") {
    const elapsed = (Date.now() / 1000 - cycleSentAt) * 1000;
    nowX = x(tCycle + Math.min(elapsed, modifierWindowMs || 2600));
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 220 }}>
      {/* Зелёная зона окна модификатора */}
      <rect
        x={x(tWindowStart)}
        y={trackY - 10}
        width={x(tWindowEnd) - x(tWindowStart)}
        height={trackH + 20}
        fill="#10b98120"
        stroke="#10b981"
        strokeDasharray="3,3"
        strokeWidth={1.5}
      />
      <text x={(x(tWindowStart) + x(tWindowEnd)) / 2} y={trackY - 16}
            textAnchor="middle" fontSize={10} fill="#059669" fontWeight={800}>
        окно модификатора 2500–3000
      </text>

      {/* Основной трек */}
      <rect x={40} y={trackY} width={W - 80} height={trackH} rx={12} fill="#f1f5f9" />

      {/* Цветные сегменты */}
      <rect x={x(0)} y={trackY} width={x(tShotNow) - x(0)} height={trackH}
            fill="#dbeafe" rx={12} />
      <rect x={x(tShotNow)} y={trackY} width={x(tCycle) - x(tShotNow)} height={trackH}
            fill="#ede9fe" />
      <rect x={x(tCycle)} y={trackY} width={x(tSnapshot) - x(tCycle)} height={trackH}
            fill="#fef3c7" />
      <rect x={x(tSnapshot)} y={trackY} width={x(tModifier) - x(tSnapshot)} height={trackH}
            fill="#d1fae5" />

      {/* Real-time индикатор */}
      {nowX > 0 && (
        <g>
          <line x1={nowX} x2={nowX} y1={trackY - 15} y2={trackY + trackH + 15}
                stroke="#ef4444" strokeWidth={2.5} />
          <circle cx={nowX} cy={trackY + trackH / 2} r={6} fill="#ef4444" />
          <text x={nowX} y={trackY - 20} textAnchor="middle"
                fontSize={10} fill="#ef4444" fontWeight={900}>сейчас</text>
        </g>
      )}

      {/* Маркеры */}
      {markers.map((m, i) => (
        <g key={i}>
          <line x1={x(m.t)} x2={x(m.t)} y1={trackY - 8} y2={trackY + trackH + 8}
                stroke={m.color} strokeWidth={2.5} />
          <circle cx={x(m.t)} cy={trackY + trackH / 2} r={5}
                  fill="white" stroke={m.color} strokeWidth={2.5} />
          <text x={x(m.t)} y={trackY + trackH + 30} textAnchor="middle"
                fontSize={10} fontWeight={800} fill={m.color}>
            {m.label}
          </text>
          <text x={x(m.t)} y={trackY + trackH + 44} textAnchor="middle"
                fontSize={9} fill="#64748b">
            {Math.round(m.t)} ms
          </text>
        </g>
      ))}

      {/* Длительности сверху */}
      <g fontSize={9} fill="#475569">
        <text x={(x(tShotNow) + x(tCycle)) / 2} y={trackY - 30} textAnchor="middle">
          {hybrid ? `${Math.round(latencyMs || 0)} ms` : "0 ms"}
        </text>
        <text x={(x(tCycle) + x(tModifier)) / 2} y={trackY - 30} textAnchor="middle" fontWeight={700}>
          {modifierWindowMs} ms
        </text>
      </g>
    </svg>
  );
}

// ────────────────────────────────────────────────────────────────
// Gauge (круговой)
// ────────────────────────────────────────────────────────────────
function LatencyGauge({ value, max, label, threshold }: any) {
  const R = 36;
  const C = 2 * Math.PI * R;
  const pct = Math.min(1, (value || 0) / (max || 1000));
  const color = value <= threshold * 0.8 ? "#10b981"
              : value <= threshold ? "#f59e0b"
              : "#ef4444";
  return (
    <div className="flex flex-col items-center p-2">
      <svg width={90} height={90} viewBox="0 0 90 90">
        <circle cx={45} cy={45} r={R} fill="none" stroke="#e2e8f0" strokeWidth={8} />
        <circle cx={45} cy={45} r={R} fill="none" stroke={color} strokeWidth={8}
                strokeDasharray={`${pct * C} ${C}`}
                strokeLinecap="round"
                transform="rotate(-90 45 45)" />
        <text x={45} y={42} textAnchor="middle" fontSize={14} fontWeight={900} fill="#1e293b">
          {value ? Math.round(value) : "—"}
        </text>
        <text x={45} y={56} textAnchor="middle" fontSize={8} fill="#64748b">ms</text>
      </svg>
      <div className="text-[10px] font-black uppercase text-slate-500">{label}</div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// Slider с зонами
// ────────────────────────────────────────────────────────────────
function SliderWithZones({
  label, hint, value, min, max, step, zones, onChange, unit = "ms",
}: {
  label: string; hint?: string; value: number; min: number; max: number;
  step: number; zones: { from: number; to: number; color: string; label?: string }[];
  onChange: (v: number) => void; unit?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;

  // Создаём gradient-strip для зон
  const stops = zones.map((z, i) => {
    const from = ((z.from - min) / (max - min)) * 100;
    const to = ((z.to - min) / (max - min)) * 100;
    return `${z.color} ${from}%, ${z.color} ${to}%`;
  }).join(", ");

  const currentZone = zones.find(z => value >= z.from && value <= z.to);
  const zoneColor = currentZone?.color || "#94a3b8";

  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between">
        <div>
          <span className="text-xs font-bold text-slate-700">{label}</span>
          {hint && <span className="ml-2 text-[10px] text-slate-400">{hint}</span>}
        </div>
        <span className="text-lg font-black tabular-nums" style={{ color: zoneColor }}>
          {value}<span className="text-xs ml-1">{unit}</span>
        </span>
      </div>
      <div className="relative">
        <div
          className="absolute inset-0 h-2 top-1/2 -translate-y-1/2 rounded-full opacity-40"
          style={{ background: `linear-gradient(90deg, ${stops})` }}
        />
        <input
          type="range"
          min={min} max={max} step={step} value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="relative w-full accent-blue-600 cursor-pointer"
          style={{ background: "transparent" }}
        />
      </div>
      <div className="flex justify-between text-[9px] font-mono text-slate-400 px-1">
        <span>{min}</span>
        <span>{currentZone?.label || ""}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// Главный компонент
// ────────────────────────────────────────────────────────────────
export function LaneTimingCardV3({ settings, onUpdateSettings }: any) {
  const [lane, setLane] = useState(1);
  const [timing, setTiming] = useState<any>(null);
  const [camInfo, setCamInfo] = useState<any>(null);
  const [laneState, setLaneState] = useState<any>(null);
  const [snapshotUrl, setSnapshotUrl] = useState<string>("");
  const [snapLoading, setSnapLoading] = useState(false);
  const [latencyBusy, setLatencyBusy] = useState(false);
  const [latencyResult, setLatencyResult] = useState<any>(null);
  const [lastUpdated, setLastUpdated] = useState(0);
  const [nowTick, setNowTick] = useState(Date.now());

  const gs = settings?.gameSettings || {};
  const setGs = (patch: any) => onUpdateSettings?.({ ...settings, gameSettings: { ...gs, ...patch } });

  // Тикер для real-time
  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 100);
    return () => clearInterval(t);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const [r1, r2, r3] = await Promise.all([
        fetch(`/api/lanes/${lane}/timing-v2?t=${Date.now()}`).catch(() => null),
        fetch(`/api/camera/${lane}/calibration?t=${Date.now()}`).catch(() => null),
        fetch(`/api/lanes/${lane}?t=${Date.now()}`).catch(() => null),
      ]);
      if (r1?.ok) setTiming(await r1.json());
      if (r2?.ok) setCamInfo(await r2.json());
      if (r3?.ok) {
        const j = await r3.json();
        setLaneState(j.lane || j);
      }
      setLastUpdated(Date.now());
    } catch (e) { console.warn("timing refresh", e); }
  }, [lane]);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 1500);
    return () => clearInterval(t);
  }, [refresh]);

  const grabSnapshot = async () => {
    setSnapLoading(true);
    try {
      const r = await fetch(`/api/camera/${lane}/snapshot?t=${Date.now()}`);
      if (r.ok) {
        const j = await r.json();
        if (j.image) setSnapshotUrl(`data:image/jpeg;base64,${j.image}`);
      }
    } catch {}
    finally { setSnapLoading(false); }
  };

  useEffect(() => { grabSnapshot(); }, [lane]);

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
      if (j?.ok && j.saved_cameraLatencyMs !== undefined) {
        setGs({
          cameraLatencyMs: j.saved_cameraLatencyMs,
          cameraSnapshotTimeoutMs: j.saved_cameraSnapshotTimeoutMs,
        });
      }
      refresh();
    } catch {}
    finally { setLatencyBusy(false); }
  };

  // Данные
  const hybrid = timing?.hybridEnabled ?? gs.hybridSnapshotEnabled ?? false;
  const knownLat = timing?.cameraLatencyMs ?? gs.cameraLatencyMs ?? 0;
  const snapTimeout = timing?.cameraSnapshotTimeoutMs ?? gs.cameraSnapshotTimeoutMs ?? 1500;
  const actualLat = timing?.actualLatencyMs ?? null;
  const snapStatus = timing?.snapStatus || "no_data";
  const guardDelay = gs.guardDownDelayMs ?? 1300;
  const modifierWindow = gs.strikeModifierWindowMs ?? 2600;
  const postImpact = gs.postImpactMs ?? 2600;
  const toPins = timing?.to_pins_ms || 325;
  const spd = timing?.spd_cms || 0;
  const shotState = laneState?.shotState || laneState?.shot_state || "IDLE";
  const cycleSentAt = laneState?._cycle_sent_at || null;
  const lastSnapAt = laneState?._last_snapshot_at || null;

  // Warnings
  const warns: { level: "error"|"warn"; text: string }[] = [];
  if (hybrid && !knownLat) warns.push({ level: "error", text: "Гибрид ON, но латентность 0 — нажми «Замерить»" });
  if (hybrid && knownLat && snapTimeout < knownLat * 1.2)
    warns.push({ level: "error", text: `Таймаут ${snapTimeout} < latency×1.2 (${Math.round(knownLat*1.2)})` });
  if (modifierWindow < 2500 || modifierWindow > 3000)
    warns.push({ level: "error", text: `Окно модификатора ${modifierWindow} вне AMF 2500-3000` });
  if (postImpact < 1000)
    warns.push({ level: "warn", text: `postImpact ${postImpact}ms < 1000 — только для тестов` });
  if (snapStatus === "slow")
    warns.push({ level: "error", text: `Реальная latency ${Math.round(actualLat)} > 1.5× known` });
  if (camInfo?.is_live === false)
    warns.push({ level: "error", text: "Камера offline / возвращает эталон" });

  // Пресеты
  const applyPreset = (name: string) => {
    if (name === "combat") {
      setGs({ postImpactMs: 2600, guardDownDelayMs: 1300, strikeModifierWindowMs: 2600 });
    } else if (name === "fast") {
      setGs({ postImpactMs: 300, guardDownDelayMs: 500, strikeModifierWindowMs: 2600 });
    } else if (name === "camera") {
      setGs({ hybridSnapshotEnabled: true, cameraSnapshotTimeoutMs: 2000 });
    }
  };

  const snapStatusColor =
    snapStatus === "ok" ? "bg-emerald-500" :
    snapStatus === "warm" ? "bg-amber-500" :
    snapStatus === "slow" ? "bg-rose-500" : "bg-slate-400";

  return (
    <div className="space-y-4">
      {/* ═══ HEADER ═══ */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white rounded-2xl p-4 shadow-lg">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
              <MaterialIcon name="photo_camera" className="text-2xl" />
            </div>
            <div>
              <h2 className="text-lg font-black italic tracking-tight">Камера и тайминги</h2>
              <p className="text-[11px] text-blue-100">
                Визуальный контроль снимков · настройка в реальном времени
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <select value={lane} onChange={e => setLane(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl bg-white/15 backdrop-blur border border-white/20 text-white text-sm font-bold">
              {[1,2,3,4].map(n => <option key={n} value={n} className="text-black">Дорожка {n}</option>)}
            </select>
            <span className={cn("px-2.5 py-1 rounded-full text-[10px] font-black uppercase text-white", snapStatusColor)}>
              SNAP: {snapStatus}
            </span>
            <span className={cn("px-2.5 py-1 rounded-full text-[10px] font-black uppercase",
              camInfo?.is_live ? "bg-rose-500 text-white" : "bg-slate-500 text-white")}>
              {camInfo?.is_live ? "● LIVE" : "OFFLINE"}
            </span>
            <span className={cn("px-2.5 py-1 rounded-full text-[10px] font-black uppercase",
              hybrid ? "bg-emerald-500 text-white" : "bg-slate-500 text-white")}>
              {hybrid ? "HYBRID" : "LEGACY"}
            </span>
          </div>
        </div>
      </div>

      {/* ═══ PREVIEW + TIMELINE ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Live preview */}
        <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
              <MaterialIcon name="videocam" className="text-sm mr-1" />
              Live Preview
            </span>
            <button onClick={grabSnapshot} disabled={snapLoading}
                    className="px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-black uppercase disabled:opacity-40">
              <MaterialIcon name="refresh" className={cn("text-sm", snapLoading && "animate-spin")} />
            </button>
          </div>
          <div className="aspect-video bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center relative">
            {snapshotUrl ? (
              <img src={snapshotUrl} alt="Live" className="w-full h-full object-contain" />
            ) : (
              <MaterialIcon name="videocam_off" className="text-4xl text-slate-600" />
            )}
            {camInfo?.width && (
              <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 text-[9px] text-white font-mono">
                {camInfo.width}×{camInfo.height}
              </div>
            )}
            {spd > 0 && (
              <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 text-[9px] text-emerald-400 font-mono font-bold">
                {(spd * 0.036).toFixed(1)} км/ч
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-1 mt-2 text-[10px]">
            <div className="bg-slate-50 rounded p-1.5">
              <div className="text-slate-400 uppercase font-bold">Lat</div>
              <div className="font-mono font-black text-slate-800">{knownLat || "—"}мс</div>
            </div>
            <div className="bg-slate-50 rounded p-1.5">
              <div className="text-slate-400 uppercase font-bold">Real</div>
              <div className="font-mono font-black text-slate-800">{actualLat ? Math.round(actualLat) : "—"}мс</div>
            </div>
            <div className="bg-slate-50 rounded p-1.5">
              <div className="text-slate-400 uppercase font-bold">State</div>
              <div className="font-mono font-black text-slate-800 text-[9px]">{shotState}</div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-3 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
              <MaterialIcon name="timeline" className="text-sm mr-1" />
              Временная шкала (BD2 → модификатор)
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              upd {new Date(lastUpdated).toLocaleTimeString("ru-RU")}
            </span>
          </div>
          <TimelineChart
            toPinsMs={toPins}
            latencyMs={knownLat}
            guardDelayMs={guardDelay}
            modifierWindowMs={modifierWindow}
            hybrid={hybrid}
            shotState={shotState}
            cycleSentAt={cycleSentAt}
            lastSnapshotAt={lastSnapAt}
          />
          <div className="grid grid-cols-4 gap-2 mt-1 text-[10px]">
            <div className="bg-blue-50 rounded p-1.5 text-center">
              <div className="text-blue-600 font-black">{toPins}мс</div>
              <div className="text-blue-500 uppercase font-bold">BD2→SHOT</div>
            </div>
            <div className="bg-amber-50 rounded p-1.5 text-center">
              <div className="text-amber-600 font-black">{hybrid ? knownLat : 0}мс</div>
              <div className="text-amber-500 uppercase font-bold">snapshot</div>
            </div>
            <div className="bg-emerald-50 rounded p-1.5 text-center">
              <div className="text-emerald-600 font-black">{modifierWindow}мс</div>
              <div className="text-emerald-500 uppercase font-bold">CYC→MOD</div>
            </div>
            <div className={cn("rounded p-1.5 text-center",
              modifierWindow >= 2500 && modifierWindow <= 3000 ? "bg-emerald-50" : "bg-rose-50")}>
              <div className={cn("font-black", modifierWindow >= 2500 && modifierWindow <= 3000 ? "text-emerald-600" : "text-rose-600")}>
                {modifierWindow >= 2500 && modifierWindow <= 3000 ? "✓" : "✗"}
              </div>
              <div className="text-slate-500 uppercase font-bold">окно AMF</div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ LATENCY GAUGES ═══ */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
            <MaterialIcon name="speed" className="text-sm mr-1" />
            Латентность камеры (замер 20×)
          </span>
          <button onClick={measureLatency} disabled={latencyBusy}
                  className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-black uppercase disabled:opacity-40">
            {latencyBusy ? "Замер..." : "Замерить"}
          </button>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <LatencyGauge value={latencyResult?.p50_ms || knownLat} max={2000} label="p50" threshold={snapTimeout} />
          <LatencyGauge value={latencyResult?.p95_ms || knownLat} max={2000} label="p95" threshold={snapTimeout} />
          <LatencyGauge value={latencyResult?.p99_ms || knownLat} max={2000} label="p99" threshold={snapTimeout} />
          <LatencyGauge value={latencyResult?.max_ms || knownLat} max={2000} label="max" threshold={snapTimeout} />
        </div>
        {latencyResult?.ok && (
          <div className="mt-2 text-[10px] font-mono bg-emerald-50 border border-emerald-200 rounded p-2">
            ✓ сохранено: latency=<b>{latencyResult.saved_cameraLatencyMs}</b>ms, timeout=<b>{latencyResult.saved_cameraSnapshotTimeoutMs}</b>ms
          </div>
        )}
      </div>

      {/* ═══ SLIDERS ═══ */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-4">
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
          <MaterialIcon name="tune" className="text-sm mr-1" />
          Таймеры (настройка)
        </span>

        <SliderWithZones
          label="Post impact (BD2 → SHOT_NOW)"
          hint="пауза до снимка"
          value={postImpact}
          min={300} max={5000} step={100}
          onChange={(v) => setGs({ postImpactMs: v })}
          zones={[
            { from: 300, to: 1000, color: "#fbbf24", label: "быстро" },
            { from: 1000, to: 2600, color: "#10b981", label: "рекомендуется" },
            { from: 2600, to: 5000, color: "#3b82f6", label: "стабильно" },
          ]}
        />

        <SliderWithZones
          label={hybrid ? "Latency (гибрид)" : "Guard delay (legacy)"}
          hint={hybrid ? "реальное время снимка" : "пауза после CYCLE"}
          value={hybrid ? knownLat : guardDelay}
          min={0} max={hybrid ? 2000 : 3000} step={50}
          onChange={(v) => setGs(hybrid ? { cameraLatencyMs: v } : { guardDownDelayMs: v })}
          zones={[
            { from: 0, to: 200, color: "#10b981", label: "отлично" },
            { from: 200, to: 500, color: "#10b981", label: "норма" },
            { from: 500, to: 1000, color: "#fbbf24", label: "медленно" },
            { from: 1000, to: hybrid ? 2000 : 3000, color: "#ef4444", label: "очень медленно" },
          ]}
        />

        <SliderWithZones
          label="Окно модификатора (CYCLE → STR/MOD)"
          hint="AMF ждёт 2500-3000"
          value={modifierWindow}
          min={1500} max={3500} step={100}
          onChange={(v) => setGs({ strikeModifierWindowMs: v })}
          zones={[
            { from: 1500, to: 2500, color: "#ef4444", label: "рано" },
            { from: 2500, to: 3000, color: "#10b981", label: "правильно ✓" },
            { from: 3000, to: 3500, color: "#ef4444", label: "поздно" },
          ]}
        />

        <SliderWithZones
          label="Snapshot timeout"
          hint="макс ожидание снимка"
          value={snapTimeout}
          min={300} max={5000} step={100}
          onChange={(v) => setGs({ cameraSnapshotTimeoutMs: v })}
          zones={[
            { from: 300, to: 800, color: "#10b981", label: "быстро" },
            { from: 800, to: 1500, color: "#10b981", label: "норма" },
            { from: 1500, to: 3000, color: "#fbbf24", label: "медленно" },
            { from: 3000, to: 5000, color: "#ef4444", label: "очень" },
          ]}
        />
      </div>

      {/* ═══ PRESETS ═══ */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2">
          <MaterialIcon name="bolt" className="text-sm mr-1" />
          Быстрые пресеты
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <button onClick={() => applyPreset("combat")}
                  className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-left hover:scale-[1.02] transition-transform">
            <div className="font-black text-sm mb-0.5">🎳 Боевой</div>
            <div className="text-[10px] text-emerald-50">postImpact=2600 · guard=1300 · окно=2600</div>
          </button>
          <button onClick={() => applyPreset("fast")}
                  className="p-3 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white text-left hover:scale-[1.02] transition-transform">
            <div className="font-black text-sm mb-0.5">⚡ Быстрый тест</div>
            <div className="text-[10px] text-amber-50">postImpact=300 · guard=500 · окно=2600</div>
          </button>
          <button onClick={() => applyPreset("camera")}
                  className="p-3 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white text-left hover:scale-[1.02] transition-transform">
            <div className="font-black text-sm mb-0.5">📷 Только камера</div>
            <div className="text-[10px] text-cyan-50">hybrid=ON · timeout=2000</div>
          </button>
        </div>
      </div>

      {/* ═══ WARNINGS ═══ */}
      {warns.length > 0 && (
        <div className="space-y-2">
          {warns.map((w, i) => (
            <div key={i} className={cn(
              "flex items-start gap-2 p-3 rounded-xl border-2",
              w.level === "error"
                ? "bg-rose-50 border-rose-300 text-rose-800"
                : "bg-amber-50 border-amber-300 text-amber-800"
            )}>
              <MaterialIcon name={w.level === "error" ? "error" : "warning"} className="text-lg shrink-0" />
              <span className="text-xs font-bold">{w.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default LaneTimingCardV3;
'''

def create_v3(dry):
    rel = "src/modules/Equipment/LaneTimingCardV3.tsx"
    p = ROOT / rel
    if p.is_file():
        print(f"  = {rel} уже есть")
        return 0, 1, 0
    if not dry:
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(V3_TSX, encoding="utf-8")
    print(f"  v +{rel}")
    return 1, 0, 0


def swap_in_equipment(dry):
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # Импорт
    if "LaneTimingCardV3" not in text.split("export")[0]:
        anchor = 'import { FirmwarePanel } from "./FirmwarePanel";'
        if anchor in text:
            text = text.replace(anchor, anchor + '\nimport { LaneTimingCardV3 } from "./LaneTimingCardV3";', 1)
            print("  v +import LaneTimingCardV3")
            applied += 1
        else:
            imps = list(re.finditer(r'^import[^\n]*\n', text, re.MULTILINE))
            if imps:
                text = text[:imps[-1].end()] + 'import { LaneTimingCardV3 } from "./LaneTimingCardV3";\n' + text[imps[-1].end():]
                print("  v +import LaneTimingCardV3 (append)")
                applied += 1

    # Использование
    if "<LaneTimingCardV2 " in text:
        text = text.replace("<LaneTimingCardV2 ", "<LaneTimingCardV3 ", 1)
        print("  v <LaneTimingCardV2 → <LaneTimingCardV3")
        applied += 1
    elif "<LaneTimingCard " in text and "<LaneTimingCardV3 " not in text:
        text = text.replace("<LaneTimingCard ", "<LaneTimingCardV3 ", 1)
        print("  v <LaneTimingCard → <LaneTimingCardV3")
        applied += 1
    elif "<LaneTimingCardV3 " in text:
        print("  = уже V3")
    else:
        print("  ! не нашли использования LaneTimingCard")
        return 0, 0, 1

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0


def bump_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.9.3"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.9.3"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.9.3'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.9.3")
            applied += 1
    return (1 if applied else 0), 0, 0


def main(dry):
    print("v5.9.3: LaneTimingCardV3 — наглядная визуализация")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("LaneTimingCardV3.tsx (новый)",       create_v3),
        ("EquipmentPanel: swap V2→V3",          swap_in_equipment),
        ("versions → 5.9.3",                    bump_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("\nОткрыть: /admin → Equipment → Обзор")


if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
