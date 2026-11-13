#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"
EP="src/modules/Equipment/EquipmentPanel.tsx"
ATV="src/modules/Equipment/AndroidTVPanel.tsx"

for f in "$TV" "$CSS" "$EP"; do [[ -f "$f" ]] || { echo "no $f"; exit 1; }; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/all-three-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src/modules/Equipment" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$CSS" "$BACKUP/src/"
cp "$EP" "$BACKUP/src/modules/Equipment/"
echo "Backup → $BACKUP"

FAILED=0

# ═══════════════════════════════════════════════════════════
# A. TvPanel — CSS-переменная --tv-score-font-scale
# ═══════════════════════════════════════════════════════════
echo ""
echo "── A. TvPanel: --tv-score-font-scale ──"

if grep -q '\-\-tv-score-font-scale' "$TV"; then
  echo "  [skip] уже есть"
else
  TV="$TV" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

old_block = """      style={{
        transform: `scale(${tvScale / 100})`,
        transformOrigin: 'top center',
      }}"""

new_block = """      style={{
        transform: `scale(${tvScale / 100})`,
        transformOrigin: 'top center',
        "--tv-score-font-scale": String(settings?.tvSettings?.scoreFontScale ?? 100),
      } as React.CSSProperties}"""

if old_block not in src:
    print("  [FAIL] точный style блок не найден")
    exit(2)

src = src.replace(old_block, new_block, 1)
p.write_text(src)
print("  [OK] --tv-score-font-scale добавлен")
PY
  [[ $? -eq 0 ]] || FAILED=1
fi

# ═══════════════════════════════════════════════════════════
# B. tv-extra.css — правило для таблицы
# ═══════════════════════════════════════════════════════════
echo ""
echo "── B. tv-extra.css ──"

if grep -q '\-\-tv-score-font-scale' "$CSS"; then
  echo "  [skip] уже есть"
else
  CSS="$CSS" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["CSS"]); src = p.read_text()
css = (
    '\n'
    '/* ══════ TV score font scale (scoreFontScale в tvSettings) ══════ */\n'
    '.tv-score-table {\n'
    '  font-size: calc(0.875rem * (var(--tv-score-font-scale, 100) / 100)) !important;\n'
    '}\n'
    '.tv-score-table thead th,\n'
    '.tv-score-table tbody td {\n'
    '  font-size: inherit !important;\n'
    '}\n'
    '.tv-score-table .tv-pin-deck,\n'
    '.tv-score-table .tv-pin-deck * {\n'
    '  font-size: initial !important;\n'
    '}\n'
)
p.write_text(src + css)
print("  [OK] CSS добавлено")
PY
  [[ $? -eq 0 ]] || FAILED=1
fi

# ═══════════════════════════════════════════════════════════
# C. EquipmentPanel — profiling кнопка + модалка
# ═══════════════════════════════════════════════════════════
echo ""
echo "── C. EquipmentPanel: profiling кнопка ──"

EP="$EP" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["EP"]); src = p.read_text()
orig = src

# C1. State (проверить / добавить)
if 'profileOpen' not in src:
    # Найти wizardLane
    anchor_line = None
    for i, line in enumerate(src.split('\n')):
        if 'const [wizardLane' in line:
            anchor_line = line
            break
    if not anchor_line:
        print("  [FAIL] wizardLane state not found")
        sys.exit(2)
    state = (
        '\n  const [profileOpen, setProfileOpen] = React.useState(false);'
        '\n  const [profileData, setProfileData] = React.useState<any>(null);'
        '\n  const [profileLoading, setProfileLoading] = React.useState(false);'
        '\n  const [profileMode, setProfileMode] = React.useState<"snapshot" | "cprofile">("snapshot");'
    )
    # Вставить после wizardLane строки
    idx = src.find(anchor_line) + len(anchor_line)
    src = src[:idx] + state + src[idx:]
    print("  [C1] state added")
else:
    print("  [C1] state present")

