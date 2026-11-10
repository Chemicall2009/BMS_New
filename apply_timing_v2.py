#!/usr/bin/env python3
"""v5.7.4: /timing-v2 endpoint + LaneTimingCardV2 (безопасно, без правки старого /timing)."""
from __future__ import annotations
import re, shutil
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


# ═══════════════════════════════════════════════════════════════════════
# 1. Backend: /timing-v2 endpoint
# ═══════════════════════════════════════════════════════════════════════
TIMING_V2 = '''
    # ═══════ v5.7.4: /timing-v2 — расширенные данные для гибридного режима ═══════
    @app.get("/api/lanes/{lane_id}/timing-v2")
    async def get_lane_timing_v2(lane_id: int):
        lane = state_mgr.lanes.get(lane_id) or {}
        gs = settings_mgr.get().get("gameSettings", {}) or {}

        hybrid = bool(gs.get("hybridSnapshotEnabled", False))
        known_lat = int(gs.get("cameraLatencyMs", 0) or 0)
        snap_timeout = int(gs.get("cameraSnapshotTimeoutMs", 1500) or 1500)

        actual_lat = lane.get("_snapshot_latency_ms")
        last_snap_at = lane.get("_last_snapshot_at")
        cycle_sent_at = lane.get("_cycle_sent_at")

        snap_status = "no_data"
        if actual_lat is not None and known_lat > 0:
            if actual_lat > known_lat * 1.5:
                snap_status = "slow"
            elif actual_lat > known_lat * 1.2:
                snap_status = "warm"
            else:
                snap_status = "ok"
        elif actual_lat is not None:
            snap_status = "ok"

        return {
            "laneId": lane_id,
            "hybridEnabled": hybrid,
            "cameraLatencyMs": known_lat,
            "cameraSnapshotTimeoutMs": snap_timeout,
            "actualLatencyMs": actual_lat,
            "snapStatus": snap_status,
            "lastSnapshotAt": last_snap_at,
            "cycleSentAt": cycle_sent_at,
            "guardDownDelayMs": int(gs.get("guardDownDelayMs", 1300) or 1300),
            "strikeModifierWindowMs": int(gs.get("strikeModifierWindowMs", 2600) or 2600),
            "spd_cms": int(lane.get("spd_cms", 0) or 0),
            "to_pins_ms": int(lane.get("to_pins_ms", 0) or 0),
        }

'''


def patch_backend(dry):
    rel = "server/api/fastapi_app.py"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    if "/api/lanes/{lane_id}/timing-v2" in text:
        print("  = /timing-v2 уже есть")
        return 0, 1, 0

    # Вставить перед @app.get("/api/version")
    anchor = '    @app.get("/api/version")\n'
    if anchor not in text:
        anchor = '    @app.get("/api/health")\n'
    if anchor not in text:
        print("  ! не нашли anchor (/api/version или /api/health)")
        return 0, 0, 1

    text = text.replace(anchor, TIMING_V2 + anchor, 1)

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v +/api/lanes/{lane_id}/timing-v2")
    return 1, 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 2. Frontend: LaneTimingCardV2 (добавить как новую функцию)
