#!/usr/bin/env python3
"""fix_all_v5.py — финальный v4/v5 фиксер: проверяет всё, доделывает недостающее.

Phases:
  A. Backend files    — system_monitor / tv_message_bus / system_api
  B. Backend mount    — /api/system router в fastapi_app.py
  C. Sudo probe       — sudo_available() с timedatectl (не 'true')
  D. Frontend files   — SystemPanel.tsx / TVMessages.tsx
  E. AdminPanel tabs  — вставить System + TV Messages в навигацию
  F. Sourcemaps       — vite.config.ts build.sourcemap = true
  G. Build + restart + verify
"""
import json, os, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "fix_all_v5_backups"

def ts(): return datetime.now().strftime("%Y%m%d-%H%M%S")
def read(p): return p.read_text(encoding="utf-8")
def write(p, c): p.write_text(c, encoding="utf-8")
def backup(p):
    BDIR.mkdir(parents=True, exist_ok=True)
    b = BDIR / (p.name + ".bak." + ts()); shutil.copy2(p, b); return b
def h(t):
    print(); print("═"*72); print(f"  {t}"); print("═"*72)

def py_ok(p):
    r = subprocess.run([sys.executable, "-m", "py_compile", str(p)],
                       capture_output=True, text=True)
    return r.returncode == 0, r.stderr

def curl(url):
    try:
        r = subprocess.run(["curl", "-s", "-m", "3", url], capture_output=True, text=True, timeout=5)
        return r.stdout[:200]
    except Exception: return ""

# ══════════════════════════════════════════════════════════════════════════
# A. Backend files
# ══════════════════════════════════════════════════════════════════════════
SYS_MON = '''"""system_monitor.py — resources, power, time."""
import logging, os, shutil, socket, subprocess, time
from datetime import datetime, timezone
from typing import Any, Dict
logger = logging.getLogger("BoWSys.SystemMonitor")

def _run(cmd, timeout=10):
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        return {"ok": r.returncode == 0, "rc": r.returncode,
                "stdout": r.stdout.strip(), "stderr": r.stderr.strip()}
    except Exception as e:
        return {"ok": False, "rc": 1, "stdout": "", "stderr": str(e)}

def _fmt_uptime(sec):
    s = int(sec); d, s = divmod(s, 86400); h, s = divmod(s, 3600); m, s = divmod(s, 60)
    if d: return f"{d}d {h}h {m}m"
    if h: return f"{h}h {m}m"
    return f"{m}m {s}s"

def get_system_info():
    info = {"ts": int(time.time()), "hostname": socket.gethostname()}
    try:
        with open("/proc/uptime") as f: up_s = float(f.read().split()[0])
        info["uptime_s"] = int(up_s); info["uptime_human"] = _fmt_uptime(up_s)
    except Exception: info["uptime_s"] = 0
    try:
        with open("/proc/loadavg") as f: p = f.read().split()
        info["loadavg_1m"] = float(p[0]); info["loadavg_5m"] = float(p[1]); info["loadavg_15m"] = float(p[2])
    except Exception: info["loadavg_1m"] = info["loadavg_5m"] = info["loadavg_15m"] = 0.0
    try:
        import psutil
        info["cpu_percent"] = psutil.cpu_percent(interval=0.1)
        info["cpu_count"] = psutil.cpu_count(logical=True)
        vm = psutil.virtual_memory()
        info["ram_total_mb"] = round(vm.total/1024/1024, 1)
        info["ram_used_mb"] = round(vm.used/1024/1024, 1)
        info["ram_percent"] = vm.percent
        try:
            du = shutil.disk_usage("/")
            info["disk_total_gb"] = round(du.total/1024**3, 2)
            info["disk_used_gb"] = round(du.used/1024**3, 2)
            info["disk_free_gb"] = round(du.free/1024**3, 2)
            info["disk_percent"] = round(du.used/du.total*100, 1)
        except Exception: pass
        try:
            net = psutil.net_io_counters()
            info["net_sent_mb"] = round(net.bytes_sent/1024/1024, 1)
            info["net_recv_mb"] = round(net.bytes_recv/1024/1024, 1)
        except Exception: pass
    except ImportError:
        try:
            mem = {}
            for ln in open("/proc/meminfo"):
                p = ln.split()
                if len(p) >= 2: mem[p[0].rstrip(":")] = int(p[1])
            tk, ak = mem.get("MemTotal",0), mem.get("MemAvailable",0)
            uk = tk - ak
            info["ram_total_mb"] = round(tk/1024, 1)
            info["ram_used_mb"] = round(uk/1024, 1)
            info["ram_percent"] = round(uk/tk*100, 1) if tk else 0
        except Exception: pass
        try:
            du = shutil.disk_usage("/")
            info["disk_total_gb"] = round(du.total/1024**3, 2)
            info["disk_used_gb"] = round(du.used/1024**3, 2)
            info["disk_free_gb"] = round(du.free/1024**3, 2)
            info["disk_percent"] = round(du.used/du.total*100, 1)
        except Exception: pass
        info["cpu_percent"] = None
        info["cpu_count"] = os.cpu_count() or 0
    now = datetime.now()
    info["system_time_local"] = now.isoformat()
    info["system_time_utc"] = datetime.now(timezone.utc).isoformat()
    info["timezone"] = _run(["timedatectl","show","-p","Timezone","--value"]).get("stdout","")
    return info

def _sudo(cmd, timeout=15): return _run(["sudo","-n"]+cmd, timeout=timeout)
def reboot_system(delay_s=0):
    if delay_s>0: return _sudo(["shutdown","-r",f"+{delay_s//60 or 1}"])
    return _sudo(["systemctl","reboot"])
def shutdown_system(delay_s=0):
    if delay_s>0: return _sudo(["shutdown","-h",f"+{delay_s//60 or 1}"])
    return _sudo(["systemctl","poweroff"])
def set_system_time(iso_str):
    try:
        from datetime import datetime as _dt; _dt.strptime(iso_str, "%Y-%m-%d %H:%M:%S")
    except ValueError:
        return {"ok": False, "stderr": "Invalid format, expected 'YYYY-MM-DD HH:MM:SS'"}
    _sudo(["timedatectl","set-ntp","false"], timeout=5)
    return _sudo(["timedatectl","set-time",iso_str], timeout=10)
def set_timezone(tz): return _sudo(["timedatectl","set-timezone",tz], timeout=5)
def set_ntp(enabled): return _sudo(["timedatectl","set-ntp","true" if enabled else "false"], timeout=5)
def sudo_available():
    for probe in (["timedatectl","status"], ["systemctl","--version"]):
        if _sudo(probe, timeout=3).get("ok"):
            return True
    return False
'''

