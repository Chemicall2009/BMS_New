#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

FA="server/api/fastapi_app.py"
[[ -f "$FA" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/ads-b2-$TS"
mkdir -p "$BACKUP/server/api"
cp "$FA" "$BACKUP/server/api/"
echo "Backup → $BACKUP"

FA="$FA" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FA"]); src = p.read_text()

if '/api/ads' in src and 'ads_mgr' in src:
    print("  [skip] endpoints уже есть")
    sys.exit(0)

# 1. Import
if 'from ..modules.ads_manager import ads_mgr' not in src:
    anchor = re.search(r'(^from\s+\.\.modules\.[^\n]+\n)', src, re.MULTILINE)
    if not anchor:
        print("  [FAIL] import anchor"); sys.exit(2)
    src = src[:anchor.end()] + 'from ..modules.ads_manager import ads_mgr\n' + src[anchor.end():]
    print("  [1] import ads_mgr")

# 2. Найти anchor — @app.get("/api/settings")
anchor = re.search(r'(\n    @app\.get\("/api/settings"\))', src)
if not anchor:
    print("  [FAIL] /api/settings anchor"); sys.exit(3)

endpoints = '''

    # ══════ Ads ══════
    @app.get("/api/ads")
    async def api_ads_list():
        return {"ads": ads_mgr.list(), "settings": (settings_mgr.get() or {}).get("adsSettings", {})}

    @app.post("/api/ads/upload")
    async def api_ads_upload(request: Request):
        try:
            form = await request.form()
        except Exception as e:
            raise HTTPException(400, f"multipart required: {e}")
        up = form.get("file")
        if up is None:
            raise HTTPException(400, "field 'file' required")
        data = await up.read()
        name = str(form.get("name") or "Реклама")[:100]
        try:
            duration = float(form.get("duration_sec", 10) or 10)
        except Exception:
            duration = 10.0
        duration = max(3.0, min(60.0, duration))
        target = str(form.get("target", "both")).lower()
        if target not in ("idle", "sleep", "both"): target = "both"
        try:
            ad = ads_mgr.add_video(name, data, duration_sec=duration, target=target)
        except ValueError as ve:
            raise HTTPException(400, str(ve))
        try: await ws_hub.broadcast("ADS_UPDATE", {"ads": ads_mgr.list()})
        except Exception: pass
        return {"ok": True, "ad": ad}

    @app.post("/api/ads/create")
    async def api_ads_create(payload: Dict[str, Any] = Body(default={})):
        tpl = str(payload.get("template") or "").strip()
        params = payload.get("params") or {}
        name = str(payload.get("name") or f"CSS: {tpl}")[:100]
        try:
            duration = float(payload.get("duration_sec", 8) or 8)
        except Exception: duration = 8.0
        duration = max(3.0, min(60.0, duration))
        target = str(payload.get("target", "both")).lower()
        if target not in ("idle", "sleep", "both"): target = "both"
        try:
            ad = ads_mgr.add_css(name, tpl, params, duration_sec=duration, target=target)
        except ValueError as ve:
            raise HTTPException(400, str(ve))
        try: await ws_hub.broadcast("ADS_UPDATE", {"ads": ads_mgr.list()})
        except Exception: pass
        return {"ok": True, "ad": ad}

    @app.delete("/api/ads/{ad_id}")
    async def api_ads_delete(ad_id: str):
        if not ads_mgr.delete(ad_id): raise HTTPException(404, "ad not found")
        try: await ws_hub.broadcast("ADS_UPDATE", {"ads": ads_mgr.list()})
        except Exception: pass
        return {"ok": True}

    @app.put("/api/ads/{ad_id}")
    async def api_ads_update(ad_id: str, payload: Dict[str, Any] = Body(default={})):
        ad = ads_mgr.update(ad_id, payload or {})
        if not ad: raise HTTPException(404, "ad not found")
        try: await ws_hub.broadcast("ADS_UPDATE", {"ads": ads_mgr.list()})
        except Exception: pass
        return {"ok": True, "ad": ad}

    @app.post("/api/ads/reorder")
    async def api_ads_reorder(payload: Dict[str, Any] = Body(default={})):
        order = payload.get("order") or []
        if not isinstance(order, list): raise HTTPException(400, "order must be list")
        ads_mgr.reorder([str(x) for x in order])
        try: await ws_hub.broadcast("ADS_UPDATE", {"ads": ads_mgr.list()})
        except Exception: pass
        return {"ok": True, "ads": ads_mgr.list()}

    @app.get("/api/ads/{ad_id}/file")
    async def api_ads_file(ad_id: str):
        from fastapi.responses import FileResponse as _FR
        ad = ads_mgr.get(ad_id)
        if not ad: raise HTTPException(404, "ad not found")
        path = ads_mgr.get_file_path(ad_id)
        if not path: raise HTTPException(404, "file missing")
        return _FR(str(path), media_type=ad.get("mime", "application/octet-stream"),
                   headers={"Cache-Control": "public, max-age=3600"})

    @app.put("/api/settings/ads")
    async def api_ads_settings_update(payload: Dict[str, Any] = Body(default={})):
        current = (settings_mgr.get() or {}).get("adsSettings", {}) or {}
        merged = {**current, **(payload or {})}
        settings_mgr.update({"adsSettings": merged})
        try: await ws_hub.broadcast("SETTINGS_UPDATE", {"settings": settings_mgr.get()})
        except Exception: pass
        return {"ok": True, "adsSettings": merged}
'''

src = src[:anchor.start()] + endpoints + src[anchor.start():]
p.write_text(src)
print("  [2] 7 endpoints вставлены")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }

python3 -m py_compile "$FA" && echo "  ✅ syntax OK" || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }

echo ""
echo "── Verification ──"
echo -n "  /api/ads:                "; grep -c '"/api/ads' "$FA"
echo -n "  /api/settings/ads:       "; grep -c '/api/settings/ads' "$FA"
echo -n "  import ads_mgr:          "; grep -c 'from ..modules.ads_manager import ads_mgr' "$FA"

echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.62 ./scripts/deploy.sh"
echo "  # Проверка:"
echo "  curl -s http://192.168.2.62:3000/api/ads | python3 -m json.tool"
