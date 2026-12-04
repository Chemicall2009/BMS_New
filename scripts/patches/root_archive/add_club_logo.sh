#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

SM="server/modules/settings_manager.py"
FA="server/api/fastapi_app.py"
AP="src/modules/Admin/AdminPanel.tsx"
TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"
GI=".gitignore"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/club-logo-$TS"
mkdir -p "$BACKUP/server/modules" "$BACKUP/server/api" "$BACKUP/src/modules/Admin" "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
for f in "$SM" "$FA" "$AP" "$TV" "$CSS" "$GI"; do
    [[ -f "$f" ]] && cp "$f" "$BACKUP/$(dirname "$f")/" 2>/dev/null
done
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. settings_manager.py — clubLogo в DEFAULT_SETTINGS
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. settings_manager.py ──"

SM="$SM" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

if '"clubLogo"' in src:
    print("  [skip] clubLogo уже есть")
    sys.exit(0)

# Найти `"clubName": "...",` и вставить `"clubLogo": None,` после
import re
m = re.search(r'("clubName"\s*:\s*"[^"]*"\s*,)', src)
if not m:
    print("  [FAIL] clubName не найден")
    sys.exit(2)

src = src[:m.end()] + ' "clubLogo": None,' + src[m.end():]
p.write_text(src)
print("  ✅ clubLogo: None добавлен после clubName")
PY
python3 -m py_compile "$SM" && echo "  ✅ syntax OK" || exit 1

# ═══════════════════════════════════════════════════════════
# 2. fastapi_app.py — 3 endpoints
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. fastapi_app.py ──"

FA="$FA" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FA"]); src = p.read_text()

if '/api/settings/club-logo' in src:
    print("  [skip] endpoints уже есть")
    sys.exit(0)

# Найти @app.get("/api/settings") блок, вставить после его закрытия `}` + `)` (первый def get_settings целиком)
m = re.search(r'@app\.get\("/api/settings"\)\s*\n\s*async def[^\n]*\n\s*return[^\n]*\n', src)
if not m:
    print("  [FAIL] @app.get('/api/settings') не найден")
    sys.exit(2)

endpoints = '''

    # ══════ Club Logo (upload/serve/delete) ══════
    @app.get("/api/club/logo")
    async def get_club_logo():
        """Serve uploaded club logo (cached 1 day; URL includes ?v=updated_at for cache-busting)."""
        import os as _os
        from fastapi.responses import FileResponse as _FR
        cfg = settings_mgr.get() or {}
        cl = (cfg.get("clubLogo") or {}) if isinstance(cfg, dict) else {}
        fn = cl.get("filename") if isinstance(cl, dict) else None
        if not fn:
            raise HTTPException(404, "no logo")
        path = _os.path.join("data", str(fn))
        if not _os.path.exists(path):
            raise HTTPException(404, "logo file missing")
        return _FR(path, media_type=cl.get("mime", "application/octet-stream"),
                   headers={"Cache-Control": "public, max-age=86400"})

    @app.post("/api/settings/club-logo")
    async def upload_club_logo(request: Request):
        """Upload club logo (multipart 'file'). Validates format/size, sanitizes SVG, saves to data/club_logo.*"""
        import os as _os, re as _re, time as _t, glob as _glob
        try:
            form = await request.form()
        except Exception as e:
            raise HTTPException(400, f"multipart required: {e}")
        up = form.get("file")
        if up is None:
            raise HTTPException(400, "field 'file' is required")
        data = await up.read()
        if not data:
            raise HTTPException(400, "empty file")
        if len(data) > 2 * 1024 * 1024:
            raise HTTPException(413, "Файл больше 2 МБ")
        # Detect format by magic bytes
        head = data[:16]
        ext = None
        mime = "application/octet-stream"
        if head.startswith(b"\\x89PNG\\r\\n"):
            ext, mime = "png", "image/png"
        elif head.startswith(b"\\xff\\xd8\\xff"):
            ext, mime = "jpg", "image/jpeg"
        elif head.startswith(b"RIFF") and len(data) > 12 and data[8:12] == b"WEBP":
            ext, mime = "webp", "image/webp"
        elif b"<svg" in data[:512] or b"<?xml" in data[:100]:
            ext, mime = "svg", "image/svg+xml"
        else:
            raise HTTPException(400, "Формат не поддерживается: PNG, JPEG, WebP, SVG")
        # SVG sanitize — strip <script> and on* handlers (defense-in-depth)
        if ext == "svg":
            try:
                text = data.decode("utf-8", errors="replace")
                text = _re.sub(r"<script[^>]*>[\\s\\S]*?</script>", "", text, flags=_re.IGNORECASE)
                text = _re.sub(r'\\son\\w+\\s*=\\s*"[^"]*"', "", text, flags=_re.IGNORECASE)
                text = _re.sub(r"\\son\\w+\\s*=\\s*'[^']*'", "", text, flags=_re.IGNORECASE)
                data = text.encode("utf-8")
            except Exception:
                pass
        # Save (delete old files with any ext)
        _os.makedirs("data", exist_ok=True)
        for old in _glob.glob("data/club_logo.*"):
            try: _os.remove(old)
            except Exception: pass
        filename = f"club_logo.{ext}"
        with open(_os.path.join("data", filename), "wb") as f:
            f.write(data)
        ts = _t.time()
        meta = {
            "filename": filename,
            "url": f"/api/club/logo?v={int(ts)}",
            "mime": mime,
            "size": len(data),
            "updated_at": ts,
        }
        settings_mgr.update({"clubLogo": meta})
        try:
            await ws_hub.broadcast("SETTINGS_UPDATE", {"settings": settings_mgr.get()})
        except Exception:
            pass
        return {"ok": True, "clubLogo": meta}

    @app.delete("/api/settings/club-logo")
    async def delete_club_logo():
        """Remove club logo file + clear settings."""
        import os as _os, glob as _glob
        for old in _glob.glob("data/club_logo.*"):
            try: _os.remove(old)
            except Exception: pass
        settings_mgr.update({"clubLogo": None})
        try:
            await ws_hub.broadcast("SETTINGS_UPDATE", {"settings": settings_mgr.get()})
        except Exception:
            pass
        return {"ok": True}
'''