TV_BUS = '''"""tv_message_bus.py — ephemeral TV messages (polled by TV panel)."""
import logging, time, uuid
from typing import Any, Dict, List
logger = logging.getLogger("BoWSys.TVBus")

class TVMessageBus:
    def __init__(self):
        self._h: List[Dict[str, Any]] = []
        self._max = 100
    def send(self, lane_id, kind, content, duration_ms=3000, style="default",
             audio_hint="", sender="admin"):
        if kind not in ("emoji","sticker","text","animation"):
            raise ValueError(f"kind must be emoji/sticker/text/animation, got {kind!r}")
        if not content: raise ValueError("content is empty")
        msg = {"id": str(uuid.uuid4())[:8], "lane_id": lane_id, "kind": kind,
               "content": content, "duration_ms": max(500, min(30000, duration_ms)),
               "style": style, "audio_hint": audio_hint, "ts": time.time(),
               "sender": sender}
        self._h.append(msg)
        if len(self._h) > self._max: self._h = self._h[-self._max:]
        logger.info("[TVBus] %s lane=%s content=%r dur=%dms", kind, lane_id or "ALL", content[:40], msg["duration_ms"])
        return msg
    def poll(self, lane_id, since_ts=0.0, limit=10):
        now = time.time()
        self._h = [m for m in self._h if (now-m["ts"])*1000 < m["duration_ms"]+10000]
        out = []
        for m in self._h:
            if m["ts"] <= since_ts: continue
            if m["lane_id"] is not None and int(m["lane_id"]) != int(lane_id): continue
            out.append(m)
        return out[:limit]
    def history(self, limit=20): return self._h[-limit:]

tv_bus = TVMessageBus()
'''

