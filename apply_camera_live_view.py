#!/usr/bin/env python3
"""BoWSys v5.5.2 — Live view камеры (MJPEG) для настройки зума/оптики."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t): (ROOT / rel).write_text(t, encoding="utf-8")
def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


# ═══════════════════════════════════════════════════════════════════════
# 1. fastapi_app.py — MJPEG stream endpoint
# ═══════════════════════════════════════════════════════════════════════
def patch_stream_endpoint(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if "/stream" in text and "_mjpeg_generator" in text:
        return _skip("MJPEG stream endpoint already present")

    anchor = '    @app.get("/api/version")\n'
    if anchor not in text:
        anchor = '    @app.get("/api/health")\n'
    if anchor not in text:
        return _fail("no /api/version or /api/health anchor")

    block = '''
    # ═══════ BoWSys 5.5.2: Camera MJPEG live stream ═══════
    _camera_stream_last_frame = {}
    _camera_stream_locks = {}

    async def _mjpeg_generator(lane_id: int, fps: int, quality: int):
        """MJPEG generator: single-flight fetch + last-frame fallback."""
        try:
            import cv2 as _cv
        except ImportError:
            logger.error("[STREAM] cv2 not installed")
            return
        interval = 1.0 / max(1, min(30, fps))
        q = max(30, min(95, quality))
        lock = _camera_stream_locks.setdefault(lane_id, asyncio.Lock())
        while True:
            try:
                # Пропускаем fetch, если кто-то другой уже тянет кадр с этой камеры
                if lock.locked():
                    payload = _camera_stream_last_frame.get(lane_id)
                    if payload:
                        yield (b"--frame\\r\\nContent-Type: image/jpeg\\r\\n\\r\\n" + payload + b"\\r\\n")
                    await asyncio.sleep(interval)
                    continue
                async with lock:
                    try:
                        frame = await asyncio.wait_for(
                            camera_client.get_snapshot_image(lane_id),
                            timeout=2.0,
                        )
                        if frame is not None:
                            ok, buf = _cv.imencode(".jpg", frame, [_cv.IMWRITE_JPEG_QUALITY, q])
                            if ok:
                                _camera_stream_last_frame[lane_id] = buf.tobytes()
                    except asyncio.TimeoutError:
                        logger.debug("[STREAM] lane %d fetch timeout", lane_id)
                    except Exception as e:
                        logger.debug("[STREAM] lane %d fetch err: %s", lane_id, e)
                payload = _camera_stream_last_frame.get(lane_id)
                if payload:
                    yield (b"--frame\\r\\nContent-Type: image/jpeg\\r\\n\\r\\n" + payload + b"\\r\\n")
                await asyncio.sleep(interval)
            except asyncio.CancelledError:
                logger.info("[STREAM] lane %d client disconnected", lane_id)
                break
            except Exception as e:
                logger.warning("[STREAM] lane %d err: %s", lane_id, e)
                await asyncio.sleep(interval)

    @app.get("/api/camera/{lane_id}/stream")
    async def camera_stream(lane_id: int, fps: int = 10, q: int = 75):
        """MJPEG live stream (для настройки оптики/зума камеры)."""
        from fastapi.responses import StreamingResponse
        return StreamingResponse(
            _mjpeg_generator(lane_id, fps, q),
            media_type="multipart/x-mixed-replace; boundary=frame",
            headers={"Cache-Control": "no-store, no-cache, must-revalidate"},
        )

'''
    text = text.replace(anchor, block + anchor, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("fastapi: +/api/camera/{lane}/stream (MJPEG)", dry)


# ═══════════════════════════════════════════════════════════════════════
# 2. CameraLiveView.tsx — new page
# ═══════════════════════════════════════════════════════════════════════
CAMERA_LIVE_TSX = r'''import React, { useEffect, useRef, useState } from "react";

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
'''

def create_camera_live_tsx(dry):
    rel = "src/modules/Equipment/CameraLiveView.tsx"
    if (ROOT / rel).is_file():
        return _skip(f"{rel} exists")
    if not dry: _w(rel, CAMERA_LIVE_TSX)
    return _ok("+src/modules/Equipment/CameraLiveView.tsx", dry)


# ═══════════════════════════════════════════════════════════════════════
# 3. App.tsx — route
# ═══════════════════════════════════════════════════════════════════════
def patch_app_tsx(dry):
    rel = "src/App.tsx"
    text = _r(rel)
    applied = 0

    if "CameraLiveView" in text:
        return _skip("App.tsx already has CameraLiveView")

    # 3.1 import
    imps = list(re.finditer(r'^import[^\n]*\n', text, re.MULTILINE))
    if not imps:
        return _fail("no imports")
    text = text[:imps[-1].end()] + 'import { CameraLiveView } from "./modules/Equipment/CameraLiveView";\n' + text[imps[-1].end():]
    print(f"  {'~' if dry else 'v'} App.tsx: +import CameraLiveView")
    applied += 1

    # 3.2 Tab type — добавить "camera-live"
    text = re.sub(
        r'type\s+Tab\s*=\s*"[^"]+"(?:\s*\|\s*"[^"]+")*',
        'type Tab = "admin" | "tv" | "server" | "equipment" | "fbox-debug" | "camera-live"',
        text, count=1
    )
    print(f"  {'~' if dry else 'v'} App.tsx: +Tab camera-live")
    applied += 1

    # 3.3 Route parse — вставить перед /server
    old_route = '  if (p.startsWith("/server")) return { tab: "server" };'
    if old_route in text:
        new_route = ('  if (p.startsWith("/admin/camera-live")) return { tab: "camera-live" };\n'
                     + old_route)
        text = text.replace(old_route, new_route, 1)
        print(f"  {'~' if dry else 'v'} App.tsx: +route /admin/camera-live")
        applied += 1
    else:
        print(f"  ! App.tsx: /server route anchor не найден (проверь вручную)")

    # 3.4 Render — вставить рядом с fbox-debug
    if 'activeTab === "fbox-debug"' in text:
        anchor = '''          {activeTab === "fbox-debug" && ('''
        new_render = '''          {activeTab === "camera-live" && (
            <motion.div key="camera-live" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <CameraLiveView />
            </motion.div>
          )}
          {activeTab === "fbox-debug" && ('''
        text = text.replace(anchor, new_render, 1)
        print(f"  {'~' if dry else 'v'} App.tsx: +render camera-live")
        applied += 1
    elif 'activeTab === "equipment"' in text:
        anchor = '''          {activeTab === "equipment" && ('''
        new_render = '''          {activeTab === "camera-live" && (
            <motion.div key="camera-live" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <CameraLiveView />
            </motion.div>
          )}
          {activeTab === "equipment" && ('''
        text = text.replace(anchor, new_render, 1)
        print(f"  {'~' if dry else 'v'} App.tsx: +render camera-live (перед equipment)")
        applied += 1
    else:
        print(f"  ! App.tsx: render anchor не найден")

    if not dry: _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 4. EquipmentPanel.tsx — кнопка в renderCameraCard
# ═══════════════════════════════════════════════════════════════════════
def patch_equipment_panel(dry):
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    text = _r(rel)
    if "camera-live" in text or "CameraLiveView" in text:
        return _skip("EquipmentPanel already has camera-live button")

    applied = 0

    # Попытка 1: найти кнопку "Калибровка" и вставить "Live" перед ней
    m = re.search(r'(<button[^>]*onClick\s*=\s*\{\s*\(\)\s*=>\s*setCalibCamera[^}]*\}[^>]*>[\s\S]{0,200}?Калибровка)', text)
    if m:
        insert_pos = m.start()
        btn = (
            '<button onClick={() => window.open(`/admin/camera-live?lane=${cam.laneId || cam.lane_id || 1}`, "_blank")}\n'
            '                    title="Live view — для настройки оптики/зума"\n'
            '                    className="px-2 py-1 rounded text-[10px] font-bold bg-rose-100 text-rose-700 hover:bg-rose-200 flex items-center gap-1">\n'
            '              <MaterialIcon name="videocam" className="text-sm" /> Live\n'
            '            </button>\n'
            '            '
        )
        text = text[:insert_pos] + btn + text[insert_pos:]
        print(f"  {'~' if dry else 'v'} EquipmentPanel: +Live кнопка (перед Калибровка)")
        applied += 1

    # Попытка 2: если не нашли — искать renderCameraCard и вставить в шапку
    if applied == 0:
        m2 = re.search(r'(const\s+renderCameraCard\s*=\s*\([^)]*\)\s*=>\s*\()', text)
        if m2:
            # Найдём {renderStatusBadge(cam.status)} или похожий паттерн
            end_of_header = text.find('{renderStatusBadge(cam.status)}', m2.end())
            if end_of_header != -1:
                # Ищем закрывающий </div> после badge
                insert_pos = text.find('</div>', end_of_header) + len('</div>')
                btn = (
                    '\n        <button onClick={() => window.open(`/admin/camera-live?lane=${cam.laneId || cam.lane_id || 1}`, "_blank")}\n'
                    '                title="Live view"\n'
                    '                className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors">\n'
                    '          <MaterialIcon name="videocam" className="text-[18px]" />\n'
                    '        </button>'
                )
                text = text[:insert_pos] + btn + text[insert_pos:]
                print(f"  {'~' if dry else 'v'} EquipmentPanel: +Live кнопка (после badge в renderCameraCard)")
                applied += 1
            else:
                print(f"  ! renderCameraCard найден, но нет renderStatusBadge(cam.status)")

    # Попытка 3: fallback — глобальная кнопка в шапке equipment
    if applied == 0:
        # Найдём любую кнопку с иконкой "videocam" или любую кнопку в шапке
        print(f"  ! не удалось найти anchor для кнопки в renderCameraCard")

    if applied == 0:
        return _skip("EquipmentPanel: нет подходящего anchor")
    if not dry: _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 5. CameraCalibrationModal.tsx — кнопка в header
# ═══════════════════════════════════════════════════════════════════════
def patch_calibration_modal(dry):
    rel = "src/modules/Equipment/CameraCalibrationModal.tsx"
    if not (ROOT / rel).is_file():
        return _skip(f"{rel} not found")
    text = _r(rel)
    if "camera-live" in text:
        return _skip("CalibrationModal already has camera-live button")

    applied = 0

    # Попытка 1: найти кнопку закрытия (MaterialIcon name="close")
    m = re.search(r'<button[^>]*onClick\s*=\s*\{[^}]*onClose[^}]*\}[\s\S]{0,100}?<\/button>', text)
    if m:
        # вставим ПЕРЕД close
        insert_pos = m.start()
        # попытаемся определить laneId переменную
        btn = (
            '{(() => {\n'
            '              const _lane = (typeof laneId !== "undefined" ? laneId : (props as any)?.laneId) || 1;\n'
            '              return (\n'
            '                <button onClick={() => window.open(`/admin/camera-live?lane=${_lane}`, "_blank")}\n'
            '                        className="px-3 py-1.5 rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-200 text-xs font-bold flex items-center gap-1 mr-2"\n'
            '                        title="Live view — настройка оптики/зума">\n'
            '                  <span className="material-symbols-outlined text-sm">videocam</span> Live\n'
            '                </button>\n'
            '              );\n'
            '            })()}\n'
            '            '
        )
        text = text[:insert_pos] + btn + text[insert_pos:]
        print(f"  {'~' if dry else 'v'} CalibrationModal: +Live кнопка (перед close)")
        applied += 1

    if applied == 0:
        return _skip("CalibrationModal: anchor для close не найден")
    if not dry: _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 6. versions → 5.5.2
# ═══════════════════════════════════════════════════════════════════════
def patch_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.5.2"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.5.2"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.5.2'),
    ]:
        if not (ROOT / rel).is_file(): continue
        t = _r(rel)
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry: _backup(rel); _w(rel, new)
            print(f"  {'~' if dry else 'v'} {rel} → 5.5.2")
            applied += 1
    return (1 if applied else 0), 0, 0


def cmd_apply(dry):
    print("BoWSys v5.5.2 — Live view камеры (MJPEG)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("fastapi: /stream endpoint",             patch_stream_endpoint),
        ("CameraLiveView.tsx (new)",              create_camera_live_tsx),
        ("App.tsx: route",                        patch_app_tsx),
        ("EquipmentPanel: кнопка Live",           patch_equipment_panel),
        ("CameraCalibrationModal: кнопка Live",   patch_calibration_modal),
        ("versions → 5.5.2",                      patch_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        import subprocess
        r = subprocess.run([sys.executable, "-c",
                            "import ast; ast.parse(open('server/api/fastapi_app.py').read())"],
                           cwd=str(ROOT), capture_output=True, text=True)
        print(f"  {'v' if r.returncode == 0 else 'x'} fastapi_app.py: syntax")
        if r.returncode != 0: print(f"    {r.stderr[:300]}")
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  Сбросить SW в браузере (DevTools → Unregister + Clear site data)")
        print("  Открыть: /admin/camera-live?lane=1")
    return 1 if te else 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
