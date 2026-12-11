// CAMERA_CALIB_ORG_V1: организованный layout — viewport + 3-tab inspector
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MobileCalibrationModal } from "./MobileCalibrationModal";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MaterialIcon = ({ name, className, onClick }: { name: string; className?: string; onClick?: () => void }) => (
  <span className={cn("material-symbols-outlined select-none", className)} onClick={onClick}>{name}</span>
);

export const DEFAULT_PIN_POSITIONS: Record<string, [number, number]> = {
  "1": [640, 620],
  "2": [590, 560],
  "3": [690, 560],
  "4": [540, 500],
  "5": [640, 500],
  "6": [740, 500],
  "7": [490, 440],
  "8": [590, 440],
  "9": [690, 440],
  "10": [790, 440],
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
  laneId, cameraUrl, onClose, onSaved,
}) => {
  // ═══ ALL HOOKS FIRST (Rules of Hooks: никаких return до хуков) ═══
  const [isMobile, setIsMobile] = useState<boolean>(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const [refStatus, setRefStatus] = useState<{ empty?: any; full?: any }>({});
  const [savingRef, setSavingRef] = useState<string>("");
  const [pinPositions, setPinPositions] = useState<Record<string, [number, number]>>(DEFAULT_PIN_POSITIONS);
  const [pinRadius, setPinRadius] = useState<number>(25);
  const [pinShape, setPinShape] = useState<"circle" | "ellipse">("circle");
  const [pinRadiusY, setPinRadiusY] = useState<number>(25);
  const [zoom, setZoom] = useState<number>(1);
  const [natural, setNatural] = useState<{ w: number; h: number }>({ w: 1280, h: 800 });
  const [standTh, setStandTh] = useState<number>(0.6);
  const [fallTh, setFallTh] = useState<number>(0.2);
  const [skipGeo, setSkipGeo] = useState<boolean>(false);
  const [brightProfile, setBrightProfile] = useState<"day" | "uv">("day");
  const [brightProfiles, setBrightProfiles] = useState<any>({
    day: { v_min: 140, s_max: 100, gray_min: 160, standing_threshold: 0.6, fallen_threshold: 0.2 },
    uv: { v_min: 90, s_max: 160, gray_min: 80, standing_threshold: 0.45, fallen_threshold: 0.15 },
  });
  const [selectedPin, setSelectedPin] = useState<string>("1");
  const [snapshotImage, setSnapshotImage] = useState<string>("");
  const [loadedUrl, setLoadedUrl] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [isAutoDetecting, setIsAutoDetecting] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<TestResultData | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "info" | "success" | "error" } | null>(null);
  const [sideTab, setSideTab] = useState<"pins" | "thresholds" | "refs">("pins");
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingPin, setDraggingPin] = useState<string | null>(null);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);

  const fetchRefStatus = useCallback(async () => {
    try {
      const r = await fetch(`/api/camera/${laneId}/reference_status`);
      if (r.ok) setRefStatus(await r.json());
    } catch {}
  }, [laneId]);

  useEffect(() => { fetchRefStatus(); }, [fetchRefStatus]);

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
        if (data.calibration?.pin_radius_px) setPinRadius(Number(data.calibration.pin_radius_px));
        if (data.calibration?.pin_shape === "ellipse") setPinShape("ellipse");
        if (data.calibration?.pin_radius_ry_px) setPinRadiusY(Number(data.calibration.pin_radius_ry_px));
        else if (data.calibration?.pin_radius_px) setPinRadiusY(Number(data.calibration.pin_radius_px));
        if (data.calibration?.standing_threshold !== undefined) setStandTh(Number(data.calibration.standing_threshold));
        if (data.calibration?.fallen_threshold !== undefined) setFallTh(Number(data.calibration.fallen_threshold));
        setSkipGeo(Boolean(data.calibration?.skip_geometry_check));
        if (data.calibration?.brightness_profile) setBrightProfile(data.calibration.brightness_profile === "uv" ? "uv" : "day");
        if (data.calibration?.brightness_profiles && typeof data.calibration.brightness_profiles === "object") {
          setBrightProfiles((prev: any) => ({ ...prev, ...data.calibration.brightness_profiles }));
        }
        if (data.snapshot) setSnapshotImage(data.snapshot);
        if (data.url) setLoadedUrl(String(data.url));
        if (data.width && data.height) setNatural({ w: Number(data.width), h: Number(data.height) });
        if (data.warning) setWarningMsg(data.warning);
      })
      .catch((err) => console.error("Failed to load calibration:", err))
      .finally(() => setIsLoading(false));
  }, [laneId]);

  const nudgePin = useCallback((dx: number, dy: number) => {
    if (!selectedPin) return;
    setPinPositions((prev) => {
      const cur = prev[selectedPin] || [640, 500];
      const newX = Math.max(0, Math.min(natural.w, cur[0] + dx));
      const newY = Math.max(0, Math.min(natural.h, cur[1] + dy));
      return { ...prev, [selectedPin]: [newX, newY] };
    });
  }, [selectedPin, natural.w, natural.h]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      const step = e.shiftKey ? 5 : 1;
      if (e.key === "ArrowUp") { e.preventDefault(); nudgePin(0, -step); }
      else if (e.key === "ArrowDown") { e.preventDefault(); nudgePin(0, step); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); nudgePin(-step, 0); }
      else if (e.key === "ArrowRight") { e.preventDefault(); nudgePin(step, 0); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [nudgePin]);

  // ═══ MOBILE ROUTING (после всех хуков!) ═══
  if (isMobile) {
    return <MobileCalibrationModal laneId={laneId} onClose={onClose} onSaved={onSaved} />;
  }

  const saveRef = async (refType: "empty" | "full") => {
    setSavingRef(refType);
    try {
      const r = await fetch(`/api/camera/${laneId}/save_reference`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref_type: refType }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setStatusMessage({ text: `Ошибка эталона: ${j.detail || r.status}`, type: "error" });
      } else {
        setStatusMessage({
          text: `Эталон «${refType === "empty" ? "Пустой дек" : "10 кеглей"}» сохранён (${Math.round((j.size || 0) / 1024)} КБ)`,
          type: "success",
        });
      }
      await fetchRefStatus();
    } finally {
      setSavingRef("");
    }
  };

  const handleFetchSnapshot = () => {
    setIsCapturing(true);
    setStatusMessage({ text: "Запрос живого кадра с камеры...", type: "info" });
    fetch(`/api/camera/${laneId}/snapshot?t=${Date.now()}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.detail || data?.error || `HTTP ${res.status}`);
        return data;
      })
      .then((data) => {
        if (data.image) {
          setSnapshotImage(data.image);
          if (data.width && data.height) setNatural({ w: Number(data.width), h: Number(data.height) });
          if (data.warning) {
            setWarningMsg(data.warning);
            setStatusMessage({ text: data.warning, type: "error" });
          } else {
            setWarningMsg(null);
            setStatusMessage({ text: "Живой кадр с камеры получен!", type: "success" });
          }
        } else {
          setStatusMessage({ text: data.error || "Камера не вернула изображение", type: "error" });
        }
      })
      .catch(() => setStatusMessage({ text: "Ошибка связи с камерой", type: "error" }))
      .finally(() => setIsCapturing(false));
  };

  const handleAutoCalibrate = () => {
    setIsAutoDetecting(true);
    setStatusMessage({ text: "Автоматический поиск 10 кеглей на кадре...", type: "info" });
    fetch(`/api/camera/${laneId}/calibrate/auto`, { method: "POST" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.pin_positions) {
          const autoPos: Record<string, [number, number]> = {};
          Object.entries(data.pin_positions).forEach(([k, v]: [string, any]) => {
            autoPos[k] = [Number(v[0]), Number(v[1])];
          });
          setPinPositions(autoPos);
          setStatusMessage({ text: `Авто-калибровка завершена! Найдено ${data.count || 10} кеглей.`, type: "success" });
        } else {
          setStatusMessage({ text: "Не удалось автоматически найти все 10 кеглей", type: "error" });
        }
      })
      .catch(() => setStatusMessage({ text: "Ошибка при вызове авто-калибровки", type: "error" }))
      .finally(() => setIsAutoDetecting(false));
  };

  const handleResetToStandard = () => {
    setPinPositions(DEFAULT_PIN_POSITIONS);
    setPinRadius(25);
    setPinRadiusY(25);
    setPinShape("circle");
    setTestResult(null);
    setStatusMessage({ text: "Координаты сброшены к стандартной пирамиде", type: "info" });
  };

  const buildCalibrationPayload = () => ({
    pin_positions: pinPositions,
    pin_radius_px: pinRadius,
    pin_shape: pinShape,
    pin_radius_ry_px: pinShape === "ellipse" ? pinRadiusY : null,
    resolution: [natural.w, natural.h],
    standing_threshold: standTh,
    fallen_threshold: fallTh,
    skip_geometry_check: skipGeo,
    brightness_profile: brightProfile,
    brightness_profiles: {
      ...brightProfiles,
      [brightProfile]: {
        ...(brightProfiles[brightProfile] || {}),
        v_min: brightProfiles[brightProfile]?.v_min ?? 140,
        s_max: brightProfiles[brightProfile]?.s_max ?? 100,
        gray_min: brightProfiles[brightProfile]?.gray_min ?? 160,
        standing_threshold: standTh,
        fallen_threshold: fallTh,
      },
    },
  });

  const handleRunTest = async () => {
    setIsTesting(true);
    setStatusMessage({ text: "Применение параметров и тест распознавания...", type: "info" });
    try {
      await fetch(`/api/camera/${laneId}/calibration`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildCalibrationPayload()),
      });
      const res = await fetch(`/api/camera/${laneId}/test`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || data?.error || `HTTP ${res.status}`);
      setTestResult(data);
      if (data.success) {
        const count = data.standing_pins?.length ?? 0;
        const time = data.elapsed_ms ?? 0;
        setStatusMessage({
          text: `Распознано: ${count} стоящих кеглей за ${time} мс`,
          type: data.uncertain ? "info" : "success",
        });
      } else {
        setStatusMessage({ text: data.error || data.detail || "Ошибка распознавания", type: "error" });
      }
    } catch (err: any) {
      setStatusMessage({ text: err?.message || "Ошибка при выполнении теста", type: "error" });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = () => {
    setIsSaving(true);
    setStatusMessage({ text: "Сохранение калибровки...", type: "info" });
    fetch(`/api/camera/${laneId}/calibration`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildCalibrationPayload()),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStatusMessage({ text: "Калибровка успешно сохранена!", type: "success" });
          if (onSaved) onSaved();
          setTimeout(() => onClose(), 700);
        } else {
          setStatusMessage({ text: "Ошибка при сохранении", type: "error" });
        }
      })
      .catch(() => setStatusMessage({ text: "Ошибка сети при сохранении", type: "error" }))
      .finally(() => setIsSaving(false));
  };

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
    setPinPositions((prev) => ({
      ...prev,
      [draggingPin]: [Math.round(normX * natural.w), Math.round(normY * natural.h)],
    }));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (draggingPin) {
      setDraggingPin(null);
      try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
    }
  };

  const effectiveCameraUrl = cameraUrl || loadedUrl || `http://192.168.2.${150 + laneId}/axis-cgi/jpg/image.cgi`;

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-sm overflow-hidden"
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 12 }}
        className="bg-slate-900 border border-slate-800 text-white w-full max-w-[1440px] h-[95vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* 1. HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-10 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0">
              <MaterialIcon name="videocam" className="text-xl" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-black tracking-tight truncate">
                Калибровка камеры · Дорожка {String(laneId).padStart(2, "0")}
              </h2>
              <p className="text-[11px] text-slate-400 font-mono truncate">
                {natural.w}×{natural.h} px · {effectiveCameraUrl}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {statusMessage && (
              <div className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border max-w-md",
                statusMessage.type === "success" && "bg-emerald-500/15 border-emerald-500/30 text-emerald-300",
                statusMessage.type === "error" && "bg-rose-500/15 border-rose-500/30 text-rose-300",
                statusMessage.type === "info" && "bg-blue-500/15 border-blue-500/30 text-blue-300"
              )}>
                <MaterialIcon
                  name={statusMessage.type === "success" ? "check_circle" : statusMessage.type === "error" ? "error" : "info"}
                  className="text-sm shrink-0"
                />
                <span className="truncate">{statusMessage.text}</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => window.open(`/admin/camera-live?lane=${laneId}`, "_blank")}
              title="Открыть живой поток MJPEG для настройки фокуса и зума объектива"
              className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-bold flex items-center gap-1.5 border border-rose-500/30 whitespace-nowrap transition-colors"
            >
              <MaterialIcon name="live_tv" className="text-sm" /> Live-поток
            </button>
            <button
              type="button" onClick={onClose}
              className="size-9 rounded-xl hover:bg-slate-800 text-slate-400 flex items-center justify-center transition-colors"
              title="Закрыть"
            >
              <MaterialIcon name="close" className="text-lg" />
            </button>
          </div>
        </div>

        {/* 2. BODY */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* LEFT: Viewport */}
          <div className="flex-1 flex flex-col min-w-0 p-4 gap-3">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button" onClick={handleFetchSnapshot} disabled={isCapturing}
                className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 transition-colors"
              >
                <MaterialIcon name={isCapturing ? "sync" : "photo_camera"} className={cn("text-base", isCapturing && "animate-spin")} />
                {isCapturing ? "Захват..." : "Обновить кадр"}
              </button>
              <button
                type="button" onClick={handleAutoCalibrate} disabled={isAutoDetecting}
                className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 transition-colors"
              >
                <MaterialIcon name={isAutoDetecting ? "sync" : "auto_fix_high"} className={cn("text-base", isAutoDetecting && "animate-spin")} />
                {isAutoDetecting ? "Поиск..." : "Авто-поиск кеглей"}
              </button>
              <button
                type="button" onClick={handleResetToStandard}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <MaterialIcon name="restart_alt" className="text-base" /> Сброс пирамиды
              </button>

              <div className="flex items-center gap-1 px-1.5 py-1 rounded-xl bg-slate-800 border border-slate-700">
                <button type="button" onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
                  className="size-7 rounded-lg hover:bg-slate-700 text-slate-300 flex items-center justify-center" title="Уменьшить">
                  <MaterialIcon name="remove" className="text-sm" />
                </button>
                <span className="text-[11px] font-mono font-bold text-slate-300 w-12 text-center">×{zoom.toFixed(2)}</span>
                <button type="button" onClick={() => setZoom((z) => Math.min(4, +(z + 0.25).toFixed(2)))}
                  className="size-7 rounded-lg hover:bg-slate-700 text-slate-300 flex items-center justify-center" title="Увеличить">
                  <MaterialIcon name="add" className="text-sm" />
                </button>
                {zoom > 1 && (
                  <button type="button" onClick={() => setZoom(1)}
                    className="px-2 h-7 rounded-lg hover:bg-slate-700 text-slate-400 text-[10px] font-bold">
                    100%
                  </button>
                )}
              </div>

              <button
                type="button" onClick={handleRunTest} disabled={isTesting}
                className="ml-auto px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 transition-colors"
              >
                <MaterialIcon name={isTesting ? "sync" : "play_arrow"} className={cn("text-base", isTesting && "animate-spin")} />
                {isTesting ? "Тест..." : "Тест детекции"}
              </button>
            </div>

            {/* Frame wrapper: вписывается целиком, без обрезания снизу */}
            <div className="flex-1 min-h-0 flex items-center justify-center overflow-auto rounded-xl border border-slate-700/80 bg-slate-950/60 p-2">
              <div
                className="relative rounded-lg overflow-auto shadow-2xl select-none max-w-full max-h-full"
                style={{ touchAction: "none", aspectRatio: `${natural.w} / ${natural.h}`, maxHeight: "100%" }}
              >
                <div
                  ref={containerRef}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  className="relative"
                  style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}
                >
                  {snapshotImage ? (
                    <img
                      decoding="async" src={snapshotImage} alt="Lane snapshot"
                      className="w-full h-full object-fill pointer-events-none block"
                      onLoad={(e) => {
                        const img = (e.currentTarget ?? (e.target as HTMLElement | null));
                        if (img.naturalWidth && img.naturalHeight) setNatural({ w: img.naturalWidth, h: img.naturalHeight });
                      }}
                    />
                  ) : (
                    <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center text-slate-500 gap-2">
                      <MaterialIcon name="videocam_off" className="text-4xl" />
                      <p className="text-sm font-bold">{isLoading ? "Загрузка кадра..." : "Кадр не загружен"}</p>
                      <p className="text-xs">Нажмите «Обновить кадр» в верхней панели</p>
                    </div>
                  )}

                  {warningMsg && (
                    <div className="absolute top-2 left-2 right-2 px-3 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-200 text-xs font-bold flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 min-w-0">
                        <MaterialIcon name="warning" className="text-sm shrink-0" />
                        <span className="truncate">{warningMsg}</span>
                      </span>
                      <button type="button" onClick={handleFetchSnapshot}
                        className="px-2 py-1 rounded-lg bg-amber-500/30 hover:bg-amber-500/40 whitespace-nowrap">
                        Повторить
                      </button>
                    </div>
                  )}

                  {/* Pin markers */}
                  {Object.entries(pinPositions).map(([pinIdStr, coords]) => {
                    const isSelected = selectedPin === pinIdStr;
                    const isDragging = draggingPin === pinIdStr;
                    const pinNum = parseInt(pinIdStr);
                    const pinStatus = testResult?.statuses?.[pinNum];
                    const ratio = testResult?.ratios?.[pinNum];
                    const leftPct = (coords[0] / natural.w) * 100;
                    const topPct = (coords[1] / natural.h) * 100;
                    const radX = (pinRadius / natural.w) * 100;
                    const radY = ((pinShape === "ellipse" ? pinRadiusY : pinRadius) / natural.h) * 100;
                    let borderColor = "border-blue-400";
                    let bgColor = "bg-blue-500/20";
                    let textColor = "text-blue-200";
                    if (pinStatus === "standing") {
                      borderColor = "border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.6)]";
                      bgColor = "bg-emerald-500/30"; textColor = "text-emerald-200";
                    } else if (pinStatus === "fallen") {
                      borderColor = "border-rose-400"; bgColor = "bg-rose-500/20"; textColor = "text-rose-200";
                    } else if (pinStatus === "uncertain") {
                      borderColor = "border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.6)]";
                      bgColor = "bg-amber-500/30"; textColor = "text-amber-200";
                    }
                    if (isSelected) borderColor = "border-yellow-300 ring-2 ring-yellow-400/70 shadow-[0_0_15px_rgba(253,224,71,0.7)]";
                    return (
                      <div
                        key={pinIdStr}
                        onPointerDown={(e) => handlePointerDown(pinIdStr, e)}
                        onClick={() => setSelectedPin(pinIdStr)}
                        className={cn(
                          "absolute rounded-full border-2 cursor-grab active:cursor-grabbing flex items-center justify-center transition-transform transform -translate-x-1/2 -translate-y-1/2",
                          borderColor, bgColor,
                          isDragging && "scale-110 z-30",
                          isSelected ? "z-20" : "z-10"
                        )}
                        style={{ left: `${leftPct}%`, top: `${topPct}%`, width: `${radX * 2}%`, height: `${radY * 2}%` }}
                        title={`Кегля #${pinIdStr}: [${coords[0]}, ${coords[1]}]`}
                      >
                        <div className={cn(
                          "absolute -top-6 px-1.5 py-0.5 rounded text-[10px] font-black pointer-events-none shadow-md whitespace-nowrap flex items-center gap-1",
                          isSelected ? "bg-yellow-400 text-slate-950" : "bg-slate-900/90 text-white border border-slate-700",
                          textColor
                        )}>
                          <span>#{pinIdStr}</span>
                          {ratio !== undefined && (
                            <span className="opacity-80">{Math.round(ratio * 100)}%</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 shrink-0 px-1">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-emerald-400" /> Стоит</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-rose-400" /> Сбита</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-amber-400" /> Сомнение</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-yellow-300" /> Выбрана (#{selectedPin})</span>
              <span className="ml-auto text-slate-500">Перетаскивайте мышью или двигайте стрелками (Shift = 5 px)</span>
            </div>
          </div>

          {/* RIGHT: 3-tab inspector */}
          <div className="w-[340px] shrink-0 border-l border-slate-800 flex flex-col min-h-0">
            <div className="grid grid-cols-3 gap-1 p-2 bg-slate-950/50 border-b border-slate-800 shrink-0">
              {[
                { id: "pins", icon: "gps_fixed", label: "Метки" },
                { id: "thresholds", icon: "tune", label: "Пороги" },
                { id: "refs", icon: "photo_library", label: "Эталоны" },
              ].map((t) => (
                <button
                  key={t.id} type="button"
                  onClick={() => setSideTab(t.id as any)}
                  className={cn(
                    "py-2 px-2 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap",
                    sideTab === t.id ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
                  )}
                >
                  <MaterialIcon name={t.icon} className="text-sm" /> {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* TAB 1: PINS */}
              {sideTab === "pins" && (
                <>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">1. Выберите кеглю</h4>
                      <span className="text-[10px] font-bold text-yellow-400">Активна: #{selectedPin}</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                        const idStr = String(num);
                        const isSelected = selectedPin === idStr;
                        const st = testResult?.statuses?.[num];
                        return (
                          <button
                            key={num} type="button"
                            onClick={() => setSelectedPin(idStr)}
                            className={cn(
                              "py-2 rounded-xl text-xs font-black transition-all border",
                              isSelected ? "bg-yellow-400 text-slate-950 border-yellow-300 shadow-md scale-[1.03]"
                              : st === "standing" ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25"
                              : st === "fallen" ? "bg-rose-500/15 text-rose-300 border-rose-500/30 hover:bg-rose-500/25"
                              : st === "uncertain" ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                              : "bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700"
                            )}
                          >
                            #{num}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">2. Координаты #{selectedPin}</h4>
                      <span className="text-[10px] font-mono text-slate-400">
                        [{pinPositions[selectedPin]?.[0] ?? 0}, {pinPositions[selectedPin]?.[1] ?? 0}]
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 w-32 mx-auto mb-3">
                      <div />
                      <button type="button" onClick={() => nudgePin(0, -1)} title="Вверх (-1px)"
                        className="h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white flex items-center justify-center">
                        <MaterialIcon name="arrow_upward" className="text-sm" />
                      </button>
                      <div />
                      <button type="button" onClick={() => nudgePin(-1, 0)} title="Влево (-1px)"
                        className="h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white flex items-center justify-center">
                        <MaterialIcon name="arrow_back" className="text-sm" />
                      </button>
                      <button type="button" onClick={() => nudgePin(0, 1)} title="Вниз (+1px)"
                        className="h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white flex items-center justify-center">
                        <MaterialIcon name="arrow_downward" className="text-sm" />
                      </button>
                      <button type="button" onClick={() => nudgePin(1, 0)} title="Вправо (+1px)"
                        className="h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white flex items-center justify-center">
                        <MaterialIcon name="arrow_forward" className="text-sm" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase">X (0..{natural.w})</label>
                        <input
                          type="number" min={0} max={natural.w}
                          value={pinPositions[selectedPin]?.[0] ?? 640}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setPinPositions((prev) => ({ ...prev, [selectedPin]: [val, prev[selectedPin]?.[1] ?? 500] }));
                          }}
                          className="w-full mt-0.5 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono font-bold text-white outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Y (0..{natural.h})</label>
                        <input
                          type="number" min={0} max={natural.h}
                          value={pinPositions[selectedPin]?.[1] ?? 500}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setPinPositions((prev) => ({ ...prev, [selectedPin]: [prev[selectedPin]?.[0] ?? 640, val] }));
                          }}
                          className="w-full mt-0.5 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono font-bold text-white outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">3. Форма ROI</h4>
                      <span className="text-[10px] font-mono text-slate-400">
                        {pinShape === "ellipse" ? `${pinRadius}×${pinRadiusY}` : `${pinRadius}`} px
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 mb-3">
                      <button type="button" onClick={() => setPinShape("circle")}
                        className={cn("py-2 rounded-xl text-xs font-bold border transition-all",
                          pinShape === "circle" ? "bg-blue-600 text-white border-blue-500" : "bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500")}>
                        ⭕ Круг
                      </button>
                      <button type="button" onClick={() => setPinShape("ellipse")}
                        className={cn("py-2 rounded-xl text-xs font-bold border transition-all",
                          pinShape === "ellipse" ? "bg-blue-600 text-white border-blue-500" : "bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500")}>
                        ⬭ Овал
                      </button>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                          <span>{pinShape === "ellipse" ? "Ширина (Радиус X)" : "Радиус круга"}</span>
                          <span className="font-mono">{pinRadius} px</span>
                        </div>
                        <input type="range" min={5} max={100} step={1} value={pinRadius}
                          onChange={(e) => setPinRadius(parseInt(e.target.value) || 25)}
                          className="w-full accent-blue-500 cursor-pointer" />
                      </div>
                      {pinShape === "ellipse" && (
                        <div>
                          <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                            <span>Высота (Радиус Y)</span>
                            <span className="font-mono">{pinRadiusY} px</span>
                          </div>
                          <input type="range" min={5} max={150} step={1} value={pinRadiusY}
                            onChange={(e) => setPinRadiusY(parseInt(e.target.value) || 25)}
                            className="w-full accent-blue-500 cursor-pointer" />
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* TAB 2: THRESHOLDS */}
              {sideTab === "thresholds" && (
                <>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-300 mb-3">Пороги заполнения</h4>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-[11px] font-bold mb-1">
                          <span className="text-emerald-300">Порог «Кегля стоит»</span>
                          <span className="font-mono text-slate-300">{Math.round(standTh * 100)}%</span>
                        </div>
                        <input type="range" min={0.35} max={0.9} step={0.01} value={standTh}
                          onChange={(e) => setStandTh(Number(e.target.value))}
                          className="w-full accent-emerald-500 cursor-pointer" />
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] font-bold mb-1">
                          <span className="text-rose-300">Порог «Кегля сбита»</span>
                          <span className="font-mono text-slate-300">{Math.round(fallTh * 100)}%</span>
                        </div>
                        <input type="range" min={0.02} max={0.45} step={0.01} value={fallTh}
                          onChange={(e) => setFallTh(Number(e.target.value))}
                          className="w-full accent-rose-500 cursor-pointer" />
                      </div>
                      <p className="text-[10px] text-slate-500 leading-snug">
                        Значения между порогами — «неуверенные». Для дальних кеглей (#7, #4) порог автоматически смягчается на 10–16%.
                      </p>
                      <label className="flex items-center justify-between gap-2 py-2 border-t border-slate-800 cursor-pointer">
                        <span className="text-xs font-bold text-slate-300">Пропускать проверку геометрии</span>
                        <input type="checkbox" checked={skipGeo}
                          onChange={(e) => setSkipGeo(e.target.checked)}
                          className="size-4 accent-blue-500" />
                      </label>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-300 mb-2">Профиль освещения</h4>
                    <div className="grid grid-cols-2 gap-1.5 mb-3">
                      {[
                        { id: "day", label: "☀️ Обычный свет" },
                        { id: "uv", label: "🌌 UV / Космик" },
                      ].map((prof) => (
                        <button
                          key={prof.id} type="button"
                          onClick={() => {
                            const p = prof.id as "day" | "uv";
                            setBrightProfile(p);
                            const pp = brightProfiles[p] || {};
                            setStandTh(Number(pp.standing_threshold ?? (p === "uv" ? 0.45 : 0.6)));
                            setFallTh(Number(pp.fallen_threshold ?? (p === "uv" ? 0.15 : 0.2)));
                          }}
                          className={cn("py-2 px-3 rounded-xl text-xs font-bold border transition-all",
                            brightProfile === prof.id
                              ? "bg-amber-500 text-slate-950 border-amber-400 font-black"
                              : "bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500")}
                        >
                          {prof.label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {([["v_min", "V min"], ["s_max", "S max"], ["gray_min", "Gray min"]] as const).map(([k, label]) => (
                        <div key={k}>
                          <label className="text-[9px] font-bold text-slate-500 uppercase">{label}</label>
                          <input
                            type="number" min={0} max={255}
                            value={Number(brightProfiles[brightProfile]?.[k] ?? 0)}
                            onChange={(e) => {
                              const v = parseInt(e.target.value) || 0;
                              setBrightProfiles((prev: any) => ({
                                ...prev,
                                [brightProfile]: { ...(prev[brightProfile] || {}), [k]: v },
                              }));
                            }}
                            className="w-full mt-0.5 px-2 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono font-bold text-white outline-none focus:border-blue-500"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* TAB 3: REFS */}
              {sideTab === "refs" && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-300 mb-1">Эталонные кадры</h4>
                    <p className="text-[10px] text-slate-500 leading-snug">
                      Эталоны помогают детектору точнее отличать стоящие кегли от пустого пин-дека при сложном освещении или бликах.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        Пустой пин-дек (0 кеглей)
                        {refStatus.empty?.exists && <span className="text-emerald-400 text-[10px]">✓ Записан</span>}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Снимок, когда все кегли убраны</p>
                    </div>
                    <button type="button" onClick={() => saveRef("empty")} disabled={!!savingRef}
                      className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold whitespace-nowrap disabled:opacity-50">
                      {savingRef === "empty" ? "..." : "📷 Снять"}
                    </button>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        Полный комплект (10 кеглей)
                        {refStatus.full?.exists && <span className="text-emerald-400 text-[10px]">✓ Записан</span>}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Снимок при всех 10 стоящих кеглях</p>
                    </div>
                    <button type="button" onClick={() => saveRef("full")} disabled={!!savingRef}
                      className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold whitespace-nowrap disabled:opacity-50">
                      {savingRef === "full" ? "..." : "📷 Снять"}
                    </button>
                  </div>
                </div>
              )}

              {/* Test result card */}
              {testResult && (
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <h5 className="text-[11px] font-black uppercase text-slate-300">
                      Результат теста ({testResult.elapsed_ms || 0} мс)
                    </h5>
                    <span className={cn("text-[10px] font-black uppercase px-2 py-0.5 rounded-md",
                      testResult.uncertain ? "bg-amber-500/20 text-amber-300" : "bg-emerald-500/20 text-emerald-300")}>
                      {testResult.uncertain ? "Есть сомнения" : "Чётко"}
                    </span>
                  </div>
                  <div className="text-[11px] space-y-1">
                    <p className="text-emerald-300">
                      <span className="font-bold">Стоят ({testResult.standing_pins?.length || 0}):</span>{" "}
                      {testResult.standing_pins?.length ? testResult.standing_pins.join(", ") : "0 (Страйк)"}
                    </p>
                    <p className="text-rose-300">
                      <span className="font-bold">Сбиты ({testResult.fallen_pins?.length || 0}):</span>{" "}
                      {testResult.fallen_pins?.length ? testResult.fallen_pins.join(", ") : "—"}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-slate-800 space-y-2 shrink-0">
              <button
                type="button" onClick={handleSave} disabled={isSaving}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50 transition-colors shadow-lg shadow-blue-600/20"
              >
                <MaterialIcon name={isSaving ? "sync" : "save"} className={cn("text-base", isSaving && "animate-spin")} />
                {isSaving ? "Сохранение..." : "Сохранить калибровку"}
              </button>
              <button
                type="button" onClick={onClose}
                className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