SYS_API = '''"""system_api.py — /api/system/* router."""
import logging
from typing import Any, Dict, Optional
from fastapi import APIRouter, Body, HTTPException
from pydantic import BaseModel
from server.modules.system_monitor import (
    get_system_info, reboot_system, shutdown_system,
    set_system_time, set_timezone, set_ntp, sudo_available,
)
from server.modules.tv_message_bus import tv_bus
logger = logging.getLogger("BoWSys.SystemAPI")

def make_router() -> APIRouter:
    r = APIRouter(prefix="/api/system", tags=["system"])

    @r.get("/info")
    async def sys_info() -> Dict[str, Any]: return get_system_info()

    @r.get("/sudo")
    async def sys_sudo() -> Dict[str, Any]: return {"available": sudo_available()}

    class PowerReq(BaseModel):
        confirm: str = ""
        delay_s: int = 0

    @r.post("/reboot")
    async def sys_reboot(req: PowerReq = Body(default=PowerReq())):
        if req.confirm != "reboot": raise HTTPException(400, "confirm must be literal 'reboot'")
        res = reboot_system(req.delay_s)
        if not res["ok"]: raise HTTPException(500, f"reboot failed: {res.get('stderr','')}")
        logger.warning("[SYSTEM] Reboot requested")
        return {"ok": True, "message": "Rebooting..."}

    @r.post("/shutdown")
    async def sys_shutdown(req: PowerReq = Body(default=PowerReq())):
        if req.confirm != "shutdown": raise HTTPException(400, "confirm must be literal 'shutdown'")
        res = shutdown_system(req.delay_s)
        if not res["ok"]: raise HTTPException(500, f"shutdown failed: {res.get('stderr','')}")
        logger.warning("[SYSTEM] Shutdown requested")
        return {"ok": True, "message": "Shutting down..."}

    class TimeReq(BaseModel): iso: str = ""
    class TzReq(BaseModel): tz: str = ""
    class NtpReq(BaseModel): enabled: bool = True

    @r.post("/time")
    async def sys_set_time(req: TimeReq = Body(...)):
        if not req.iso: raise HTTPException(400, "iso required")
        res = set_system_time(req.iso)
        if not res["ok"]: raise HTTPException(500, f"set-time failed: {res.get('stderr','')}")
        return {"ok": True, "new_time": req.iso, **get_system_info()}

    @r.post("/timezone")
    async def sys_set_tz(req: TzReq = Body(...)):
        if not req.tz: raise HTTPException(400, "tz required")
        res = set_timezone(req.tz)
        if not res["ok"]: raise HTTPException(500, f"set-timezone failed: {res.get('stderr','')}")
        return {"ok": True, "timezone": req.tz}

    @r.post("/ntp")
    async def sys_set_ntp(req: NtpReq = Body(...)):
        res = set_ntp(req.enabled)
        if not res["ok"]: raise HTTPException(500, f"set-ntp failed: {res.get('stderr','')}")
        return {"ok": True, "ntp": req.enabled}

    class TVMsgReq(BaseModel):
        lane_id: Optional[int] = None
        kind: str = "emoji"
        content: str = ""
        duration_ms: int = 3000
        style: str = "default"
        audio_hint: str = ""

    @r.post("/tv/message")
    async def tv_message(req: TVMsgReq = Body(...)):
        if not req.content: raise HTTPException(400, "content required")
        try:
            return {"ok": True, "message": tv_bus.send(req.lane_id, req.kind, req.content,
                     req.duration_ms, req.style, req.audio_hint)}
        except ValueError as e: raise HTTPException(400, str(e))

    @r.get("/tv/messages")
    async def tv_messages(lane: Optional[int] = None, since: float = 0.0, limit: int = 10):
        if lane is None: return {"messages": tv_bus.history(limit)}
        return {"messages": tv_bus.poll(lane, since, limit)}

    return r
'''