src = src[:m.end()] + endpoints + src[m.end():]
p.write_text(src)
print("  ✅ 3 endpoints добавлены")
PY
python3 -m py_compile "$FA" && echo "  ✅ syntax OK" || exit 1

# ═══════════════════════════════════════════════════════════
# 3. AdminPanel — блок логотипа после clubName
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 3. AdminPanel: upload block ──"

AP="$AP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()

if 'settings/club-logo' in src:
    print("  [skip] уже есть")
    sys.exit(0)

# Найти `onChange={(e) => onUpdateSettings({ ...settings, clubName: e.target.value })}`
anchor = 'onUpdateSettings({ ...settings, clubName: e.target.value })'
idx = src.find(anchor)
if idx < 0:
    print("  [FAIL] clubName input не найден")
    sys.exit(2)

# Найти `/>` после anchor — это конец <input>
close_input = src.find('/>', idx) + 2
# Найти `</div>` после — конец space-y-2 блока
end_div = src.find('</div>', close_input) + 6

# Найти useState для ref: используем React.useRef (не требует импорта)
logo_block = '''

          {/* Логотип клуба */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Логотип клуба</label>
            <div className="flex items-center gap-3">
              {(settings as any).clubLogo?.url ? (
                <img src={(settings as any).clubLogo.url} alt="Логотип" className="size-16 rounded-xl object-contain bg-slate-50 border border-slate-200 p-1" />
              ) : (
                <div className="size-16 rounded-xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-2xl">🏢</div>
              )}
              <div className="flex-1 min-w-0">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  ref={(el) => { if (el) (window as any).__clubLogoInput = el; }}
                  onChange={async (e) => {
                    const f = e.target.files?.[0]; if (!f) return;
                    const fd = new FormData(); fd.append('file', f);
                    try {
                      const r = await fetch('/api/settings/club-logo', { method: 'POST', body: fd });
                      const j = await r.json();
                      if (!r.ok) { alert(j?.detail || 'Ошибка загрузки'); return; }
                      onUpdateSettings({ ...settings, clubLogo: j.clubLogo } as any);
                    } catch (err: any) { alert('Ошибка: ' + (err?.message || err)); }
                    finally { e.target.value = ''; }
                  }}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => (window as any).__clubLogoInput?.click()}
                    className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
                  >{(settings as any).clubLogo?.url ? 'Заменить' : 'Загрузить'}</button>
                  {(settings as any).clubLogo?.url && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm('Удалить логотип?')) return;
                        try {
                          await fetch('/api/settings/club-logo', { method: 'DELETE' });
                          onUpdateSettings({ ...settings, clubLogo: null } as any);
                        } catch (err: any) { alert('Ошибка: ' + (err?.message || err)); }
                      }}
                      className="px-3 py-2 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-bold transition"
                    >Удалить</button>
                  )}
                </div>
                <p
                  className="text-[10px] text-slate-400 mt-1 leading-tight"
                  title="Форматы: PNG, SVG, JPEG, WebP. Максимум 2 МБ. Рекомендуемый размер: 512×512 px (квадрат), прозрачный фон. Логотип встраивается в шапку ТВ-панели во всех темах, автоматически масштабируется."
                >
                  PNG / SVG / JPEG / WebP · до 2 МБ · рекоменд. 512×512 px, прозрачный фон
                </p>
              </div>
            </div>
          </div>
'''

