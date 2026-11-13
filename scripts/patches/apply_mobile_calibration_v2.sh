#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

EQ="src/modules/Equipment"
CC="$EQ/CameraCalibrationModal.tsx"
MOB="$EQ/MobileCalibrationModal.tsx"
[[ -f "$CC" ]] || fail "CameraCalibrationModal.tsx not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/mobile-calib-v2-$TS"
mkdir -p "$BACKUP/$EQ"
cp "$CC" "$BACKUP/$EQ/"
log "Backup → $BACKUP"

# ── 1. Создаём MobileCalibrationModal.tsx ──────────────────────────────────
log "Creating MobileCalibrationModal.tsx..."
cat > "$MOB" <<'TSX_EOF'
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
TSX_EOF
log "  [OK] MobileCalibrationModal.tsx created"

# ── 2. Патчим CameraCalibrationModal.tsx ───────────────────────────────────
log "Patching CameraCalibrationModal.tsx..."
CC="$CC" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ["CC"])
src = p.read_text()

# Убираем старые импорты и return (на случай повторов)
src = re.sub(r'import\s*\{\s*MobileCalibrationModal\s*\}\s*from\s*["\'][^"\']+["\'];\s*\n', '', src)
src = re.sub(r'// === MOBILE ROUTING ===.*?// === /MOBILE ROUTING ===\s*', '', src, flags=re.DOTALL)

# Добавляем импорт
src = 'import { MobileCalibrationModal } from "./MobileCalibrationModal";\n' + src

# Ищем: = ({ ... }) => {
m = re.search(r'=\s*\(\s*\{', src)
if not m:
    print("  [FAIL] Не нашли открывающую скобку деструктуризации"); sys.exit(2)

props_start = m.end() - 1  # позиция {
# Ищем закрывающую } для props
depth = 0; i = props_start
while i < len(src):
    if src[i] == '{': depth += 1
    elif src[i] == '}':
        depth -= 1
        if depth == 0: break
    i += 1
props_end = i
props_block = src[props_start:props_end+1]

# Извлекаем имена: { laneId, cameraUrl, onClose, ... }
inner = props_block.strip('{}').strip()
names = []
for part in inner.split(','):
    part = part.strip()
    if not part: continue
    name = part.split(':')[0].split('=')[0].strip()
    if name: names.append(name)
print(f"  [OK] Props: {names}")

# Ищем имена для передачи
lane_var = next((n for n in names if 'lane' in n.lower() and 'id' in n.lower()), None)
close_var = next((n for n in names if 'close' in n.lower() or 'cancel' in n.lower() or 'exit' in n.lower()), None)
saved_var = next((n for n in names if 'saved' in n.lower() or 'refresh' in n.lower() or 'on_ok' in n.lower() or 'success' in n.lower()), None)

if not lane_var or not close_var:
    print(f"  [FAIL] Не нашли laneId ({lane_var}) или onClose ({close_var})"); sys.exit(3)

jsx_parts = [f"laneId={{{lane_var}}}", f"onClose={{{close_var}}}"]
if saved_var:
    jsx_parts.append(f"onSaved={{{saved_var}}}")
mobile_jsx = "<MobileCalibrationModal " + " ".join(jsx_parts) + " />"
print(f"  [OK] JSX: {mobile_jsx}")

# После закрытия `})` ищем `=> {`
after_props = src[props_end+1:]
arrow = re.search(r'=>\s*\{', after_props)
if not arrow:
    print("  [FAIL] Не нашли => {"); sys.exit(4)
body_open = props_end + 1 + arrow.end() - 1  # позиция {

inject = f'''

  // === MOBILE ROUTING ===
  if (typeof window !== "undefined" && window.innerWidth < 768) {{
    return {mobile_jsx};
  }}
  // === /MOBILE ROUTING ===
'''
src = src[:body_open+1] + inject + src[body_open+1:]
p.write_text(src)
print("  [OK] Mobile routing injected")
PY
PATCH_RC=$?
[ $PATCH_RC -ne 0 ] && fail "Patching failed (see above)"

# ── 3. Build ───────────────────────────────────────────────────────────────
log "Building..."
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/$EQ/CameraCalibrationModal.tsx" "$CC"
    echo "$BUILD_OUT" | grep -A 6 'ERROR' | head -20
    fail "Build failed"
fi
echo "$BUILD_OUT" | tail -3
log "[OK] build success"

# ── 4. SW Bump ─────────────────────────────────────────────────────────────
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

log "DONE. На телефоне: Unregister SW → Ctrl+Shift+R"