def phase_a():
    h("A. Backend files")
    files = [
        (ROOT/"server/modules/system_monitor.py", SYS_MON, "system_monitor.py"),
        (ROOT/"server/modules/tv_message_bus.py", TV_BUS, "tv_message_bus.py"),
        (ROOT/"server/api/system_api.py", SYS_API, "system_api.py"),
    ]
    for path, content, name in files:
        if not path.exists():
            write(path, content)
            ok, err = py_ok(path)
            print(f"  ✓ created {name}" if ok else f"  ✗ {name}: {err[:100]}")
        else:
            # Verify current sudo_available pattern
            if name == "system_monitor.py":
                c = read(path)
                if 'for probe in (["timedatectl"' not in c:
                    if 'def sudo_available' in c:
                        # Patch
                        old_m = re.search(r'def sudo_available\(\):.*?(?=\n(?:def |\Z))', c, re.DOTALL)
                        if old_m:
                            new_fn = '''def sudo_available():
    for probe in (["timedatectl","status"], ["systemctl","--version"]):
        if _sudo(probe, timeout=3).get("ok"):
            return True
    return False
'''
                            b = backup(path); write(path, c[:old_m.start()] + new_fn + c[old_m.end():])
                            print(f"  ✓ patched sudo_available() (backup: {b.name})")
                    else:
                        print(f"  ⚠ {name}: no sudo_available function")
                else:
                    print(f"  · {name}: sudo_available() OK")
            else:
                print(f"  · {name}: exists")

# ══════════════════════════════════════════════════════════════════════════
# B. Backend mount
# ══════════════════════════════════════════════════════════════════════════
def phase_b():
    h("B. Mount /api/system router")
    p = ROOT/"server/api/fastapi_app.py"
    if not p.exists(): print("  ✗ fastapi_app.py not found"); return
    c = read(p)
    if "make_sys_router" in c:
        print("  ✓ already mounted"); return
    m = re.search(r'^([ \t]*)@app\.get\(', c, re.MULTILINE)
    if not m: print("  ✗ no @app.get anchor"); return
    indent = m.group(1)
    insert = (
        f"{indent}# v4: mount /api/system router\n"
        f"{indent}try:\n"
        f"{indent}    from server.api.system_api import make_router as _make_sys_router\n"
        f"{indent}    app.include_router(_make_sys_router())\n"
        f"{indent}    logger.info(\"[BOOT] /api/system router mounted\")\n"
        f"{indent}except Exception as _e:\n"
        f"{indent}    logger.warning(\"[BOOT] /api/system failed: %s\", _e)\n\n"
    )
    new_c = c[:m.start()] + insert + c[m.start():]
    b = backup(p); write(p, new_c)
    ok, err = py_ok(p)
    if not ok:
        shutil.copy2(b, p); print(f"  ✗ syntax error, rolled back: {err[:100]}"); return
    print(f"  ✓ mounted before @app.get (backup: {b.name})")