# ═══════════════════════════════════════════════════════════════════════
NEW_CARD_TSX = r'''
function LaneTimingCardV2({ settings, onUpdateSettings }: any) {
  const [selLane, setSelLane] = useState<number>(1);
  const [laneData, setLaneData] = useState<any>(null);
  const [camInfo, setCamInfo] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<number>(0);
  const [latencyBusy, setLatencyBusy] = useState<boolean>(false);
  const [latencyResult, setLatencyResult] = useState<any>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([
        fetch(`/api/lanes/${selLane}/timing-v2?t=${Date.now()}`).catch(() => null),
        fetch(`/api/camera/${selLane}/calibration?t=${Date.now()}`).catch(() => null),
      ]);
      if (r1 && r1.ok) setLaneData(await r1.json());
      if (r2 && r2.ok) setCamInfo(await r2.json());
      setLastUpdated(Date.now());
    } catch (e) { console.warn("timing refresh", e); }
    finally { setLoading(false); }
  }, [selLane]);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 5000);
    return () => clearInterval(t);
  }, [refresh]);

  const gs = settings?.gameSettings || {};
  const hybrid = laneData?.hybridEnabled ?? gs.hybridSnapshotEnabled ?? false;
  const knownLat = laneData?.cameraLatencyMs ?? gs.cameraLatencyMs ?? 0;
  const snapTimeout = laneData?.cameraSnapshotTimeoutMs ?? gs.cameraSnapshotTimeoutMs ?? 1500;
  const actualLat = laneData?.actualLatencyMs;
  const snapStatus = laneData?.snapStatus || "no_data";
  const guardDelay = laneData?.guardDownDelayMs ?? gs.guardDownDelayMs ?? 1300;
  const modWindow = laneData?.strikeModifierWindowMs ?? gs.strikeModifierWindowMs ?? 2600;
  const spd = Number(laneData?.spd_cms || 0);
  const toPins = Number(laneData?.to_pins_ms || 0);

  const setGs = (patch: any) => onUpdateSettings?.({ ...settings, gameSettings: { ...gs, ...patch } });

  const measureLatency = async () => {
    setLatencyBusy(true);
    try {
      const r = await fetch(`/api/camera/${selLane}/latency-test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: 20, save: true }),
      });
      const j = await r.json();
      setLatencyResult(j);
      if (j?.ok && j.saved_cameraLatencyMs !== undefined) {
        setGs({
          cameraLatencyMs: j.saved_cameraLatencyMs,
          cameraSnapshotTimeoutMs: j.saved_cameraSnapshotTimeoutMs,
        });
      }
      refresh();
    } catch (e) { console.error(e); }
    finally { setLatencyBusy(false); }
  };

  const warnings: string[] = [];
  if (camInfo && camInfo.is_live === false) {
    warnings.push("Камера возвращает эталон — проверь питание и URL");
  }
  if (hybrid && !knownLat) {
    warnings.push("Гибрид включён, но латентность не задана (0). Нажми «Замерить латентность».");
  }
  if (hybrid && knownLat && snapTimeout < knownLat * 1.2) {
    warnings.push(`Таймаут ${snapTimeout} мс < известной латентности ${knownLat}×1.2 — снимки будут падать`);
  }
  if (snapStatus === "slow") {
    warnings.push(`Реальная латентность ${Math.round(actualLat)} мс > 1.5× известной (${knownLat}) — риск пропуска окна модификатора`);
  }
  if (snapStatus === "warm") {
    warnings.push(`Латентность ${Math.round(actualLat)} мс незначительно выше известной (${knownLat}) — следи за стабильностью`);
  }

  const snapStatusColor =
    snapStatus === "ok" ? "bg-emerald-500" :
    snapStatus === "warm" ? "bg-amber-500" :
    snapStatus === "slow" ? "bg-rose-500" : "bg-slate-400";
  const snapStatusLabel =
    snapStatus === "ok" ? "OK" :
    snapStatus === "warm" ? "WARM" :
    snapStatus === "slow" ? "SLOW" : "—";

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="font-black text-lg">Камера и тайминги</h3>
          <p className="text-xs text-slate-500">
            Визуальный контроль снимков — подстраивай таймеры в реальном времени
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selLane}
            onChange={e => setSelLane(Number(e.target.value))}
            className="px-2 py-1 text-xs border rounded"
          >
            {[1, 2, 3, 4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
          </select>
          {camInfo?.is_live ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white uppercase">● LIVE</span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-300 text-slate-600 uppercase">OFFLINE</span>
          )}
          {lastUpdated > 0 && (
            <span className="text-[10px] text-slate-400 font-mono">
              {new Date(lastUpdated).toLocaleTimeString("ru-RU")}
            </span>
          )}
          <button
            onClick={refresh}
            disabled={loading}
            className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-bold disabled:opacity-40"
          >
            {loading ? "..." : "Обновить"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
        <div className="bg-slate-50 rounded-lg p-2">
          <div className="text-[10px] text-slate-500 uppercase font-bold">Разрешение</div>
          <div className="font-mono font-bold">
            {camInfo?.width && camInfo?.height ? `${camInfo.width}×${camInfo.height}` : "—"}
          </div>
        </div>
        <div className="bg-slate-50 rounded-lg p-2">
          <div className="text-[10px] text-slate-500 uppercase font-bold">Скорость</div>
          <div className="font-mono font-bold">{spd} см/с</div>
        </div>
        <div className="bg-slate-50 rounded-lg p-2">
          <div className="text-[10px] text-slate-500 uppercase font-bold">До кегль</div>
          <div className="font-mono font-bold">{toPins} мс</div>
        </div>
        <div className="bg-slate-50 rounded-lg p-2">
          <div className="text-[10px] text-slate-500 uppercase font-bold">Снимок в</div>
          <div className="font-mono font-bold">
            {laneData?.lastSnapshotAt
              ? new Date(laneData.lastSnapshotAt * 1000).toLocaleTimeString("ru-RU")
              : "—"}
          </div>
        </div>
      </div>

      <div className={`rounded-xl p-3 border-2 ${hybrid ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-slate-50"}`}>
        <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${hybrid ? "bg-emerald-600 text-white" : "bg-slate-400 text-white"}`}>
              {hybrid ? "ГИБРИД" : "LEGACY"}
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-black text-white ${snapStatusColor}`}>
              SNAP: {snapStatusLabel}
            </span>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={!!hybrid}
                onChange={e => setGs({ hybridSnapshotEnabled: e.target.checked })}
              />
              <span className="text-xs font-bold">Снимок ДО CYCLE</span>
            </label>
          </div>
          {hybrid && (
            <button
              onClick={measureLatency}
              disabled={latencyBusy}
              className="px-3 py-1 rounded bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold disabled:opacity-40"
            >
              {latencyBusy ? "Замер..." : "Замерить латентность"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-500 uppercase font-bold">Латентность камеры (мс)</span>
            <input
              type="number"
              min={0}
              max={10000}
              step={50}
              value={knownLat}
              onChange={e => setGs({ cameraLatencyMs: Number(e.target.value) })}
              className="px-2 py-1 border rounded text-xs font-mono"
            />
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-500 uppercase font-bold">Таймаут снимка (мс)</span>
            <input
              type="number"
              min={300}
              max={8000}
              step={100}
              value={snapTimeout}
              onChange={e => setGs({ cameraSnapshotTimeoutMs: Number(e.target.value) })}
              className="px-2 py-1 border rounded text-xs font-mono"
            />
          </label>
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-500 uppercase font-bold">Реальная латентность</span>
            <div className="px-2 py-1 border rounded text-xs font-mono bg-white">
              {actualLat != null ? `${Math.round(actualLat)} мс` : "—"}
            </div>
          </div>
        </div>

        <div className="mt-3">
          <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Последовательность</div>
          <div className="flex items-center gap-1 text-[10px] font-mono flex-wrap">
            {hybrid ? (
              <>
                <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">SHOT_NOW</span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-800 font-bold">
                  СНИМОК ~{actualLat != null ? Math.round(actualLat) : knownLat || "?"} мс
                </span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">CYCLE</span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                  +{modWindow} мс → модификатор
                </span>
              </>
            ) : (
              <>
                <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">SHOT_NOW</span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">CYCLE</span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                  пауза {guardDelay} мс
                </span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-800 font-bold">СНИМОК</span>
                <span className="text-slate-400">→</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                  +{modWindow} мс → модификатор
                </span>
              </>
            )}
          </div>
        </div>

        {latencyResult?.ok && (
          <div className="mt-2 text-[10px] font-mono bg-white border rounded p-2 space-y-0.5">
            <div>
              p50: <b>{latencyResult.p50_ms}ms</b> · p95: <b className="text-cyan-700">{latencyResult.p95_ms}ms</b>
              {" · "} p99: <b>{latencyResult.p99_ms}ms</b> · max: {latencyResult.max_ms}ms
            </div>
            {latencyResult.saved_cameraLatencyMs !== undefined && (
              <div className="text-emerald-700">
                ✓ сохранено: latency={latencyResult.saved_cameraLatencyMs}ms, timeout={latencyResult.saved_cameraSnapshotTimeoutMs}ms
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
        <label className={`flex flex-col gap-0.5 ${hybrid ? "opacity-50" : ""}`}>
          <span className="text-[10px] text-slate-500 uppercase font-bold">
            Пауза до снимка (мс){hybrid ? " — только legacy" : ""}
          </span>
          <input
            type="number"
            min={200}
            max={6000}
            step={100}
            value={guardDelay}
            disabled={hybrid}
            onChange={e => setGs({ guardDownDelayMs: Number(e.target.value) })}
            className="px-2 py-1 border rounded text-xs font-mono disabled:bg-slate-100"
          />
        </label>
        <label className="flex flex-col gap-0.5">
          <span className="text-[10px] text-slate-500 uppercase font-bold">Окно модификатора (мс)</span>
          <input
            type="number"
            min={2000}
            max={3500}
            step={100}
            value={modWindow}
            onChange={e => setGs({ strikeModifierWindowMs: Number(e.target.value) })}
            className="px-2 py-1 border rounded text-xs font-mono"
          />
        </label>
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] text-slate-500 uppercase font-bold">Режим</span>
          <div className={`px-2 py-1 rounded text-xs font-bold text-center ${hybrid ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
            {hybrid ? "HYBRID" : "LEGACY"}
          </div>
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="space-y-1">
          {warnings.map((w, i) => (
            <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <span>⚠️</span>
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
'''


