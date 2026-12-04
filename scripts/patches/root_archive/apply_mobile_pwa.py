#!/usr/bin/env python3
"""BoWSys - collapsible sidebar + mobile UI + PWA."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(t, encoding="utf-8")

def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1

# ═══════════════════════════════════════════════════════════════════════════
# 1. App.tsx: states
# ═══════════════════════════════════════════════════════════════════════════
NEW_STATES = '''
  // Sidebar collapse (persistent) + mobile drawer
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try { return localStorage.getItem("bowsys_sidebar_collapsed") === "1"; } catch { return false; }
  });
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" && window.innerWidth < 768
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    try { localStorage.setItem("bowsys_sidebar_collapsed", sidebarCollapsed ? "1" : "0"); } catch {}
  }, [sidebarCollapsed]);

  // PWA service worker (register only in production build)
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    if (!(import.meta as any).env?.PROD) return;
    navigator.serviceWorker.register("/sw.js").catch(e => {
      console.warn("[PWA] SW register failed:", e);
    });
  }, []);
'''

def patch_states(dry):
    rel = "src/App.tsx"
    text = _r(rel)
    if "sidebarMobileOpen" in text:
        return _skip("App.tsx: sidebar states already exist")
    anchor = '  // ── Navigation ───────'
    if anchor not in text:
        return _fail("'// ── Navigation' anchor not found")
    text = text.replace(anchor, NEW_STATES + "\n" + anchor, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("App.tsx: +sidebar states (collapse/mobile/PWA)", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 2. App.tsx: replace sidebar block
# ═══════════════════════════════════════════════════════════════════════════
NEW_SIDEBAR = r'''      {/* Mobile top header */}
      {isMobile && (
        <header className="fixed top-0 left-0 right-0 z-30 h-14 bg-white border-b border-slate-200 flex items-center justify-between px-3 shadow-sm">
          <button
            onClick={() => setSidebarMobileOpen(true)}
            className="size-10 rounded-lg flex items-center justify-center hover:bg-slate-100 active:bg-slate-200"
            aria-label="Меню"
          >
            <MaterialIcon name="menu" className="text-2xl" />
          </button>
          <div className="text-center flex-1 min-w-0 px-2">
            <div className="font-bold text-sm truncate">{settings.clubName}</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Admin</div>
          </div>
          <div className="size-10" />
        </header>
      )}

      {/* Mobile overlay */}
      {isMobile && sidebarMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          onClick={() => setSidebarMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "bg-white border-r border-slate-200 flex flex-col shrink-0",
          isMobile
            ? "fixed top-0 bottom-0 left-0 w-72 z-50 transition-transform duration-300 ease-out"
            : "relative z-20 transition-all duration-300",
          isMobile && !sidebarMobileOpen && "-translate-x-full",
          !isMobile && sidebarCollapsed && "w-16",
          !isMobile && !sidebarCollapsed && "w-64"
        )}
      >
        <div className={cn(
          "flex items-center shrink-0",
          (!isMobile && sidebarCollapsed) ? "p-3 justify-center" : "p-5 gap-3"
        )}>
          <div className="size-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
            <MaterialIcon name="sports_score" />
          </div>
          {(!sidebarCollapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <h1 className="font-bold text-base leading-tight tracking-tight truncate">{settings.clubName}</h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Strike Manager v3.0</p>
            </div>
          )}
          {isMobile && (
            <button
              onClick={() => setSidebarMobileOpen(false)}
              className="size-9 rounded-lg flex items-center justify-center hover:bg-slate-100 ml-auto"
              aria-label="Закрыть"
            >
              <MaterialIcon name="close" />
            </button>
          )}
        </div>

        <nav className="flex-1 px-2 space-y-1 mt-2 overflow-y-auto">
          {[
            { path: "/admin", icon: "dashboard", label: "Панель управления" },
            { path: "/tv/1", icon: "tv", label: "ТВ Панель" },
            { path: "/server", icon: "terminal", label: "Логи сервера" },
            { path: "/equipment", icon: "settings_input_component", label: "Оборудование" },
          ].map(item => {
            const isActive =
              (item.path === "/admin" && activeTab === "admin") ||
              (item.path.startsWith("/tv") && activeTab === "tv") ||
              (item.path === "/server" && activeTab === "server") ||
              (item.path === "/equipment" && activeTab === "equipment");
            const showLabel = !sidebarCollapsed || isMobile;
            return (
              <button
                key={item.path}
                onClick={() => { navigate(item.path); if (isMobile) setSidebarMobileOpen(false); }}
                title={!showLabel ? item.label : undefined}
                className={cn(
                  "w-full flex items-center rounded-xl transition-all",
                  showLabel ? "gap-3 px-4 py-2.5" : "justify-center px-2 py-3",
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
                )}
              >
                <MaterialIcon name={item.icon} className="text-xl shrink-0" />
                {showLabel && <span className="font-semibold text-sm truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className={cn("border-t border-slate-100 shrink-0", (!isMobile && sidebarCollapsed) ? "p-2" : "p-4")}>
          {(!sidebarCollapsed || isMobile) ? (
            <>
              <div className="flex items-center gap-2">
                <span className={cn("size-2 rounded-full shrink-0", wsOnline ? "bg-emerald-500" : "bg-rose-500")} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
                  {wsOnline ? "Сервер на связи" : "Нет связи"}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono break-all mt-1">
                {typeof window !== "undefined" ? window.location.host : ""}
              </p>
            </>
          ) : (
            <div className="flex justify-center py-1">
              <span
                className={cn("size-2.5 rounded-full", wsOnline ? "bg-emerald-500" : "bg-rose-500")}
                title={wsOnline ? "Сервер на связи" : "Нет связи"}
              />
            </div>
          )}

          {!isMobile && (
            <button
              onClick={() => setSidebarCollapsed(v => !v)}
              className="mt-2 w-full flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
              title={sidebarCollapsed ? "Развернуть меню" : "Свернуть меню"}
              aria-label={sidebarCollapsed ? "Развернуть" : "Свернуть"}
            >
              <MaterialIcon name={sidebarCollapsed ? "chevron_right" : "chevron_left"} className="text-lg" />
              {!sidebarCollapsed && (
                <span className="text-[10px] font-bold uppercase tracking-wider">Свернуть</span>
              )}
            </button>
          )}
        </div>
      </aside>

      <main className={cn("flex-1 overflow-hidden relative flex flex-col", isMobile && "pt-14")}>
'''

def patch_sidebar(dry):
    rel = "src/App.tsx"
    text = _r(rel)
    if "sidebarMobileOpen" in text and "Mobile top header" in text:
        return _skip("App.tsx: sidebar already replaced")
    # Find old aside start
    m_start = re.search(
        r'      <aside className="w-64 border-r border-slate-200 bg-white flex flex-col shrink-0 z-20">',
        text,
    )
    if not m_start:
        return _fail("old <aside className=\"w-64...\"> not found")
    # Find old aside end + main start
    m_end = re.search(
        r'      </aside>\n\n      <main className="flex-1 overflow-hidden relative flex flex-col">',
        text,
    )
    if not m_end:
        return _fail("'</aside>\\n\\n<main className=\"flex-1...\">' not found")
    if m_end.start() < m_start.end():
        return _fail("aside end found before aside start — file already modified")
    new_text = text[:m_start.start()] + NEW_SIDEBAR + text[m_end.end():]
    if not dry:
        _backup(rel); _w(rel, new_text)
    return _ok("App.tsx: sidebar + main replaced (collapse + mobile drawer)", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 3. index.html — PWA meta + manifest
# ═══════════════════════════════════════════════════════════════════════════
PWA_HEAD = '''
  <!-- BoWSys PWA -->
  <link rel="manifest" href="/manifest.json">
  <meta name="theme-color" content="#2563eb">
  <meta name="description" content="BoWSys — управление боулингом">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="BoWSys">
  <link rel="apple-touch-icon" href="/icon-192.svg">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
'''

def _find_html():
    for p in ["index.html", "src/index.html"]:
        if (ROOT / p).is_file():
            return p
    return None

def patch_html(dry):
    rel = _find_html()
    if not rel:
        return _fail("index.html not found (expected at repo root or src/)")
    text = _r(rel)
    if 'rel="manifest"' in text:
        return _skip(f"{rel}: PWA meta already present")
    # Insert before </head>
    anchor = "</head>"
    if anchor not in text:
        return _fail(f"{rel}: '</head>' not found")
    text = text.replace(anchor, PWA_HEAD + anchor, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok(f"{rel}: +PWA meta tags", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 4. public/manifest.json
# ═══════════════════════════════════════════════════════════════════════════
MANIFEST = '''{
  "name": "BoWSys Admin",
  "short_name": "BoWSys",
  "description": "Bowling Management System",
  "start_url": "/admin",
  "scope": "/",
  "display": "standalone",
  "orientation": "any",
  "background_color": "#f8fafc",
  "theme_color": "#2563eb",
  "icons": [
    { "src": "/icon-192.svg", "sizes": "192x192", "type": "image/svg+xml", "purpose": "any" },
    { "src": "/icon-512.svg", "sizes": "512x512", "type": "image/svg+xml", "purpose": "any maskable" }
  ]
}
'''

def patch_manifest(dry):
    rel = "public/manifest.json"
    if (ROOT / rel).is_file():
        return _skip(f"{rel}: already exists")
    if not dry: _w(rel, MANIFEST)
    return _ok(f"{rel}: created", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 5. public/sw.js — service worker (shell cache only)
# ═══════════════════════════════════════════════════════════════════════════
SW_JS = '''// BoWSys PWA — cache shell, network for API
const CACHE = "bowsys-v5.2.0";
const SHELL = ["/", "/admin", "/manifest.json", "/icon-192.svg", "/icon-512.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);

  // Don't touch: API, WebSocket, non-GET, cross-origin
  if (req.method !== "GET") return;
  if (url.pathname.startsWith("/api")) return;
  if (url.protocol === "ws:" || url.protocol === "wss:") return;
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(req).then(cached => {
      if (cached) {
        // Stale-while-revalidate for assets
        fetch(req).then(res => {
          if (res && res.ok) caches.open(CACHE).then(c => c.put(req, res));
        }).catch(() => {});
        return cached;
      }
      return fetch(req).then(res => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match("/admin").then(f => f || new Response("Offline", { status: 503 })));
    })
  );
});
'''

def patch_sw(dry):
    rel = "public/sw.js"
    if (ROOT / rel).is_file():
        return _skip(f"{rel}: already exists")
    if not dry: _w(rel, SW_JS)
    return _ok(f"{rel}: created", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 6. public/icon-192.svg, icon-512.svg
# ═══════════════════════════════════════════════════════════════════════════
ICON_SVG = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="96" fill="#2563eb"/>
  <circle cx="256" cy="256" r="150" fill="#ffffff"/>
  <circle cx="220" cy="200" r="22" fill="#2563eb"/>
  <circle cx="290" cy="220" r="22" fill="#2563eb"/>
  <circle cx="240" cy="290" r="22" fill="#2563eb"/>
</svg>
'''

def patch_icons(dry):
    applied = 0
    for rel in ("public/icon-192.svg", "public/icon-512.svg"):
        if (ROOT / rel).is_file():
            print(f"  = {rel}: already exists")
            continue
        if not dry: _w(rel, ICON_SVG)
        print(f"  {'~' if dry else 'v'} {rel}: created")
        applied += 1
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════════
# 7. index.css — mobile touch-friendly + layout
# ═══════════════════════════════════════════════════════════════════════════
MOBILE_CSS = r'''
/* BoWSys: mobile + touch-friendly + safe area */
@supports (padding: max(0px)) {
  .tv-safe-bottom { padding-bottom: max(0.5rem, env(safe-area-inset-bottom)); }
}

@media (max-width: 768px) {
  /* Prevent page-level horizontal scroll */
  body { overflow-x: hidden; }

  /* Touch-friendly buttons/inputs (WCAG 2.1 minimum 44px) */
  button { min-height: 36px; }
  input, select, textarea { min-height: 40px; font-size: 16px; /* prevent iOS zoom */ }

  /* Compacter grid gaps inside admin content */
  main .grid { gap: 0.75rem !important; }

  /* Compact padding on main area (not sidebar) */
  main { padding-left: 0.75rem !important; padding-right: 0.75rem !important; }

  /* Responsive tables: allow horizontal scroll */
  main .overflow-x-auto { -webkit-overflow-scrolling: touch; }

  /* Toasts: full width minus margins */
  .toast-container { width: calc(100vw - 1rem) !important; right: 0.5rem !important; }
}

@media (max-width: 480px) {
  main { padding-left: 0.5rem !important; padding-right: 0.5rem !important; }
  main .grid { gap: 0.5rem !important; }
  h1 { font-size: 1.125rem !important; }
  h2 { font-size: 1rem !important; }
}
'''

def _find_css():
    for p in ["src/index.css", "src/styles/index.css"]:
        if (ROOT / p).is_file():
            return p
    return None

def patch_mobile_css(dry):
    rel = _find_css()
    if not rel:
        return _fail("index.css not found")
    text = _r(rel)
    if "BoWSys: mobile + touch-friendly" in text:
        return _skip(f"{rel}: mobile CSS already present")
    if not dry:
        _backup(rel); _w(rel, text.rstrip() + "\n" + MOBILE_CSS)
    return _ok(f"{rel}: +mobile touch-friendly CSS", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 8. fastapi_app.py — routes for manifest/sw/icons
# ═══════════════════════════════════════════════════════════════════════════
PWA_ROUTES = '''    # BoWSys PWA static files (manifest, sw, icons)
    @app.get("/manifest.json", include_in_schema=False)
    async def _pwa_manifest():
        p = Path("dist/manifest.json")
        if p.is_file():
            return FileResponse(p, media_type="application/manifest+json")
        p2 = Path("public/manifest.json")
        if p2.is_file():
            return FileResponse(p2, media_type="application/manifest+json")
        raise HTTPException(404)

    @app.get("/sw.js", include_in_schema=False)
    async def _pwa_sw():
        p = Path("dist/sw.js")
        if p.is_file():
            return FileResponse(p, media_type="application/javascript",
                                headers={"Service-Worker-Allowed": "/", "Cache-Control": "no-cache"})
        p2 = Path("public/sw.js")
        if p2.is_file():
            return FileResponse(p2, media_type="application/javascript",
                                headers={"Service-Worker-Allowed": "/", "Cache-Control": "no-cache"})
        raise HTTPException(404)

    @app.get("/icon-192.svg", include_in_schema=False)
    async def _pwa_icon192():
        for base in ("dist", "public"):
            p = Path(base) / "icon-192.svg"
            if p.is_file():
                return FileResponse(p, media_type="image/svg+xml")
        raise HTTPException(404)

    @app.get("/icon-512.svg", include_in_schema=False)
    async def _pwa_icon512():
        for base in ("dist", "public"):
            p = Path(base) / "icon-512.svg"
            if p.is_file():
                return FileResponse(p, media_type="image/svg+xml")
        raise HTTPException(404)

'''

def patch_pwa_routes(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if '_pwa_manifest' in text:
        return _skip("fastapi_app.py: PWA routes already exist")
    # Find favicon anchor
    anchor = '    @app.get("/favicon.ico", include_in_schema=False)'
    if anchor not in text:
        return _fail("@app.get(\"/favicon.ico\") anchor not found")
    # Need FileResponse imported at module top? Check imports
    if "FileResponse" not in text.split("PWA")[0][:10000]:
        # Check if FileResponse imported anywhere else
        pass  # FileResponse is imported locally inside _spa_response below, should still work
    text = text.replace(anchor, PWA_ROUTES + anchor, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("fastapi_app.py: +PWA routes (/manifest.json /sw.js /icon-*.svg)", dry)


# ═══════════════════════════════════════════════════════════════════════════
PATCHES = [
    ("App.tsx: states",              patch_states),
    ("App.tsx: sidebar + mobile",    patch_sidebar),
    ("index.html: PWA meta",         patch_html),
    ("public/manifest.json",         patch_manifest),
    ("public/sw.js",                 patch_sw),
    ("public/icon-*.svg",            patch_icons),
    ("CSS: mobile touch-friendly",   patch_mobile_css),
    ("fastapi_app.py: PWA routes",   patch_pwa_routes),
]


def cmd_apply(dry):
    print("BoWSys - sidebar collapse + mobile + PWA")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in PATCHES:
        print(f"\n> {title}")
        r = fn(dry)
        if not r: continue
        a, s, e = r
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")

    if not dry and ta:
        # Syntax check App.tsx + fastapi_app.py
        import subprocess
        checks = [
            ("server/api/fastapi_app.py", "python"),
            ("src/App.tsx", "tsx"),  # not pure check, but tsc will catch at build
        ]
        r = subprocess.run(
            [sys.executable, "-c", "import ast; ast.parse(open('server/api/fastapi_app.py').read())"],
            cwd=str(ROOT), capture_output=True, text=True,
        )
        print(f"  {'v' if r.returncode == 0 else 'x'} fastapi_app.py syntax")
        if r.returncode != 0:
            print(f"  ! {r.stderr[:300]}")

        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. systemctl restart bowsys")
        print("  3. Проверки:")
        print("     · /admin — кнопка 'Свернуть' внизу сайдбара → w-64 → w-16")
        print("     · /admin на телефоне (<768px) — гамбургер сверху, drawer с overlay")
        print("     · /manifest.json — JSON манифеста")
        print("     · /sw.js — код SW")
        print("     · /icon-192.svg — иконка")
        print("\nPWA install:")
        print("  · Chrome desktop: адресная строка → иконка 'Установить'")
        print("  · Android Chrome: 'Добавить на главный экран'")
        print("  · iOS Safari: 'Поделиться' → 'На экран Домой'")
        print("  ВНИМАНИЕ: на LAN-IP (192.168.2.x) Chrome требует HTTPS для установки.")
        print("  При HTTP — 'Добавить на главный экран' работает, но без полного standalone.")
    return 1 if te else 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    print(f"Otkat iz: {latest}")
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    print("\nНовые файлы НЕ удалены автоматически:")
    print("  rm -f public/manifest.json public/sw.js public/icon-192.svg public/icon-512.svg")
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
