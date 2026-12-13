// SENSOR_WIZARD_MOBILE_V2: адаптивный мастер BD1/BD2 (смартфон + ПК)
import React, { useState, useEffect, useRef } from "react";

interface SensorSample {
  ok: boolean;
  ip?: string;
  bd1: number;
  bd2: number;
  raw_bd1: number;
  raw_bd2: number;
  w_bd1_us: number;
  w_bd2_us: number;
  t12_ms: number;
  spd_cms: number;
  ver?: string;
  error?: string;
}

const STEPS = [
  { id: 1, short: "Покой", badge: "ШАГ 1 из 6 · ПОКОЙ",
    title: "Уберите шар и руки с дорожки",
    instruction: "Убедитесь, что оба датчика BD1 и BD2 свободны и ничем не перекрыты. Мастер определит уровень покоя.",
    actionHint: "Нажмите кнопку ниже, когда луч свободен", icon: "visibility" },
  { id: 2, short: "Датчик 1", badge: "ШАГ 2 из 6 · ДАТЧИК BD1",
    title: "Перекройте 1-й датчик (BD1)",
    instruction: "Поднесите руку или шар в луч первого датчика BD1 (ближе к линии фола) на 1 секунду, затем уберите.",
    actionHint: "Ожидание срабатывания BD1...", icon: "sensors" },
  { id: 3, short: "Датчик 2", badge: "ШАГ 3 из 6 · ДАТЧИК BD2",
    title: "Перекройте 2-й датчик (BD2)",
    instruction: "Теперь перекройте луч второго датчика BD2 (на 30 см дальше по дорожке) на 1 секунду и уберите.",
    actionHint: "Ожидание срабатывания BD2...", icon: "sensors" },
  { id: 4, short: "Медленно", badge: "ШАГ 4 из 6 · МЕДЛЕННЫЙ ШАР",
    title: "Катите шар ОЧЕНЬ МЕДЛЕННО",
    instruction: "Пустите шар максимально медленно (как катит ребёнок, ~0.5–2 км/ч) через оба датчика BD1 → BD2.",
    actionHint: "Ожидание медленного проката BD1 → BD2...", icon: "slow_motion_video" },
  { id: 5, short: "Быстро", badge: "ШАГ 5 из 6 · БЫСТРЫЙ ШАР",
    title: "Бросьте шар БЫСТРО",
    instruction: "Сделайте сильный спортивный бросок (25–45 км/ч) через оба датчика BD1 → BD2 для замера короткого импульса.",
    actionHint: "Ожидание быстрого пролёта BD1 → BD2...", icon: "speed" },
  { id: 6, short: "Готово", badge: "ШАГ 6 из 6 · ПРИМЕНЕНИЕ",
    title: "Параметры рассчитаны",
    instruction: "Мастер вычислил безопасные пороги под реальную оптику этой дорожки. Нажмите «Применить на F-Box».",
    actionHint: "Готово к записи в контроллер", icon: "check_circle" },
];

