#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

FA="server/api/fastapi_app.py"
[[ -f "$FA" ]] || exit 1
[[ -f "server/modules/android_tv_manager.py" ]] || { echo "no android_tv_manager.py — запусти add_android_tv_mvp.sh"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/android-tv-fix-$TS"
mkdir -p "$BACKUP/server/api"
cp "$FA" "$BACKUP/server/api/"
echo "Backup → $BACKUP"

FA="$FA" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FA"]); src = p.read_text()

# ── 1. Import (relative, как все остальные) ──
IMPORT_LINE = 'from ..modules.android_tv_manager import android_tv_mgr\n'
if 'android_tv_mgr' in src and 'from ..modules.android_tv_manager' in src:
    print("  [1] import уже есть")
elif 'from ..modules.lane_utils' in src:
    anchor = 'from ..modules.lane_utils import lane_to_camel, lane_payload, compute_tv_mode\n'
    src = src.replace(anchor, anchor + IMPORT_LINE, 1)
    print("  [1] import добавлен после lane_utils")
else:
    # fallback: после последнего `from ..modules.`
    m = re.search(r'(^from \.\.modules\.[^\n]+\n)(?!.*^from \.\.modules\.)', src, re.MULTILINE | re.DOTALL)
    if not m:
        print("  [FAIL] нет anchor для import")
        sys.exit(2)
    src = src[:m.end()] + IMPORT_LINE + src[m.end():]
    print("  [1] import добавлен (fallback)")

# ── 2. Endpoints — перед monitor-v2 ──
if '/api/android-tv/list' in src:
    print("  [2] endpoints уже есть")
else:
    m2 = re.search(r'^(\s*)@app\.get\("/api/system/monitor-v2"\)', src, re.MULTILINE)
    if not m2:
        print("  [FAIL] monitor-v2 anchor not found")
        sys.exit(3)
    I = m2.group(1)

    endpoints = (
        f'{I}# ═══ Android TV Manager ═══\n'
        f'{I}@app.get("/api/android-tv/list")\n'
        f'{I}async def api_android_tv_list():\n'
        f'{I}    return {{"devices": android_tv_mgr.list()}}\n'
        f'{I}\n'
        f'{I}@app.post("/api/android-tv/discover")\n'
        f'{I}async def api_android_tv_discover(payload: Dict[str, Any] = Body(default={{}})):\n'
        f'{I}    subnet = (payload or {{}}).get("subnet", "192.168.2.0/24")\n'
        f'{I}    found = await android_tv_mgr.discover(subnet)\n'
        f'{I}    return {{"found": found}}\n'
        f'{I}\n'
        f'{I}@app.post("/api/android-tv/heartbeat")\n'
        f'{I}async def api_android_tv_heartbeat(payload: Dict[str, Any] = Body(default={{}}), request: Request = None):\n'
        f'{I}    tv_id = str((payload or {{}}).get("tv_id") or "").strip()\n'
        f'{I}    if not tv_id:\n'
        f'{I}        return {{"error": "tv_id required"}}\n'
        f'{I}    ip = ""\n'
        f'{I}    try:\n'
        f'{I}        ip = request.client.host if request and request.client else ""\n'
        f'{I}    except Exception:\n'
        f'{I}        pass\n'
        f'{I}    return android_tv_mgr.heartbeat(tv_id, url=str((payload or {{}}).get("url") or ""), ua=str((payload or {{}}).get("ua") or ""), ip=ip)\n'
        f'{I}\n'
        f'{I}@app.post("/api/android-tv/{{tv_id}}/bind")\n'
        f'{I}async def api_android_tv_bind(tv_id: str, payload: Dict[str, Any] = Body(default={{}})):\n'
        f'{I}    return android_tv_mgr.upsert(tv_id, {{"lane": (payload or {{}}).get("lane"), "name": (payload or {{}}).get("name") or tv_id, "ip": (payload or {{}}).get("ip") or ""}})\n'
        f'{I}\n'
        f'{I}@app.delete("/api/android-tv/{{tv_id}}")\n'
        f'{I}async def api_android_tv_delete(tv_id: str):\n'
        f'{I}    return {{"ok": android_tv_mgr.remove(tv_id)}}\n'
        f'{I}\n'
        f'{I}@app.post("/api/android-tv/{{tv_id}}/command")\n'
        f'{I}async def api_android_tv_command(tv_id: str, payload: Dict[str, Any] = Body(default={{}})):\n'
        f'{I}    tv = android_tv_mgr.get(tv_id)\n'
        f'{I}    if not tv:\n'
        f'{I}        return {{"error": "unknown tv", "tv_id": tv_id}}\n'
        f'{I}    ip = (payload or {{}}).get("ip") or tv.get("ip") or ""\n'
        f'{I}    if not ip:\n'
        f'{I}        return {{"error": "no ip for this tv"}}\n'
        f'{I}    cmd = str((payload or {{}}).get("cmd") or "").lower()\n'
        f'{I}    try:\n'
        f'{I}        if cmd == "reboot":     return await android_tv_mgr.reboot(ip)\n'
        f'{I}        if cmd == "open_url":   return await android_tv_mgr.open_url(ip, str((payload or {{}}).get("url") or "http://192.168.2.62:3000/tv/1"))\n'
        f'{I}        if cmd == "wake":       return await android_tv_mgr.wake(ip)\n'
        f'{I}        if cmd == "sleep":      return await android_tv_mgr.sleep(ip)\n'
        f'{I}        if cmd == "screen_off": return await android_tv_mgr.screen_off(ip)\n'
        f'{I}        if cmd == "screen_on":  return await android_tv_mgr.screen_on(ip)\n'
        f'{I}        if cmd == "home":       return await android_tv_mgr.keyevent(ip, "HOME")\n'
        f'{I}        if cmd == "back":       return await android_tv_mgr.keyevent(ip, "BACK")\n'
        f'{I}        if cmd == "info":       return {{"info": await android_tv_mgr.info(ip)}}\n'
        f'{I}        return {{"error": f"unknown cmd: {{cmd}}"}}\n'
        f'{I}    except Exception as _e:\n'
        f'{I}        return {{"error": str(_e)}}\n'
        f'{I}\n'
        f'{I}@app.get("/api/android-tv/{{tv_id}}/screenshot")\n'
        f'{I}async def api_android_tv_screenshot(tv_id: str):\n'
        f'{I}    from fastapi.responses import Response\n'
        f'{I}    tv = android_tv_mgr.get(tv_id)\n'
        f'{I}    if not tv:\n'
        f'{I}        return Response(content=b"unknown tv", status_code=404)\n'
        f'{I}    ip = tv.get("ip")\n'
        f'{I}    if not ip:\n'
        f'{I}        return Response(content=b"no ip", status_code=400)\n'
        f'{I}    img = await android_tv_mgr.screencap(ip)\n'
        f'{I}    return Response(content=img, media_type="image/png")\n'
        f'{I}\n'
    )
    src = src[:m2.start()] + endpoints + src[m2.start():]
    print("  [2] endpoints вставлены перед monitor-v2")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }

python3 -m py_compile "$FA" && echo "  ✅ syntax OK" || {
    echo "  ❌ syntax error:"
    python3 -c "import ast; ast.parse(open('$FA').read())" 2>&1 | head -10
    cp "$BACKUP/server/api/fastapi_app.py" "$FA"
    exit 1
}

# ── 3. Проверка ──
echo ""
echo "── Verification ──"
echo -n "  import android_tv_mgr:  "; grep -c 'from ..modules.android_tv_manager import android_tv_mgr' "$FA" || true
echo -n "  /api/android-tv/list:   "; grep -c '/api/android-tv/list' "$FA" || true
echo -n "  discover:               "; grep -c '/api/android-tv/discover' "$FA" || true
echo -n "  heartbeat:              "; grep -c '/api/android-tv/heartbeat' "$FA" || true
echo -n "  bind / delete / cmd:    "; grep -cE '/api/android-tv/\{tv_id\}' "$FA" || true

# ── 4. Restart ──
echo ""
echo "── ПЕРЕЗАПУСК ──"
if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
    sleep 2
    systemctl status bowsys --no-pager -l | head -3
fi

# ── 5. Проверка API ──
echo ""
echo "── Проверка API ──"
sleep 1
echo "  /api/android-tv/list:"
curl -s http://127.0.0.1:3000/api/android-tv/list | python3 -m json.tool 2>&1 | head -10

echo ""
echo "════════ ГОТОВО ════════"
echo "Discovery (найдёт приставки):"
echo "  curl -s -X POST http://127.0.0.1:3000/api/android-tv/discover \\"
echo "    -H 'Content-Type: application/json' -d '{}' | python3 -m json.tool"
echo ""
echo "Если приставки не находятся — на каждой приставке включи ADB:"
echo "  Settings → About → tap 'Build number' 7 times → Developer options → USB debugging ON"
echo "  Затем: adb connect <IP>:5555 (на экране приставки подтвердить RSA)"
