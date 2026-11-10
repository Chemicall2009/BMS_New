import React, { useEffect, useRef, useState } from "react";

const MaterialIcon = ({ name, className }: { name: string; className?: string }) => (
  <span className={`material-symbols-outlined ${className || ""}`}>{name}</span>
);

export function CameraLiveView() {
  const [laneId, setLaneId] = useState<number>(() => {
    try {
      const n = Number(new URLSearchParams(location.search).get("lane") || "1");
      return (n >= 1 && n <= 8) ? n : 1;
    } catch { return 1; }
  });
  const [fps, setFps] = useState<number>(10);
  const [quality, setQuality] = useState<number>(75);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showCrosshair, setShowCrosshair] = useState<boolean>(true);
  const [showPins, setShowPins] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(100);
  const [streamKey, setStreamKey] = useState<number>(Date.now());
  const [calib, setCalib] = useState<any>(null);
  const [streamOk, setStreamOk] = useState<boolean>(true);
  const [lastFrameAt, setLastFrameAt] = useState<number>(0);
  const [fpsActual, setFpsActual] = useState<number>(0);
  const imgRef = useRef<HTMLImageElement>(null);
  const [containerSize, setContainerSize] = useState<{w: number, h: number}>({w: 1280, h: 720});

  // Загрузка калибровки для pin overlay
  useEffect(() => {
    fetch(`/api/camera/${laneId}/calibration?t=${Date.now()}`)
      .then(r => r.ok ? r.json() : null)
      .then(setCalib)
      .catch(() => setCalib(null));
  }, [laneId]);

  // ESC не закрывает — это отдельная страница
  // (пользователь просто закрывает вкладку)

  // FPS-счётчик (по факту)
  useEffect(() => {
    if (!lastFrameAt) return;
    const now = Date.now();
    const dt = (now - lastFrameAt) / 1000;
    if (dt > 0.05 && dt < 3) {
      const measured = 1 / dt;
      setFpsActual(Math.round(measured * 10) / 10);
    }
  }, [lastFrameAt]);

  const handleImgLoad = () => {
    setStreamOk(true);
    setLastFrameAt(Date.now());
    if (imgRef.current) {
      setContainerSize({
        w: imgRef.current.naturalWidth || 1280,
        h: imgRef.current.naturalHeight || 720,
      });
    }
  };
  const handleImgError = () => setStreamOk(false);

  const streamUrl = `/api/camera/${laneId}/stream?fps=${fps}&q=${quality}&_=${streamKey}`;

  const width = calib?.width || calib?.frame_width || containerSize.w;
  const height = calib?.height || calib?.frame_height || containerSize.h;
  const pinPositions = calib?.pin_positions || {};
  const pinRadius = calib?.pin_radius_px || 25;
  const pinRadiusY = calib?.pin_radius_ry_px || pinRadius;
  const pinShape = calib?.pin_shape || "circle";

  const downloadSnapshot = async () => {
    try {
      const r = await fetch(`/api/camera/${laneId}/snapshot?t=${Date.now()}`);
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `camera-lane${laneId}-${Date.now()}.jpg`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) { alert("Snapshot failed: " + e); }
  };

  return (
    <div className="h-full w-full bg-slate-900 flex flex-col text-slate-100">
      {/* Header */}
      <header className="h-14 px-5 flex items-center justify-between bg-slate-800 border-b border-slate-700 shrink-0">
        <div className="flex items-center gap-3">
          <MaterialIcon name="videocam" className="text-rose-400 text-2xl" />
          <h1 className="text-lg font-black uppercase tracking-tight">Live View</h1>
          <select value={laneId} onChange={e => setLaneId(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-lg bg-slate-700 text-xs font-bold text-white">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
          </select>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase
                           ${streamOk ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"}`}>
            {streamOk ? `LIVE · ${fpsActual || fps} fps` : "OFFLINE"}
          </span>
          <span className="text-xs text-slate-400 font-mono">{width}×{height}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setStreamKey(Date.now())}
                  className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold flex items-center gap-1">
            <MaterialIcon name="refresh" className="text-sm" /> Перезапуск
          </button>
          <button onClick={downloadSnapshot}
                  className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold flex items-center gap-1">
            <MaterialIcon name="download" className="text-sm" /> Снимок
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Video area */}
        <div className="flex-1 bg-black flex items-center justify-center overflow-hidden relative">
          <div className="relative" style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: "center",
            transition: "transform 0.15s",
            maxWidth: "100%", maxHeight: "100%",
          }}>
            <img
              ref={imgRef}
              key={streamKey}
              src={streamUrl}
              onError={handleImgError}
              onLoad={handleImgLoad}
              alt={`Camera lane ${laneId}`}
              className="max-w-full max-h-full select-none"
              style={{ display: "block" }}
              draggable={false}
            />

            {showGrid && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none"
                   viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
                <line x1={width/3} y1={0} x2={width/3} y2={height}
                      stroke="rgba(0,255,0,0.5)" strokeWidth={3} strokeDasharray="15,8" />
                <line x1={2*width/3} y1={0} x2={2*width/3} y2={height}
                      stroke="rgba(0,255,0,0.5)" strokeWidth={3} strokeDasharray="15,8" />
                <line x1={0} y1={height/3} x2={width} y2={height/3}
                      stroke="rgba(0,255,0,0.5)" strokeWidth={3} strokeDasharray="15,8" />
                <line x1={0} y1={2*height/3} x2={width} y2={2*height/3}
                      stroke="rgba(0,255,0,0.5)" strokeWidth={3} strokeDasharray="15,8" />
              </svg>
            )}

            {showCrosshair && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none"
                   viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
                <line x1={width/2} y1={height/2-40} x2={width/2} y2={height/2+40}
                      stroke="rgba(255,0,0,0.8)" strokeWidth={3} />
                <line x1={width/2-40} y1={height/2} x2={width/2+40} y2={height/2}
                      stroke="rgba(255,0,0,0.8)" strokeWidth={3} />
                <circle cx={width/2} cy={height/2} r={6} fill="red" />
              </svg>
            )}

            {showPins && Object.keys(pinPositions).length > 0 && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none"
                   viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
                {Object.entries(pinPositions).map(([num, pos]: [string, any]) => {
                  const [x, y] = Array.isArray(pos) ? pos : [pos.x, pos.y];
                  return (
                    <g key={num}>
                      {pinShape === "ellipse" ? (
                        <ellipse cx={x} cy={y} rx={pinRadius} ry={pinRadiusY}
                                 fill="rgba(59,130,246,0.2)" stroke="rgba(59,130,246,1)" strokeWidth={3} />
                      ) : (
                        <circle cx={x} cy={y} r={pinRadius}
                                fill="rgba(59,130,246,0.2)" stroke="rgba(59,130,246,1)" strokeWidth={3} />
                      )}
                      <text x={x} y={y - pinRadiusY - 10} textAnchor="middle"
                            fill="rgba(59,130,246,1)" fontSize={Math.max(20, Math.round(pinRadius * 0.8))} fontWeight="bold">
                        {num}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>

          {!streamOk && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
              <div className="text-center text-white">
                <MaterialIcon name="videocam_off" className="text-6xl mb-3 text-rose-400" />
                <p className="text-lg font-bold mb-2">Камера недоступна</p>
                <p className="text-sm text-slate-300 mb-4">Проверь питание, сеть и URL камеры</p>
                <button onClick={() => setStreamKey(Date.now())}
                        className="px-4 py-2 rounded-lg bg-white text-slate-900 font-bold">
                  Повторить
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <aside className="w-72 border-l border-slate-700 bg-slate-800 overflow-y-auto p-4 space-y-4 shrink-0">
          <div>
            <h3 className="text-[10px] font-black uppercase text-slate-400 mb-2">Оверлеи</h3>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={showGrid} onChange={e => setShowGrid(e.target.checked)} />
                Сетка (правило третей)
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={showCrosshair} onChange={e => setShowCrosshair(e.target.checked)} />
                Центральный крест
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={showPins} onChange={e => setShowPins(e.target.checked)} />
                Мишени кегль
              </label>
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-black uppercase text-slate-400 mb-2">Поток</h3>
            <label className="text-xs flex items-center justify-between mb-1.5">
              <span>FPS</span>
              <select value={fps} onChange={e => setFps(Number(e.target.value))}
                      className="px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs text-white">
                <option value={2}>2</option>
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={20}>20</option>
              </select>
            </label>
            <label className="text-xs flex items-center justify-between mb-1.5">
              <span>Качество JPEG</span>
              <select value={quality} onChange={e => setQuality(Number(e.target.value))}
                      className="px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs text-white">
                <option value={50}>50</option>
                <option value={65}>65</option>
                <option value={75}>75</option>
                <option value={85}>85</option>
                <option value={95}>95</option>
              </select>
            </label>
            <button onClick={() => setStreamKey(Date.now())}
                    className="w-full mt-2 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold">
              Применить и перезапустить
            </button>
          </div>

          <div>
            <h3 className="text-[10px] font-black uppercase text-slate-400 mb-2">Зум (цифровой)</h3>
            <div className="flex items-center gap-2">
              <button onClick={() => setZoom(z => Math.max(50, z - 25))}
                      className="w-8 h-8 rounded bg-slate-700 hover:bg-slate-600 font-bold">−</button>
              <span className="flex-1 text-center text-sm font-mono">{zoom}%</span>
              <button onClick={() => setZoom(z => Math.min(400, z + 25))}
                      className="w-8 h-8 rounded bg-slate-700 hover:bg-slate-600 font-bold">+</button>
            </div>
            <button onClick={() => setZoom(100)}
                    className="w-full mt-1.5 py-1 rounded bg-slate-700 text-xs font-bold">
              Сброс
            </button>
            <p className="text-[10px] text-slate-400 mt-2">
              Для оптики используй <b>физический</b> зум объектива и фокус. Цифровой зум — только для визуальной проверки.
            </p>
          </div>

          <div>
            <h3 className="text-[10px] font-black uppercase text-slate-400 mb-2">Инфо</h3>
            <div className="text-xs space-y-1 text-slate-300 font-mono">
              <div>Разрешение: <b>{width}×{height}</b></div>
              <div>Кегли: <b>{Object.keys(pinPositions).length}/10</b></div>
              <div>Радиус: <b>{pinRadius}{pinShape === "ellipse" ? `×${pinRadiusY}` : ""}px</b></div>
              <div>Форма: <b>{pinShape}</b></div>
              <div>FPS: <b>{fpsActual || fps}</b> (target {fps})</div>
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-black uppercase text-slate-400 mb-2">Быстрые ссылки</h3>
            <a href={`/api/camera/${laneId}/snapshot?t=${Date.now()}`} target="_blank"
               className="block text-xs text-blue-400 hover:text-blue-300 mb-1">
              → Одиночный снимок
            </a>
            <a href={`/admin/fbox-debug?lane=${laneId}`} target="_blank"
               className="block text-xs text-blue-400 hover:text-blue-300 mb-1">
              → FBox Debug (дорожка {laneId})
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
