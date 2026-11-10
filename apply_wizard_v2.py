#!/usr/bin/env python3
"""v5.8.1: Wizard Panel 2.0 — auto-run, progress, timing-v2, полные таймеры, FBox, summary, copy-report."""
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


NEW_WIZARD = r'''function WizardPanel({ settings, onUpdateSettings, cameraConfig, bcms, onOpenCalibration, onOpenBinding }: any) {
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


'''


def patch_wizard(dry):
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    if "Wizard Panel 2.0" in text or "Автопроверка…" in text and "busyProgress" in text:
        print("  = Wizard Panel 2.0 уже применён")
        return 0, 1, 0

    # найти границы функции WizardPanel
    start_m = re.search(r'function\s+WizardPanel\s*\(', text)
    end_m = re.search(r'\nexport\s+const\s+EquipmentPanel\s*=', text)
    if not start_m or not end_m or start_m.start() >= end_m.start():
        print("  x не нашли границы WizardPanel / EquipmentPanel")
        return 0, 0, 1

    old_len = end_m.start() - start_m.start()
    print(f"  i старая WizardPanel: {old_len} chars")

    text = text[:start_m.start()] + NEW_WIZARD + text[end_m.start():]

    # Скобки
    if text.count("{") != text.count("}"):
        print(f"  ! brace mismatch: {{={text.count('{')} }}={text.count('}')}")
        return 0, 0, 1

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print(f"  v WizardPanel заменён (новая ~{len(NEW_WIZARD)} chars)")
    return 1, 0, 0


def patch_jsx(dry):
    """Добавить onOpenBinding в <WizardPanel /> + убедиться, что onOpenCalibration есть."""
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    if "onOpenBinding={(lane)" in text:
        print("  = onOpenBinding уже проброшен")
        return 0, 1, 0

    # Найдём <WizardPanel ... />
    m = re.search(r'<WizardPanel\b[\s\S]*?/>', text)
    if not m:
        print("  ! <WizardPanel /> не найден")
        return 0, 0, 1
    block = m.group(0)
    if "onOpenBinding" in block:
        return 0, 1, 0

    new_block = block.replace(
        "/>",
        '  onOpenBinding={(lane: number) => { setBindingInitialUrl(""); setActiveBindingLane(lane); }}\n            />'
    )
    text = text[:m.start()] + new_block + text[m.end():]

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v +onOpenBinding в <WizardPanel />")
    return 1, 0, 0


def bump_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.8.1"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.8.1"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.8.1'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.8.1")
            applied += 1
    return (1 if applied else 0), 0, 0


def main(dry):
    print("v5.8.1: Wizard Panel 2.0")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("WizardPanel: полная замена",           patch_wizard),
        ("JSX: +onOpenBinding prop",              patch_jsx),
        ("Versions → 5.8.1",                       bump_versions),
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
        print("\nОткрой /admin → Equipment → Мастер")
        print("  Должен автоматически запуститься check + показать сводку")


if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