export function SensorCalibrationWizard({
  laneList = [1, 2, 3, 4],
  settings,
  onUpdateSettings,
}: {
  laneList?: number[];
  settings?: any;
  onUpdateSettings?: (s: any) => void;
}) {
  const [lane, setLane] = useState<number>(laneList[0] || 1);
  const [step, setStep] = useState<number>(1);
  const [live, setLive] = useState<SensorSample | null>(null);
  const [applying, setApplying] = useState<boolean>(false);
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null);

  const [idleRaw, setIdleRaw] = useState<{ bd1: number; bd2: number } | null>(null);
  const [bd1Ok, setBd1Ok] = useState<boolean>(false);
  const [bd2Ok, setBd2Ok] = useState<boolean>(false);
  const [slowSample, setSlowSample] = useState<{ w1: number; w2: number; dt: number } | null>(null);
  const [fastSample, setFastSample] = useState<{ w1: number; w2: number; dt: number } | null>(null);

  const baselineWRef = useRef<{ w1: number; w2: number; t12: number }>({ w1: 0, w2: 0, t12: 0 });
  const stepBarRef = useRef<HTMLDivElement>(null);

  const showMsg = (text: string, ok = true) => {
    setToast({ text, ok });
    setTimeout(() => setToast(null), 4000);
  };

  // Автовыбор первой привязанной дорожки из реестра
  useEffect(() => {
    fetch("/api/registry")
      .then((r) => r.json())
      .then((d) => {
        const devs = Object.values(d?.devices || {}) as any[];
        const fb = devs.find((x) => x && typeof x.lane_id === "string" && x.lane_id.startsWith("lane"));
        if (fb) {
          const n = parseInt(fb.lane_id.replace("lane", ""), 10);
          if (n > 0) setLane(n);
        }
      })
      .catch(() => {});
  }, []);

  // Автоскролл ленты шагов к активному
  useEffect(() => {
    const el = stepBarRef.current?.querySelector(`[data-step="${step}"]`) as HTMLElement | null;
    if (el) el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [step]);

  // CALIB_MODE:1 при входе, :0 при выходе
  useEffect(() => {
    fetch(`/api/debug/lanes/${lane}/sensor-calib-mode`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enable: true }),
    }).catch(() => {});
    return () => {
      fetch(`/api/debug/lanes/${lane}/sensor-calib-mode`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enable: false }),
      }).catch(() => {});
    };
  }, [lane]);

  // Живой опрос каждые 350 мс
  useEffect(() => {
    let active = true;
    const tick = async () => {
      try {
        const r = await fetch(`/api/debug/lanes/${lane}/sensor-live?t=${Date.now()}`);
        const d: any = await r.json().catch(() => ({}));
        if (!r.ok) {
          if (active) setLive({ ok: false, error: d?.detail || "FBox не привязан к этой дорожке" } as any);
          return;
        }
        if (!active) return;
        setLive(d);
        if (d.ok) {
          const base = baselineWRef.current;
          const bd1Triggered = (idleRaw && d.raw_bd1 !== idleRaw.bd1) || (d.w_bd1_us > 0 && d.w_bd1_us !== base.w1);
          const bd2Triggered = (idleRaw && d.raw_bd2 !== idleRaw.bd2) || (d.w_bd2_us > 0 && d.w_bd2_us !== base.w2);
          if (step === 2 && bd1Triggered && !bd2Triggered) {
            setBd1Ok(true);
            baselineWRef.current = { w1: d.w_bd1_us, w2: d.w_bd2_us, t12: d.t12_ms };
            showMsg("✓ Датчик BD1 сработал!", true);
            setStep(3);
          } else if (step === 3 && bd2Triggered) {
            setBd2Ok(true);
            baselineWRef.current = { w1: d.w_bd1_us, w2: d.w_bd2_us, t12: d.t12_ms };
            showMsg("✓ Датчик BD2 сработал!", true);
            setStep(4);
          } else if (step === 4 && d.t12_ms > 0 && d.t12_ms !== base.t12 && d.w_bd1_us > 0) {
            setSlowSample({ w1: d.w_bd1_us, w2: d.w_bd2_us, dt: d.t12_ms });
            baselineWRef.current = { w1: d.w_bd1_us, w2: d.w_bd2_us, t12: d.t12_ms };
            showMsg(`✓ Медленный шар: dt=${d.t12_ms} мс`, true);
            setStep(5);
          } else if (step === 5 && d.t12_ms > 0 && d.t12_ms !== base.t12 && d.w_bd1_us > 0) {
            setFastSample({ w1: d.w_bd1_us, w2: d.w_bd2_us, dt: d.t12_ms });
            baselineWRef.current = { w1: d.w_bd1_us, w2: d.w_bd2_us, t12: d.t12_ms };
            showMsg(`✓ Быстрый шар: ${Math.min(d.w_bd1_us, d.w_bd2_us)} мкс`, true);
            setStep(6);
          }
        }
      } catch {}
    };
    tick();
    const id = setInterval(tick, 350);
    return () => { active = false; clearInterval(id); };
  }, [lane, step, idleRaw]);

  const resetWizard = () => {
    setStep(1); setIdleRaw(null); setBd1Ok(false); setBd2Ok(false);
    setSlowSample(null); setFastSample(null);
    if (live) baselineWRef.current = { w1: live.w_bd1_us, w2: live.w_bd2_us, t12: live.t12_ms };
  };

  const computed = (() => {
    const polBd1 = idleRaw ? (idleRaw.bd1 === 1 ? "low" : "high") : "high";
    const polBd2 = idleRaw ? (idleRaw.bd2 === 1 ? "low" : "high") : "high";
    const minFastWidth = fastSample ? Math.min(fastSample.w1 || 1500, fastSample.w2 || 1500) : 1200;
    const noiseMinBdUs = Math.max(300, Math.min(3000, Math.round((minFastWidth * 0.65) / 50) * 50));
    const minFastDt = fastSample ? fastSample.dt : 20;
    const minDtMs = Math.max(20, Math.min(40, Math.floor(minFastDt * 0.65)));
    const maxSlowDt = slowSample ? slowSample.dt : 3200;
    const sensorFaultWaitMs = Math.max(4500, Math.min(12000, Math.round((maxSlowDt * 1.45) / 100) * 100));
    return { polBd1, polBd2, noiseMinBdUs, minDtMs, sensorFaultWaitMs };
  })();

  const handleApply = async () => {
    setApplying(true);
    try {
      const payload = {
        noiseMinBdUs: computed.noiseMinBdUs,
        minDtMs: computed.minDtMs,
        sensorFaultWaitMs: computed.sensorFaultWaitMs,
        sensorPolarity: { bd1: computed.polBd1, bd2: computed.polBd2 },
      };
      const r = await fetch(`/api/debug/lanes/${lane}/sensor-calib-apply`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (r.ok && j.ok) {
        showMsg("✓ Калибровка записана в F-Box!", true);
        if (settings && onUpdateSettings) {
          onUpdateSettings({
            ...settings,
            gameSettings: {
              ...(settings.gameSettings || {}),
              ...payload,
              sensorPolarity: { ...(settings.gameSettings?.sensorPolarity || {}), ...payload.sensorPolarity },
            },
          });
        }
      } else {
        showMsg(j.detail || "Ошибка применения", false);
      }
    } catch {
      showMsg("Ошибка связи с сервером", false);
    } finally {
      setApplying(false);
    }
  };

  const curStepObj = STEPS[step - 1] || STEPS[0];
  const bd1Active = live ? (idleRaw ? live.raw_bd1 !== idleRaw.bd1 : live.bd1 === 1) : false;
  const bd2Active = live ? (idleRaw ? live.raw_bd2 !== idleRaw.bd2 : live.bd2 === 1) : false;

  return (
    <div className="max-w-4xl space-y-3 sm:space-y-5 pb-16 sm:pb-6">
      {/* 1. Шапка + лента шагов */}
      <div className="bg-white p-3.5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="size-9 sm:size-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-md shrink-0">
              <span className="material-symbols-outlined text-lg sm:text-2xl">sensors</span>
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-lg font-black uppercase italic tracking-tight text-slate-900 truncate">
                Датчики BD1 / BD2
              </h3>
              <p className="text-[10px] sm:text-xs text-slate-500 truncate">
                Калибровка полярности и скорости шара
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <select value={lane}
              onChange={(e) => { setLane(Number(e.target.value)); resetWizard(); }}
              className="px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-black">
              {laneList.map((n) => (<option key={n} value={n}>Дор. {n}</option>))}
            </select>
            <button type="button" onClick={resetWizard}
              className="px-2.5 py-2 rounded-xl bg-slate-100 active:bg-slate-200 text-slate-700 text-xs font-bold whitespace-nowrap">
              ↺ Сначала
            </button>
          </div>
        </div>

        {/* Прогресс-бар */}
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${(step / STEPS.length) * 100}%` }} />
        </div>

        {/* Лента шагов: горизонтальный скролл на мобильном, сетка на ПК */}
        <div ref={stepBarRef}
          className="flex sm:grid sm:grid-cols-6 gap-2 overflow-x-auto sm:overflow-visible pb-1 -mx-1 px-1 snap-x">
          {STEPS.map((s) => {
            const done = (s.id === 1 && !!idleRaw) || (s.id === 2 && bd1Ok) || (s.id === 3 && bd2Ok)
              || (s.id === 4 && !!slowSample) || (s.id === 5 && !!fastSample);
            const active = step === s.id;
            return (
              <button key={s.id} data-step={s.id} type="button" onClick={() => setStep(s.id)}
                className={`px-3 py-2 sm:p-2 rounded-xl border-2 text-left transition-all shrink-0 min-w-[84px] sm:min-w-0 snap-center ${active ? "bg-slate-900 border-slate-900 text-white shadow-sm" : done ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-slate-50 border-slate-200 text-slate-500"}`}>
                <p className="text-[10px] font-black whitespace-nowrap">{done ? `✓ ${s.id}` : `Шаг ${s.id}`}</p>
                <p className="text-[10px] font-bold truncate">{s.short}</p>
              </button>
            );
          })}
        </div>
      </div>

      {toast && (
        <div className={`px-3.5 py-2.5 rounded-xl text-xs font-black border shadow-sm ${toast.ok ? "bg-emerald-600 border-emerald-500 text-white" : "bg-rose-600 border-rose-500 text-white"}`}>
          {toast.text}
        </div>
      )}

      {/* 2. Живой монитор: 2 колонки даже на смартфоне */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-3 sm:p-5 text-white space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`size-2.5 rounded-full shrink-0 ${live?.ok ? "bg-emerald-400 animate-pulse" : "bg-rose-500"}`} />
            <span className="text-[11px] sm:text-xs font-bold text-slate-300 truncate">
              {live?.ok ? `F-Box ${live.ip} (v${live.ver || "?"})` : "Нет связи с F-Box"}
            </span>
          </div>
          {live?.t12_ms ? (
            <span className="text-[10px] sm:text-[11px] font-mono text-slate-400 shrink-0">
              {live.t12_ms}мс ({((30 / live.t12_ms) * 36).toFixed(1)} км/ч)
            </span>
          ) : null}
        </div>

        {!live?.ok && (
          <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-[11px] text-rose-300">
            {live?.error || "Проверьте привязку F-Box к этой дорожке"}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {/* BD1 */}
          <div className={`p-3 rounded-xl border-2 transition-all ${bd1Active ? "bg-amber-500/25 border-amber-400" : "bg-slate-950/80 border-slate-800"}`}>
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <p className="text-xs font-black text-slate-200">BD1</p>
              <span className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase whitespace-nowrap ${bd1Active ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-slate-400"}`}>
                {bd1Active ? "● ПЕРЕКРЫТ" : "○ ПУСТО"}
              </span>
            </div>
            <p className="text-[10px] font-mono text-slate-400">RAW: {live?.raw_bd1 ?? "—"}</p>
            <p className="text-[10px] font-mono text-slate-400 truncate">
              {live?.w_bd1_us ? `${(live.w_bd1_us / 1000).toFixed(1)} мс (${live.w_bd1_us} мкс)` : "нет замера"}
            </p>
          </div>
          {/* BD2 */}
          <div className={`p-3 rounded-xl border-2 transition-all ${bd2Active ? "bg-cyan-500/25 border-cyan-400" : "bg-slate-950/80 border-slate-800"}`}>
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <p className="text-xs font-black text-slate-200">BD2</p>
              <span className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase whitespace-nowrap ${bd2Active ? "bg-cyan-400 text-slate-950" : "bg-slate-800 text-slate-400"}`}>
                {bd2Active ? "● ПЕРЕКРЫТ" : "○ ПУСТО"}
              </span>
            </div>
            <p className="text-[10px] font-mono text-slate-400">RAW: {live?.raw_bd2 ?? "—"}</p>
            <p className="text-[10px] font-mono text-slate-400 truncate">
              {live?.w_bd2_us ? `${(live.w_bd2_us / 1000).toFixed(1)} мс (${live.w_bd2_us} мкс)` : "нет замера"}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Инструкция текущего шага */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-3 sm:space-y-4">
        <div className="flex items-start gap-3">
          <div className="size-10 sm:size-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-xl sm:text-2xl">{curStepObj.icon}</span>
          </div>
          <div className="min-w-0">
            <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-blue-600">{curStepObj.badge}</p>
            <h4 className="text-base sm:text-lg font-black text-slate-900 mt-0.5 leading-tight">{curStepObj.title}</h4>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{curStepObj.instruction}</p>
          </div>
        </div>

        {step === 1 && (
          <button type="button" disabled={!live?.ok}
            onClick={() => {
              if (!live?.ok) return;
              setIdleRaw({ bd1: live.raw_bd1, bd2: live.raw_bd2 });
              baselineWRef.current = { w1: live.w_bd1_us, w2: live.w_bd2_us, t12: live.t12_ms };
              showMsg("✓ Покой зафиксирован!", true);
              setStep(2);
            }}
            className="w-full py-3.5 px-4 rounded-xl bg-blue-600 active:bg-blue-700 text-white text-xs sm:text-sm font-black uppercase tracking-wider shadow-md disabled:opacity-40">
            ✓ Дорожка пуста — Зафиксировать покой
          </button>
        )}

        {(step === 2 || step === 3 || step === 4 || step === 5) && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-500 flex items-center gap-2">
              <span className="size-2 rounded-full bg-blue-500 animate-pulse shrink-0" />
              {curStepObj.actionHint}
            </p>
            <button type="button" onClick={() => setStep(step + 1)}
              className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-white border border-slate-200 active:bg-slate-100 text-slate-700 text-xs font-bold text-center">
              Пропустить шаг →
            </button>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[9px] font-bold text-slate-400 uppercase">Полярность</p>
                <p className="text-[11px] font-black text-slate-800 mt-0.5">
                  BD1:{computed.polBd1.toUpperCase()} · BD2:{computed.polBd2.toUpperCase()}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[9px] font-bold text-slate-400 uppercase">Мин. импульс</p>
                <p className="text-[11px] font-mono font-black text-slate-800 mt-0.5">{computed.noiseMinBdUs} мкс</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[9px] font-bold text-slate-400 uppercase">Мин. dt</p>
                <p className="text-[11px] font-mono font-black text-slate-800 mt-0.5">{computed.minDtMs} мс</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[9px] font-bold text-slate-400 uppercase">Таймаут BD2</p>
                <p className="text-[11px] font-mono font-black text-slate-800 mt-0.5">{computed.sensorFaultWaitMs} мс</p>
              </div>
            </div>
            <button type="button" onClick={handleApply} disabled={applying}
              className="w-full py-4 rounded-2xl bg-emerald-600 active:bg-emerald-700 text-white text-xs sm:text-sm font-black uppercase tracking-wider shadow-lg shadow-emerald-600/25 disabled:opacity-50">
              {applying ? "Запись в память F-Box..." : "💾 Применить на F-Box"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
