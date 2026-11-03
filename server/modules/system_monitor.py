"""system_monitor.py — resources, power, time. Optional psutil fallback to /proc."""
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

def get_system_info() -> Dict[str, Any]:
    info = {"ts": int(time.time()), "hostname": socket.gethostname()}
    try:
        with open("/proc/uptime") as f:
            up_s = float(f.read().split()[0])
        info["uptime_s"] = int(up_s)
        info["uptime_human"] = _fmt_uptime(up_s)
    except Exception: info["uptime_s"] = 0
    try:
        with open("/proc/loadavg") as f:
            p = f.read().split()
        info["loadavg_1m"], info["loadavg_5m"], info["loadavg_15m"] = float(p[0]), float(p[1]), float(p[2])
    except Exception:
        info["loadavg_1m"] = info["loadavg_5m"] = info["loadavg_15m"] = 0.0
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
            tk, ak = mem.get("MemTotal", 0), mem.get("MemAvailable", 0)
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
    info["timezone"] = _run(["timedatectl", "show", "-p", "Timezone", "--value"]).get("stdout", "")
    return info

def _sudo(cmd, timeout=15):
    return _run(["sudo", "-n"] + cmd, timeout=timeout)

def reboot_system(delay_s=0):
    if delay_s > 0: return _sudo(["shutdown", "-r", f"+{delay_s//60 or 1}"])
    return _sudo(["systemctl", "reboot"])

def shutdown_system(delay_s=0):
    if delay_s > 0: return _sudo(["shutdown", "-h", f"+{delay_s//60 or 1}"])
    return _sudo(["systemctl", "poweroff"])

def set_system_time(iso_str):
    try:
        from datetime import datetime as _dt
        _dt.strptime(iso_str, "%Y-%m-%d %H:%M:%S")
    except ValueError:
        return {"ok": False, "stderr": f"Invalid format, expected 'YYYY-MM-DD HH:MM:SS'"}
    _sudo(["timedatectl", "set-ntp", "false"], timeout=5)
    return _sudo(["timedatectl", "set-time", iso_str], timeout=10)

def set_timezone(tz):
    return _sudo(["timedatectl", "set-timezone", tz], timeout=5)

def set_ntp(enabled):
    return _sudo(["timedatectl", "set-ntp", "true" if enabled else "false"], timeout=5)

def sudo_available():
    """Probe with a whitelisted command (timedatectl), not 'true' (not in sudoers)."""
    for probe in (["timedatectl", "status"], ["systemctl", "--version"]):
        r = _sudo(probe, timeout=3)
        if r.get("ok"):
            return True
    return False
