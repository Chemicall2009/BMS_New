#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

APP="src/App.tsx"
[[ -f "$APP" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/sidebar-hide-$TS"
mkdir -p "$BACKUP/src"
cp "$APP" "$BACKUP/src/"
echo "Backup → $BACKUP"

APP="$APP" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["APP"]); src = p.read_text()
orig = src

# ─── 1a. State ───
if 'sidebarHidden' not in src:
    anchor = '''  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try { return localStorage.getItem("bowsys_sidebar_collapsed") === "1"; } catch { return false; }
  });'''
    if anchor not in src:
        print("  [FAIL] anchor sidebarCollapsed not found"); sys.exit(2)
    src = src.replace(anchor, anchor + '''
  const [sidebarHidden, setSidebarHidden] = useState(() => {
    try { return localStorage.getItem("bowsys_sidebar_hidden") === "1"; } catch { return false; }
  });''', 1)
    print("  [1a] state sidebarHidden")

    # 1b. useEffect
    eff = '''  useEffect(() => {
    try { localStorage.setItem("bowsys_sidebar_collapsed", sidebarCollapsed ? "1" : "0"); } catch {}
  }, [sidebarCollapsed]);'''
    if eff not in src:
        print("  [FAIL] effect not found"); sys.exit(3)
    src = src.replace(eff, eff + '''
  useEffect(() => {
    try { localStorage.setItem("bowsys_sidebar_hidden", sidebarHidden ? "1" : "0"); } catch {}
  }, [sidebarHidden]);''', 1)
    print("  [1b] useEffect")
else:
    print("  [1] already present")

# ─── 2. aside className ───
old = '''          !isMobile && sidebarCollapsed && "w-16",
          !isMobile && !sidebarCollapsed && "w-64"'''
new = '''          !isMobile && sidebarHidden && "w-0 opacity-0 overflow-hidden border-r-0",
          !isMobile && !sidebarHidden && sidebarCollapsed && "w-16",
          !isMobile && !sidebarHidden && !sidebarCollapsed && "w-64"'''
if old in src:
    src = src.replace(old, new, 1)
    print("  [2] aside className")
else:
    print("  [WARN] aside className не найден")

# ─── 3. Кнопка «Скрыть» рядом со «Свернуть» ───
old_btn = '''          {!isMobile && (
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
          )}'''
new_btn = '''          {!isMobile && (
            <>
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
              <button
                onClick={() => setSidebarHidden(true)}
                className="mt-1 w-full flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                title="Скрыть меню полностью"
                aria-label="Скрыть меню полностью"
              >
                <MaterialIcon name="visibility_off" className="text-lg" />
                {!sidebarCollapsed && (
                  <span className="text-[10px] font-bold uppercase tracking-wider">Скрыть</span>
                )}
              </button>
            </>
          )}'''
if old_btn in src:
    src = src.replace(old_btn, new_btn, 1)
    print("  [3] кнопка «Скрыть»")
else:
    print("  [WARN] btn block не найден")

# ─── 4. Floating show button ───
old_main = '''      <main className={cn("flex-1 overflow-hidden relative flex flex-col", isMobile && "pt-14")}>'''
new_main = '''      {!isMobile && sidebarHidden && (
        <button
          onClick={() => setSidebarHidden(false)}
          className="fixed top-4 left-4 z-50 size-10 rounded-lg bg-white border border-slate-200 shadow-lg flex items-center justify-center hover:bg-blue-50 hover:shadow-xl transition-all"
          title="Показать меню"
          aria-label="Показать меню"
        >
          <MaterialIcon name="menu" className="text-xl text-slate-700" />
        </button>
      )}

      <main className={cn("flex-1 overflow-hidden relative flex flex-col", isMobile && "pt-14")}>'''
if old_main in src:
    src = src.replace(old_main, new_main, 1)
    print("  [4] floating show button")
else:
    print("  [WARN] main не найден")

if src != orig:
    p.write_text(src)
    print("  [OK] App.tsx written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/App.tsx" "$APP"; exit 1; }

echo ""
echo "── Verification ──"
echo -n "  sidebarHidden:   "; grep -c 'sidebarHidden' "$APP" || true
echo -n "  localStorage:    "; grep -c 'bowsys_sidebar_hidden' "$APP" || true
echo -n "  visibility_off:  "; grep -c 'visibility_off' "$APP" || true

echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/App.tsx" "$APP"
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
echo "3 состояния сайдбара (desktop):"
echo "  1. Полный     (w-64)"
echo "  2. Иконки     (w-16) — кнопка «◀ Свернуть» внизу"
echo "  3. Скрыт      (w-0)  — кнопка «👁 Скрыть» внизу"
echo ""
echo "Когда скрыт — плавающая ☰ в левом верхнем углу."
echo "Состояние в localStorage (bowsys_sidebar_hidden)."
