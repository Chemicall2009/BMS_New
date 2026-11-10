#!/usr/bin/env python3
"""v5.8.0: Camera Presets — пресеты производителей, ONVIF discovery, автоподстановка в UI."""
from __future__ import annotations
import re, shutil, json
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
# 1. БАЗА ПРЕСЕТОВ (camera_presets.json)
# ═══════════════════════════════════════════════════════════════════════
PRESETS = {
  "vendors": {
    "axis": {
      "name": "Axis",
      "hint": "Axis VAPIX (Basic/Digest). Часто требуется Digest.",
      "snapshot_urls": [
        "http://{ip}/axis-cgi/jpg/image.cgi",
        "http://{ip}/axis-cgi/jpg/image.cgi?resolution=1920x1080",
        "http://{ip}/jpg/image.jpg"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/axis-media/media.amp",
      "auth_types": ["digest", "basic"]
    },
    "hikvision": {
      "name": "Hikvision",
      "hint": "Hikvision ISAPI. Обычно Digest. Канал 101 — основной поток.",
      "snapshot_urls": [
        "http://{ip}/ISAPI/Streaming/channels/101/picture",
        "http://{ip}/ISAPI/Streaming/channels/1/picture"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/Streaming/Channels/101",
      "auth_types": ["digest", "basic"]
    },
    "dahua": {
      "name": "Dahua",
      "hint": "Dahua CGI. Часто требуется Digest. channel=1.",
      "snapshot_urls": [
        "http://{ip}/cgi-bin/snapshot.cgi?channel=1",
        "http://{ip}/cgi-bin/snapshot.cgi"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/cam/realmonitor?channel=1&subtype=0",
      "auth_types": ["digest", "basic"]
    },
    "uniview": {
      "name": "Uniview (UNV)",
      "hint": "Uniview LAPI. Digest. channel=1.",
      "snapshot_urls": [
        "http://{ip}/LAPI/V1.0/Channels/1/Media/Video/Streams/1/Snapshot",
        "http://{ip}/cgi-bin/snapshot.cgi"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/unicast/c1/s0/live",
      "auth_types": ["digest"]
    },
    "hanwha": {
      "name": "Hanwha / Wisenet",
      "hint": "Hanwha (Samsung) CGI. Digest. profile2 = main.",
      "snapshot_urls": [
        "http://{ip}/cgi-bin/video.cgi?msubmenu=jpg&action=view&Resolution=1920x1080&Quality=5&Channel=0",
        "http://{ip}/cgi-bin/snapshot.cgi"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/profile2/media.smp",
      "auth_types": ["digest"]
    },
    "bosch": {
      "name": "Bosch",
      "hint": "Bosch snap.jpg. Basic. JpegSize=XL для 1080p.",
      "snapshot_urls": [
        "http://{ip}/snap.jpg?JpegSize=XL",
        "http://{ip}/snap.jpg"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/video?inst=1",
      "auth_types": ["basic", "digest"]
    },
    "vivotek": {
      "name": "Vivotek",
      "hint": "Vivotek CGI. Basic/Digest. resolution=1920x1080.",
      "snapshot_urls": [
        "http://{ip}/cgi-bin/viewer/video.jpg?resolution=1920x1080",
        "http://{ip}/snapshot.cgi"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/live.sdp",
      "auth_types": ["basic", "digest"]
    },
    "reolink": {
      "name": "Reolink",
      "hint": "Reolink API. Basic. channel=0.",
      "snapshot_urls": [
        "http://{ip}/cgi-bin/api.cgi?cmd=Snap&channel=0&rs=abc123&user={user}&password={pass}"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/h264Preview_01_main",
      "auth_types": ["basic"]
    },
    "foscam": {
      "name": "Foscam",
      "hint": "Foscam CGIProxy. Basic. cmd=snapPicture2.",
      "snapshot_urls": [
        "http://{ip}/cgi-bin/CGIProxy.fcgi?cmd=snapPicture2&usr={user}&pwd={pass}"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/videoMain",
      "auth_types": ["basic"]
    },
    "amcrest": {
      "name": "Amcrest",
      "hint": "Amcrest CGI (совместим с Dahua). Digest. channel=0.",
      "snapshot_urls": [
        "http://{ip}/cgi-bin/snapshot.cgi?channel=0",
        "http://{ip}/cgi-bin/snapshot.cgi"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/cam/realmonitor?channel=1&subtype=0",
      "auth_types": ["digest", "basic"]
    },
    "panasonic": {
      "name": "Panasonic",
      "hint": "Panasonic SnapshotJPEG. Basic. Resolution=1920x1080.",
      "snapshot_urls": [
        "http://{ip}/SnapshotJPEG?Resolution=1920x1080&Quality=Clarity",
        "http://{ip}/snapshot.jpg"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/MediaInput/h264",
      "auth_types": ["basic"]
    },
    "sony": {
      "name": "Sony",
      "hint": "Sony CGI. Basic/Digest. channel=1.",
      "snapshot_urls": [
        "http://{ip}/cgi-bin/snapshot.cgi?chn=1&u={user}&p={pass}",
        "http://{ip}/snapshot.jpg?account={user}&password={pass}"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/media/video1",
      "auth_types": ["basic", "digest"]
    },
    "dlink": {
      "name": "D-Link",
      "hint": "D-Link CGI. Basic. video1.jpg.",
      "snapshot_urls": [
        "http://{ip}/cgi-bin/video1.jpg",
        "http://{ip}/image/jpeg.cgi?profileid=1",
        "http://{ip}/snapshot.jpg"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/live1.sdp",
      "auth_types": ["basic"]
    },
    "generic": {
      "name": "Универсальный (Generic)",
      "hint": "Попробуйте стандартные пути. Если не работает — включите ONVIF.",
      "snapshot_urls": [
        "http://{ip}/snapshot.cgi",
        "http://{ip}/snapshot.jpg",
        "http://{ip}/image.jpg",
        "http://{ip}/cgi-bin/snapshot.cgi"
      ],
      "rtsp_url": "rtsp://{user}:{pass}@{ip}:554/",
      "auth_types": ["basic", "digest"]
    }
  }
}

def create_presets(dry):
    rel = "data/camera_presets.json"
    p = ROOT / rel
    if p.is_file():
        print(f"  = {rel} уже есть")
        return 0, 1, 0
    p.parent.mkdir(parents=True, exist_ok=True)
    if not dry:
        p.write_text(json.dumps(PRESETS, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"  v +{rel} (12 брендов)")
    return 1, 0, 0

# ═══════════════════════════════════════════════════════════════════════
# 2. БЭКЕНД: /api/camera/presets + /api/camera/onvif-discover
# ═══════════════════════════════════════════════════════════════════════
BACKEND_ENDPOINTS = '''
    # ═══════ v5.8.0: Camera Presets ═══════
    @app.get("/api/camera/presets")
    async def get_camera_presets():
        presets_path = Path("data/camera_presets.json")
        if not presets_path.is_file():
            return {"vendors": {}}
        return json.loads(presets_path.read_text(encoding="utf-8"))

    @app.post("/api/camera/onvif-discover")
    async def onvif_discover(payload: Dict[str, Any] = Body(default={})):
        """WS-Discovery: ищет ONVIF-камеры в сети (multicast 239.255.255.250:3702)."""
        try:
            import socket, struct, time
            from xml.etree import ElementTree as ET
        except Exception as e:
            raise HTTPException(500, f"import error: {e}")
        timeout = float(payload.get("timeout", 3.0) or 3.0)
        results = []
        msg = (
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<e:Envelope xmlns:e="http://www.w3.org/2003/05/soap-envelope" '
            'xmlns:w="http://schemas.xmlsoap.org/ws/2004/08/addressing" '
            'xmlns:d="http://schemas.xmlsoap.org/ws/2005/04/discovery" '
            'xmlns:dn="http://www.onvif.org/ver10/network/wsdl">'
            '<e:Header><w:MessageID>uuid:84ede3de-7dec-11d0-c360-f01234567890</w:MessageID>'
            '<w:To>urn:schemas-xmlsoap-org:ws:2005:04:discovery</w:To>'
            '<w:Action>http://schemas.xmlsoap.org/ws/2005/04/discovery/Probe</w:Action></e:Header>'
            '<e:Body><d:Probe><d:Types>dn:NetworkVideoTransmitter</d:Types></d:Probe></e:Body>'
            '</e:Envelope>'
        ).encode()
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_UDP)
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        s.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_TTL, 2)
        s.settimeout(timeout)
        try:
            s.sendto(msg, ("239.255.255.250", 3702))
            deadline = time.time() + timeout
            while time.time() < deadline:
                try:
                    data, addr = s.recvfrom(65535)
                except socket.timeout:
                    break
                try:
                    root = ET.fromstring(data)
                    ns = {"d": "http://schemas.xmlsoap.org/ws/2005/04/discovery",
                          "a": "http://schemas.xmlsoap.org/ws/2004/08/addressing"}
                    xaddr = None
                    for el in root.iter():
                        if el.tag.endswith("XAddrs"):
                            xaddr = (el.text or "").split()[0] if el.text else None
                            break
                    if addr[0] not in [r["ip"] for r in results]:
                        results.append({"ip": addr[0], "xaddr": xaddr})
                except Exception:
                    pass
        finally:
            s.close()
        return {"found": results, "count": len(results)}

'''
def patch_backend_endpoints(dry):
    rel = "server/api/fastapi_app.py"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "/api/camera/presets" in text:
        print("  = endpoints уже есть"); return 0, 1, 0
    anchor = '    @app.get("/api/version")\n'
    if anchor not in text:
        anchor = '    @app.get("/api/health")\n'
    if anchor not in text:
        print("  ! anchor not found"); return 0, 0, 1
    text = text.replace(anchor, BACKEND_ENDPOINTS + anchor, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1
    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v +/api/camera/presets + /api/camera/onvif-discover")
    return 1, 0, 0

# ═══════════════════════════════════════════════════════════════════════
# 3. ФРОНТЕНД: CameraBindingModal.tsx — добавить селектор производителя
# ═══════════════════════════════════════════════════════════════════════
MODAL_TSX = r'''
// ═══════════════════════════════════════════════════════════════════════
// v5.8.0: Camera presets — автоподстановка URL по бренду
// ═══════════════════════════════════════════════════════════════════════
function CameraVendorPresets({
  onChange,
  ip,
  user,
  pass,
  onAuthChange,
}: {
  onChange: (url: string) => void;
  ip: string;
  user: string;
  pass: string;
  onAuthChange: (auth: string) => void;
}) {
  const [presets, setPresets] = React.useState<any>(null);
  const [selectedVendor, setSelectedVendor] = React.useState<string>("");
  const [selectedUrlIdx, setSelectedUrlIdx] = React.useState<number>(0);
  const [onvifBusy, setOnvifBusy] = React.useState(false);
  const [onvifResults, setOnvifResults] = React.useState<any[]>([]);

  React.useEffect(() => {
    fetch("/api/camera/presets").then(r => r.json()).then(setPresets).catch(() => setPresets(null));
  }, []);

  const vendors = presets?.vendors || {};
  const vendor = selectedVendor ? vendors[selectedVendor] : null;
  const urls: string[] = vendor?.snapshot_urls || [];
  const buildUrl = (tpl: string) =>
    tpl
      .replace(/\{ip\}/g, ip || "<IP>")
      .replace(/\{user\}/g, user || "<USER>")
      .replace(/\{pass\}/g, pass || "<PASS>");

  const applyVendor = (vendorId: string) => {
    setSelectedVendor(vendorId);
    setSelectedUrlIdx(0);
    const v = vendors[vendorId];
    if (!v) return;
    if (v.snapshot_urls?.length) {
      onChange(buildUrl(v.snapshot_urls[0]));
    }
    if (v.auth_types?.length) {
      onAuthChange(v.auth_types[0]);
    }
  };

  const applyUrlIdx = (idx: number) => {
    setSelectedUrlIdx(idx);
    if (urls[idx]) onChange(buildUrl(urls[idx]));
  };

  const runOnvifDiscover = async () => {
    setOnvifBusy(true);
    setOnvifResults([]);
    try {
      const r = await fetch("/api/camera/onvif-discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeout: 3 }),
      });
      const j = await r.json();
      setOnvifResults(j.found || []);
    } catch (e) { console.error(e); }
    finally { setOnvifBusy(false); }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-black uppercase text-slate-500">Производитель</span>
        <select
          value={selectedVendor}
          onChange={e => applyVendor(e.target.value)}
          className="flex-1 px-2 py-1 text-xs border rounded bg-white"
        >
          <option value="">— выберите —</option>
          {Object.entries(vendors).map(([id, v]: any) => (
            <option key={id} value={id}>{v.name}</option>
          ))}
        </select>
      </div>

      {vendor?.hint && (
        <div className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1">
          ℹ️ {vendor.hint}
        </div>
      )}

      {urls.length > 1 && (
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase text-slate-500">Вариант URL</span>
          <select
            value={selectedUrlIdx}
            onChange={e => applyUrlIdx(Number(e.target.value))}
            className="flex-1 px-2 py-1 text-xs border rounded bg-white font-mono"
          >
            {urls.map((u, i) => (
              <option key={i} value={i}>{buildUrl(u)}</option>
            ))}
          </select>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={runOnvifDiscover}
          disabled={onvifBusy}
          className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold disabled:opacity-40"
        >
          {onvifBusy ? "Поиск ONVIF..." : "🔍 Найти ONVIF-камеры"}
        </button>
        {onvifResults.length > 0 && (
          <span className="text-[10px] text-slate-500">найдено {onvifResults.length}</span>
        )}
      </div>

      {onvifResults.length > 0 && (
        <div className="text-[10px] font-mono bg-white border rounded p-1 space-y-0.5 max-h-24 overflow-y-auto">
          {onvifResults.map((r, i) => (
            <div key={i} className="flex justify-between gap-2">
              <span>{r.ip}</span>
              <span className="text-slate-400 truncate">{r.xaddr}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
'''

def patch_modal(dry):
    rel = "src/modules/Equipment/CameraBindingModal.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "CameraVendorPresets" in text:
        print("  = CameraVendorPresets уже есть"); return 0, 1, 0
    # Найти function CameraBindingModal
    m = re.search(r'(function\s+CameraBindingModal\s*\([\s\S]*?\n\}\s*\n)', text)
    if not m:
        print("  ! CameraBindingModal not found"); return 0, 0, 1
    # Вставить компонент ПЕРЕД
    text = text[:m.start()] + MODAL_TSX + "\n" + text[m.start():]
    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v +CameraVendorPresets component")
    return 1, 0, 0

# ═══════════════════════════════════════════════════════════════════════
# 4. Версии
# ═══════════════════════════════════════════════════════════════════════
def bump_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.8.0"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.8.0"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.8.0'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.8.0")
            applied += 1
    return (1 if applied else 0), 0, 0

def main(dry):
    print("v5.8.0: Camera Presets + ONVIF Discovery")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("Presets JSON",           create_presets),
        ("Backend endpoints",      patch_backend_endpoints),
        ("Frontend component",     patch_modal),
        ("Versions → 5.8.0",       bump_versions),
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
        print("\nВ /admin → Equipment → камера → Калибровка/Привязка:")
        print("  — Выбери производителя, URL подставится автоматически")
        print("  — Кнопка «Найти ONVIF-камеры» покажет IP всех камер в сети")

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
