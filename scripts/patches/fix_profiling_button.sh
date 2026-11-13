#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

EP="src/modules/Equipment/EquipmentPanel.tsx"
[[ -f "$EP" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/profiling-btn-$TS"
mkdir -p "$BACKUP/src/modules/Equipment"
cp "$EP" "$BACKUP/src/modules/Equipment/"
echo "Backup → $BACKUP"

# ── 1. Показать текущее состояние ──
echo ""
echo "── Текущее состояние ──"
echo -n "  profileOpen:      "; grep -c 'profileOpen' "$EP" || true
echo -n "  Нагрузка button:  "; grep -c '⚡ Нагрузка' "$EP" || true
echo -n "  profile modal:    "; grep -c 'profileData' "$EP" || true
echo -n "  Мастер калибровки:"; grep -c 'Мастер калибровки' "$EP" || true

# ── 2. Патч EquipmentPanel (текстовый поиск) ──
echo ""
echo "── ПАТЧ EquipmentPanel.tsx ──"
EP="$EP" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["EP"]); src = p.read_text()
orig = src

# 2.1 State (если нет — добавить)
if 'profileOpen' not in src:
    import re
    m = re.search(r'(const\s+\[wizardLane[^;]+;)', src)
    if not m:
        m = re.search(r'(const\s+\[wizardOpen[^;]+;)', src)
    if not m:
        print("  [FAIL] wizardLane/wizardOpen state not found"); sys.exit(2)
    state = (
        '\n  const [profileOpen, setProfileOpen] = React.useState(false);'
        '\n  const [profileData, setProfileData] = React.useState<any>(null);'
        '\n  const [profileLoading, setProfileLoading] = React.useState(false);'
        '\n  const [profileMode, setProfileMode] = React.useState<"snapshot" | "cprofile">("snapshot");\n'
    )
    src = src[:m.end()] + state + src[m.end():]
    print("  [2.1] state added")
else:
    print("  [2.1] state already present")

# 2.2 Кнопка — текстовый поиск '🎯 Мастер калибровки'
if '⚡ Нагрузка' not in src:
    # Найти позицию мастера
    idx = src.find('🎯 Мастер калибровки')
    if idx < 0:
        print("  [FAIL] '🎯 Мастер калибровки' not found")
        sys.exit(3)
    # Найти начало блока {!wizardOpen && ( до этой позиции
    block_start = src.rfind('{!wizardOpen', 0, idx)
    if block_start < 0:
        print("  [FAIL] '{!wizardOpen' not found before master button")
        sys.exit(3)
    # Найти отступ строки (пробелы перед block_start)
    line_start = src.rfind('\n', 0, block_start) + 1
    indent = src[line_start:block_start]
    btn = (
        f'{indent}{{/* Кнопка замера нагрузки */}}\n'
        f'{indent}<button\n'
        f'{indent}  onClick={{() => {{ setProfileMode("snapshot"); setProfileData(null); setProfileOpen(true); }}}}\n'
        f'{indent}  className="fixed bottom-6 right-72 z-40 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-2xl shadow-indigo-600/40 hover:scale-105 transition"\n'
        f'{indent}  title="Замер нагрузки сервера"\n'
        f'{indent}>\n'
        f'{indent}  ⚡ Нагрузка\n'
        f'{indent}</button>\n'
        f'{indent}\n'
    )
    src = src[:line_start] + btn + src[line_start:]
    print("  [2.2] button added before wizard block (text-anchor)")
else:
    print("  [2.2] button already present")

# 2.3 Модалка — если нет
if 'profileData' not in src:
    # Найти последний `</div>\n  );\n};`
    tail_idx = src.rfind('</div>')
    if tail_idx < 0:
        print("  [FAIL] no closing </div>")
        sys.exit(4)
    # Отступ для модалки — как у соседних элементов (6 пробелов обычно)
    modal = '''
      {profileOpen && (
        <div className="fixed inset-0 z-[300] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !profileLoading && setProfileOpen(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-900">⚡ Нагрузка сервера</h3>
              <button onClick={() => setProfileOpen(false)} className="text-slate-400 hover:text-slate-700 text-xl">✕</button>
            </div>
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => { setProfileMode("snapshot"); setProfileData(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${profileMode === "snapshot" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}
              >📊 Снимок</button>
              <button
                onClick={() => { setProfileMode("cprofile"); setProfileData(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${profileMode === "cprofile" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}
              >🔥 Профиль (5 сек)</button>
            </div>
            {profileLoading && <p className="text-sm text-slate-500">Замер...</p>}
            {profileData && profileMode === "snapshot" && (
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">CPU system</div>
                  <div className="text-2xl font-black">{profileData.system?.cpu_percent ?? "—"}%</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">CPU process</div>
                  <div className="text-2xl font-black">{profileData.process?.cpu_percent ?? "—"}%</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">RAM system</div>
                  <div className="text-2xl font-black">{profileData.system?.memory_percent ?? "—"}%</div>
                  <div className="text-xs text-slate-500">{profileData.system?.memory_used_mb ?? "—"} / {profileData.system?.memory_total_mb ?? "—"} MB</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">RAM process</div>
                  <div className="text-2xl font-black">{profileData.process?.memory_mb ?? "—"} MB</div>
                  <div className="text-xs text-slate-500">threads: {profileData.process?.threads ?? "—"}</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Event loop lag</div>
                  <div className="text-2xl font-black">{profileData.app?.event_loop_lag_ms ?? "—"} ms</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Uptime</div>
                  <div className="text-2xl font-black">{Math.round((profileData.process?.uptime_sec ?? 0) / 60)} мин</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3 col-span-2">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Disk</div>
                  <div className="text-lg font-black">{profileData.system?.disk_percent ?? "—"}%</div>
                  <div className="text-xs text-slate-500">{profileData.system?.disk_used_gb ?? "—"} / {profileData.system?.disk_total_gb ?? "—"} GB</div>
                </div>
              </div>
            )}
            {profileData && profileMode === "cprofile" && (
              <div className="space-y-2 text-sm">
                <p className="text-xs text-slate-500">Топ-10 функций по cumulative time ({profileData.duration_sec} сек)</p>
                <table className="w-full text-xs">
                  <thead><tr className="text-left text-slate-400 border-b"><th className="py-1">Функция</th><th className="text-right">Calls</th><th className="text-right">Cumul (s)</th></tr></thead>
                  <tbody>
                    {(profileData.top_functions || []).map((f: any, i: number) => (
                      <tr key={i} className="border-b border-slate-100">
                        <td className="py-1 pr-2 font-mono text-[10px] break-all">{f.func}</td>
                        <td className="text-right">{f.calls}</td>
                        <td className="text-right font-bold">{f.cumulative_sec}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <button
              onClick={async () => {
                setProfileLoading(true);
                try {
                  const r = await fetch("/api/system/profile", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ mode: profileMode, duration_sec: 5 })
                  });
                  setProfileData(await r.json());
                } catch (e: any) { alert("Ошибка: " + (e?.message || e)); }
                finally { setProfileLoading(false); }
              }}
              disabled={profileLoading}
              className="mt-4 w-full py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm disabled:opacity-50"
            >
              {profileLoading ? "Замер..." : "▶ Запустить"}
            </button>
          </div>
        </div>
      )}
'''
    src = src[:tail_idx] + modal + src[tail_idx:]
    print("  [2.3] modal added")

if src != orig:
    p.write_text(src)
    print("  [OK] EquipmentPanel.tsx written")
else:
    print("  [skip] no changes")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"; exit 1; }

# ── 3. Проверка ──
echo ""
echo "── Verification ──"
echo -n "  profileOpen:      "; grep -c 'profileOpen' "$EP" || true
echo -n "  ⚡ Нагрузка btn:   "; grep -c '⚡ Нагрузка' "$EP" || true
echo -n "  profileData:      "; grep -c 'profileData' "$EP" || true

# ── 4. Build ──
echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"
    exit 1
fi

# ── 5. SW bump ──
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

# ── 6. Restart ──
echo ""
echo "── ПЕРЕЗАПУСК ──"
if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
    sleep 2
    systemctl status bowsys --no-pager -l | head -5
fi

# ── 7. Проверка endpoint ──
echo ""
echo "── Проверка API ──"
sleep 1
if curl -s -X POST http://127.0.0.1:3000/api/system/profile \
    -H 'Content-Type: application/json' -d '{"mode":"snapshot"}' | python3 -m json.tool 2>&1 | head -25; then
    :
fi

echo ""
echo "════════ ГОТОВО ════════"