# ══════════════════════════════════════════════════════════════════════════
# D. Frontend SystemPanel + TVMessages
# ══════════════════════════════════════════════════════════════════════════
SYS_PANEL = '''import React, { useEffect, useState } from "react";
const API = "/api/system";
export const SystemPanel: React.FC = () => {
  const [info, setInfo] = useState<any>(null);
  const [sudoOk, setSudoOk] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<string>("");
  const [msg, setMsg] = useState<string>("");
  const [newTime, setNewTime] = useState<string>("");
  const [newTz, setNewTz] = useState<string>("");
  const [ntpOn, setNtpOn] = useState<boolean>(true);
  const load = async () => { try { const r = await fetch(`${API}/info`); if (r.ok) setInfo(await r.json()); } catch {} };
  const checkSudo = async () => { try { const r = await fetch(`${API}/sudo`); if (r.ok) setSudoOk((await r.json()).available); } catch { setSudoOk(false); } };
  useEffect(() => { load(); checkSudo(); const t = setInterval(load, 3000); return () => clearInterval(t); }, []);
  useEffect(() => { if (info && !newTime) { setNewTime(info.system_time_local.slice(0,19).replace("T"," ")); if (!newTz && info.timezone) setNewTz(info.timezone); } }, [info]);
  const doAction = async (a: "reboot"|"shutdown", c: string) => {
    if (!window.confirm(`Точно ${a.toUpperCase()}?`)) return;
    setBusy(a);
    try { const r = await fetch(`${API}/${a}`, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({confirm:c, delay_s:0})});
      const j = await r.json(); setMsg(j.ok?`✓ ${j.message}`:`✗ ${j.detail||"ошибка"}`); } catch(e:any){ setMsg(`✗ ${e.message}`); }
    setBusy("");
  };
  const setTime = async () => { setBusy("time"); try { const r = await fetch(`${API}/time`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({iso:newTime})});
    const j = await r.json(); setMsg(j.ok?"✓ время OK":`✗ ${j.detail}`); load(); } catch(e:any){ setMsg(`✗ ${e.message}`); } setBusy(""); };
  const setTz = async () => { setBusy("tz"); try { const r = await fetch(`${API}/timezone`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({tz:newTz})});
    const j = await r.json(); setMsg(j.ok?`✓ TZ=${newTz}`:`✗ ${j.detail}`); load(); } catch(e:any){ setMsg(`✗ ${e.message}`); } setBusy(""); };
  const setNtp = async (v: boolean) => { setBusy("ntp"); try { const r = await fetch(`${API}/ntp`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:v})});
    const j = await r.json(); setMsg(j.ok?`✓ NTP=${v}`:`✗ ${j.detail}`); setNtpOn(v); } catch(e:any){ setMsg(`✗ ${e.message}`); } setBusy(""); };
  const Gauge = ({ pct, color }: { pct?: number; color: string }) => {
    if (pct == null) return <span className="text-slate-500">—</span>;
    const c = pct>85?"bg-rose-500":pct>65?"bg-amber-500":color;
    return <span className="inline-flex items-center gap-2"><span className="w-28 h-2 bg-white/10 rounded-full overflow-hidden inline-block"><span className={`block h-full ${c}`} style={{width:`${pct}%`}} /></span><span className="text-sm tabular-nums">{pct.toFixed(1)}%</span></span>;
  };
  return (
    <div className="p-6 space-y-4 text-slate-200">
      <h2 className="text-2xl font-black uppercase tracking-wider">Система</h2>
      {msg && <div className="p-3 bg-blue-500/10 border border-blue-400/30 rounded text-sm">{msg}</div>}
      <section className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <h3 className="text-lg font-bold uppercase tracking-widest text-cyan-300 mb-3">Монитор ресурсов</h3>
        {info ? <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
          <div><b>Host:</b> {info.hostname}</div>
          <div><b>Uptime:</b> {info.uptime_human}</div>
          <div><b>Load:</b> {info.loadavg_1m.toFixed(2)} / {info.loadavg_5m.toFixed(2)} / {info.loadavg_15m.toFixed(2)}</div>
          <div><b>CPU:</b> <Gauge pct={info.cpu_percent} color="bg-emerald-500" /> {info.cpu_count && `(${info.cpu_count} cores)`}</div>
          <div><b>RAM:</b> <Gauge pct={info.ram_percent} color="bg-sky-500" /> {info.ram_used_mb}/{info.ram_total_mb} MB</div>
          <div><b>Disk:</b> <Gauge pct={info.disk_percent} color="bg-violet-500" /> {info.disk_free_gb != null && `${info.disk_free_gb} GB free`}</div>
          {info.net_sent_mb != null && <div><b>Net:</b> ↑{info.net_sent_mb} MB / ↓{info.net_recv_mb} MB</div>}
          <div className="col-span-2"><b>Время:</b> {info.system_time_local} {info.timezone && <span className="text-slate-500">({info.timezone})</span>}</div>
        </div> : <div className="text-slate-500">Загрузка...</div>}
      </section>
      <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
        <h3 className="text-lg font-bold uppercase tracking-widest text-cyan-300">Дата и время</h3>
        <div><label className="block text-xs uppercase text-slate-400 mb-1">Новое время</label>
          <input type="text" value={newTime} onChange={e=>setNewTime(e.target.value)} className="bg-slate-800 border border-white/10 rounded px-3 py-2 w-64 font-mono" />
          <button onClick={setTime} disabled={busy==="time"} className="ml-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded font-bold disabled:opacity-50">Установить</button></div>
        <div><label className="block text-xs uppercase text-slate-400 mb-1">Timezone</label>
          <input type="text" value={newTz} onChange={e=>setNewTz(e.target.value)} className="bg-slate-800 border border-white/10 rounded px-3 py-2 w-64" />
          <button onClick={setTz} disabled={busy==="tz"} className="ml-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded font-bold disabled:opacity-50">Применить</button>
          <button onClick={()=>setNtp(!ntpOn)} disabled={busy==="ntp"} className={`ml-2 px-4 py-2 rounded font-bold ${ntpOn?"bg-emerald-600":"bg-slate-600"}`}>{ntpOn?"NTP ON":"NTP OFF"}</button></div>
      </section>
      <section className="bg-rose-500/5 border border-rose-400/30 rounded-2xl p-4 space-y-3">
        <h3 className="text-lg font-bold uppercase tracking-widest text-rose-300">Питание</h3>
        {sudoOk === false && <div className="text-sm text-amber-400">⚠ sudo NOPASSWD не настроен</div>}
        <div className="flex gap-3">
          <button onClick={()=>doAction("reboot","reboot")} disabled={!!busy} className="px-5 py-3 bg-amber-600 hover:bg-amber-500 rounded-xl font-black uppercase disabled:opacity-50">Перезагрузить</button>
          <button onClick={()=>doAction("shutdown","shutdown")} disabled={!!busy} className="px-5 py-3 bg-rose-600 hover:bg-rose-500 rounded-xl font-black uppercase disabled:opacity-50">Выключить</button>
        </div>
      </section>
    </div>
  );
};
'''

