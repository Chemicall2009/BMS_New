import React, { useState, useEffect } from "react";

export function MobileCalibrationModal({ laneId, onClose, onSaved }: { laneId: number; onClose: () => void; onSaved?: () => void }) {
  const [snapUrl, setSnapUrl] = useState<string>("");
  const [pins, setPins] = useState<Record<number, [number, number]>>({});
  const [selectedPin, setSelectedPin] = useState<number>(1);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [touchStartDist, setTouchStartDist] = useState(0);

  useEffect(() => {
    fetch(`/api/camera/${laneId}/snapshot?t=${Date.now()}`)
      .then(r => r.blob())
      .then(b => setSnapUrl(URL.createObjectURL(b)))
      .catch(() => {});
    fetch(`/api/camera/${laneId}/calibration`)
      .then(r => r.json())
      .then(d => { if (d.pin_positions) setPins(d.pin_positions); })
      .catch(() => {});
  }, [laneId]);

  // Pinch-to-zoom
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      setTouchStartDist(Math.sqrt(dx*dx + dy*dy));
    } else if (e.touches.length === 1) {
      setDragging(true);
      setDragStart({ x: e.touches[0].clientX - pan.x, y: e.touches[0].clientY - pan.y });
    }
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && touchStartDist > 0) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.sqrt(dx*dx + dy*dy);
      setZoom(z => Math.max(1, Math.min(5, z * (dist / touchStartDist))));
      setTouchStartDist(dist);
    } else if (dragging && e.touches.length === 1) {
      e.preventDefault();
      setPan({ x: e.touches[0].clientX - dragStart.x, y: e.touches[0].clientY - dragStart.y });
    }
  };
  const handleTouchEnd = () => { setDragging(false); setTouchStartDist(0); };

  const handleTap = (e: React.MouseEvent) => {
    if (dragging) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    if (x >= 0 && x <= 100 && y >= 0 && y <= 100) {
      setPins({ ...pins, [selectedPin]: [x, y] });
    }
  };

  const nudge = (dx: number, dy: number) => {
    if (!pins[selectedPin]) return;
    const [x, y] = pins[selectedPin];
    setPins({ ...pins, [selectedPin]: [x + dx, y + dy] });
  };

  const save = async () => {
    setSaving(true);
    try {
      await fetch(`/api/camera/${laneId}/calibration`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin_positions: pins, pin_shape: "circle", pin_radius_px: 25 })
      });
      onSaved?.();
      onClose();
    } catch (err) {
      alert("Ошибка сохранения");
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-[250] bg-slate-950 flex flex-col text-white touch-none">
      <div className="flex items-center justify-between p-3 bg-slate-900 border-b border-slate-800 shrink-0">
        <div>
          <h2 className="font-black uppercase tracking-widest text-xs text-slate-100">Калибровка кеглей</h2>
          <p className="text-[10px] text-slate-500 font-bold">Дорожка {laneId}</p>
        </div>
        <button onClick={onClose} className="p-2 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700">
          <span className="material-symbols-outlined text-xl">close</span>
        </button>
      </div>

      <div className="flex gap-1.5 overflow-x-auto p-2 bg-slate-900 border-b border-slate-800 shrink-0">
        {[1,2,3,4,5,6,7,8,9,10].map(p => (
          <button key={p} onClick={() => setSelectedPin(p)}
            className={`shrink-0 size-10 rounded-xl font-black flex items-center justify-center transition-all ${
              selectedPin === p ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 scale-110' : 'bg-slate-800 text-slate-400'
            }`}>{p}</button>
        ))}
      </div>

      <div className="flex-1 relative overflow-hidden bg-black touch-none"
        onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}
        onMouseDown={e => { setDragging(true); setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y }); }}
        onMouseMove={e => { if (dragging) setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y }); }}
        onMouseUp={() => setDragging(false)} onMouseLeave={() => setDragging(false)}
        onClick={handleTap}>
        {!snapUrl ? (
          <div className="absolute inset-0 flex items-center justify-center text-slate-500">
            <span className="material-symbols-outlined animate-spin text-4xl">sync</span>
          </div>
        ) : (
          <div style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: '0 0', transition: dragging ? 'none' : 'transform 0.1s' }}
            className="absolute inset-0">
            <div className="relative w-full h-full">
              <img src={snapUrl} className="w-full h-full object-contain pointer-events-none" alt="Camera" />
              {Object.entries(pins).map(([id, [x, y]]) => {
                const isSel = Number(id) === selectedPin;
                return (
                  <div key={id}
                    className={`absolute size-7 -ml-3.5 -mt-3.5 rounded-full border-2 flex items-center justify-center text-[10px] font-black ${
                      isSel ? 'border-red-500 bg-red-500/60 scale-125 z-10' : 'border-white/60 bg-black/60'
                    }`}
                    style={{ left: `${x}%`, top: `${y}%` }}>{id}</div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="p-2 bg-slate-900 border-t border-slate-800 flex justify-between items-center gap-2 shrink-0">
        <div className="flex flex-col gap-1">
          <button onClick={() => setZoom(z => Math.min(5, z + 0.5))} className="size-9 rounded-lg bg-slate-800 flex items-center justify-center">
            <span className="material-symbols-outlined text-[16px]">zoom_in</span>
          </button>
          <button onClick={() => setZoom(z => Math.max(1, z - 0.5))} className="size-9 rounded-lg bg-slate-800 flex items-center justify-center">
            <span className="material-symbols-outlined text-[16px]">zoom_out</span>
          </button>
        </div>
        <div className="grid grid-cols-3 gap-0.5 w-28">
          <div />
          <button onClick={() => nudge(0, -0.5)} className="size-8 rounded bg-slate-800 flex items-center justify-center">
            <span className="material-symbols-outlined text-[14px]">arrow_upward</span>
          </button>
          <div />
          <button onClick={() => nudge(-0.5, 0)} className="size-8 rounded bg-slate-800 flex items-center justify-center">
            <span className="material-symbols-outlined text-[14px]">arrow_back</span>
          </button>
          <button onClick={() => { setPan({x:0,y:0}); setZoom(1); }} className="size-8 rounded bg-slate-800 flex items-center justify-center text-[8px] font-black">
            RST
          </button>
          <button onClick={() => nudge(0.5, 0)} className="size-8 rounded bg-slate-800 flex items-center justify-center">
            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
          </button>
          <div />
          <button onClick={() => nudge(0, 0.5)} className="size-8 rounded bg-slate-800 flex items-center justify-center">
            <span className="material-symbols-outlined text-[14px]">arrow_downward</span>
          </button>
          <div />
        </div>
        <button onClick={save} disabled={saving}
          className="h-10 px-4 rounded-lg bg-blue-600 text-white font-black uppercase tracking-wider text-[10px] disabled:opacity-50">
          {saving ? "..." : "СОХР."}
        </button>
      </div>
    </div>
  );
}