def patch_frontend(dry):
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    if "LaneTimingCardV2" in text:
        print("  = LaneTimingCardV2 уже есть")
        return 0, 1, 0

    # 1. Проверить импорты useState/useEffect/useCallback
    need_imports = []
    for name in ["useState", "useEffect", "useCallback"]:
        # ищем `{ ..., useState, ... }` или `useState` в первой строке импорта React
        _pat_name = r'import\s*\{[^}]*\b' + re.escape(name) + r'\b'
        _pat_react = r'import\s+React\b'
        if not re.search(_pat_name, text) and not re.search(_pat_react, text):
            need_imports.append(name)

    if need_imports:
        # Найдём первую строку import из 'react'
        m = re.search(r"import\s+\{([^}]+)\}\s+from\s+['\"]react['\"]", text)
        if m:
            existing = m.group(1)
            add = ", ".join(n for n in need_imports if n not in existing)
            text = text[:m.start(1)] + existing + ", " + add + text[m.end(1):]
            print(f"  v +импорты {add} в react")
        else:
            # Вставим первую строку
            text = "import { " + ", ".join(need_imports) + " } from 'react';\n" + text
            print(f"  v +import {{ {', '.join(need_imports)} }} from 'react'")

    # 2. Вставить LaneTimingCardV2 перед старой LaneTimingCard (или перед первым использованием)
    # Найдём `function LaneTimingCard(`
    m_fn = re.search(r'\nfunction\s+LaneTimingCard\s*\(', text)
    if m_fn:
        insert_pos = m_fn.start()
        text = text[:insert_pos] + "\n" + NEW_CARD_TSX + "\n" + text[insert_pos:]
        print("  v +LaneTimingCardV2 (перед старой LaneTimingCard)")
    else:
        # Fallback — вставить в конец перед последним `export`
        exp = text.rfind("\nexport ")
        if exp > 0:
            text = text[:exp] + "\n" + NEW_CARD_TSX + "\n" + text[exp:]
            print("  v +LaneTimingCardV2 (перед export)")
        else:
            print("  ! не нашли anchor для LaneTimingCardV2")
            return 0, 0, 1

    # 3. Заменить использование <LaneTimingCard ... /> → <LaneTimingCardV2 ... />
    # Осторожно: НЕ трогать "function LaneTimingCard"
    before = text.count("<LaneTimingCard")
    text = re.sub(r'<LaneTimingCard(\s|>)', r'<LaneTimingCardV2\1', text)
    after = text.count("<LaneTimingCardV2")
    print(f"  v usage swap: <LaneTimingCard → <LaneTimingCardV2 ({after} шт)")

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return 1, 0, 0


def bump_version(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.7.4"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.7.4"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.7.4'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.7.4")
            applied += 1
    return (1 if applied else 0), 0, 0


def main(dry):
    print("v5.7.4: /timing-v2 + LaneTimingCardV2")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("Backend: /api/lanes/{lane_id}/timing-v2", patch_backend),
        ("Frontend: LaneTimingCardV2 + swap usage", patch_frontend),
        ("Versions → 5.7.4",                          bump_version),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("  # /admin → Equipment → Lane Timing — новая карточка")
    return 0 if te == 0 else 1


if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