# C2. Кнопка — перед FAB мастера (текстовый поиск)
if '⚡ Нагрузка' not in src:
    idx = src.find('🎯 Мастер калибровки')
    if idx < 0:
        print("  [FAIL] '🎯 Мастер калибровки' not found")
        sys.exit(3)
    block_start = src.rfind('{!wizardOpen', 0, idx)
    if block_start < 0:
        print("  [FAIL] '{!wizardOpen' not found")
        sys.exit(3)
    line_start = src.rfind('\n', 0, block_start) + 1
    indent = src[line_start:block_start]
    btn = (
        f'\n{indent}{{/* Профилирование нагрузки */}}\n'
        f'{indent}<button\n'
        f'{indent}  onClick={{() => {{ setProfileMode("snapshot"); setProfileData(null); setProfileOpen(true); }}}}\n'
        f'{indent}  className="fixed bottom-6 right-72 z-40 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-2xl shadow-indigo-600/40 hover:scale-105 transition"\n'
        f'{indent}  title="Замер нагрузки сервера"\n'
        f'{indent}>\n'
        f'{indent}  ⚡ Нагрузка\n'
        f'{indent}</button>\n'
    )
    src = src[:line_start] + btn + src[line_start:]
    print("  [C2] button added")
else:
    print("  [C2] button present")

# C3. Модалка — перед последним </div>);};
if 'profileData' not in src or '⚡ Нагрузка сервера' not in src:
    tail_idx = src.rfind('</div>')
    if tail_idx < 0:
        print("  [FAIL] no closing </div>")
        sys.exit(4)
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
    print("  [C3] modal added")
else:
    print("  [C3] modal present")

if src != orig:
    p.write_text(src)
    print("  [C] EquipmentPanel written")
PY
[[ $? -eq 0 ]] || FAILED=1

# ═══════════════════════════════════════════════════════════
# D. AndroidTVPanel.tsx — новый компонент
# ═══════════════════════════════════════════════════════════
echo ""
echo "── D. AndroidTVPanel.tsx ──"

if [[ -f "$ATV" ]]; then
  echo "  [skip] уже есть"
else
  cat > "$ATV" <<'TSXEOF'
import React, { useState, useEffect } from "react";

type TV = {
  id: string;
  name: string;
  ip: string;
  lane: number | null;
  online: boolean;
  last_seen_ago?: number | null;
  last_url?: string;
  model?: string;
  android?: string;
};

type Discovered = {
  ip: string;
  model?: string;
  android?: string;
  adb_ok?: boolean;
  source?: string;
};

