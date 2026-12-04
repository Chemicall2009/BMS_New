#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

AM="server/modules/ads_manager.py"
FA="server/api/fastapi_app.py"
[[ -f "$AM" ]] && [[ -f "$FA" ]] || { echo "no files"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/ads-html-bk-$TS"
mkdir -p "$BACKUP/server/modules" "$BACKUP/server/api"
cp "$AM" "$BACKUP/server/modules/"
cp "$FA" "$BACKUP/server/api/"
echo "Backup → $BACKUP"

# ─── ads_manager.py ───
AM="$AM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["AM"]); src = p.read_text()

# 1a. add_html — перед def delete
if 'def add_html' not in src:
    m = re.search(r'(\n    def delete\(self, ad_id: str\) -> bool:)', src)
    if not m:
        print("  [FAIL] delete marker"); sys.exit(2)
    method = '''
    def add_html(self, name: str, html: str, duration_sec: float = 10,
                 target: str = "both") -> Dict[str, Any]:
        if not html or not html.strip():
            raise ValueError("HTML пустой")
        ad_id = f"ad_{int(time.time())}_{uuid.uuid4().hex[:6]}"
        filename = f"{ad_id}.html"
        (ADS_DIR / filename).write_text(html, encoding="utf-8")
        ad = {
            "id": ad_id, "name": name or "HTML Ad", "ad_type": "html",
            "filename": filename, "mime": "text/html", "kind": "html",
            "size": len(html.encode("utf-8")), "duration_sec": float(duration_sec),
            "priority": len(self._data.get("ads", [])) + 1,
            "enabled": True, "target": target,
            "schedule": {"from": "00:00", "to": "23:59", "days": [1,2,3,4,5,6,7]},
            "css_template": None,
            "created_at": time.time(), "updated_at": time.time(),
        }
        self._data.setdefault("ads", []).append(ad)
        self._save()
        return ad
'''
    src = src[:m.start()] + method + src[m.start():]
    print("  [1a] add_html")

# 1b. list() — raw_url для html
old = '''            d = dict(a)
            d["url"] = f"/api/ads/{d['id']}/file" if d.get("filename") else None
            out.append(d)'''
new = '''            d = dict(a)
            d["url"] = f"/api/ads/{d['id']}/file" if d.get("filename") else None
            if d.get("ad_type") == "html":
                d["raw_url"] = f"/api/ads/{d['id']}/raw"
            out.append(d)'''
if 'd["raw_url"]' not in src and old in src:
    src = src.replace(old, new, 1)
    print("  [1b] list(): raw_url")

# 1c. update() — html patch
old2 = '''                allowed = {"name", "enabled", "priority", "target", "duration_sec"}
                for k, v in (patch or {}).items():
                    if k in allowed: a[k] = v
                a["updated_at"] = time.time()'''
new2 = '''                allowed = {"name", "enabled", "priority", "target", "duration_sec"}
                for k, v in (patch or {}).items():
                    if k in allowed: a[k] = v
                _new_html = (patch or {}).get("html")
                if _new_html and a.get("ad_type") == "html":
                    _fn = a.get("filename")
                    if _fn:
                        try:
                            (ADS_DIR / _fn).write_text(str(_new_html), encoding="utf-8")
                            a["size"] = len(str(_new_html).encode("utf-8"))
                        except Exception as e:
                            logger.warning("[Ads] html update failed: %s", e)
                a["updated_at"] = time.time()'''
if '_new_html' not in src and old2 in src:
    src = src.replace(old2, new2, 1)
    print("  [1c] update(): html patch")

p.write_text(src)
PY
python3 -m py_compile "$AM" && echo "  ✅ ads_manager OK" || { cp "$BACKUP/server/modules/ads_manager.py" "$AM"; exit 1; }

# ─── fastapi_app.py ───
FA="$FA" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FA"]); src = p.read_text()

if '/api/ads/paste' in src:
    print("  [skip] endpoints есть")
    sys.exit(0)

# Anchor: return из /api/ads
m = re.search(r'(@app\.get\("/api/ads"\)[\s\S]*?return\s+[^\n]+\n)', src)
if not m:
    print("  [FAIL] /api/ads anchor"); sys.exit(2)

endpoints = '''

    @app.post("/api/ads/paste")
    async def api_ads_paste(payload: Dict[str, Any] = Body(default={})):
        """Создать/обновить HTML-рекламу из полного HTML-скрипта."""
        html = str(payload.get("html") or "").strip()
        if not html:
            raise HTTPException(400, "html required")
        if len(html) > 500_000:
            raise HTTPException(413, "html макс 500 KB")
        name = str(payload.get("name") or "Реклама")[:100]
        try:
            duration = float(payload.get("duration_sec", 10) or 10)
        except Exception:
            duration = 10.0
        duration = max(3.0, min(120.0, duration))
        target = str(payload.get("target", "both")).lower()
        if target not in ("idle", "sleep", "both"): target = "both"
        edit_id = payload.get("id")
        try:
            if edit_id:
                ad = ads_mgr.update(str(edit_id), {
                    "name": name, "duration_sec": duration,
                    "target": target, "html": html,
                })
                if not ad: raise HTTPException(404, "ad not found")
            else:
                ad = ads_mgr.add_html(name, html, duration_sec=duration, target=target)
        except ValueError as ve:
            raise HTTPException(400, str(ve))
        try: await ws_hub.broadcast("ADS_UPDATE", {"ads": ads_mgr.list()})
        except Exception: pass
        return {"ok": True, "ad": ad}

    @app.get("/api/ads/{ad_id}/raw")
    async def api_ads_raw(ad_id: str):
        from fastapi.responses import FileResponse as _FR
        ad = ads_mgr.get(ad_id)
        if not ad or ad.get("ad_type") != "html":
            raise HTTPException(404, "html ad not found")
        path = ads_mgr.get_file_path(ad_id)
        if not path: raise HTTPException(404, "file missing")
        return _FR(str(path), media_type="text/html",
                   headers={"Cache-Control": "no-store, no-cache, must-revalidate"})
'''

src = src[:m.end()] + endpoints + src[m.end():]
p.write_text(src)
print("  [2] 2 endpoints вставлены")
PY
python3 -m py_compile "$FA" && echo "  ✅ fastapi_app OK" || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }

echo ""
echo "── Verification ──"
echo -n "  add_html:      "; grep -c 'def add_html' "$AM"
echo -n "  raw_url:       "; grep -c 'd\["raw_url"\]' "$AM"
echo -n "  /api/ads/paste:"; grep -c '/api/ads/paste' "$FA"
echo -n "  /raw endpoint: "; grep -c 'api_ads_raw' "$FA"
echo "════════ ГОТОВО ════════"