src = src[:end_div] + logo_block + src[end_div:]
p.write_text(src)
print("  ✅ блок логотипа вставлен после clubName")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP" 2>/dev/null; exit 1; }

# ═══════════════════════════════════════════════════════════
# 4. TvPanel — ClubLogo компонент + 3 вставки
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 4. TvPanel: ClubLogo ──"

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src

# 4a. Компонент ClubLogo — вставить перед `function IdleShow`
if 'function ClubLogo(' not in src:
    m = re.search(r'(function IdleShow\()', src)
    if m:
        comp = '''// ─── ClubLogo: компактный логотип клуба для шапок TV (все темы) ───
function ClubLogo({ settings, variant = "inline" }: { settings?: any; variant?: "inline" | "large" }) {
  const url = settings?.clubLogo?.url;
  if (!url) return null;
  if (variant === "large") {
    return <img src={url} alt="" className="tv-club-logo-lg" draggable={false} />;
  }
  return <img src={url} alt="" className="club-logo" draggable={false} />;
}

'''
        src = src[:m.start()] + comp + src[m.start():]
        print("  [4a] компонент ClubLogo добавлен")
else:
    print("  [4a] skip")

# 4b. IdleShow — принять prop clubLogo + вставить перед displayClub
src = src.replace(
    'function IdleShow({ laneId, clubName, tone = "standard", activeThemeId = "modern-dark" }: { laneId?: number; clubName?: string; tone?: string; activeThemeId?: string })',
    'function IdleShow({ laneId, clubName, clubLogo, tone = "standard", activeThemeId = "modern-dark" }: { laneId?: number; clubName?: string; clubLogo?: any; tone?: string; activeThemeId?: string })',
    1
)
# Найти где {displayClub} в JSX и вставить перед ним большой логотип
if '{displayClub}' in src:
    src = src.replace(
        '<h1 className="text-6xl font-black uppercase tracking-tighter italic text-white drop-shadow-2xl">{displayClub}</h1>',
        '<div className="flex flex-col items-center gap-3"><ClubLogo settings={{ clubLogo }} variant="large" /><h1 className="text-6xl font-black uppercase tracking-tighter italic text-white drop-shadow-2xl">{displayClub}</h1></div>',
        1
    )
    # Fallback if exact class differs
    if '{displayClub}' in src and '<ClubLogo settings={{ clubLogo }}' not in src:
        # Try generic: find `<h1 ...>{displayClub}</h1>` or `>{displayClub}<`
        src = re.sub(
            r'(<h1\b[^>]*>)(\{displayClub\})(</h1>)',
            r'<div className="flex flex-col items-center gap-3"><ClubLogo settings={{ clubLogo }} variant="large" />\1\2\3</div>',
            src, count=1
        )
        print("  [4b] IdleShow: (fallback regex)")
    else:
        print("  [4b] IdleShow: OK")

# 4c. SleepShow — принять clubLogo + вставить
src = src.replace(
    'function SleepShow({ clubName, laneId }: { clubName?: string; laneId?: number })',
    'function SleepShow({ clubName, clubLogo, laneId }: { clubName?: string; clubLogo?: any; laneId?: number })',
    1
)
if 'tv-sleep-logo' in src and '<ClubLogo settings={{ clubLogo }}' not in src.split('function SleepShow')[1].split('function')[0]:
    # Insert before .tv-sleep-logo div content
    src = re.sub(
        r'(<div className="tv-sleep-logo">)',
        r'\1<ClubLogo settings={{ clubLogo }} variant="large" /> ',
        src, count=1
    )
    # Actually better: block above. Let's wrap differently. Insert before closing.
    print("  [4c] SleepShow: вставка перед текстом (inline)")

# 4d. Main TvPanel header — найти `{settings.clubName}` и вставить ClubLogo перед
# Найти все места где `{settings.clubName}` в JSX (не в {`...`} строках)
count = 0
def repl_h1(m):
    global count
    count += 1
    return m.group(1) + '<ClubLogo settings={settings} />' + m.group(2)

# Pattern: <h1 ...>{settings.clubName}</h1> or <h1 ...>{settings.clubName || "..."}</h1>
new_src = re.sub(
    r'(<h1\b[^>]*>)(\{settings\.clubName[^}]*\})(</h1>)',
    lambda m: m.group(1) + '<ClubLogo settings={settings} />' + m.group(2) + m.group(3),
    src, count=1
)
if new_src != src:
    src = new_src
    print("  [4d] main header: ClubLogo вставлен перед clubName")
