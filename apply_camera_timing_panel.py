#!/usr/bin/env python3
"""BoWSys - Equipment/Overview: статус камеры + визуальные тайминги для настройки."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t): (ROOT / rel).write_text(t, encoding="utf-8")

def _fail(m): print(f"  x {m}"); return 0, 0, 1
def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0

def _find_tvpanel():
    for base in (ROOT / "src", ROOT / "public"):
        for p in base.rglob("EquipmentPanel.tsx"):
            if "node_modules" in str(p) or "_patch_backups" in str(p): continue
            return p
    return None


# ═══════════════════════════════════════════════════════════════════════════
# 1. Backend: запись _last_snapshot_at в _handle_shot_now
# ═══════════════════════════════════════════════════════════════════════════
def patch_snapshot_timestamp(dry):
    rel = "server/modules/shot_controller.py"
    text = _r(rel)
    if 'lane["_last_snapshot_at"]' in text:
        return _skip("shot_controller.py: _last_snapshot_at already")
    
    anchor = '''        camera_cfg = self.config.get("camera", {})
        if camera_cfg.get("mock_showcase", False):'''
    new = '''        camera_cfg = self.config.get("camera", {})
        lane["_last_snapshot_at"] = time.time()
        if camera_cfg.get("mock_showcase", False):'''
    if anchor not in text:
        return _fail("'camera_cfg = self.config.get(\"camera\", {})' anchor not found")
    text = text.replace(anchor, new, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e: return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("shot_controller.py: +_last_snapshot_at", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 2. Backend: endpoint /api/lanes/{id}/timing
# ═══════════════════════════════════════════════════════════════════════════
TIMING_EP = '''    @app.get("/api/lanes/{lane_id}/timing")
    async def get_lane_timing(lane_id: int):
        """BoWSys: тайминги для визуализации в Equipment/Overview."""
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        gs = settings_mgr.get().get("gameSettings") or {}
        return {
            "lane_id": lane_id,
            "shot_state": lane.get("shot_state", "IDLE"),
            "spd_cms": lane.get("spd_cms", 0) or 0,
            "to_pins_ms": lane.get("to_pins_ms", 0) or 0,
            "cycle_sent_at": lane.get("_cycle_sent_at"),
            "last_snapshot_at": lane.get("_last_snapshot_at"),
            "timers": {
                "postImpactMs": int(gs.get("postImpactMs", 2600)),
                "guardDownDelayMs": int(gs.get("guardDownDelayMs", 1300)),
                "strikeModifierWindowMs": int(gs.get("strikeModifierWindowMs", 2600)),
            },
        }

'''

def patch_timing_endpoint(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if '"/api/lanes/{lane_id}/timing"' in text:
        return _skip("fastapi_app.py: /timing already")
    
    anchor = '    @app.post("/api/lanes/{lane_id}/preflight")'
    if anchor not in text:
        return _fail("preflight anchor not found")
    text = text.replace(anchor, TIMING_EP + anchor, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e: return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("fastapi_app.py: +/api/lanes/{id}/timing", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 3. Frontend: LaneTimingCard компонент
# ═══════════════════════════════════════════════════════════════════════════
TIMING_CARD = '''
function LaneTimingCard({ settings, onUpdateSettings }: any) {
  const [selectedLane, setSelectedLane] = React.useState(1);
  const [timing, setTiming] = React.useState<any>(null);
  const [flash, setFlash] = React.useState(false);
  const [lastSeenShotState, setLastSeenShotState] = React.useState<string>("");
  const lastSnapRef = React.useRef<number>(0);
  const gs = settings?.gameSettings || {};

  React.useEffect(() => {
    let alive = true;
    const poll = async () => {
      try {
        const r = await fetch(`/api/lanes/${selectedLane}/timing?t=${Date.now()}`);
        if (!r.ok) return;
        const j = await r.json();
        if (!alive) return;
        setTiming(j);
        const snapAt = Number(j.last_snapshot_at || 0);
        if (snapAt > lastSnapRef.current) {
          lastSnapRef.current = snapAt;
          setFlash(true);
          setTimeout(() => setFlash(false), 900);
        }
        if (j.shot_state && j.shot_state !== lastSeenShotState) {
          setLastSeenShotState(j.shot_state);
        }
      } catch {}
    };
    poll();
    const t = setInterval(poll, 700);
    return () => { alive = false; clearInterval(t); };
  }, [selectedLane]);

  const postImpact = Number(gs.postImpactMs ?? 2600);
  const guardDelay = Number(gs.guardDownDelayMs ?? 1300);
  const modWindow = Number(gs.strikeModifierWindowMs ?? 2600);
  const toPins = Number(timing?.to_pins_ms || 0);
  const spd = Number(timing?.spd_cms || 0);
  const hasLive = toPins > 0;

  // Тайминги относительно BD2 (T=0). Если снимков не было — берём типичное 325 мс.
  const tPins = hasLive ? toPins : 325;
  const tShotNow = tPins + postImpact;
  const tCycle = tShotNow;
  const tCamera = tCycle + guardDelay;
  const tModifier = tCycle + modWindow;
  const totalT = Math.max(tModifier, 1);
  const pShot = (tShotNow / totalT) * 100;
  const pCam = (tCamera / totalT) * 100;

  const setGs = (patch: any) => onUpdateSettings?.({ ...settings, gameSettings: { ...gs, ...patch } });

  const shotState = timing?.shot_state || "IDLE";
  const stateColor =
    shotState === "SHOT_READY" ? "bg-emerald-500" :
    shotState === "GUARD_DOWN" ? "bg-amber-500" :
    shotState === "BD1_WAIT" || shotState === "BD2_WAIT" ? "bg-blue-500" :
    shotState === "AWAIT_MANUAL" ? "bg-rose-500" : "bg-slate-300";

  return (
    <div className={cn(
      "bg-white p-6 rounded-2xl border shadow-sm transition-all duration-200",
      flash ? "border-emerald-500 ring-4 ring-emerald-200 scale-[1.005]" : "border-slate-200"
    )}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-700 flex items-center gap-2">
            <MaterialIcon name="photo_camera" className={flash ? "text-emerald-500" : "text-blue-600"} />
            Камера и тайминги
            {flash && (
              <span className="text-emerald-500 font-black animate-pulse text-[10px] px-2 py-0.5 bg-emerald-100 rounded">
                📸 СНИМОК
              </span>
            )}
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">
            Визуальный контроль снимков камеры — подстраивай таймеры в реальном времени
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase", stateColor, "text-white")}>
            <span className="size-1.5 bg-white rounded-full" />
            {shotState}
          </span>
          <select
            value={selectedLane}
            onChange={(e) => setSelectedLane(Number(e.target.value))}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold outline-none"
          >
            {[1,2,3,4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
          </select>
        </div>
      </div>

      {/* Live статусы */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
          <p className="text-[10px] font-bold uppercase text-slate-400">Скорость</p>
          <p className="text-lg font-black text-slate-800 tabular-nums">
            {spd > 0 ? `${(spd * 0.036).toFixed(1)} км/ч` : '—'}
          </p>
          <p className="text-[10px] text-slate-400">{toPins > 0 ? `до кеглей ${toPins} мс` : 'нет броска'}</p>
        </div>
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
          <p className="text-[10px] font-bold uppercase text-slate-400">SHOT_NOW / CYCLE</p>
          <p className="text-lg font-black text-slate-800 tabular-nums">{tShotNow} мс</p>
          <p className="text-[10px] text-slate-400">BD2 + {postImpact}</p>
        </div>
        <div className={cn(
          "p-3 rounded-lg border transition-all",
          flash ? "bg-emerald-50 border-emerald-300" : "bg-slate-50 border-slate-100"
        )}>
          <p className="text-[10px] font-bold uppercase text-slate-400">📸 Камера</p>
          <p className="text-lg font-black text-slate-800 tabular-nums">{tCamera} мс</p>
          <p className="text-[10px] text-slate-400">CYC + {guardDelay}</p>
        </div>
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
          <p className="text-[10px] font-bold uppercase text-slate-400">Модификатор</p>
          <p className="text-lg font-black text-slate-800 tabular-nums">{tModifier} мс</p>
          <p className="text-[10px] text-slate-400">CYC + {modWindow}</p>
        </div>
      </div>

      {/* Timeline bar */}
      <div className="mb-4">
        <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">
          <span>BD2</span>
          <span className="text-blue-500">SHOT_NOW / CYC</span>
          <span className="text-emerald-600">📸 Камера</span>
          <span className="text-amber-600">Модификатор</span>
        </div>
        <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden">
          <div className="absolute top-0 left-0 h-full bg-blue-400/70"
               style={{ width: `${pShot}%` }} />
          <div className="absolute top-0 h-full bg-emerald-400/80"
               style={{ left: `${pShot}%`, width: `${pCam - pShot}%` }} />
          <div className="absolute top-0 h-full bg-amber-400/80"
               style={{ left: `${pCam}%`, width: `${100 - pCam}%` }} />
          {flash && (
            <div className="absolute top-0 h-full w-1.5 bg-white shadow-[0_0_12px_3px_rgba(255,255,255,0.95)]"
                 style={{ left: `${pCam}%`, transform: "translateX(-50%)" }} />
          )}
          {/* Маркер BD2 (начало) */}
          <div className="absolute top-0 left-0 h-full w-0.5 bg-slate-900" />
        </div>
        <div className="flex justify-between text-[10px] text-slate-400 mt-1 tabular-nums">
          <span>0</span>
          <span>{tShotNow}</span>
          <span>{tCamera}</span>
          <span>{tModifier} мс</span>
        </div>
      </div>

      {/* Редактируемые таймеры */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
        <TimerNum
          label="Post impact (BD2 → SHOT_NOW), мс"
          hint="Пауза после удара, чтобы кегли улеглись"
          value={postImpact}
          min={100} max={5000} step={100}
          onChange={(v: number) => setGs({ postImpactMs: v })}
        />
        <TimerNum
          label="Guard delay (SHOT_NOW → камера), мс"
          hint="Опускание грабель перед снимком"
          value={guardDelay}
          min={200} max={3000} step={100}
          onChange={(v: number) => setGs({ guardDownDelayMs: v })}
        />
        <TimerNum
          label="Окно модификатора (CYC → STR/1-2), мс"
          hint="Должно быть 2500–3000 для шасси"
          value={modWindow}
          min={1000} max={3500} step={100}
          onChange={(v: number) => setGs({ strikeModifierWindowMs: v })}
        />
      </div>
    </div>
  );
}

'''

def patch_timing_card(dry):
    fp = _find_tvpanel()
    if not fp: return _fail("EquipmentPanel.tsx not found")
    rel = str(fp.relative_to(ROOT))
    text = _r(rel)
    if "function LaneTimingCard(" in text:
        return _skip(f"{rel}: LaneTimingCard already")
    anchor = "function TimersPanel({ settings, onUpdateSettings }"
    if anchor not in text:
        return _fail("TimersPanel anchor not found")
    text = text.replace(anchor, TIMING_CARD + anchor, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok(f"{rel}: +LaneTimingCard component", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 4. Frontend: вставить <LaneTimingCard> в overview
# ═══════════════════════════════════════════════════════════════════════════
def patch_overview_insert(dry):
    fp = _find_tvpanel()
    if not fp: return _fail("EquipmentPanel.tsx not found")
    rel = str(fp.relative_to(ROOT))
    text = _r(rel)
    if "<LaneTimingCard" in text:
        return _skip(f"{rel}: <LaneTimingCard> already in JSX")
    
    # Вставляем перед "Камеры" / "Контроллеры" секцией (после 3 stats cards)
    anchor = '<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">'
    if anchor not in text:
        return _fail("overview 2-col grid anchor not found")
    insert = '<LaneTimingCard settings={settings} onUpdateSettings={onUpdateSettings} />\n\n              ' + anchor
    text = text.replace(anchor, insert, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok(f"{rel}: <LaneTimingCard> в overview", dry)


# ═══════════════════════════════════════════════════════════════════════════
PATCHES = [
    ("shot_controller.py: _last_snapshot_at", patch_snapshot_timestamp),
    ("fastapi_app.py: /api/lanes/{id}/timing", patch_timing_endpoint),
    ("EquipmentPanel.tsx: LaneTimingCard",   patch_timing_card),
    ("EquipmentPanel.tsx: вставить в overview", patch_overview_insert),
]

def cmd_apply(dry):
    print("BoWSys - Camera/Timing panel for Equipment/Overview")
    print(f"Root: {ROOT}")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in PATCHES:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. systemctl restart bowsys")
        print("  3. /admin → Оборудование → Обзор — новая карточка 'Камера и тайминги'")
        print("  4. Выбери дорожку, сделай бросок — увидишь flash 📸 когда камера сработает")
    return 1 if te else 0

def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands:
        print("x Net bekapov"); return 1
    latest = cands[-1]
    print(f"Otkat iz: {latest}")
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
