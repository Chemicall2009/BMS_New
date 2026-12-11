// MOBILE_CALIB_ANDROID_V1: полноэкранная калибровка под тач/одну руку
import React, { useState, useEffect, useRef } from "react";

const DEFAULT_PINS: Record<string, [number, number]> = {
  "1": [640, 620], "2": [590, 560], "3": [690, 560],
  "4": [540, 500], "5": [640, 500], "6": [740, 500],
  "7": [490, 440], "8": [590, 440], "9": [690, 440], "10": [790, 440],
};

export function MobileCalibrationModal({
  laneId, onClose, onSaved,
}: {
  laneId: number;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const [snapImg, setSnapImg] = useState<string>("");
  const [natural, setNatural] = useState<{ w: number; h: number }>({ w: 1280, h: 800 });
  const [pins, setPins] = useState<Record<string, [number, number]>>(DEFAULT_PINS);
  const [selectedPin, setSelectedPin] = useState<string>("1");
  const [pinRadius, setPinRadius] = useState<number>(25);
  const [pinRadiusY, setPinRadiusY] = useState<number>(25);
  const [pinShape, setPinShape] = useState<"circle" | "ellipse">("circle");
  const [standTh, setStandTh] = useState<number>(0.6);
  const [fallTh, setFallTh] = useState<number>(0.2);
  const [brightProfile, setBrightProfile] = useState<"day" | "uv">("day");
  const [brightProfiles, setBrightProfiles] = useState<any>({
    day: { v_min: 140, s_max: 100, gray_min: 160, standing_threshold: 0.6, fallen_threshold: 0.2 },
    uv: { v_min: 90, s_max: 160, gray_min: 80, standing_threshold: 0.45, fallen_threshold: 0.15 },
  });

  const [zoom, setZoom] = useState<number>(1);
  const [stepPx, setStepPx] = useState<number>(2);
  const [tab, setTab] = useState<"pins" | "light" | "test">("pins");
  const [draggingPin, setDraggingPin] = useState<string | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [capturing, setCapturing] = useState<boolean>(false);
  const [autoBusy, setAutoBusy] = useState<boolean>(false);
  const [testing, setTesting] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [savingRef, setSavingRef] = useState<string>("");
  const [refStatus, setRefStatus] = useState<{ empty?: any; full?: any }>({});
  const [testResult, setTestResult] = useState<any>(null);
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null);

  const frameRef = useRef<HTMLDivElement>(null);

  const showMsg = (text: string, ok = true) => {
    setToast({ text, ok });
    setTimeout(() => setToast(null), 3500);
  };

  const loadRefs = async () => {
    try {
      const r = await fetch(`/api/camera/${laneId}/reference_status`);
      if (r.ok) setRefStatus(await r.json());
    } catch {}
  };

  useEffect(() => {
    setLoading(true);
    loadRefs();
    fetch(`/api/camera/${laneId}/calibration`)
      .then((r) => r.json())
      .then((data) => {
        const cal = data.calibration || {};
        if (cal.pin_positions) {
          const loaded: Record<string, [number, number]> = {};
          Object.entries(cal.pin_positions).forEach(([k, v]: [string, any]) => {
            loaded[k] = [Number(v[0]), Number(v[1])];
          });
          setPins(loaded);
        }
        if (cal.pin_radius_px) setPinRadius(Number(cal.pin_radius_px));
        if (cal.pin_shape === "ellipse") setPinShape("ellipse");
        if (cal.pin_radius_ry_px) setPinRadiusY(Number(cal.pin_radius_ry_px));
        else if (cal.pin_radius_px) setPinRadiusY(Number(cal.pin_radius_px));
        if (cal.standing_threshold !== undefined) setStandTh(Number(cal.standing_threshold));
        if (cal.fallen_threshold !== undefined) setFallTh(Number(cal.fallen_threshold));
        if (cal.brightness_profile) setBrightProfile(cal.brightness_profile === "uv" ? "uv" : "day");
        if (cal.brightness_profiles) setBrightProfiles((p: any) => ({ ...p, ...cal.brightness_profiles }));
        if (data.snapshot) setSnapImg(data.snapshot);
        if (data.width && data.height) setNatural({ w: Number(data.width), h: Number(data.height) });
      })
      .catch(() => showMsg("Ошибка загрузки калибровки", false))
      .finally(() => setLoading(false));
  }, [laneId]);

  const fetchSnapshot = async () => {
    setCapturing(true);
    try {
      const r = await fetch(`/api/camera/${laneId}/snapshot?t=${Date.now()}`);
      const d = await r.json();
      if (d.image) {
        setSnapImg(d.image);
        if (d.width && d.height) setNatural({ w: Number(d.width), h: Number(d.height) });
        showMsg("Кадр обновлён", true);
      } else {
        showMsg(d.detail || d.error || "Нет кадра с камеры", false);
      }
    } catch {
      showMsg("Ошибка связи с камерой", false);
    } finally {
      setCapturing(false);
    }
  };

  const runAutoDetect = async () => {
    setAutoBusy(true);
    try {
      const r = await fetch(`/api/camera/${laneId}/calibrate/auto`, { method: "POST" });
      const d = await r.json();
      if (d.success && d.pin_positions) {
        const autoPos: Record<string, [number, number]> = {};
        Object.entries(d.pin_positions).forEach(([k, v]: [string, any]) => {
          autoPos[k] = [Number(v[0]), Number(v[1])];
        });
        setPins(autoPos);
        showMsg(`Найдено ${d.count || 10} кеглей`, true);
      } else {
        showMsg("Не удалось авто-определить кегли", false);
      }
    } catch {
      showMsg("Ошибка авто-поиска", false);
    } finally {
      setAutoBusy(false);
    }
  };

  const buildPayload = () => ({
    pin_positions: pins,
    pin_radius_px: pinRadius,
    pin_shape: pinShape,
    pin_radius_ry_px: pinShape === "ellipse" ? pinRadiusY : null,
    resolution: [natural.w, natural.h],
    standing_threshold: standTh,
    fallen_threshold: fallTh,
    brightness_profile: brightProfile,
    brightness_profiles: {
      ...brightProfiles,
      [brightProfile]: {
        ...(brightProfiles[brightProfile] || {}),
        standing_threshold: standTh,
        fallen_threshold: fallTh,
      },
    },
  });

  const runTest = async () => {
    setTesting(true);
    try {
      await fetch(`/api/camera/${laneId}/calibration`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const r = await fetch(`/api/camera/${laneId}/test`, { method: "POST" });
      const d = await r.json();
      setTestResult(d);
      if (d.success) {
        showMsg(`Стоят: ${d.standing_pins?.length ?? 0} (${d.elapsed_ms ?? 0} мс)`, !d.uncertain);
      } else {
        showMsg(d.detail || d.error || "Ошибка теста", false);
      }
    } catch {
      showMsg("Ошибка тестирования", false);
    } finally {
      setTesting(false);
    }
  };

  const saveRef = async (refType: "empty" | "full") => {
    setSavingRef(refType);
    try {
      const r = await fetch(`/api/camera/${laneId}/save_reference`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref_type: refType }),
      });
      if (r.ok) {
        showMsg(`Эталон «${refType === "empty" ? "Пусто" : "10 кеглей"}» сохранён`, true);
        await loadRefs();
      } else {
        showMsg("Ошибка сохранения эталона", false);
      }
    } finally {
      setSavingRef("");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const r = await fetch(`/api/camera/${laneId}/calibration`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const d = await r.json();
      if (d.success) {
        showMsg("Калибровка сохранена!", true);
        onSaved?.();
        setTimeout(onClose, 500);
      } else {
        showMsg("Ошибка сохранения", false);
      }
    } catch {
      showMsg("Ошибка сети", false);
    } finally {
      setSaving(false);
    }
  };

  const nudgePin = (dx: number, dy: number) => {
    setPins((prev) => {
      const cur = prev[selectedPin] || [640, 500];
      return {
        ...prev,
        [selectedPin]: [
          Math.max(0, Math.min(natural.w, cur[0] + dx)),
          Math.max(0, Math.min(natural.h, cur[1] + dy)),
        ],
      };
    });
  };

  const handlePinPointerDown = (pinId: string, e: React.PointerEvent) => {
    e.stopPropagation();
    setSelectedPin(pinId);
    setDraggingPin(pinId);
    try { ((e.currentTarget ?? e.target) as HTMLElement).setPointerCapture(e.pointerId); } catch {}
  };

  const handleFramePointerMove = (e: React.PointerEvent) => {
    if (!draggingPin || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setPins((prev) => ({
      ...prev,
      [draggingPin]: [Math.round(nx * natural.w), Math.round(ny * natural.h)],
    }));
  };

  const handleFramePointerUp = (e: React.PointerEvent) => {
    if (draggingPin) {
      setDraggingPin(null);
      try { ((e.currentTarget ?? e.target) as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
    }
  };

  return (
    <div className="fixed inset-0 z-[130] bg-slate-950 text-white flex flex-col overflow-hidden">
      {/* 1. Компактная шапка */}
      <div className="px-3 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <div className="text-sm font-black uppercase italic tracking-tight truncate">
            Камера · Дорожка {String(laneId).padStart(2, "0")}
          </div>
          <div className="text-[10px] font-mono text-slate-400 truncate">
            Кегля #{selectedPin}: [{pins[selectedPin]?.[0] ?? 0}, {pins[selectedPin]?.[1] ?? 0}]
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button type="button" onClick={fetchSnapshot} disabled={capturing}
            className="px-2.5 py-2 rounded-xl bg-blue-600 active:bg-blue-700 text-xs font-bold disabled:opacity-50">
            {capturing ? "..." : "📷 Кадр"}
          </button>
          <button type="button" onClick={runTest} disabled={testing}
            className="px-2.5 py-2 rounded-xl bg-emerald-600 active:bg-emerald-700 text-xs font-bold disabled:opacity-50">
            {testing ? "..." : "▶ Тест"}
          </button>
          <button type="button" onClick={onClose}
            className="size-9 rounded-xl bg-slate-800 active:bg-slate-700 text-slate-300 text-sm font-bold">
            ✕
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`px-3 py-1.5 text-xs font-bold text-center shrink-0 ${toast.ok ? "bg-emerald-600/90 text-white" : "bg-rose-600/90 text-white"}`}>
          {toast.text}
        </div>
      )}

      {/* 2. Кадр с зумом и тач-перетаскиванием */}
      <div className="shrink-0 max-h-[42vh] overflow-auto bg-black/60 border-b border-slate-800">
        <div
          ref={frameRef}
          onPointerMove={handleFramePointerMove}
          onPointerUp={handleFramePointerUp}
          className="relative mx-auto select-none"
          style={{ width: `${zoom * 100}%`, aspectRatio: `${natural.w} / ${natural.h}`, touchAction: "none" }}
        >
          {snapImg ? (
            <img
              src={snapImg} alt="Кадр"
              className="w-full h-full object-fill pointer-events-none block"
              onLoad={(e) => {
                const img = (e.currentTarget ?? (e.target as HTMLElement | null));
                if (img.naturalWidth && img.naturalHeight) setNatural({ w: img.naturalWidth, h: img.naturalHeight });
              }}
            />
          ) : (
            <div className="w-full min-h-[180px] flex items-center justify-center text-slate-500 text-xs font-bold">
              {loading ? "Загрузка кадра..." : "Нажмите «📷 Кадр»"}
            </div>
          )}

          {Object.entries(pins).map(([idStr, coords]) => {
            const isSel = selectedPin === idStr;
            const num = Number(idStr);
            const st = testResult?.statuses?.[num];
            const ratio = testResult?.ratios?.[num];
            const leftPct = (coords[0] / natural.w) * 100;
            const topPct = (coords[1] / natural.h) * 100;
            const radX = (pinRadius / natural.w) * 100;
            const radY = ((pinShape === "ellipse" ? pinRadiusY : pinRadius) / natural.h) * 100;
            let ringCls = "border-blue-400 bg-blue-500/20";
            if (st === "standing") ringCls = "border-emerald-400 bg-emerald-500/30";
            else if (st === "fallen") ringCls = "border-rose-400 bg-rose-500/25";
            else if (st === "uncertain") ringCls = "border-amber-400 bg-amber-500/30";
            if (isSel) ringCls = "border-yellow-300 bg-yellow-400/30 ring-2 ring-yellow-300";
            return (
              <div
                key={idStr}
                onPointerDown={(e) => handlePinPointerDown(idStr, e)}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: `${Math.max(radX * 2, 3.5)}%`,
                  height: `${Math.max(radY * 2, 5.5)}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 flex items-center justify-center ${ringCls} ${isSel ? "z-20" : "z-10"}`}
              >
                <span className={`absolute -top-4 px-1 rounded text-[9px] font-black whitespace-nowrap ${isSel ? "bg-yellow-400 text-slate-950" : "bg-slate-900/90 text-white"}`}>
                  {idStr}{ratio !== undefined ? ` ${Math.round(ratio * 100)}%` : ""}
                </span>
              </div>
            );
          })}

          {/* Зум поверх угла кадра */}
          <div className="absolute bottom-1.5 right-1.5 flex gap-1 p-1 rounded-xl bg-slate-900/85 border border-slate-700">
            {[1, 1.5, 2, 3].map((z) => (
              <button key={z} type="button" onClick={() => setZoom(z)}
                className={`px-2 py-1 rounded-lg text-[10px] font-black ${zoom === z ? "bg-blue-600 text-white" : "text-slate-300"}`}>
                {z}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Вкладки */}
      <div className="grid grid-cols-3 gap-1 p-2 bg-slate-900 border-b border-slate-800 shrink-0">
        {[
          { id: "pins", label: "🎯 Метки" },
          { id: "light", label: "☀️ Свет" },
          { id: "test", label: "📊 Результат" },
        ].map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id as any)}
            className={`py-2 rounded-xl text-xs font-black transition-all ${tab === t.id ? "bg-blue-600 text-white" : "bg-slate-950 text-slate-400"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* 4. Контролы под большой палец */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 pb-24">
        {tab === "pins" && (
          <>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
                const idStr = String(n);
                const active = selectedPin === idStr;
                return (
                  <button key={n} type="button" onClick={() => setSelectedPin(idStr)}
                    className={`py-2.5 rounded-xl text-xs font-black border ${active ? "bg-yellow-400 text-slate-950 border-yellow-300" : "bg-slate-900 text-slate-200 border-slate-800"}`}>
                    #{n}
                  </button>
                );
              })}
            </div>

            {/* Крестовина + шаг */}
            <div className="flex items-center gap-4">
              <div className="grid grid-cols-3 gap-1.5 w-40 shrink-0">
                <div />
                <button type="button" onClick={() => nudgePin(0, -stepPx)}
                  className="h-11 rounded-xl bg-slate-800 active:bg-blue-600 text-lg font-black">▲</button>
                <div />
                <button type="button" onClick={() => nudgePin(-stepPx, 0)}
                  className="h-11 rounded-xl bg-slate-800 active:bg-blue-600 text-lg font-black">◀</button>
                <button type="button" onClick={() => nudgePin(0, stepPx)}
                  className="h-11 rounded-xl bg-slate-800 active:bg-blue-600 text-lg font-black">▼</button>
                <button type="button" onClick={() => nudgePin(stepPx, 0)}
                  className="h-11 rounded-xl bg-slate-800 active:bg-blue-600 text-lg font-black">▶</button>
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">Шаг сдвига</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[1, 2, 5, 10].map((st) => (
                    <button key={st} type="button" onClick={() => setStepPx(st)}
                      className={`py-2 rounded-lg text-xs font-black border ${stepPx === st ? "bg-blue-600 text-white border-blue-500" : "bg-slate-950 text-slate-400 border-slate-800"}`}>
                      {st}px
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button type="button" onClick={runAutoDetect} disabled={autoBusy}
              className="w-full py-3 rounded-xl bg-purple-600 active:bg-purple-700 text-xs font-black uppercase disabled:opacity-50">
              {autoBusy ? "Поиск..." : "✨ Авто-поиск кеглей"}
            </button>

            {/* Форма и радиус ROI */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" onClick={() => setPinShape("circle")}
                  className={`py-2 rounded-xl text-xs font-bold border ${pinShape === "circle" ? "bg-blue-600 border-blue-500 text-white" : "bg-slate-950 border-slate-800 text-slate-400"}`}>
                  ⭕ Круг
                </button>
                <button type="button" onClick={() => setPinShape("ellipse")}
                  className={`py-2 rounded-xl text-xs font-bold border ${pinShape === "ellipse" ? "bg-blue-600 border-blue-500 text-white" : "bg-slate-950 border-slate-800 text-slate-400"}`}>
                  ⬭ Овал
                </button>
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-bold text-slate-400 mb-1">
                  <span>{pinShape === "ellipse" ? "Радиус X" : "Радиус ROI"}</span>
                  <span className="font-mono">{pinRadius} px</span>
                </div>
                <input type="range" min={5} max={80} value={pinRadius}
                  onChange={(e) => setPinRadius(Number(e.target.value))}
                  className="w-full accent-blue-500" />
              </div>
              {pinShape === "ellipse" && (
                <div>
                  <div className="flex justify-between text-[11px] font-bold text-slate-400 mb-1">
                    <span>Радиус Y (высота)</span>
                    <span className="font-mono">{pinRadiusY} px</span>
                  </div>
                  <input type="range" min={5} max={120} value={pinRadiusY}
                    onChange={(e) => setPinRadiusY(Number(e.target.value))}
                    className="w-full accent-blue-500" />
                </div>
              )}
            </div>
          </>
        )}

        {tab === "light" && (
          <>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">Профиль освещения</p>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: "day", label: "☀️ Обычный свет" },
                  { id: "uv", label: "🌌 UV / Космик" },
                ].map((pr) => (
                  <button key={pr.id} type="button"
                    onClick={() => {
                      const mode = pr.id as "day" | "uv";
                      setBrightProfile(mode);
                      const pp = brightProfiles[mode] || {};
                      setStandTh(Number(pp.standing_threshold ?? (mode === "uv" ? 0.45 : 0.6)));
                      setFallTh(Number(pp.fallen_threshold ?? (mode === "uv" ? 0.15 : 0.2)));
                    }}
                    className={`py-2.5 rounded-xl text-xs font-bold border ${brightProfile === pr.id ? "bg-amber-500 text-slate-950 border-amber-400 font-black" : "bg-slate-950 text-slate-400 border-slate-800"}`}>
                    {pr.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px] font-bold mb-1">
                <span className="text-emerald-300">Порог «Стоит»</span>
                <span className="font-mono text-slate-300">{Math.round(standTh * 100)}%</span>
              </div>
              <input type="range" min={0.35} max={0.9} step={0.01} value={standTh}
                onChange={(e) => setStandTh(Number(e.target.value))}
                className="w-full accent-emerald-500" />
            </div>
            <div>
              <div className="flex justify-between text-[11px] font-bold mb-1">
                <span className="text-rose-300">Порог «Сбита»</span>
                <span className="font-mono text-slate-300">{Math.round(fallTh * 100)}%</span>
              </div>
              <input type="range" min={0.02} max={0.45} step={0.01} value={fallTh}
                onChange={(e) => setFallTh(Number(e.target.value))}
                className="w-full accent-rose-500" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">Эталонные снимки</p>
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" onClick={() => saveRef("empty")} disabled={!!savingRef}
                  className="py-2.5 px-2 rounded-xl bg-slate-800 active:bg-slate-700 text-xs font-bold border border-slate-700 disabled:opacity-50">
                  {savingRef === "empty" ? "..." : `📷 Пустой дек ${refStatus.empty?.exists ? "✓" : ""}`}
                </button>
                <button type="button" onClick={() => saveRef("full")} disabled={!!savingRef}
                  className="py-2.5 px-2 rounded-xl bg-slate-800 active:bg-slate-700 text-xs font-bold border border-slate-700 disabled:opacity-50">
                  {savingRef === "full" ? "..." : `📷 10 кеглей ${refStatus.full?.exists ? "✓" : ""}`}
                </button>
              </div>
            </div>
          </>
        )}

        {tab === "test" && (
          <div className="space-y-3">
            {!testResult ? (
              <p className="text-xs text-slate-500 text-center py-6">
                Нажмите «▶ Тест» вверху для проверки распознавания
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">Отклик: {testResult.elapsed_ms ?? 0} мс</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${testResult.uncertain ? "bg-amber-500/20 text-amber-300" : "bg-emerald-500/20 text-emerald-300"}`}>
                    {testResult.uncertain ? "Есть сомнения" : "Чётко"}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <p className="text-[10px] font-bold text-emerald-400 uppercase mb-1">
                    Стоят ({testResult.standing_pins?.length || 0})
                  </p>
                  <p className="text-sm font-mono font-bold text-emerald-200">
                    {testResult.standing_pins?.length ? testResult.standing_pins.join(", ") : "0 (Страйк)"}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <p className="text-[10px] font-bold text-rose-400 uppercase mb-1">
                    Сбиты ({testResult.fallen_pins?.length || 0})
                  </p>
                  <p className="text-sm font-mono font-bold text-rose-200">
                    {testResult.fallen_pins?.length ? testResult.fallen_pins.join(", ") : "—"}
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* 5. Нижняя закреплённая кнопка сохранения */}
      <div className="absolute bottom-0 left-0 right-0 p-3 bg-slate-900/95 border-t border-slate-800 backdrop-blur-sm">
        <button type="button" onClick={handleSave} disabled={saving}
          className="w-full py-3.5 rounded-2xl bg-blue-600 active:bg-blue-700 text-sm font-black uppercase tracking-wider disabled:opacity-50 shadow-lg shadow-blue-600/25">
          {saving ? "Сохранение..." : "💾 Сохранить калибровку"}
        </button>
      </div>
    </div>
  );
}
