#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

EQ="src/modules/Equipment"
CC="$EQ/CameraCalibrationModal.tsx"
[[ -f "$CC" ]] || fail "CameraCalibrationModal.tsx not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/mobile-calib-$TS"
mkdir -p "$BACKUP/$EQ"
cp "$CC" "$BACKUP/$EQ/"
log "Backup → $BACKUP"

log "Creating MobileCalibrationModal.tsx..."
cat > "$EQ/MobileCalibrationModal.tsx" <<'TSX_EOF'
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

  // Загрузка снимка и текущих координат
  useEffect(() => {
    fetch(`/api/camera/${laneId}/snapshot?t=${Date.now()}`)
      .then(r => r.blob())
      .then(b => setSnapUrl(URL.createObjectURL(b)))
      .catch(() => {});
      
    fetch(`/api/camera/${laneId}/calibration`)
      .then(r => r.json())
      .then(d => {
        if (d.pin_positions) setPins(d.pin_positions);
      })
      .catch(() => {});
  }, [laneId]);

  // Обработка перетаскивания (зум/панорамирование)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setDragging(true);
      setDragStart({ x: e.touches[0].clientX - pan.x, y: e.touches[0].clientY - pan.y });
    }
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (dragging && e.touches.length === 1) {
      e.preventDefault();
      setPan({ x: e.touches[0].clientX - dragStart.x, y: e.touches[0].clientY - dragStart.y });
    }
  };
  const handleTouchEnd = () => setDragging(false);

  // Обработка тапа по картинке (установка метки)
  const handleTap = (e: React.MouseEvent) => {
    if (dragging) return; // Игнорируем, если это было перетаскивание
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    if (x >= 0 && x <= 100 && y >= 0 && y <= 100) {
      setPins({ ...pins, [selectedPin]: [x, y] });
    }
  };

  // Микро-сдвиг (D-Pad)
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
    } catch (e) {
      console.error(e);
      alert("Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[250] bg-slate-950 flex flex-col text-white touch-none">
      {/* Шапка */}
      <div className="flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800 shrink-0">
        <div>
          <h2 className="font-black uppercase tracking-widest text-sm text-slate-100">Калибровка кеглей</h2>
          <p className="text-[10px] text-slate-500 font-bold">Дорожка {laneId} · Тап по фото — поставить, пальцем — сдвинуть</p>
        </div>
        <button onClick={onClose} className="p-2 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700">
          <span className="material-symbols-outlined text-xl">close</span>
        </button>
      </div>

      {/* Выбор кегли (1-10) */}
      <div className="flex gap-1.5 overflow-x-auto p-3 bg-slate-900 border-b border-slate-800 shrink-0 custom-scrollbar">
        {[1,2,3,4,5,6,7,8,9,10].map(p => (
          <button
            key={p}
            onClick={() => setSelectedPin(p)}
            className={`shrink-0 size-10 rounded-xl font-black flex items-center justify-center transition-all ${
              selectedPin === p ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 scale-110' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Область просмотра (Зум + Панорама) */}
      <div
        className="flex-1 relative overflow-hidden bg-black touch-none cursor-move"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={e => { setDragging(true); setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y }); }}
        onMouseMove={e => { if (dragging) setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y }); }}
        onMouseUp={() => setDragging(false)}
        onMouseLeave={() => setDragging(false)}
        onClick={handleTap}
      >
        {!snapUrl ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
             <span className="material-symbols-outlined animate-spin text-4xl mb-2">sync</span>
             <p className="text-xs font-bold uppercase tracking-widest">Загрузка снимка...</p>
          </div>
        ) : (
          <div
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '0 0',
              transition: dragging ? 'none' : 'transform 0.1s ease-out'
            }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="relative" style={{ width: '100%', height: '100%' }}>
              <img
                src={snapUrl}
                className="w-full h-full object-contain pointer-events-none"
                alt="Camera Snapshot"
              />
              {/* Рендер кеглей */}
              {Object.entries(pins).map(([id, [x, y]]) => {
                const isSelected = Number(id) === selectedPin;
                return (
                  <div
                    key={id}
                    className={`absolute size-7 -ml-3.5 -mt-3.5 rounded-full border-2 flex items-center justify-center text-[10px] font-black transition-all ${
                      isSelected ? 'border-red-500 bg-red-500/60 scale-125 z-10 shadow-lg shadow-red-500/50' : 'border-white/60 bg-black/60'
                    }`}
                    style={{ left: `${x}%`, top: `${y}%` }}
                  >
                    {id}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Панель управления (Зум, D-Pad, Сохранение) */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 flex justify-between items-center gap-2 shrink-0">
        {/* Кнопки зума */}
        <div className="flex flex-col gap-2">
          <button onClick={(e) => { e.stopPropagation(); setZoom(z => Math.min(5, z + 0.5)); }} className="size-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center border border-slate-700">
            <span className="material-symbols-outlined text-[18px]">zoom_in</span>
          </button>
          <button onClick={(e) => { e.stopPropagation(); setZoom(z => Math.max(1, z - 0.5)); }} className="size-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center border border-slate-700">
            <span className="material-symbols-outlined text-[18px]">zoom_out</span>
          </button>
        </div>

        {/* D-Pad для точного сдвига (0.5%) */}
        <div className="grid grid-cols-3 gap-1 w-32">
          <div />
          <button onClick={(e) => { e.stopPropagation(); nudge(0, -0.5); }} className="size-9 rounded-lg bg-slate-800 active:bg-slate-700 flex items-center justify-center">
            <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
          </button>
          <div />
          <button onClick={(e) => { e.stopPropagation(); nudge(-0.5, 0); }} className="size-9 rounded-lg bg-slate-800 active:bg-slate-700 flex items-center justify-center">
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          </button>
          <button onClick={(e) => { e.stopPropagation(); setPan({ x: 0, y: 0 }); setZoom(1); }} className="size-9 rounded-lg bg-slate-800 active:bg-slate-700 flex items-center justify-center text-[10px] font-black">
            RESET
          </button>
          <button onClick={(e) => { e.stopPropagation(); nudge(0.5, 0); }} className="size-9 rounded-lg bg-slate-800 active:bg-slate-700 flex items-center justify-center">
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
          <div />
          <button onClick={(e) => { e.stopPropagation(); nudge(0, 0.5); }} className="size-9 rounded-lg bg-slate-800 active:bg-slate-700 flex items-center justify-center">
            <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
          </button>
          <div />
        </div>

        {/* Кнопка Сохранить */}
        <button
          onClick={(e) => { e.stopPropagation(); save(); }}
          disabled={saving}
          className="h-12 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-widest text-xs shadow-lg shadow-blue-600/20 disabled:opacity-50"
        >
          {saving ? "..." : "Сохр."}
        </button>
      </div>
    </div>
  );
}
TSX_EOF
log "  [OK] Файл MobileCalibrationModal.tsx создан"

# ── Патчим CameraCalibrationModal.tsx (роутинг) ────────────────────────────
log "Patching CameraCalibrationModal.tsx to route mobile users..."
CC="$CC" python3 <<'PY'
import os, re, pathlib
p = pathlib.Path(os.environ["CC"])
src = p.read_text()

# 1. Добавляем импорт
if 'MobileCalibrationModal' not in src:
    src = 'import { MobileCalibrationModal } from "./MobileCalibrationModal";\n' + src
    print("  [OK] Import MobileCalibrationModal added")

# 2. Вставляем ранний return для мобилок
if '<MobileCalibrationModal' not in src:
    m = re.search(r'export\s+(default\s+)?function\s+CameraCalibrationModal', src)
    if not m:
        m = re.search(r'export\s+const\s+CameraCalibrationModal\s*[:=]', src)
    
    if m:
        # Ищем открывающую скобку тела функции
        brace = src.find('{', m.end())
        if brace > 0:
            inject = '''
  // === МОБИЛЬНАЯ ВЕРСИЯ (TOUCH UI) ===
  const _isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  if (_isMobile) {
    return <MobileCalibrationModal laneId={(props as any).laneId} onClose={(props as any).onClose} onSaved={(props as any).onSaved} />;
  }
  // ==================================
'''
            src = src[:brace+1] + inject + src[brace+1:]
            print("  [OK] Mobile early-return injected")
        else:
            print("  [WARN] Could not find opening brace of component")
    else:
        print("  [WARN] Could not find CameraCalibrationModal declaration")
else:
    print("  [skip] Mobile early-return already present")

p.write_text(src)
PY

# ── Сборка ──────────────────────────────────────────────────────────────────
log "Building..."
if npx vite build 2>&1 | tail -5; then
    log "[OK] build success"
else
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/$EQ/CameraCalibrationModal.tsx" "$CC"
    rm -f "$EQ/MobileCalibrationModal.tsx"
    fail "Build failed"
fi

log "Bumping SW..."
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  [OK] {m.group(0)} -> {new}')
"

log "DONE. На телефоне: Обновите страницу (сбросьте кэш)."
