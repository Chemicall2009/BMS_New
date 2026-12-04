#!/usr/bin/env python3
"""v5.9.2: красивый System Panel — CPU/RAM/Disk/Network live + управление."""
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

# ═══════════════════════════════════════════════════════════════════
# 1. requirements.txt +psutil
# ═══════════════════════════════════════════════════════════════════
def patch_requirements(dry):
    rel = "requirements.txt"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    t = p.read_text(encoding="utf-8")
    if "psutil" in t:
        print("  = psutil уже есть")
        return 0, 1, 0
    new = t.rstrip() + "\npsutil>=5.9.0\n"
    if not dry:
        _backup(rel); p.write_text(new, encoding="utf-8")
    print("  v +psutil в requirements")
    return 1, 0, 0

# ═══════════════════════════════════════════════════════════════════
# 2. Backend endpoints — monitor-v2, logs, power
# ═══════════════════════════════════════════════════════════════════
SYS_ENDPOINTS = '''
    # ═══════ v5.9.2: System Monitor v2 ═══════
    import sys as _sys
    import platform as _platform

    @app.get("/api/system/monitor-v2")
    async def system_monitor_v2():
        try:
            import psutil as _ps
        except ImportError:
            _ps = None
        import time as _t
        import os as _os

        r = {
            "ts": _t.time(),
            "hostname": _platform.node(),
            "platform": _platform.platform(),
            "python": _sys.version.split()[0],
            "uptime_sec": 0, "boot_time": 0,
            "cpu": {"percent": None, "count": None, "freq_mhz": None,
                    "load_avg": None, "per_core": []},
            "mem": {"total": 0, "used": 0, "available": 0, "percent": 0,
                    "swap_total": 0, "swap_used": 0},
            "disk": {"total": 0, "used": 0, "free": 0, "percent": 0},
            "net": {"rx_bytes": 0, "tx_bytes": 0},
            "processes": [],
        }
        if _ps is None:
            r["error"] = "psutil not installed (pip install psutil)"
            return r
        try:
            r["uptime_sec"] = int(_t.time() - _ps.boot_time())
            r["boot_time"] = _ps.boot_time()
            r["cpu"]["percent"] = _ps.cpu_percent(interval=None)
            r["cpu"]["count"] = _ps.cpu_count(logical=True)
            r["cpu"]["per_core"] = _ps.cpu_percent(interval=None, percpu=True)
            try:
                f = _ps.cpu_freq()
                if f: r["cpu"]["freq_mhz"] = round(f.current, 0)
            except Exception: pass
            try:
                if hasattr(_os, "getloadavg"):
                    r["cpu"]["load_avg"] = [round(x, 2) for x in _os.getloadavg()]
            except Exception: pass
            m = _ps.virtual_memory()
            r["mem"] = {"total": m.total, "used": m.used, "available": m.available,
                        "percent": m.percent}
            try:
                s = _ps.swap_memory()
                r["mem"]["swap_total"] = s.total
                r["mem"]["swap_used"] = s.used
            except Exception: pass
            d = _ps.disk_usage("/")
            r["disk"] = {"total": d.total, "used": d.used, "free": d.free,
                         "percent": d.percent}
            n = _ps.net_io_counters()
            r["net"] = {"rx_bytes": n.bytes_recv, "tx_bytes": n.bytes_sent}
            try:
                procs = []
                for p in _ps.process_iter(['pid', 'name', 'cpu_percent', 'memory_info']):
                    try:
                        i = p.info
                        cpu = i.get('cpu_percent') or 0
                        mi = i.get('memory_info')
                        mem_mb = (mi.rss / 1024 / 1024) if mi else 0
                        procs.append({"pid": i['pid'],
                                      "name": (i.get('name') or '?')[:24],
                                      "cpu": round(cpu, 1),
                                      "mem_mb": round(mem_mb, 1)})
                    except Exception: pass
                procs.sort(key=lambda x: x['cpu'], reverse=True)
                r["processes"] = procs[:6]
            except Exception: pass
        except Exception as e:
            r["error"] = str(e)
        return r

    @app.get("/api/system/logs")
    async def system_logs(lines: int = 30):
        from pathlib import Path as _P
        p = _P("runtime/logs/server.log")
        if not p.exists():
            return {"lines": [], "path": str(p)}
        try:
            with open(p, "r", encoding="utf-8", errors="replace") as f:
                content = f.readlines()
            return {"lines": [l.rstrip() for l in content[-max(1, min(500, lines)):]],
                    "path": str(p)}
        except Exception as e:
            return {"lines": [], "error": str(e)}

    @app.post("/api/system/power")
    async def system_power(payload: Dict[str, Any] = Body(default={})):
        action = str(payload.get("action", "")).lower()
        if action not in ("reboot", "shutdown", "restart-bowsys"):
            raise HTTPException(400, "action must be reboot|shutdown|restart-bowsys")
        import subprocess as _sp
        cmd = {
            "reboot": ["sudo", "-n", "systemctl", "reboot"],
            "shutdown": ["sudo", "-n", "systemctl", "poweroff"],
            "restart-bowsys": ["sudo", "-n", "systemctl", "restart", "bowsys.service"],
        }[action]
        try:
            _sp.Popen(cmd, stdout=_sp.DEVNULL, stderr=_sp.DEVNULL,
                      start_new_session=True)
            logger.warning("[SYS] power action=%s scheduled", action)
            return {"ok": True, "action": action,
                    "note": "system will act in ~2 sec"}
        except Exception as e:
            raise HTTPException(500, str(e))

'''