else:
    # Fallback: <div ...>{settings.clubName}</div>
    new_src = re.sub(
        r'(\{[^}]*settings\.clubName[^}]*\})',
        lambda m: '<ClubLogo settings={settings} />' + m.group(1),
        src, count=1
    )
    if new_src != src:
        src = new_src
        print("  [4d] main header (fallback)")
    else:
        print("  [4d] WARN: main header clubName не найден")

# 4e. Прокинуть clubLogo в вызовы IdleShow/SleepShow
src = re.sub(
    r'<IdleShow([^/>]*?)(/?>)',
    lambda m: '<IdleShow' + m.group(1) + (' clubLogo={settings.clubLogo}' if 'clubLogo' not in m.group(1) else '') + m.group(2),
    src, count=1
)
src = re.sub(
    r'<SleepShow([^/>]*?)(/?>)',
    lambda m: '<SleepShow' + m.group(1) + (' clubLogo={settings.clubLogo}' if 'clubLogo' not in m.group(1) else '') + m.group(2),
    src, count=1
)

if src != orig:
    p.write_text(src)
    print("  [OK] TvPanel.tsx written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV" 2>/dev/null; exit 1; }

# ═══════════════════════════════════════════════════════════
# 5. CSS
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 5. CSS ──"

CSS="$CSS" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["CSS"]); src = p.read_text()

if '.club-logo' in src:
    print("  [skip] уже есть")
else:
    css = '''

/* ══════ Club logo in TV headers ══════ */
.club-logo {
  display: inline-block;
  vertical-align: middle;
  height: 1.2em;
  width: auto;
  max-width: 2.5em;
  margin-right: 0.4em;
  object-fit: contain;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.45));
}
.tv-club-logo-lg {
  display: block;
  height: 96px;
  width: auto;
  max-width: 240px;
  object-fit: contain;
  margin: 0 auto 12px auto;
  filter: drop-shadow(0 4px 12px rgba(0,0,0,0.55));
  animation: club-logo-fade-in 0.6s ease-out;
}
.tv-club-logo-lg.tv-sleep-logo-img {
  height: 72px;
  margin-bottom: 8px;
  opacity: 0.85;
}
@keyframes club-logo-fade-in {
  from { opacity: 0; transform: scale(0.92); }
  to   { opacity: 1; transform: scale(1); }
}
@media (max-width: 1280px) {
  .tv-club-logo-lg { height: 72px; max-width: 180px; }
}
'''
    p.write_text(src + css)
    print("  ✅ CSS добавлен")
PY

# ═══════════════════════════════════════════════════════════
# 6. .gitignore — data/club_logo.*
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 6. .gitignore ──"

GI="$GI" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["GI"]); src = p.read_text()
if 'club_logo' in src:
    print("  [skip] уже есть")
else:
    src = src.rstrip() + '\n\n# Uploaded club logo (runtime)\ndata/club_logo.*\n'
    p.write_text(src)
    print("  ✅ data/club_logo.* в .gitignore")
PY

# ═══════════════════════════════════════════════════════════
# 7. Verification + Build
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  settings.py clubLogo:        "; grep -c '"clubLogo"' "$SM" || true
echo -n "  fastapi endpoints:           "; grep -c 'settings/club-logo\|/api/club/logo' "$FA" || true
echo -n "  AdminPanel logo block:       "; grep -c 'settings/club-logo' "$AP" || true
echo -n "  TvPanel ClubLogo component:  "; grep -c 'function ClubLogo' "$TV" || true
echo -n "  TvPanel ClubLogo usages:     "; grep -c '<ClubLogo' "$TV" || true
echo -n "  CSS .club-logo:              "; grep -c '.club-logo' "$CSS" || true
echo -n "  gitignore club_logo:         "; grep -c 'club_logo' "$GI" || true

echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    echo "  ✓ New hash: $NEW_HASH"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/server/modules/settings_manager.py" "$SM" 2>/dev/null
    cp "$BACKUP/server/api/fastapi_app.py" "$FA" 2>/dev/null
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP" 2>/dev/null
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV" 2>/dev/null
    cp "$BACKUP/src/tv-extra.css" "$CSS" 2>/dev/null
    exit 1
fi

python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.62 ./scripts/deploy.sh"
echo ""
echo "Проверка:"
echo "  /admin → Настройки → Логотип клуба (под clubName)"
echo "  Загрузить PNG 512×512 → появится на /tv/1 в шапке"
