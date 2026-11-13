import { MobileCalibrationModal } from "./MobileCalibrationModal";
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MaterialIcon = ({ name, className, onClick }: { name: string; className?: string; onClick?: () => void }) => (
  <span className={cn("material-symbols-outlined select-none", className)} onClick={onClick}>{name}</span>
);

export const DEFAULT_PIN_POSITIONS: Record<string, [number, number]> = {
  "1": [640, 720],
  "2": [560, 680],
  "3": [720, 680],
  "4": [480, 640],
  "5": [640, 640],
  "6": [800, 640],
  "7": [400, 600],
  "8": [560, 600],
  "9": [720, 600],
  "10": [880, 600],
};

export interface TestResultData {
  success: boolean;
  standing_pins: number[];
  fallen_pins: number[];
  uncertain: boolean;
  ratios?: Record<string | number, number>;
  statuses?: Record<string | number, "standing" | "fallen" | "uncertain">;
  elapsed_ms?: number;
  annotated_image?: string;
  error?: string;
}

interface CameraCalibrationModalProps {
  laneId: number;
  cameraUrl?: string;
  onClose: () => void;
  onSaved?: () => void;
}

export const CameraCalibrationModal: React.FC<CameraCalibrationModalProps> = ({
  laneId,
  cameraUrl,
  onClose,
  onSaved,
}) => {

  // === REFERENCE STATE ===
  const [refStatus, setRefStatus] = React.useState<{empty?: any; full?: any}>({});
  const [savingRef, setSavingRef] = React.useState<string>("");
  const fetchRefStatus = React.useCallback(async () => {
    try {
      const r = await fetch(`/api/camera/${laneId}/reference_status`);
      if (r.ok) setRefStatus(await r.json());
    } catch {}
  }, [laneId]);
  React.useEffect(() => { fetchRefStatus(); }, [fetchRefStatus]);
  const saveRef = async (refType: "empty" | "full") => {
    setSavingRef(refType);
    try {
      const r = await fetch(`/api/camera/${laneId}/save_reference`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref_type: refType })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) alert(`Ошибка: ${j.detail || r.status}`);
      else alert(`Эталон "${refType}" сохранён\n${j.resolution}, ${Math.round((j.size || 0) / 1024)} КБ`);
      await fetchRefStatus();
    } finally { setSavingRef(""); }
  };
  // === /REFERENCE STATE ===


  // === MOBILE ROUTING ===
  if (typeof window !== "undefined" && window.innerWidth < 768) {
    return <MobileCalibrationModal laneId={laneId} onClose={onClose} onSaved={onSaved} />;
  }
  // === /MOBILE ROUTING ===

  const [pinPositions, setPinPositions] = useState<Record<string, [number, number]>>(DEFAULT_PIN_POSITIONS);
  const [pinRadius, setPinRadius] = useState<number>(25);
  const [pinShape, setPinShape] = useState<"circle" | "ellipse">("circle");
  const [pinRadiusY, setPinRadiusY] = useState<number>(25);
  const [zoom, setZoom] = useState<number>(1);
  const [natural, setNatural] = useState<{w:number;h:number}>({ w: 1280, h: 800 });
  const [standTh, setStandTh] = useState<number>(0.6);
  const [fallTh, setFallTh] = useState<number>(0.2);
  const [skipGeo, setSkipGeo] = useState<boolean>(false);
  const [brightProfile, setBrightProfile] = useState<"day" | "uv">("day");
  const [brightProfiles, setBrightProfiles] = useState<any>({
    day: { v_min: 140, s_max: 100, gray_min: 160, standing_threshold: 0.6, fallen_threshold: 0.2 },
    uv:  { v_min: 90,  s_max: 160, gray_min: 80,  standing_threshold: 0.45, fallen_threshold: 0.15 },
  });
  const [selectedPin, setSelectedPin] = useState<string>("1");
  const [snapshotImage, setSnapshotImage] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [isAutoDetecting, setIsAutoDetecting] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<TestResultData | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "info" | "success" | "error" } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingPin, setDraggingPin] = useState<string | null>(null);

  const [isLive, setIsLive] = useState<boolean>(true);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);

  // Load initial calibration and snapshot
  useEffect(() => {
    setIsLoading(true);
    fetch(`/api/camera/${laneId}/calibration`)
      .then((res) => res.json())
      .then((data) => {
        if (data.calibration?.pin_positions) {
          const loaded: Record<string, [number, number]> = {};
          Object.entries(data.calibration.pin_positions).forEach(([k, v]: [string, any]) => {
            loaded[k] = [Number(v[0]), Number(v[1])];
          });
          setPinPositions(loaded);
        }
        if (data.calibration?.pin_radius_px) {
          setPinRadius(Number(data.calibration.pin_radius_px));
        }
        if (data.calibration?.pin_shape === "ellipse") {
          setPinShape("ellipse");
        }
        if (data.calibration?.pin_radius_ry_px) {
          setPinRadiusY(Number(data.calibration.pin_radius_ry_px));
        } else if (data.calibration?.pin_radius_px) {
          setPinRadiusY(Number(data.calibration.pin_radius_px));
        }
        if (data.calibration?.standing_threshold !== undefined) {
          setStandTh(Number(data.calibration.standing_threshold));
        }
        if (data.calibration?.fallen_threshold !== undefined) {
          setFallTh(Number(data.calibration.fallen_threshold));
        }
        setSkipGeo(Boolean(data.calibration?.skip_geometry_check));
        if (data.calibration?.brightness_profile) setBrightProfile(data.calibration.brightness_profile === "uv" ? "uv" : "day");
        if (data.calibration?.brightness_profiles && typeof data.calibration.brightness_profiles === "object") {
          setBrightProfiles((prev: any) => ({ ...prev, ...data.calibration.brightness_profiles }));
        }
        if (data.snapshot) {
          setSnapshotImage(data.snapshot);
        }
        if (data.width && data.height) setNatural({ w: Number(data.width), h: Number(data.height) });
        if (typeof data.is_live === "boolean") {
          setIsLive(data.is_live);
        }
        if (data.warning) {
          setWarningMsg(data.warning);
        }
      })
      .catch((err) => {
        console.error("Failed to load calibration:", err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [laneId]);

  // Fetch fresh frame from camera
  const handleFetchSnapshot = () => {
    setIsCapturing(true);
    setStatusMessage({ text: "Запрос кадра с камеры или эталона...", type: "info" });
    fetch(`/api/camera/${laneId}/snapshot?t=${Date.now()}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.detail || data?.error || `HTTP ${res.status}`);
        return data;
      })
      .then((data) => {
        if (data.image) {
          setSnapshotImage(data.image);
          if (typeof data.is_live === "boolean") {
            setIsLive(data.is_live);
          }
          if (data.warning) {
            setWarningMsg(data.warning);
            setStatusMessage({ text: data.warning, type: "error" });
          } else {
            setWarningMsg(null);
            setStatusMessage({ text: "Кадр с камеры успешно получен!", type: "success" });
          }
        } else {
          setStatusMessage({ text: data.error || "Камера не вернула изображение", type: "error" });
        }
      })
      .catch(() => {
        setStatusMessage({ text: "Ошибка связи с сервером камеры", type: "error" });
      })
      .finally(() => {
        setIsCapturing(false);
      });
  };

  // Run auto-calibration via OpenCV contour detection
  const handleAutoCalibrate = () => {
    setIsAutoDetecting(true);
    setStatusMessage({ text: "Автоматический поиск кеглей на кадре...", type: "info" });
    fetch(`/api/camera/${laneId}/calibrate/auto`, { method: "POST" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.pin_positions) {
          const autoPos: Record<string, [number, number]> = {};
          Object.entries(data.pin_positions).forEach(([k, v]: [string, any]) => {
            autoPos[k] = [Number(v[0]), Number(v[1])];
          });
          setPinPositions(autoPos);
          setStatusMessage({
            text: `Авто-калибровка завершена! Найдено ${data.count || 10} кеглей.`,
            type: "success",
          });
        } else {
          setStatusMessage({ text: "Не удалось автоматически найти все 10 кеглей", type: "error" });
        }
      })
      .catch(() => {
        setStatusMessage({ text: "Ошибка при вызове авто-калибровки", type: "error" });
      })
      .finally(() => {
        setIsAutoDetecting(false);
        setTimeout(() => setStatusMessage(null), 4000);
      });
  };

  // Reset to default equilateral triangle
  const handleResetToStandard = () => {
    setPinPositions(DEFAULT_PIN_POSITIONS);
    setPinRadius(25);
    setTestResult(null);
    setStatusMessage({ text: "Координаты сброшены к стандартной пирамиде", type: "info" });
    setTimeout(() => setStatusMessage(null), 3000);
  };

  // Run detection test
  const handleRunTest = () => {
    setIsTesting(true);
    setStatusMessage({ text: "Тестирование распознавания...", type: "info" });
    fetch(`/api/camera/${laneId}/test`, { method: "POST" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.detail || data?.error || `HTTP ${res.status}`);
        return data;
      })
      .then((data) => {
        setTestResult(data);
        if (data.success) {
          const count = data.standing_pins?.length ?? 0;
          const time = data.elapsed_ms ?? 0;
          setStatusMessage({
            text: `Распознано: ${count} стоящих кеглей за ${time} мс`,
            type: "success",
          });
        } else {
          setStatusMessage({ text: data.error || data.detail || "Ошибка распознавания", type: "error" });
        }
      })
      .catch((err) => {
        setStatusMessage({ text: err?.message || "Ошибка при выполнении теста", type: "error" });
      })
      .finally(() => {
        setIsTesting(false);
      });
  };

  // Save calibration
  const handleSave = () => {
    setIsSaving(true);
    setStatusMessage({ text: "Сохранение калибровки...", type: "info" });
    fetch(`/api/camera/${laneId}/calibration`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pin_positions: pinPositions,
        pin_radius_px: pinRadius,
        pin_shape: pinShape,
        pin_radius_ry_px: pinShape === "ellipse" ? pinRadiusY : null,
        resolution: [natural.w, natural.h],
        standing_threshold: standTh,
        fallen_threshold: fallTh,
        skip_geometry_check: skipGeo,
        brightness_profile: brightProfile,
        brightness_profiles: { ...brightProfiles, [brightProfile]: {
          ...(brightProfiles[brightProfile] || {}), v_min: brightProfiles[brightProfile]?.v_min ?? 140,
          s_max: brightProfiles[brightProfile]?.s_max ?? 100, gray_min: brightProfiles[brightProfile]?.gray_min ?? 160,
          standing_threshold: standTh, fallen_threshold: fallTh,
        } },
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStatusMessage({ text: "Калибровка успешно сохранена!", type: "success" });
          if (onSaved) onSaved();
          setTimeout(() => {
            onClose();
          }, 1000);
        } else {
          setStatusMessage({ text: "Ошибка при сохранении", type: "error" });
        }
      })
      .catch(() => {
        setStatusMessage({ text: "Ошибка сети при сохранении", type: "error" });
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  // Dragging logic
  const handlePointerDown = (pinId: string, e: React.PointerEvent) => {
    e.stopPropagation();
    setSelectedPin(pinId);
    setDraggingPin(pinId);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingPin || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const normX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const normY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    const imgX = Math.round(normX * natural.w);
    const imgY = Math.round(normY * natural.h);

    setPinPositions((prev) => ({
      ...prev,
      [draggingPin]: [imgX, imgY],
    }));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (draggingPin) {
      setDraggingPin(null);
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {}
    }
  };

  // Nudge selected pin
  const nudgePin = (dx: number, dy: number) => {
    if (!selectedPin) return;
    setPinPositions((prev) => {
      const cur = prev[selectedPin] || [640, 720];
      const newX = Math.max(0, Math.min(natural.w, cur[0] + dx));
      const newY = Math.max(0, Math.min(natural.h, cur[1] + dy));
      return {
        ...prev,
        [selectedPin]: [newX, newY],
      };
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6 bg-slate-950/95 overflow-hidden"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        className="bg-slate-900 border border-slate-800 text-white w-full max-w-7xl h-[94vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
              <MaterialIcon name="tune" className="text-xl" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black tracking-tight text-white uppercase italic">
                  Калибровка камеры — Дорожка {laneId}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  AXIS P3304 (1280×800)
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                {cameraUrl || `http://192.168.2.${150 + laneId}/axis-cgi/jpg/image.cgi`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {statusMessage && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 border",
                  statusMessage.type === "success" && "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
                  statusMessage.type === "error" && "bg-rose-500/10 border-rose-500/30 text-rose-400",
                  statusMessage.type === "info" && "bg-blue-500/10 border-blue-500/30 text-blue-400"
                )}
              >
                <MaterialIcon
                  name={statusMessage.type === "success" ? "check_circle" : statusMessage.type === "error" ? "error" : "info"}
                  className="text-sm"
                />
                <span>{statusMessage.text}</span>
              </motion.div>
            )}

{/* v5.5.2: Live view button */}
            <div className="flex gap-2 mb-3">
              <button type="button" onClick={() => saveRef("empty")} disabled={!!savingRef}
                className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-600 text-white disabled:opacity-50">
                {savingRef === "empty" ? "..." : "📷 Пустой дек"}{refStatus.empty?.exists ? " ✓" : ""}
              </button>
              <button type="button" onClick={() => saveRef("full")} disabled={!!savingRef}
                className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-600 text-white disabled:opacity-50">
                {savingRef === "full" ? "..." : "📷 10 кеглей"}{refStatus.full?.exists ? " ✓" : ""}
              </button>
            </div>
            <button onClick={() => window.open(`/admin/camera-live?lane=${laneId}`, "_blank")}
                    title="Live view — настройка оптики/зума"
                    className="px-3 py-1.5 mr-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1.5 border border-rose-500/30">
              📺 Live
            </button>
            <button
              onClick={onClose}
              className="size-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <MaterialIcon name="close" className="text-xl" />
            </button>
          </div>
        </div>

        {/* Modal Body: Left Viewport (Canvas), Right Controls */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
          {/* Main Viewport Container */}
          <div className="flex-1 bg-slate-950 p-4 sm:p-6 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Top Toolbar overlay inside viewport */}
            <div className="w-full max-w-4xl flex items-center justify-between gap-2 mb-3 z-10">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleFetchSnapshot}
                  disabled={isCapturing}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition-all shadow-sm active:scale-95 disabled:opacity-50"
                >
                  <MaterialIcon name={isCapturing ? "sync" : "photo_camera"} className={cn("text-base", isCapturing && "animate-spin")} />
                  {isCapturing ? "Захват..." : "Снимок с камеры"}
                </button>

                <button
                  onClick={handleAutoCalibrate}
                  disabled={isAutoDetecting}
                  className="px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-xs font-bold text-blue-300 flex items-center gap-1.5 transition-all shadow-sm active:scale-95 disabled:opacity-50"
                >
                  <MaterialIcon name={isAutoDetecting ? "sync" : "auto_fix_high"} className={cn("text-base", isAutoDetecting && "animate-spin")} />
                  {isAutoDetecting ? "Поиск..." : "Авто-определение кеглей"}
                </button>

                <button
                  onClick={handleResetToStandard}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition-all active:scale-95"
                >
                  <MaterialIcon name="restart_alt" className="text-base" />
                  Сброс к стандарту
                </button>
              </div>

              <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-slate-800/80 border border-slate-700">
                <button onClick={() => setZoom(z => Math.max(1, +(z - 0.25).toFixed(2)))} className="size-7 rounded-lg hover:bg-slate-700 text-slate-300 flex items-center justify-center" title="Уменьшить">
                  <MaterialIcon name="remove" className="text-base" />
                </button>
                <span className="w-14 text-center text-[11px] font-black text-slate-300">×{zoom.toFixed(2)}</span>
                <button onClick={() => setZoom(z => Math.min(4, +(z + 0.25).toFixed(2)))} className="size-7 rounded-lg hover:bg-slate-700 text-slate-300 flex items-center justify-center" title="Увеличить">
                  <MaterialIcon name="add" className="text-base" />
                </button>
                <button onClick={() => setZoom(1)} className="px-2 h-7 rounded-lg hover:bg-slate-700 text-slate-400 text-[10px] font-bold" title="Сбросить масштаб">100%</button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleRunTest}
                  disabled={isTesting}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-lg shadow-emerald-900/30 active:scale-95 disabled:opacity-50"
                >
                  <MaterialIcon name={isTesting ? "sync" : "play_arrow"} className={cn("text-base", isTesting && "animate-spin")} />
                  {isTesting ? "Тест..." : "Тест распознавания"}
                </button>
              </div>
            </div>

            {/* Interactive Frame Box (16:10 aspect ratio matching 1280x800) */}
            <div
              className="relative w-full max-w-4xl bg-slate-900 rounded-2xl overflow-auto border border-slate-800 shadow-2xl select-none"
              style={{ touchAction: "none", aspectRatio: `${natural.w} / ${natural.h}` }}
            >
            <div
              ref={containerRef}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="relative"
              style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}
            >
              {/* Background Reference / Snapshot Frame */}
              {snapshotImage ? (
                <img decoding="async"
                  src={snapshotImage}
                  alt="Lane snapshot"
                  className="w-full h-full object-fill pointer-events-none"
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    if (img.naturalWidth && img.naturalHeight) {
                      setNatural({ w: img.naturalWidth, h: img.naturalHeight });
                    }
                  }}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-slate-600">
                  <MaterialIcon name="videocam" className="text-5xl mb-2 text-slate-700" />
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    Синтетический вид дорожки (1280×800)
                  </p>
                  <p className="text-[10px] text-slate-600 mt-1">
                    Нажмите «Снимок с камеры» для получения реального кадра
                  </p>
                </div>
              )}

              {/* Warning / Fallback Notice Banner if camera is offline */}
              {warningMsg && (
                <div className="absolute top-3 left-3 right-3 bg-amber-500/90  text-slate-950 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-between shadow-lg z-20">
                  <div className="flex items-center gap-2">
                    <MaterialIcon name="warning" className="text-base" />
                    <span>{warningMsg}</span>
                  </div>
                  <button
                    onClick={handleFetchSnapshot}
                    className="px-2.5 py-1 bg-slate-950 text-white rounded-lg text-[10px] font-black uppercase tracking-wider hover:bg-slate-900 transition-colors"
                  >
                    Повторить
                  </button>
                </div>
              )}

              {/* Lane Pin Deck Floor Guidelines */}
              <div className="absolute inset-0 pointer-events-none opacity-20 border border-dashed border-white/40 m-6 rounded-xl" />

              {/* 10 Bowling Pin Interactive Markers */}
              {Object.entries(pinPositions).map(([pinIdStr, coords]) => {
                const isSelected = selectedPin === pinIdStr;
                const isDragging = draggingPin === pinIdStr;

                // Test results status
                const pinNum = parseInt(pinIdStr);
                const pinStatus = testResult?.statuses?.[pinNum];
                const ratio = testResult?.ratios?.[pinNum];

                // Coordinate percentages
                const leftPct = (coords[0] / natural.w) * 100;
                const topPct = (coords[1] / natural.h) * 100;

                // Radius percentages
                const radX = (pinRadius / natural.w) * 100;
                const radY = ((pinShape === "ellipse" ? pinRadiusY : pinRadius) / natural.h) * 100;

                // Color coding
                let borderColor = "border-blue-400";
                let bgColor = "bg-blue-500/20";
                let textColor = "text-blue-300";

                if (pinStatus === "standing") {
                  borderColor = "border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.5)]";
                  bgColor = "bg-emerald-500/30";
                  textColor = "text-emerald-300";
                } else if (pinStatus === "fallen") {
                  borderColor = "border-rose-400";
                  bgColor = "bg-rose-500/20";
                  textColor = "text-rose-300";
                } else if (pinStatus === "uncertain") {
                  borderColor = "border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)]";
                  bgColor = "bg-amber-500/30";
                  textColor = "text-amber-300";
                }

                if (isSelected) {
                  borderColor = "border-yellow-300 ring-2 ring-yellow-400/60 shadow-[0_0_15px_rgba(253,224,71,0.6)]";
                }

                return (
                  <div
                    key={pinIdStr}
                    onPointerDown={(e) => handlePointerDown(pinIdStr, e)}
                    onClick={() => setSelectedPin(pinIdStr)}
                    className={cn(
                      "absolute rounded-full border-2 cursor-grab active:cursor-grabbing flex items-center justify-center transition-transform transform -translate-x-1/2 -translate-y-1/2",
                      borderColor,
                      bgColor,
                      isDragging && "scale-110 z-30",
                      isSelected ? "z-20" : "z-10"
                    )}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      width: `${radX * 2}%`,
                      height: `${radY * 2}%`,
                    }}
                    title={`Метка ${pinIdStr}: [${coords[0]}, ${coords[1]}]`}
                  >
                    {/* Center crosshair */}
                    <div className="size-1.5 bg-white rounded-full pointer-events-none" />

                    {/* Pin Number Badge */}
                    <div
                      className={cn(
                        "absolute -top-6 px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider pointer-events-none  shadow-md whitespace-nowrap",
                        isSelected
                          ? "bg-yellow-400 text-slate-900 font-extrabold"
                          : "bg-slate-900/90 text-white border border-slate-700",
                        textColor
                      )}
                    >
                      {pinIdStr}
                      {ratio !== undefined && (
                        <span className="ml-1 opacity-90 text-[9px]">
                          ({Math.round(ratio * 100)}%)
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Viewport bottom info overlay */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-slate-400 pointer-events-none">
                <div className="px-2.5 py-1 bg-black/60  rounded-lg border border-white/10 flex items-center gap-2">
                  <div className="size-2 rounded-full bg-blue-500 animate-pulse" />
                  <span>Кадр: 1280×800 px</span>
                  <span>•</span>
                  <span>Радиус метки: {pinShape === "ellipse" ? `${pinRadius}×${pinRadiusY}` : pinRadius} px</span>
                </div>

                <div className="px-2.5 py-1 bg-black/60  rounded-lg border border-white/10 flex items-center gap-2">
                  <span>Перетаскивайте метки мышью или настраивайте стрелками</span>
                </div>
              </div>
              </div>
            </div>
          </div>

          {/* Right Inspector & Settings Sidebar */}
          <div className="w-full lg:w-96 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 p-6 flex flex-col justify-between overflow-y-auto shrink-0 space-y-6">
            <div className="space-y-6">
              {/* Radius Control */}
              <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <MaterialIcon name="radio_button_unchecked" className="text-base text-blue-400" />
                    Радиус кегли (ROI)
                  </label>
                  <span className="text-xs font-mono font-bold text-blue-400">{pinRadius} px</span>
                </div>
                {/* Форма ROI */}
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setPinShape("circle")}
                    className={cn(
                      "flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all",
                      pinShape === "circle"
                        ? "bg-blue-600 text-white border-blue-500"
                        : "bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500"
                    )}
                  >⭕ Круг</button>
                  <button
                    onClick={() => setPinShape("ellipse")}
                    className={cn(
                      "flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all",
                      pinShape === "ellipse"
                        ? "bg-blue-600 text-white border-blue-500"
                        : "bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500"
                    )}
                  >⬭ Овал</button>
                </div>
                {/* Радиус X */}
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>{pinShape === "ellipse" ? "Радиус X (горизонт.)" : "Радиус кегли"}</span>
                    <span className="font-mono text-blue-400">{pinRadius} px</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    step="1"
                    value={pinRadius}
                    onChange={(e) => setPinRadius(parseInt(e.target.value) || 25)}
                    className="w-full accent-blue-500 cursor-pointer"
                  />
                </div>
                {/* Радиус Y (только для овала) */}
                {pinShape === "ellipse" && (
                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>Радиус Y (вертикаль)</span>
                      <span className="font-mono text-blue-400">{pinRadiusY} px</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="150"
                      step="1"
                      value={pinRadiusY}
                      onChange={(e) => setPinRadiusY(parseInt(e.target.value) || 25)}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>
                )}
                <p className="text-[10px] text-slate-400 leading-tight">
                  {pinShape === "circle"
                    ? "Стандарт AXIS P3304: 25 px. Если камера далеко/близко — 8-50 px."
                    : "Овал — когда кегля на кадре вытянута (перспектива, угол камеры). Y обычно больше X."}
                </p>
              </div>

              {/* Sensitivity */}
              <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <MaterialIcon name="tune" className="text-base text-amber-400" />
                    Чувствительность детектора
                  </label>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>Порог «стоит»</span><span className="font-mono text-emerald-300">{Math.round(standTh * 100)}%</span>
                  </div>
                  <input type="range" min={0.4} max={0.9} step={0.01} value={standTh}
                         onChange={(e) => setStandTh(Number(e.target.value))}
                         className="w-full accent-emerald-500" />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>Порог «сбита»</span><span className="font-mono text-rose-300">{Math.round(fallTh * 100)}%</span>
                  </div>
                  <input type="range" min={0.02} max={0.4} step={0.01} value={fallTh}
                         onChange={(e) => setFallTh(Number(e.target.value))}
                         className="w-full accent-rose-500" />
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Между порогами — «неуверенно». Увеличьте «стоит», если детектор путает кегли; уменьшите — если пропускает стоящие.
                </p>
                <label className="flex items-center gap-2 pt-1 cursor-pointer">
                  <input type="checkbox" checked={skipGeo} onChange={(e) => setSkipGeo(e.target.checked)} className="size-4 accent-amber-500" />
                  <span className="text-[10px] font-bold text-slate-300">Тестовая картинка — не проверять геометрию</span>
                </label>

              {/* Профиль освещения: день / UV (космический боулинг) */}
              <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-3">
                <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <MaterialIcon name="light_mode" className="text-base text-amber-400" /> Профиль освещения
                </label>
                <select value={brightProfile} onChange={(e) => {
                    const p = e.target.value as "day" | "uv";
                    setBrightProfile(p);
                    const pp = brightProfiles[p] || {};
                    setStandTh(Number(pp.standing_threshold ?? (p === "uv" ? 0.45 : 0.6)));
                    setFallTh(Number(pp.fallen_threshold ?? (p === "uv" ? 0.15 : 0.2)));
                  }}
                  className="w-full px-2 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200">
                  <option value="day">День / обычный свет</option>
                  <option value="uv">UV / Cosmic Bowling</option>
                </select>
                <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-400">
                  {[["v_min","V min"],["s_max","S max"],["gray_min","Gray min"]].map(([k,label]) => (
                    <label key={k} className="font-bold">{label}
                      <input type="number" value={Number(brightProfiles[brightProfile]?.[k] ?? (k==="v_min"?140:k==="s_max"?100:160))}
                        onChange={(e) => setBrightProfiles((prev: any) => ({ ...prev, [brightProfile]: { ...(prev[brightProfile]||{}), [k]: Number(e.target.value) } }))}
                        className="w-full mt-1 px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200" />
                    </label>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400">Пороги яркости для выбранного профиля. UV — для неона/УФ, где кегли флуоресцируют.</p>
              </div>
              </div>

              {/* Selected Pin Fine-Tuning */}
              {selectedPin && (
                <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="size-7 rounded-lg bg-yellow-400/20 text-yellow-300 border border-yellow-400/30 flex items-center justify-center font-black text-xs">
                        #{selectedPin}
                      </div>
                      <span className="text-xs font-bold text-white">Метка {selectedPin}</span>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-mono text-slate-400">
                      X: <span className="text-white font-bold">{pinPositions[selectedPin]?.[0] ?? 0}</span>,
                      Y: <span className="text-white font-bold">{pinPositions[selectedPin]?.[1] ?? 0}</span>
                    </div>
                  </div>

                  {/* Nudge Buttons */}
                  <div className="grid grid-cols-3 gap-1.5 max-w-[180px] mx-auto pt-1">
                    <div />
                    <button
                      onClick={() => nudgePin(0, -1)}
                      className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 flex items-center justify-center active:scale-95 transition-all"
                      title="Вверх (-1px)"
                    >
                      <MaterialIcon name="keyboard_arrow_up" />
                    </button>
                    <div />
                    <button
                      onClick={() => nudgePin(-1, 0)}
                      className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 flex items-center justify-center active:scale-95 transition-all"
                      title="Влево (-1px)"
                    >
                      <MaterialIcon name="keyboard_arrow_left" />
                    </button>
                    <button
                      onClick={() => nudgePin(0, 1)}
                      className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 flex items-center justify-center active:scale-95 transition-all"
                      title="Вниз (+1px)"
                    >
                      <MaterialIcon name="keyboard_arrow_down" />
                    </button>
                    <button
                      onClick={() => nudgePin(1, 0)}
                      className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 flex items-center justify-center active:scale-95 transition-all"
                      title="Вправо (+1px)"
                    >
                      <MaterialIcon name="keyboard_arrow_right" />
                    </button>
                  </div>

                  {/* Direct Input Coordinates */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold uppercase">X (0..1280)</label>
                      <input
                        type="number"
                        min="0"
                        max="1280"
                        value={pinPositions[selectedPin]?.[0] ?? 640}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 0;
                          setPinPositions((prev) => ({
                            ...prev,
                            [selectedPin]: [val, prev[selectedPin]?.[1] ?? 720],
                          }));
                        }}
                        className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono font-bold text-white outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold uppercase">Y (0..800)</label>
                      <input
                        type="number"
                        min="0"
                        max="800"
                        value={pinPositions[selectedPin]?.[1] ?? 720}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 0;
                          setPinPositions((prev) => ({
                            ...prev,
                            [selectedPin]: [prev[selectedPin]?.[0] ?? 640, val],
                          }));
                        }}
                        className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono font-bold text-white outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Test Results Banner */}
              {testResult && (
                <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <MaterialIcon name="analytics" className="text-base text-emerald-400" />
                      Результаты теста
                    </span>
                    <span
                      className={cn(
                        "text-[10px] font-black uppercase px-2 py-0.5 rounded-md",
                        testResult.uncertain
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-emerald-500/20 text-emerald-300"
                      )}
                    >
                      {testResult.uncertain ? "Неопределенность" : "Успешно"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 bg-slate-900/60 rounded-xl border border-slate-800">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Стоят ({testResult.standing_pins?.length || 0})</p>
                      <p className="font-mono font-bold text-emerald-400 mt-0.5">
                        {testResult.standing_pins?.length ? testResult.standing_pins.join(", ") : "0 (Страйк)"}
                      </p>
                    </div>
                    <div className="p-2.5 bg-slate-900/60 rounded-xl border border-slate-800">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Сбиты ({testResult.fallen_pins?.length || 0})</p>
                      <p className="font-mono font-bold text-rose-400 mt-0.5">
                        {testResult.fallen_pins?.length ? testResult.fallen_pins.join(", ") : "—"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                    <span>Время отклика:</span>
                    <span className="font-mono font-bold text-emerald-400 flex items-center gap-1">
                      {testResult.elapsed_ms || 0} мс
                      <span className="text-[10px] text-slate-500 font-normal">(≤ 500 мс ОК)</span>
                    </span>
                  </div>
                </div>
              )}

              {/* Pin Selection Grid (1-10) */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Выбор кегли для настройки
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                    const idStr = String(num);
                    const isSelected = selectedPin === idStr;
                    return (
                      <button
                        key={num}
                        onClick={() => setSelectedPin(idStr)}
                        className={cn(
                          "py-2 rounded-xl text-xs font-bold transition-all border",
                          isSelected
                            ? "bg-yellow-400 text-slate-900 border-yellow-300 font-black shadow-md scale-105"
                            : "bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700"
                        )}
                      >
                        #{num}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-slate-800 space-y-2">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-xs font-black uppercase tracking-wider shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-50"
              >
                <MaterialIcon name={isSaving ? "sync" : "save"} className={cn("text-base", isSaving && "animate-spin")} />
                {isSaving ? "Сохранение..." : "Сохранить калибровку"}
              </button>

              <button
                onClick={onClose}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Закрыть без сохранения
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