export function AndroidTVPanel() {
  const [tvs, setTvs] = useState<TV[]>([]);
  const [discovered, setDiscovered] = useState<Discovered[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [screenshotFor, setScreenshotFor] = useState<string | null>(null);
  const [openUrlFor, setOpenUrlFor] = useState<TV | null>(null);
  const [url, setUrl] = useState("");
  const [bindFor, setBindFor] = useState<Discovered | null>(null);
  const [bindLane, setBindLane] = useState(1);
  const [bindName, setBindName] = useState("");

  async function load() {
    try {
      const r = await fetch("/api/android-tv/list");
      const j = await r.json();
      setTvs(j.devices || []);
    } catch (e: any) { setMsg("list: " + e.message); }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, []);

  async function discover() {
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/android-tv/discover", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const j = await r.json();
      setDiscovered(j.found || []);
      setMsg(`Найдено: ${(j.found || []).length}`);
    } catch (e: any) { setMsg("discover: " + e.message); }
    finally { setBusy(false); }
  }

  async function cmd(tv: TV, command: string, extra: any = {}) {
    setBusy(true); setMsg("");
    try {
      const r = await fetch(`/api/android-tv/${encodeURIComponent(tv.id)}/command`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cmd: command, ip: tv.ip, ...extra }),
      });
      const j = await r.json();
      setMsg(j.error ? `Ошибка: ${j.error}` : `${command}: OK`);
      load();
    } catch (e: any) { setMsg(`${command}: ${e.message}`); }
    finally { setBusy(false); }
  }

  async function bind(d: Discovered) {
    if (!bindFor) return;
    setBusy(true);
    try {
      const tvId = bindName.trim() || `tv-${bindLane}`;
      await fetch(`/api/android-tv/${encodeURIComponent(tvId)}/bind`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lane: bindLane, name: bindName || `TV-${bindLane}`, ip: d.ip }),
      });
      setBindFor(null); setBindName("");
      load();
    } finally { setBusy(false); }
  }

  async function unbind(tv: TV) {
    if (!confirm(`Удалить ${tv.name}?`)) return;
    await fetch(`/api/android-tv/${encodeURIComponent(tv.id)}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <h2 className="text-lg font-black">📺 Android TV</h2>
        <span className="text-xs text-slate-500">{tvs.length} шт · {tvs.filter(t => t.online).length} online</span>
        <div className="ml-auto flex gap-2">
          <button onClick={load} disabled={busy} className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold disabled:opacity-50">
            🔄 Обновить
          </button>
          <button onClick={discover} disabled={busy} className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-50">
            🔍 Найти в сети
          </button>
        </div>
      </div>
      {msg && <div className="text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2">{msg}</div>}

      {/* Список приставок */}
      {tvs.length === 0 && (
        <div className="text-sm text-slate-500 bg-slate-50 rounded-xl p-4 text-center">
          Нет приставок в реестре. Нажми «Найти в сети» или добавь вручную.
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {tvs.map(tv => (
          <div key={tv.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className={`size-2.5 rounded-full ${tv.online ? "bg-emerald-500" : "bg-rose-500"}`} />
                <span className="font-bold text-sm">{tv.name}</span>
              </div>
              <button onClick={() => unbind(tv)} className="text-slate-300 hover:text-rose-500 text-xs" title="Удалить">🗑</button>
            </div>
            <div className="text-[11px] text-slate-500 space-y-0.5 mb-2">
              <div>IP: <span className="font-mono">{tv.ip || "—"}</span></div>
              <div>Дорожка: {tv.lane ?? "—"}</div>
              {tv.model && <div>Модель: {tv.model}</div>}
              {tv.android && <div>Android: {tv.android}</div>}
              {tv.online && tv.last_seen_ago !== null && tv.last_seen_ago !== undefined && (
                <div>Был: {Math.round(tv.last_seen_ago)} с назад</div>
              )}
              {!tv.online && <div className="text-rose-500">offline</div>}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button onClick={() => cmd(tv, "info")} disabled={busy || !tv.online} className="px-2 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold disabled:opacity-40">ℹ Инфо</button>
              <button onClick={() => cmd(tv, "reboot")} disabled={busy || !tv.online} className="px-2 py-1.5 rounded bg-amber-100 hover:bg-amber-200 text-[10px] font-bold disabled:opacity-40">🔄 Reboot</button>
              <button onClick={() => { setOpenUrlFor(tv); setUrl(`http://192.168.2.62:3000/tv/${tv.lane || 1}`); }} disabled={!tv.online} className="px-2 py-1.5 rounded bg-blue-100 hover:bg-blue-200 text-[10px] font-bold disabled:opacity-40">🌐 URL</button>
              <button onClick={() => setScreenshotFor(tv.id)} disabled={!tv.online} className="px-2 py-1.5 rounded bg-emerald-100 hover:bg-emerald-200 text-[10px] font-bold disabled:opacity-40">📷 Экран</button>
              <button onClick={() => cmd(tv, "wake")} disabled={busy || !tv.online} className="px-2 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold disabled:opacity-40">💡 Wake</button>
              <button onClick={() => cmd(tv, "sleep")} disabled={busy || !tv.online} className="px-2 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold disabled:opacity-40">🌙 Sleep</button>
            </div>
          </div>
        ))}
      </div>

      {/* Найденные */}
      {discovered.length > 0 && (
        <div>
          <h3 className="text-sm font-bold mb-2">Найдено в сети</h3>
          <div className="space-y-2">
            {discovered.map(d => (
              <div key={d.ip} className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-2 text-xs">
                <span className="font-mono">{d.ip}</span>
                <span>{d.model || "?"} · {d.android || "?"}</span>
                <span className={`ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${d.adb_ok ? "bg-emerald-200 text-emerald-800" : "bg-rose-200 text-rose-800"}`}>
                  {d.adb_ok ? "ADB OK" : "ADB fail"}
                </span>
                <button onClick={() => { setBindFor(d); setBindLane(1); setBindName(`TV-1`); }} className="ml-auto px-2 py-1 rounded bg-indigo-600 text-white text-[10px] font-bold">
                  Привязать
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bind modal */}
      {bindFor && (
        <div className="fixed inset-0 z-[300] bg-black/60 flex items-center justify-center p-4" onClick={() => setBindFor(null)}>
          <div className="bg-white rounded-2xl p-5 max-w-sm w-full space-y-3" onClick={e => e.stopPropagation()}>
            <h3 className="text-base font-black">Привязать {bindFor.ip}</h3>
            <div>
              <label className="text-xs font-bold text-slate-600">Имя</label>
              <input value={bindName} onChange={e => setBindName(e.target.value)} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Дорожка</label>
              <select value={bindLane} onChange={e => setBindLane(parseInt(e.target.value))} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm">
                {[1,2,3,4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setBindFor(null)} className="flex-1 py-2 rounded-lg bg-slate-100 font-bold text-sm">Отмена</button>
              <button onClick={() => bind(bindFor)} disabled={busy} className="flex-1 py-2 rounded-lg bg-indigo-600 text-white font-bold text-sm disabled:opacity-50">Привязать</button>
            </div>
          </div>
        </div>
      )}

      {/* Open URL modal */}
      {openUrlFor && (
        <div className="fixed inset-0 z-[300] bg-black/60 flex items-center justify-center p-4" onClick={() => setOpenUrlFor(null)}>
          <div className="bg-white rounded-2xl p-5 max-w-md w-full space-y-3" onClick={e => e.stopPropagation()}>
            <h3 className="text-base font-black">🌐 Открыть URL на {openUrlFor.name}</h3>
            <input value={url} onChange={e => setUrl(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono" />
            <div className="flex flex-wrap gap-1">
              {[1,2,3,4].map(n => (
                <button key={n} onClick={() => setUrl(`http://192.168.2.62:3000/tv/${n}`)} className="px-2 py-1 rounded bg-slate-100 text-xs font-bold">/tv/{n}</button>
              ))}
              <button onClick={() => setUrl(`http://192.168.2.62:3000/admin`)} className="px-2 py-1 rounded bg-slate-100 text-xs font-bold">/admin</button>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setOpenUrlFor(null)} className="flex-1 py-2 rounded-lg bg-slate-100 font-bold text-sm">Отмена</button>
              <button onClick={() => { cmd(openUrlFor, "open_url", { url }); setOpenUrlFor(null); }} disabled={busy} className="flex-1 py-2 rounded-lg bg-blue-600 text-white font-bold text-sm disabled:opacity-50">Открыть</button>
            </div>
          </div>
        </div>
      )}

      {/* Screenshot modal */}
      {screenshotFor && (
        <div className="fixed inset-0 z-[300] bg-black/80 flex items-center justify-center p-4" onClick={() => setScreenshotFor(null)}>
          <div className="bg-white rounded-2xl p-3 max-w-3xl w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-black text-sm">Скриншот</h3>
              <button onClick={() => setScreenshotFor(null)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>
            <img src={`/api/android-tv/${encodeURIComponent(screenshotFor)}/screenshot?t=${Date.now()}`} alt="screenshot" className="w-full rounded" onError={(e) => { (e.target as HTMLImageElement).alt = "Скриншот недоступен"; }} />
          </div>
        </div>
      )}
    </div>
  );
}
TSXEOF
  echo "  [D] AndroidTVPanel.tsx создан"
fi

# ═══════════════════════════════════════════════════════════
# E. EquipmentPanel — вкладка Android TV
# ═══════════════════════════════════════════════════════════
echo ""
echo "── E. EquipmentPanel: вкладка Android TV ──"

EP="$EP" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["EP"]); src = p.read_text()

if '"android-tv"' in src:
    print("  [skip] вкладка уже есть")
    sys.exit(0)

# E1. Import
if 'from "./AndroidTVPanel"' not in src:
    # Найти любой import из ./ (модуль)
    import re
    m = re.search(r'(import\s+\{[^}]+\}\s+from\s+["\']\./[^"\']+["\'];?\n)', src)
    if not m:
        print("  [FAIL] no relative import anchor")
        sys.exit(2)
    src = src[:m.end()] + 'import { AndroidTVPanel } from "./AndroidTVPanel";\n' + src[m.end():]
    print("  [E1] import added")

# E2. Union type activeSubTab — добавить "android-tv"
old_union = '"overview" | "cameras" | "bcms" | "discovery" | "network" | "timers" | "wizard" | "firmware"'
new_union = '"overview" | "cameras" | "bcms" | "discovery" | "network" | "timers" | "wizard" | "firmware" | "android-tv"'
if old_union in src:
    src = src.replace(old_union, new_union, 1)
    print("  [E2] union type updated")
else:
    print("  [WARN] union type not found — пропускаю")

# E3. Кнопка вкладки — найти кнопку "wizard" и добавить рядом "android-tv"
# Ищем `onClick={() => setActiveSubTab("wizard")}` или similar
import re
m3 = re.search(r'(<button\s+onClick=\{\(\)\s*=>\s*setActiveSubTab\(["\']wizard["\']\)\}[^>]*>[\s\S]{0,300}?</button>)', src)
if m3:
    wizard_btn = m3.group(1)
    # Найти отступ
    line_start = src.rfind('\n', 0, m3.start()) + 1
    indent = src[line_start:m3.start()]
    # Кнопка Android TV (копия стиля wizard)
    atv_btn = (
        f'\n{indent}<button\n'
        f'{indent}  onClick={{() => setActiveSubTab("android-tv")}}\n'
        f'{indent}  className={{activeSubTab === "android-tv" ? "bg-white text-blue-600 shadow-sm px-4 py-2 rounded-lg text-xs font-bold" : "text-slate-500 hover:text-slate-900 px-4 py-2 rounded-lg text-xs font-bold"}}\n'
        f'{indent}>\n'
        f'{indent}  📺 Android TV\n'
        f'{indent}</button>'
    )
    src = src[:m3.end()] + atv_btn + src[m3.end():]
    print("  [E3] tab button added after wizard")
else:
    print("  [WARN] wizard tab button not found")

# E4. Рендер — добавить после `{activeSubTab === "wizard" && <WizardPanel...>}`
m4 = re.search(r'(\{activeSubTab\s*===\s*["\']wizard["\']\s*&&\s*<WizardPanel[\s\S]{0,400}?/>\})', src)
if m4:
    render = '''
              {activeSubTab === "android-tv" && (
                <AndroidTVPanel />
              )}'''
    src = src[:m4.end()] + render + src[m4.end():]
    print("  [E4] render added")
else:
    print("  [WARN] WizardPanel render not found")

p.write_text(src)
print("  [E] EquipmentPanel written")
PY
[[ $? -eq 0 ]] || FAILED=1

# ═══════════════════════════════════════════════════════════
# Verification
# ═══════════════════════════════════════════════════════════
echo ""
echo "════════ VERIFICATION ════════"
echo -n "  A. TvPanel CSS-var:      "; grep -c 'tv-score-font-scale' "$TV" 2>/dev/null || echo 0
echo -n "  B. CSS правило:          "; grep -c 'tv-score-font-scale' "$CSS" 2>/dev/null || echo 0
echo -n "  C. profileOpen:          "; grep -c 'profileOpen' "$EP" 2>/dev/null || echo 0
echo -n "  C. ⚡ Нагрузка btn:      "; grep -c '⚡ Нагрузка' "$EP" 2>/dev/null || echo 0
echo -n "  D. AndroidTVPanel.tsx:   "; [[ -f "$ATV" ]] && wc -l < "$ATV" || echo 0
echo -n "  E. вкладка android-tv:   "; grep -c '"android-tv"' "$EP" 2>/dev/null || echo 0

# ═══════════════════════════════════════════════════════════
# BUILD
# ═══════════════════════════════════════════════════════════
echo ""
echo "════════ BUILD ════════"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -50 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"
    echo "[FAIL] rolled back"
    exit 1
fi

# SW bump
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

# Restart
echo ""
if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
fi

echo ""
echo "════════ ГОТОВО ════════"
echo "Проверь:"
echo "  /admin → Настройки ТВ → 'Размер шрифта таблицы счёта' (50-150%)"
echo "  /equipment → ⚡ Нагрузка (рядом с мастером)"
echo "  /equipment → вкладка 📺 Android TV"