def patch_backend(dry):
    rel = "server/api/fastapi_app.py"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "/api/system/monitor-v2" in text:
        print("  = endpoints уже есть")
        return 0, 1, 0
    anchor = '    @app.get("/api/version")\n'
    if anchor not in text:
        anchor = '    @app.get("/api/health")\n'
    if anchor not in text:
        print("  ! anchor не найден"); return 0, 0, 1
    text = text.replace(anchor, SYS_ENDPOINTS + anchor, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1
    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v +/api/system/monitor-v2 /logs /power")
    return 1, 0, 0

# ═══════════════════════════════════════════════════════════════════
# 3. SystemPanel.tsx — большой красивый UI
# ═══════════════════════════════════════════════════════════════════
PANEL_TSX = r'''import { useEffect, useRef, useState } from "react";

const MATERIAL = "material-symbols-outlined";
const Icon = ({ name, className }: { name: string; className?: string }) => (
  <span className={`${MATERIAL} ${className || ""}`}>{name}</span>
);

const fmtBytes = (b: number) => {
  if (!b) return "0 B";
  const u = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(b) / Math.log(1024));
  return `${(b / Math.pow(1024, i)).toFixed(i >= 2 ? 1 : 0)} ${u[i]}`;
};
const fmtUptime = (s: number) => {
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return [d ? d + "д" : "", h ? h + "ч" : "", m + "м"].filter(Boolean).join(" ") || "<1м";
};
const loadColor = (pct: number) =>
  pct < 60 ? "emerald" : pct < 85 ? "amber" : "rose";
const loadClass = (pct: number) => {
  const c = loadColor(pct);
  return {
    bg: c === "emerald" ? "bg-emerald-500" : c === "amber" ? "bg-amber-500" : "bg-rose-500",
    text: c === "emerald" ? "text-emerald-600" : c === "amber" ? "text-amber-600" : "text-rose-600",
    ring: c === "emerald" ? "ring-emerald-200" : c === "amber" ? "ring-amber-200" : "ring-rose-200",
  };
};

function Sparkline({ data, color = "#3b82f6", height = 48 }:
  { data: number[]; color?: string; height?: number }) {
  if (data.length < 2) {
    return <div style={{ height }} className="w-full" />;
  }
  const w = 240;
  const max = Math.max(100, ...data);
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * w,
    height - (v / max) * height,
  ]);
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const fill = path + ` L${w},${height} L0,${height} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full" style={{ height }}>
      <defs>
        <linearGradient id="sparkGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={fill} fill="url(#sparkGrad)" />
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function Bar({ pct, height = 8 }: { pct: number; height?: number }) {
  const c = loadClass(pct);
  return (
    <div className={`w-full rounded-full bg-slate-100 overflow-hidden`} style={{ height }}>
      <div
        className={`h-full transition-all duration-500 ${c.bg}`}
        style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
      />
    </div>
  );
}

type Snapshot = {
  ts: number;
  hostname: string;
  platform: string;
  python: string;
  uptime_sec: number;
  boot_time: number;
  cpu: { percent: number | null; count: number | null; freq_mhz: number | null;
         load_avg: number[] | null; per_core: number[] };
  mem: { total: number; used: number; available: number; percent: number;
         swap_total: number; swap_used: number };
  disk: { total: number; used: number; free: number; percent: number };
  net: { rx_bytes: number; tx_bytes: number };
  processes: Array<{ pid: number; name: string; cpu: number; mem_mb: number }>;
  error?: string;
};

export function SystemPanel() {
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [cpuHist, setCpuHist] = useState<number[]>([]);
  const [ramHist, setRamHist] = useState<number[]>([]);
  const [netRate, setNetRate] = useState<{ rx: number; tx: number }>({ rx: 0, tx: 0 });
  const [logs, setLogs] = useState<string[]>([]);
  const [busy, setBusy] = useState<string>("");
  const [showLogs, setShowLogs] = useState<boolean>(false);
  const prevNet = useRef<{ rx: number; tx: number; ts: number } | null>(null);
  const prevTsRef = useRef<number>(0);

  const load = async () => {
    try {
      const r = await fetch("/api/system/monitor-v2", { cache: "no-store" });
      if (!r.ok) return;
      const j: Snapshot = await r.json();
      const now = j.ts || Date.now() / 1000;
      const dt = prevTsRef.current ? now - prevTsRef.current : 0;
      if (prevNet.current && dt > 0.1) {
        const rx = Math.max(0, (j.net.rx_bytes - prevNet.current.rx) / dt);
        const tx = Math.max(0, (j.net.tx_bytes - prevNet.current.tx) / dt);
        setNetRate({ rx, tx });
      }
      prevNet.current = { rx: j.net.rx_bytes, tx: j.net.tx_bytes, ts: now };
      prevTsRef.current = now;
      setSnap(j);
      if (j.cpu.percent !== null) {
        setCpuHist((h) => [...h.slice(-59), j.cpu.percent as number]);
      }
      setRamHist((h) => [...h.slice(-59), j.mem.percent]);
    } catch {}
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!showLogs) return;
    const t = setInterval(async () => {
      try {
        const r = await fetch("/api/system/logs?lines=30", { cache: "no-store" });
        if (r.ok) {
          const j = await r.json();
          setLogs(j.lines || []);
        }
      } catch {}
    }, 5000);
    return () => clearInterval(t);
  }, [showLogs]);

  const power = async (action: "reboot" | "shutdown" | "restart-bowsys") => {
    const labels = {
      reboot: "ПЕРЕЗАГРУЗИТЬ СЕРВЕР?",
      shutdown: "ВЫКЛЮЧИТЬ СЕРВЕР?",
      "restart-bowsys": "ПЕРЕЗАПУСТИТЬ BOwSYS?",
    };
    if (!confirm(labels[action] + "\n\nЭто действие остановит игру на всех дорожках.")) return;
    if (action !== "restart-bowsys") {
      if (!confirm("Точно? Второе подтверждение.")) return;
    }
    setBusy(action);
    try {
      const r = await fetch("/api/system/power", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const j = await r.json();
      if (!r.ok) {
        alert("Ошибка: " + (j.detail || "нет прав (нужен sudoers)"));
      } else {
        alert("Команда принята. Соединение прервётся через ~2 сек.");
      }
    } catch (e: any) {
      alert("Ошибка: " + (e?.message || e));
    }
    setBusy("");
  };

  if (!snap) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <Icon name="progress_activity" className="animate-spin text-4xl" />
      </div>
    );
  }

  const cpuPct = snap.cpu.percent ?? 0;
  const cpuCls = loadClass(cpuPct);

  return (
    <div className="space-y-4 max-w-7xl">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: "radial-gradient(circle at 80% 20%, #3b82f6 0%, transparent 50%), radial-gradient(circle at 20% 80%, #8b5cf6 0%, transparent 50%)",
        }} />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="size-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
              <Icon name="dns" className="text-3xl" />
            </div>
            <div>
              <h2 className="text-2xl font-black italic tracking-tight">{snap.hostname}</h2>
              <p className="text-xs text-slate-300">{snap.platform}</p>
              <p className="text-[11px] text-slate-400 mt-1">
                Uptime: <b className="text-emerald-300">{fmtUptime(snap.uptime_sec)}</b>
                {" · "} Python {snap.python}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5">
              <Icon name="refresh" className="text-base" /> Обновить
            </button>
            <button onClick={() => setShowLogs((v) => !v)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${showLogs ? "bg-blue-500 hover:bg-blue-400" : "bg-white/10 hover:bg-white/20"}`}>
              <Icon name="receipt_long" className="text-base" /> Логи
            </button>
          </div>
        </div>
      </div>

      {/* 4 карточки в строку */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CPU */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className={`size-8 rounded-lg bg-${loadColor(cpuPct)}-100 flex items-center justify-center`}>
                <Icon name="memory" className={`text-${loadColor(cpuPct)}-600 text-base`} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">CPU</span>
            </div>
            <span className={`text-2xl font-black tabular-nums ${cpuCls.text}`}>{cpuPct.toFixed(0)}<span className="text-sm">%</span></span>
          </div>
          <Sparkline data={cpuHist} color={loadColor(cpuPct) === "emerald" ? "#10b981" : loadColor(cpuPct) === "amber" ? "#f59e0b" : "#ef4444"} height={44} />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
            <span>{snap.cpu.count} ядер</span>
            <span>{snap.cpu.freq_mhz ? `${(snap.cpu.freq_mhz as number).toFixed(0)} MHz` : "—"}</span>
          </div>
          {snap.cpu.load_avg && (
            <div className="text-[10px] text-slate-400 font-mono mt-1">
              load: {snap.cpu.load_avg.join(" / ")}
            </div>
          )}
        </div>

        {/* RAM */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className={`size-8 rounded-lg bg-${loadColor(snap.mem.percent)}-100 flex items-center justify-center`}>
                <Icon name="database" className={`text-${loadColor(snap.mem.percent)}-600 text-base`} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">RAM</span>
            </div>
            <span className={`text-2xl font-black tabular-nums ${loadClass(snap.mem.percent).text}`}>
              {snap.mem.percent.toFixed(0)}<span className="text-sm">%</span>
            </span>
          </div>
          <Sparkline data={ramHist} color={loadColor(snap.mem.percent) === "emerald" ? "#10b981" : loadColor(snap.mem.percent) === "amber" ? "#f59e0b" : "#ef4444"} height={44} />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
            <span>{fmtBytes(snap.mem.used)} / {fmtBytes(snap.mem.total)}</span>
          </div>
          {snap.mem.swap_total > 0 && (
            <div className="text-[10px] text-slate-400 font-mono mt-1">
              swap: {fmtBytes(snap.mem.swap_used)} / {fmtBytes(snap.mem.swap_total)}
            </div>
          )}
        </div>

        {/* Disk */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className={`size-8 rounded-lg bg-${loadColor(snap.disk.percent)}-100 flex items-center justify-center`}>
                <Icon name="hard_drive" className={`text-${loadColor(snap.disk.percent)}-600 text-base`} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Disk /</span>
            </div>
            <span className={`text-2xl font-black tabular-nums ${loadClass(snap.disk.percent).text}`}>
              {snap.disk.percent.toFixed(0)}<span className="text-sm">%</span>
            </span>
          </div>
          <div className="my-4">
            <Bar pct={snap.disk.percent} height={10} />
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>{fmtBytes(snap.disk.used)}</span>
            <span>free {fmtBytes(snap.disk.free)}</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            total {fmtBytes(snap.disk.total)}
          </div>
        </div>

        {/* Network */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="size-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <Icon name="lan" className="text-blue-600 text-base" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Network</span>
            </div>
          </div>
          <div className="space-y-2 mt-2">
            <div>
              <div className="flex items-center gap-1 text-emerald-600 font-bold text-xs">
                <Icon name="arrow_downward" className="text-base" />
                <span className="font-mono">{fmtBytes(netRate.rx)}/s</span>
              </div>
              <div className="text-[9px] text-slate-400 font-mono">total: {fmtBytes(snap.net.rx_bytes)}</div>
            </div>
            <div>
              <div className="flex items-center gap-1 text-blue-600 font-bold text-xs">
                <Icon name="arrow_upward" className="text-base" />
                <span className="font-mono">{fmtBytes(netRate.tx)}/s</span>
              </div>
              <div className="text-[9px] text-slate-400 font-mono">total: {fmtBytes(snap.net.tx_bytes)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* per-core + processes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* per-core */}
        {snap.cpu.per_core.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 flex items-center gap-2">
              <Icon name="developer_board" className="text-base text-blue-600" /> CPU по ядрам
            </h3>
            <div className={`grid gap-2 ${snap.cpu.per_core.length <= 4 ? "grid-cols-2" : snap.cpu.per_core.length <= 8 ? "grid-cols-4" : "grid-cols-4 md:grid-cols-8"}`}>
              {snap.cpu.per_core.map((p, i) => {
                const c = loadClass(p);
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-slate-500">#{i}</span>
                      <span className={`${c.text} font-black`}>{p.toFixed(0)}%</span>
                    </div>
                    <div className="h-12 bg-slate-100 rounded-md overflow-hidden flex items-end">
                      <div className={`w-full ${c.bg} transition-all duration-500`}
                           style={{ height: `${Math.max(2, p)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* top processes */}
        {snap.processes.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 flex items-center gap-2">
              <Icon name="bolt" className="text-base text-amber-600" /> Топ процессов
            </h3>
            <div className="space-y-1.5">
              {snap.processes.map((p, i) => (
                <div key={p.pid} className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400 font-mono w-4 text-right">{i + 1}</span>
                  <span className="font-mono text-slate-700 truncate flex-1" title={p.name}>{p.name}</span>
                  <span className={`font-mono font-bold ${loadClass(p.cpu).text}`}>{p.cpu.toFixed(1)}%</span>
                  <span className="font-mono text-slate-500 w-16 text-right">{p.mem_mb.toFixed(0)} MB</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Power controls */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 flex items-center gap-2">
          <Icon name="power_settings_new" className="text-base text-rose-600" /> Управление сервером
        </h3>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => power("restart-bowsys")}
            disabled={busy !== ""}
            className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-black uppercase disabled:opacity-40 flex items-center gap-1.5">
            <Icon name="autorenew" className="text-base" /> Перезапустить BoWSys
          </button>
          <button onClick={() => power("reboot")}
            disabled={busy !== ""}
            className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-black uppercase disabled:opacity-40 flex items-center gap-1.5">
            <Icon name="restart_alt" className="text-base" /> Перезагрузить сервер
          </button>
          <button onClick={() => power("shutdown")}
            disabled={busy !== ""}
            className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-black uppercase disabled:opacity-40 flex items-center gap-1.5">
            <Icon name="power_settings_new" className="text-base" /> Выключить сервер
          </button>
        </div>
        <p className="text-[10px] text-slate-400 mt-2">
          Требует sudoers: см. <code className="bg-slate-100 px-1 rounded">scripts/setup-power-sudoers.sh</code>
        </p>
      </div>

      {/* Logs */}
      {showLogs && (
        <div className="bg-slate-950 text-slate-200 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <Icon name="receipt_long" className="text-base" /> Логи сервера (обновление 5 сек)
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">{logs.length} строк</span>
          </div>
          <div className="font-mono text-[11px] leading-tight space-y-0.5 max-h-96 overflow-y-auto">
            {logs.length === 0 && <div className="text-slate-500">Нет логов.</div>}
            {logs.map((l, i) => {
              const cls = /ERROR|CRITICAL|Traceback/.test(l) ? "text-rose-400"
                : /WARN/.test(l) ? "text-amber-400"
                : /INFO/.test(l) ? "text-sky-400"
                : "text-slate-300";
              return <div key={i} className={cls}>{l}</div>;
            })}
          </div>
        </div>
      )}

      {snap.error && (
        <div className="bg-amber-50 border border-amber-300 text-amber-800 p-3 rounded-xl text-xs">
          ⚠️ {snap.error}
        </div>
      )}
    </div>
  );
}

export default SystemPanel;
'''

def create_panel(dry):
    rel = "src/modules/Admin/SystemPanel.tsx"
    p = ROOT / rel
    if p.is_file():
        print(f"  = {rel} уже есть")
        return 0, 1, 0
    if not dry:
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(PANEL_TSX, encoding="utf-8")
    print(f"  v +{rel}")
    return 1, 0, 0

# ═══════════════════════════════════════════════════════════════════
# 4. App.tsx — route + render + sidebar link
# ═══════════════════════════════════════════════════════════════════
def patch_app(dry):
    rel = "src/App.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # import
    if "SystemPanel" not in text.split("export")[0]:
        imps = list(re.finditer(r'^import[^\n]*\n', text, re.MULTILINE))
        if imps:
            text = text[:imps[-1].end()] + 'import { SystemPanel } from "./modules/Admin/SystemPanel";\n' + text[imps[-1].end():]
            print("  v +import SystemPanel")
            applied += 1

    # Tab type
    if '"system"' not in text.split("type Tab")[1].split("\n")[0] if "type Tab" in text else True:
        text = re.sub(
            r'type\s+Tab\s*=\s*"[^"]+"(?:\s*\|\s*"[^"]+")*',
            lambda m: m.group(0) + ' | "system"' if '"system"' not in m.group(0) else m.group(0),
            text, count=1
        )

    # parseRoute — добавить /admin/system и /system
    if '/admin/system' not in text:
        m = re.search(r'(  if \(p\.startsWith\("/admin/fbox-debug"\)\) return \{ tab: "fbox-debug" \};)', text)
        if m:
            text = text[:m.end()] + '\n  if (p.startsWith("/admin/system")) return { tab: "system" };\n  if (p.startsWith("/system")) return { tab: "system" };' + text[m.end():]
            print("  v +route /admin/system")
            applied += 1
        else:
            m2 = re.search(r'(  if \(p\.startsWith\("/server"\)\) return \{ tab: "server" \};)', text)
            if m2:
                text = text[:m2.start()] + '  if (p.startsWith("/admin/system")) return { tab: "system" };\n  ' + text[m2.start():]
                print("  v +route /admin/system (fallback)")
                applied += 1

    # Sidebar link — поменять "Система" на /admin/system
    # Ищем кнопку "Система" с navigate
    m_sidebar = re.search(r'(<button[^>]*onClick=\{\(\) => navigate\("/admin/server"\)\}[^>]*>[\s\S]{0,300}?Система)', text)
    if m_sidebar:
        text = text[:m_sidebar.start()] + m_sidebar.group(0).replace("/admin/server", "/admin/system").replace('activeTab === "server"', 'activeTab === "system"') + text[m_sidebar.end():]
        print("  v sidebar: /admin/server → /admin/system")
        applied += 1
    else:
        # Fallback: просто добавим кнопку
        m3 = re.search(r'(<button[^>]*onClick=\{\(\) => navigate\("/admin/fbox-debug"\)\})', text)
        if m3:
            new_btn = '''
          <button onClick={() => navigate("/admin/system")}
            className={cn("w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
              activeTab === "system" ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600")}>
            <MaterialIcon name="dns" className="text-xl" />
            <span className="font-semibold text-sm">Система</span>
          </button>'''
            text = text[:m3.start()] + new_btn + text[m3.start():]
            print("  v +sidebar button Система")
            applied += 1

    # Render
    if 'activeTab === "system"' not in text.split("export")[-1]:
        # Найти anchor fbox-debug render
        m_render = re.search(r'(\{activeTab === "fbox-debug" && \()', text)
        if m_render:
            new_render = '''{activeTab === "system" && (
            <motion.div key="system" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full overflow-y-auto">
              <SystemPanel />
            </motion.div>
          )}
          ''' + m_render.group(1)
            text = text[:m_render.start()] + new_render + text[m_render.end():]
            print("  v +render activeTab === system")
            applied += 1

    if applied == 0:
        print("  = всё уже есть")
        return 0, 1, 0
    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0

# ═══════════════════════════════════════════════════════════════════
# 5. setup-power-sudoers.sh
# ═══════════════════════════════════════════════════════════════════
POWER_SH = '''#!/usr/bin/env bash
# setup-power-sudoers.sh — разрешает BoWSys перезагрузку/выключение (для System Panel)
# Запуск: sudo ./scripts/setup-power-sudoers.sh [user]
set -euo pipefail
USER="${1:-bowling}"
FILE="/etc/sudoers.d/bowsys-power"

if [ "$EUID" -ne 0 ]; then echo "Run as root: sudo $0 [user]"; exit 1; fi

cat > "$FILE" <<EOF
# BoWSys — power control из админки (v5.9.2)
$USER ALL=(ALL) NOPASSWD: /usr/bin/systemctl restart bowsys.service
$USER ALL=(ALL) NOPASSWD: /usr/bin/systemctl reboot
$USER ALL=(ALL) NOPASSWD: /usr/bin/systemctl poweroff
EOF
chmod 0440 "$FILE"
echo "✓ $FILE создан"
echo "  Проверка: sudo -u $USER sudo -n systemctl show --property=Version bowsys.service"
'''

def create_power_script(dry):
    rel = "scripts/setup-power-sudoers.sh"
    p = ROOT / rel
    if p.is_file():
        print(f"  = {rel} уже есть")
        return 0, 1, 0
    if not dry:
        p.write_text(POWER_SH, encoding="utf-8")
        import os; os.chmod(p, 0o755)
    print(f"  v +{rel}")
    return 1, 0, 0

# ═══════════════════════════════════════════════════════════════════
# 6. versions → 5.9.2
# ═══════════════════════════════════════════════════════════════════
def bump_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.9.2"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.9.2"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.9.2'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.9.2")
            applied += 1
    return (1 if applied else 0), 0, 0

def main(dry):
    print("v5.9.2: System Panel v2")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("requirements: +psutil",              patch_requirements),
        ("backend: monitor-v2/logs/power",     patch_backend),
        ("SystemPanel.tsx (новый)",            create_panel),
        ("App.tsx: route+render+sidebar",      patch_app),
        ("scripts/setup-power-sudoers.sh",     create_power_script),
        ("versions → 5.9.2",                    bump_versions),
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
        print("")
        print("  ⚙️ На prod: sudo ./scripts/setup-power-sudoers.sh bowling")
        print("")
        print("  Открыть: http://127.0.0.1:3000/admin/system")

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
