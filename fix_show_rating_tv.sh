#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
FAST="server/api/fastapi_app.py"

[[ -f "$TV" ]] || fail "TvPanel.tsx not found"
[[ -f "$FAST" ]] || fail "fastapi_app.py not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-rating-tv-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/server/api"
cp "$TV" "$BACKUP/src/modules/TvPanel/TvPanel.tsx"
cp "$FAST" "$BACKUP/server/api/fastapi_app.py"
log "Backup → $BACKUP"

# ── 1. Backend: гарантируем отправку по WS (fallback) ──────────────────────
log "Patching backend (fastapi_app.py)..."
FAST="$FAST" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["FAST"])
src = p.read_text()
log = lambda m: print(f"  {m}")

start = src.find('async def _or_show_rating')
if start < 0:
    log("[FAIL] _or_show_rating not found"); sys.exit(2)

lines = src[start:].split('\n')
func_indent = len(lines[0]) - len(lines[0].lstrip())
end_offset = start
for i, ln in enumerate(lines):
    if i == 0: continue
    if ln.strip() and not ln.startswith(' ' * (func_indent + 1)) and not ln.strip().startswith('#'):
        break
    end_offset += len(ln) + 1
end_offset = start + end_offset
func_body = src[start:end_offset]

if 'ws_hub.broadcast_to_lane' not in func_body:
    ret_pos = func_body.rfind('return {"ok": True')
    if ret_pos >= 0:
        line_start = func_body.rfind('\n', 0, ret_pos) + 1
        indent = func_body[line_start:ret_pos]
        ws_code = f'''{indent}# WS broadcast fallback
{indent}try:
{indent}    await ws_hub.broadcast_to_lane(lane_id, "TV_MESSAGE", {{
{indent}        "lane_id": lane_id, "kind": "order_rating",
{indent}        "content": _or_json.dumps(_payload),
{indent}        "style": "celebration", "ts": _or_time.time(),
{indent}        "duration_ms": 15000,
{indent}    }})
{indent}except Exception:
{indent}    pass
{indent}
'''
        func_body = func_body[:line_start] + ws_code + func_body[line_start:]
        src = src[:start] + func_body + src[end_offset:]
        log("[OK] Added WS broadcast fallback")
    else:
        log("[WARN] return statement not found")
else:
    log("[skip] WS broadcast already present")

p.write_text(src)
PY

# ── 2. Frontend: createPortal + вынос оверлея из-под return ───────────────
log "Patching frontend (TvPanel.tsx)..."
TV="$TV" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ["TV"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# 1. Импорт createPortal
if 'createPortal' not in src:
    m = re.search(r'import\s*\{([^}]*)\}\s*from\s*["\']react-dom["\']', src)
    if m:
        src = src[:m.start(1)] + m.group(1).rstrip() + ', createPortal' + src[m.end(1):]
        log("[OK] createPortal imported")
    else:
        m2 = re.search(r'import\s+\{[^}]+\}\s+from\s+["\']react["\'];', src)
        if m2:
            src = src[:m2.end()] + '\nimport { createPortal } from "react-dom";' + src[m2.end():]
            log("[OK] createPortal import added")

# 2. Оборачиваем OrderRatingOverlay в createPortal
start = src.find('function OrderRatingOverlay(')
if start >= 0:
    brace = src.find('{', start)
    depth = 0; i = brace
    while i < len(src):
        if src[i] == '{': depth += 1
        elif src[i] == '}':
            depth -= 1
            if depth == 0: break
        i += 1
    func_end = i + 1
    func_body = src[start:func_end]

    if 'createPortal' not in func_body:
        ret_match = re.search(r'return\s*\(', func_body)
        if ret_match:
            ret_open = ret_match.start() + ret_match.group(0).find('(') + start
            depth = 0; i = ret_open
            while i < len(src):
                if src[i] == '(': depth += 1
                elif src[i] == ')':
                    depth -= 1
                    if depth == 0: break
                i += 1
            ret_close = i
            inner = src[ret_open+1:ret_close]
            wrapped = f'return (typeof document !== "undefined" && document.body) ? createPortal({inner}, document.body) : ({inner});'
            src = src[:ret_match.start()] + wrapped + src[ret_close+1:]
            log("[OK] Wrapped OrderRatingOverlay in createPortal")
        else:
            log("[WARN] return ( not found in OrderRatingOverlay")
    else:
        log("[skip] createPortal already present")

# 3. Выносим оверлей наружу (в IdleShow/SleepShow)
old_early = '''  if (!lane || lane.status === "free") {
    if (tvMode === "sleep") return <SleepShow clubName={settings.clubName} laneId={lane?.id} />;
    return <IdleShow laneId={lane?.id} clubName={settings.clubName} tone={(lane as any)?.tone || "standard"} activeThemeId={activeThemeId} />;
  }'''

new_early = '''  if (!lane || lane.status === "free") {
    return (
      <>
        {tvMode === "sleep" ? <SleepShow clubName={settings.clubName} laneId={lane?.id} /> : <IdleShow laneId={lane?.id} clubName={settings.clubName} tone={(lane as any)?.tone || "standard"} activeThemeId={activeThemeId} />}
        {orderRating && <OrderRatingOverlay data={orderRating.data} themeId={activeThemeId} onClose={() => { setOrderRating(null); orderRatingSnapshotRef.current = null; }} />}
      </>
    );
  }'''

if old_early in src:
    src = src.replace(old_early, new_early, 1)
    log("[OK] Moved overlay outside early return")
else:
    log("[WARN] Early return not matched exactly, checking for variations")
    pat = re.compile(r'if\s*\(!lane\s*\|\|\s*lane\.status\s*===\s*"free"\)\s*\{[^}]*\}', re.DOTALL)
    m = pat.search(src)
    if m:
        src = src[:m.start()] + new_early + src[m.end():]
        log("[OK] Moved overlay outside early return (regex)")

p.write_text(src)
PY

# ── 3. Build ────────────────────────────────────────────────────────────────
log "Building..."
if npx vite build 2>&1 | tail -5; then
    log "[OK] build success"
else
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    fail "Build failed"
fi

# ── 4. Restart server ──────────────────────────────────────────────────────
log "Restarting server..."
sudo systemctl restart bowsys
sleep 3

if systemctl is-active --quiet bowsys; then
    log "[OK] Server active"
else
    log "[FAIL] Server failed to start"
    journalctl -u bowsys -n 20 --no-pager | tail -20
    fail "Server crashed"
fi

# ── 5. SW Bump ──────────────────────────────────────────────────────────────
log "Bumping SW..."
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  [OK] {m.group(0)} -> {new}')
"

log "DONE. На TV: Unregister SW → Clear site data → Ctrl+Shift+R"