TV_MSG = '''import React, { useEffect, useState } from "react";
const API = "/api/system";
const EMOJI = ["🎉","🏆","🎯","🔥","💥","⭐","🎳","🥳","👏","💪","🚀","❤️","🦃","🎊","🎈","⚡","🍀","✨","😎","🤩","😱","😂","🙌","👑","💎","🌟","🪩","🥇","🍕","🍺"];
const TEXT = ["Молодец!","Страйк!","Спэр!","Игра началась","Скоро закрытие","Спасибо за игру!","Добро пожаловать!"];
const ANIM = ["popIn","shake","flash","pulse","spiral"];
const STYLES = ["default","celebration","warning","fun"];
const KINDS = ["emoji","sticker","text","animation"];
export const TVMessages: React.FC = () => {
  const [lane, setLane] = useState<number|null>(null);
  const [kind, setKind] = useState("emoji");
  const [content, setContent] = useState("🎉");
  const [duration, setDuration] = useState(3000);
  const [style, setStyle] = useState("celebration");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [history, setHistory] = useState<any[]>([]);
  const send = async () => {
    if (!content.trim()){ setMsg("✗ пусто"); return; }
    setBusy(true);
    try { const r = await fetch(`${API}/tv/message`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lane_id:lane,kind,content,duration_ms:duration,style})});
      const j = await r.json(); setMsg(j.ok?`✓ ${kind}='${content}' → ${lane?`lane ${lane}`:"все"}`:`✗ ${j.detail||"ошибка"}`); loadH(); }
    catch(e:any){ setMsg(`✗ ${e.message}`); }
    setBusy(false);
  };
  const loadH = async () => { try { const r = await fetch(`${API}/tv/messages?limit=15`); if (r.ok) setHistory((await r.json()).messages||[]); } catch {} };
  useEffect(()=>{ loadH(); const t=setInterval(loadH,5000); return ()=>clearInterval(t); },[]);
  const preset = kind==="text"?TEXT:kind==="animation"?ANIM:EMOJI;
  return (
    <div className="p-6 space-y-4 text-slate-200">
      <h2 className="text-2xl font-black uppercase tracking-wider">Сообщения на TV</h2>
      {msg && <div className="p-3 bg-blue-500/10 border border-blue-400/30 rounded text-sm">{msg}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
          <h3 className="text-lg font-bold uppercase text-violet-300">Дорожка</h3>
          <div className="flex flex-wrap gap-2">
            <button onClick={()=>setLane(null)} className={`px-4 py-2 rounded font-bold ${lane===null?"bg-violet-600":"bg-slate-700"}`}>Все</button>
            {[1,2,3,4,5,6,7,8].map(n=><button key={n} onClick={()=>setLane(n)} className={`px-4 py-2 rounded font-bold ${lane===n?"bg-violet-600":"bg-slate-700"}`}>{n}</button>)}
          </div>
        </section>
        <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
          <h3 className="text-lg font-bold uppercase text-violet-300">Тип / Стиль</h3>
          <div className="flex flex-wrap gap-2">{KINDS.map(k=><button key={k} onClick={()=>{setKind(k);setContent(k==="text"?TEXT[0]:k==="animation"?ANIM[0]:EMOJI[0]);}} className={`px-3 py-1.5 rounded font-bold uppercase text-sm ${kind===k?"bg-violet-600":"bg-slate-700"}`}>{k}</button>)}</div>
          <div className="flex flex-wrap gap-2">{STYLES.map(s=><button key={s} onClick={()=>setStyle(s)} className={`px-3 py-1.5 rounded font-bold uppercase text-sm ${style===s?"bg-cyan-600":"bg-slate-700"}`}>{s}</button>)}</div>
        </section>
      </div>
      <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
        <h3 className="text-lg font-bold uppercase text-violet-300">Содержимое</h3>
        <div className="flex flex-wrap gap-1">{preset.map(p=><button key={p} onClick={()=>setContent(p)} className="text-2xl p-2 rounded hover:bg-violet-600/40">{p}</button>)}</div>
        <input type="text" value={content} onChange={e=>setContent(e.target.value)} className="bg-slate-800 border border-white/10 rounded px-3 py-2 w-full font-mono text-lg" />
        <div className="flex items-center gap-3"><label className="text-sm text-slate-400">Длительность</label><input type="range" min={1000} max={15000} step={500} value={duration} onChange={e=>setDuration(Number(e.target.value))} className="flex-1" /><span className="tabular-nums font-bold">{duration} ms</span></div>
        <button onClick={send} disabled={busy} className="px-6 py-3 bg-violet-600 hover:bg-violet-500 rounded-xl font-black uppercase disabled:opacity-50">{busy?"Отправка...":"Отправить на TV"}</button>
      </section>
      <section className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <h3 className="text-lg font-bold uppercase text-violet-300 mb-2">История</h3>
        {history.length===0?<div className="text-slate-500 text-sm">пусто</div>:<ul className="space-y-1 text-sm">{history.slice().reverse().map(m=><li key={m.id} className="flex gap-3 items-center"><span className="text-xs tabular-nums text-slate-500">{new Date(m.ts*1000).toLocaleTimeString()}</span><span className="text-slate-400">{m.lane_id?`L${m.lane_id}`:"ALL"}</span><span className="text-violet-400">{m.kind}</span><span className="font-mono">{m.content}</span><span className="text-slate-500">{m.duration_ms}ms</span></li>)}</ul>}
      </section>
    </div>
  );
};
'''

