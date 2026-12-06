"""system_api.py — /api/system/* router: monitor + power + time + tv messages."""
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
    async def sys_info() -> Dict[str, Any]:
        return get_system_info()

    @r.get("/sudo")
    async def sys_sudo() -> Dict[str, Any]:
        return {"available": sudo_available()}

    class PowerReq(BaseModel):
        confirm: str = ""
        delay_s: int = 0

    @r.post("/restart-service")
    async def sys_restart_service():
        import os, sys, time, threading, subprocess
        logger.warning("[SYSTEM] Server process restart requested via admin")

        def _do_restart():
            time.sleep(0.5)
            try:
                chk = subprocess.run(
                    ["systemctl", "is-active", "--quiet", "bowsys.service"],
                    timeout=3
                )
                if chk.returncode == 0:
                    subprocess.Popen(["sudo", "-n", "systemctl", "restart", "bowsys.service"])
                    return
            except Exception:
                pass
            # Фолбэк для ручного запуска (nohup .venv/bin/python -m server.main):
            # запускаем новый процесс с задержкой 0.8с и завершаем текущий, чтобы освободить порт 8000
            cmd = f"sleep 0.8 && exec {sys.executable} -m server.main >> ~/bowsys.log 2>&1"
            subprocess.Popen(
                ["/bin/sh", "-c", cmd],
                cwd=os.getcwd(),
                start_new_session=True,
                close_fds=True,
            )
            os._exit(0)

        threading.Thread(target=_do_restart, daemon=True).start()
        return {"ok": True, "restarting": True, "message": "Процесс сервера перезапускается..."}

    @r.post("/reboot")
    async def sys_reboot(req: PowerReq = Body(default=PowerReq())):
        if req.confirm != "reboot":
            raise HTTPException(400, "confirm must be literal 'reboot'")
        res = reboot_system(req.delay_s)
        if not res["ok"]:
            raise HTTPException(500, f"reboot failed: {res.get('stderr','')}")
        logger.warning("[SYSTEM] Reboot requested via admin")
        return {"ok": True, "message": "Rebooting..."}

    @r.post("/shutdown")
    async def sys_shutdown(req: PowerReq = Body(default=PowerReq())):
        if req.confirm != "shutdown":
            raise HTTPException(400, "confirm must be literal 'shutdown'")
        res = shutdown_system(req.delay_s)
        if not res["ok"]:
            raise HTTPException(500, f"shutdown failed: {res.get('stderr','')}")
        logger.warning("[SYSTEM] Shutdown requested via admin")
        return {"ok": True, "message": "Shutting down..."}

    class TimeReq(BaseModel):
        iso: str = ""
    class TzReq(BaseModel):
        tz: str = ""
    class NtpReq(BaseModel):
        enabled: bool = True

    @r.post("/time")
    async def sys_set_time(req: TimeReq = Body(...)):
        if not req.iso:
            raise HTTPException(400, "iso required ('YYYY-MM-DD HH:MM:SS')")
        res = set_system_time(req.iso)
        if not res["ok"]:
            raise HTTPException(500, f"set-time failed: {res.get('stderr','')}")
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
            msg = tv_bus.send(req.lane_id, req.kind, req.content, req.duration_ms,
                              req.style, req.audio_hint)
            return {"ok": True, "message": msg}
        except ValueError as e:
            raise HTTPException(400, str(e))

    @r.get("/tv/messages")
    async def tv_messages(lane: Optional[int] = None, since: float = 0.0, limit: int = 10):
        if lane is None:
            return {"messages": tv_bus.history(limit)}
        return {"messages": tv_bus.poll(lane, since, limit)}

    return r