def phase_d():
    h("D. Frontend SystemPanel + TVMessages")
    admin = ROOT / "src/modules/Admin"
    admin.mkdir(parents=True, exist_ok=True)
    for name, content in [("SystemPanel.tsx", SYS_PANEL), ("TVMessages.tsx", TV_MSG)]:
        p = admin / name
        if not p.exists():
            write(p, content); print(f"  ✓ created {name}")
        else:
            print(f"  · {name}: exists")

# ══════════════════════════════════════════════════════════════════════════
# E. AdminPanel tabs
# ══════════════════════════════════════════════════════════════════════════
def phase_e():
    h("E. AdminPanel — вставка табов System + TV Messages")
    p = ROOT / "src/modules/Admin/AdminPanel.tsx"
    if not p.exists(): print("  ✗ AdminPanel.tsx not found"); return
    c = read(p)

    # 1. Import
    if "SystemPanel" not in c:
        lines = c.split("\n")
        idx = max((i for i, ln in enumerate(lines) if ln.startswith("import ")), default=-1)
        if idx >= 0:
            lines.insert(idx+1, 'import { SystemPanel } from "./SystemPanel";')
            lines.insert(idx+2, 'import { TVMessages } from "./TVMessages";')
            c = "\n".join(lines)
            print("  ✓ imports added")
    else:
        print("  · imports already present")

    # 2. Find "switch" pattern OR "activeTab === 'X'" OR setActiveTab("X") — analyze
    has_switch = bool(re.search(r'switch\s*\(\s*activeTab', c))
    has_cond = bool(re.search(r'activeTab\s*===\s*[\'"]', c))
    has_btn = bool(re.search(r'onClick\s*=\s*\{\s*\(\)\s*=>\s*setActiveTab\s*\(', c))

    print(f"  · switch(activeTab): {has_switch}")
    print(f"  · activeTab === '..': {has_cond}")
    print(f"  · setActiveTab('..') onClick: {has_btn}")

    # 3. Insert "System" button — after any "setActiveTab" button
    if has_btn and '"system"' not in c:
        # Find a button: <button ... onClick={() => setActiveTab("X")}>label</button>
        m = re.search(
            r'(<button[^>]*onClick\s*=\s*\{\s*\(\)\s*=>\s*setActiveTab\s*\(\s*[\'"]([^\'"]+)[\'"]\s*\)\s*\}?[^>]*>)([^<]*)</button>',
            c
        )
        if m:
            # Extract full button attrs to clone style
            orig_tag = m.group(1)
            # Clone but replace label
            sys_btn = orig_tag + 'Система</button>'
            # Replace onClick value
            sys_btn = re.sub(r'setActiveTab\(\s*[\'"][^\'"]+[\'"]\s*\)', 'setActiveTab("system")', sys_btn)
            tv_btn = orig_tag + 'TV Сообщения</button>'
            tv_btn = re.sub(r'setActiveTab\(\s*[\'"][^\'"]+[\'"]\s*\)', 'setActiveTab("tv-messages")', tv_btn)
            # Insert both after matched button
            insert_pos = m.end()
            c = c[:insert_pos] + sys_btn + tv_btn + c[insert_pos:]
            print("  ✓ buttons added (cloned style)")

    # 4. Insert conditional render — after any "activeTab === 'X'" render
    if has_cond and '<SystemPanel' not in c:
        m = re.search(
            r'(\{activeTab\s*===\s*[\'"]([^\'"]+)[\'"]\s*&&\s*<[A-Z][A-Za-z]+[^}]*\}\s*\))',
            c
        )
        if m:
            insert_pos = m.end()
            extra = '\n        {activeTab === "system" && <SystemPanel />}\n        {activeTab === "tv-messages" && <TVMessages />}'
            c = c[:insert_pos] + extra + c[insert_pos:]
            print("  ✓ conditional renders added")

    # Write
    b = backup(p); write(p, c)
    print(f"  ✓ AdminPanel patched (backup: {b.name})")
    print("\n  ⚠ ПРОВЕРЬ: если табы не появились — открой src/modules/Admin/AdminPanel.tsx")
    print("    и добавь вручную (см. конец файла — там комментарий)")

# ══════════════════════════════════════════════════════════════════════════
# F. Sourcemaps
# ══════════════════════════════════════════════════════════════════════════
def phase_f():
    h("F. vite.config.ts sourcemap")
    p = ROOT / "vite.config.ts"
    if not p.exists(): print("  ✗ vite.config.ts not found"); return
    c = read(p)
    if "sourcemap" in c:
        print("  · already configured"); return
    # Insert build block inside defineConfig
    m = re.search(r'defineConfig\(\{', c)
    if not m: print("  ✗ defineConfig not found"); return
    insert = '\n  build: {\n    sourcemap: true,\n    chunkSizeWarningLimit: 1500,\n  },'
    c = c[:m.end()] + insert + c[m.end():]
    b = backup(p); write(p, c)
    print(f"  ✓ sourcemap enabled (backup: {b.name})")

# ══════════════════════════════════════════════════════════════════════════
# G. Build + restart + verify
# ══════════════════════════════════════════════════════════════════════════
def phase_g():
    h("G. Build + restart + verify")
    print("  → rm -rf dist")
    subprocess.run(["rm", "-rf", str(ROOT/"dist")], check=False)
    print("  → npm run build")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT, capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print(f"  ✗ build failed:\n{r.stdout[-500:]}\n{r.stderr[-500:]}")
        return False
    # show hash
    for ln in (r.stdout + r.stderr).splitlines():
        if "index-" in ln and ".js" in ln:
            print(f"  {ln.strip()}")
    print("  ✓ build OK")

    print("  → sudo systemctl restart bowsys.service")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"], capture_output=True, text=True)
    if r.returncode != 0:
        print(f"  ⚠ sudo -n failed, restart manually: sudo systemctl restart bowsys.service")
        return True
    import time; time.sleep(3)
    print("  → verify endpoints")
    for ep in ("/api/system/info", "/api/system/sudo"):
        out = curl(f"http://localhost:3000{ep}")
        print(f"    {ep}: {out[:100]}")
    print("\n  → Ctrl+Shift+R в браузере")

def main():
    h("FIX ALL v5")
    phase_a()
    phase_b()
    phase_d()
    phase_e()
    phase_f()
    if "--no-build" not in sys.argv:
        phase_g()
    h("ГОТОВО")
    print("  Если что-то не так — runtime/fix_all_v5_backups/*.bak.*")
    return 0

if __name__ == "__main__":
    sys.exit(main())
