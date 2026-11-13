#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

EP="src/modules/Equipment/EquipmentPanel.tsx"
[[ -f "$EP" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/equip-tabs-$TS"
mkdir -p "$BACKUP/src/modules/Equipment"
cp "$EP" "$BACKUP/src/modules/Equipment/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. Удалить дубликат кнопки «Мастер» (вторая с 2168)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. Удаление дубликата кнопки «Мастер» ──"

EP="$EP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["EP"]); src = p.read_text()
orig = src

# Найти все вхождения onClick={() => setActiveSubTab("wizard")}
matches = list(re.finditer(r'onClick=\{\(\)\s*=>\s*setActiveSubTab\(["\']wizard["\']\)\}', src))
print(f"  найдено {len(matches)} вхождений setActiveSubTab(\"wizard\")")

if len(matches) < 2:
    print("  [skip] дубликата нет")
    sys.exit(0)

# Удалить ВТОРОЙ блок кнопки (от его <button> до </button>)
second_match = matches[1]
# Найти <button перед ним
btn_start = src.rfind('<button', 0, second_match.start())
if btn_start < 0:
    print("  [FAIL] <button не найден")
    sys.exit(2)
# Найти </button> после
btn_end = src.find('</button>', second_match.end())
if btn_end < 0:
    print("  [FAIL] </button> не найден")
    sys.exit(3)
btn_end += len('</button>')

# Удалить весь блок (включая leading whitespace/переносы)
while btn_start > 0 and src[btn_start-1] in ' \t':
    btn_start -= 1
while btn_start > 0 and src[btn_start-1] == '\n':
    btn_start -= 1
while btn_end < len(src) and src[btn_end] in ' \t\n':
    btn_end += 1

src = src[:btn_start] + src[btn_end:]
print(f"  [1] дубликат удалён ({btn_end - btn_start} символов)")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 2. Добавить рендер AndroidTVPanel (после wizard или firmware)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. Рендер AndroidTVPanel ──"

EP="$EP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["EP"]); src = p.read_text()

if re.search(r'activeSubTab\s*===\s*["\']android-tv["\']\s*&&', src):
    print("  [skip] рендер уже есть")
    sys.exit(0)

# Найти {activeSubTab === "firmware" && ( ... )} и вставить ПОСЛЕ него
m = re.search(
    r'\{activeSubTab\s*===\s*["\']firmware["\']\s*&&\s*\([\s\S]{0,300}?\)\}',
    src
)
if m:
    insert_at = m.end()
    render = '''
          {activeSubTab === "android-tv" && (
            <AndroidTVPanel />
          )}'''
    src = src[:insert_at] + render + src[insert_at:]
    print("  [2] рендер после firmware")
else:
    # Fallback: перед `{activeSubTab === "overview" && (`
    m2 = re.search(r'\{activeSubTab\s*===\s*["\']overview["\']\s*&&', src)
    if m2:
        line_start = src.rfind('\n', 0, m2.start()) + 1
        render = '''          {activeSubTab === "android-tv" && (
            <AndroidTVPanel />
          )}
'''
        src = src[:line_start] + render + src[line_start:]
        print("  [2] рендер перед overview (fallback)")
    else:
        print("  [FAIL] не нашёл anchor для рендера")
        sys.exit(2)

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"; exit 1; }

# Проверка синтаксиса
echo -n "  JSX balance: "; grep -c '{activeSubTab === "android-tv"' "$EP"

# ═══════════════════════════════════════════════════════════
# 3. Улучшить AndroidTVPanel — полноценное меню
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 3. Улучшенный AndroidTVPanel ──"

ATV="src/modules/Equipment/AndroidTVPanel.tsx"
[[ -f "$ATV" ]] && cp "$ATV" "$BACKUP/src/modules/Equipment/AndroidTVPanel.tsx.bak"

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
  mac?: string;
  uptime_sec?: number;
  rssi?: number;
};

type Discovered = {
  ip: string;
  model?: string;
  android?: string;
  adb_ok?: boolean;
  source?: string;
};

type Info = {
  model?: string;
  android?: string;
  uptime_sec?: number;
  mac?: string;
  battery?: string;
};

const API_BASE = "/api/android-tv";

export function AndroidTVPanel() {
  const [tvs, setTvs] = useState<TV[]>([]);
  const [discovered, setDiscovered] = useState<Discovered[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [screenshotFor, setScreenshotFor] = useState<string | null>(null);
  const [openUrlFor, setOpenUrlFor] = useState<TV | null>(null);
  const [url, setUrl] = useState("");
  const [bindFor, setBindFor] = useState<Discovered | { manual: true } | null>(null);
  const [bindLane, setBindLane] = useState(1);
  const [bindName, setBindName] = useState("");
  const [bindIp, setBindIp] = useState("");
  const [info, setInfo] = useState<{ [id: string]: Info }>({});
  const [groupLane, setGroupLane] = useState(1);

  async function load() {
    try {
      const r = await fetch(`${API_BASE}/list`);
      const j = await r.json();
      setTvs(j.devices || []);
    } catch (e: any) { setMsg("list: " + e.message); }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  async function discover() {
    setBusy(true); setMsg("");
    try {
      const r = await fetch(`${API_BASE}/discover`, {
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
      const r = await fetch(`${API_BASE}/${encodeURIComponent(tv.id)}/command`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cmd: command, ip: tv.ip, ...extra }),
      });
      const j = await r.json();
      if (j.error) {
        setMsg(`${tv.name}: ${command} → ${j.error}`);
      } else {
        setMsg(`${tv.name}: ${command} → OK`);
        if (command === "info" && j.info) {
          setInfo(prev => ({ ...prev, [tv.id]: j.info }));
        }
      }
      load();
    } catch (e: any) { setMsg(`${command}: ${e.message}`); }
    finally { setBusy(false); }
  }

  async function groupCmd(command: string, extra: any = {}) {
    if (!confirm(`Применить "${command}" ко всем онлайн-приставкам?`)) return;
    setBusy(true);
    let ok = 0, fail = 0;
    for (const tv of tvs) {
      if (!tv.online) continue;
      try {
        const r = await fetch(`${API_BASE}/${encodeURIComponent(tv.id)}/command`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cmd: command, ip: tv.ip, ...extra }),
        });
        const j = await r.json();
        if (j.error) fail++; else ok++;
      } catch { fail++; }
    }
    setMsg(`Групповая "${command}": OK ${ok}, ошибок ${fail}`);
    setBusy(false);
    load();
  }

  async function bindNow() {
    if (!bindFor) return;
    const isManual = "manual" in bindFor;
    const ip = isManual ? bindIp.trim() : bindFor.ip;
    if (!ip) { setMsg("Нужен IP"); return; }
    setBusy(true);
    try {
      const tvId = bindName.trim() || `tv-${bindLane}`;
      await fetch(`${API_BASE}/${encodeURIComponent(tvId)}/bind`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lane: bindLane, name: bindName || `TV-${bindLane}`, ip }),
      });
      setBindFor(null); setBindName(""); setBindIp("");
      load();
    } finally { setBusy(false); }
  }

  async function unbind(tv: TV) {
    if (!confirm(`Удалить ${tv.name}?`)) return;
    await fetch(`${API_BASE}/${encodeURIComponent(tv.id)}`, { method: "DELETE" });
    load();
  }

  const onlineCount = tvs.filter(t => t.online).length;

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <h2 className="text-lg font-black">📺 Android TV</h2>
        <div className="flex items-center gap-2 text-xs">
          <span className={`px-2 py-0.5 rounded-full font-bold ${onlineCount > 0 ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
            ● {onlineCount} online
          </span>
          <span className="text-slate-500">всего {tvs.length}</span>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <button onClick={load} disabled={busy} className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold disabled:opacity-50">
            🔄 Обновить
          </button>
          <button onClick={discover} disabled={busy} className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-50">
            🔍 Найти в сети
          </button>
          <button onClick={() => { setBindFor({ manual: true }); setBindLane(1); setBindName("TV-1"); setBindIp(""); }} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
            ➕ Добавить вручную
          </button>
        </div>
      </div>

      {/* Групповые команды */}
      {tvs.length > 0 && (
        <div className="bg-slate-50 rounded-xl p-3 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-black uppercase text-slate-500 mr-1">Групповые:</span>
          <select value={groupLane} onChange={e => setGroupLane(parseInt(e.target.value))} className="px-2 py-1 rounded border border-slate-200 text-xs font-bold">
            {[1,2,3,4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
          </select>
          <button
            onClick={() => groupCmd("open_url", { url: `http://192.168.2.62:3000/tv/${groupLane}` })}
            disabled={busy || onlineCount === 0}
            className="px-2 py-1 rounded bg-blue-600 text-white text-[10px] font-bold disabled:opacity-40"
          >🌐 Все → /tv/{groupLane}</button>
          <button onClick={() => groupCmd("open_url", { url: `http://192.168.2.62:3000/admin` })} disabled={busy || onlineCount === 0} className="px-2 py-1 rounded bg-slate-600 text-white text-[10px] font-bold disabled:opacity-40">🌐 Все → /admin</button>
          <button onClick={() => groupCmd("wake")} disabled={busy || onlineCount === 0} className="px-2 py-1 rounded bg-amber-600 text-white text-[10px] font-bold disabled:opacity-40">💡 Wake all</button>
          <button onClick={() => groupCmd("sleep")} disabled={busy || onlineCount === 0} className="px-2 py-1 rounded bg-slate-500 text-white text-[10px] font-bold disabled:opacity-40">🌙 Sleep all</button>
          <button onClick={() => groupCmd("reboot")} disabled={busy || onlineCount === 0} className="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-bold disabled:opacity-40">🔄 Reboot all</button>
        </div>
      )}

      {msg && <div className="text-xs text-slate-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">{msg}</div>}

      {/* Пустой реестр */}
      {tvs.length === 0 && (
        <div className="text-sm text-slate-500 bg-slate-50 rounded-xl p-8 text-center">
          <p className="text-3xl mb-2">📺</p>
          <p className="font-bold">Нет приставок в реестре</p>
          <p className="text-xs mt-1">Нажми «Найти в сети» или «Добавить вручную»</p>
        </div>
      )}

      {/* Карточки приставок */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {tvs.map(tv => {
          const inf = info[tv.id] || {};
          return (
            <div key={tv.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`size-2.5 rounded-full ${tv.online ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`} />
                  <span className="font-bold text-sm">{tv.name}</span>
                </div>
                <button onClick={() => unbind(tv)} className="text-slate-300 hover:text-rose-500 text-xs" title="Удалить">🗑</button>
              </div>
              <div className="text-[11px] text-slate-500 space-y-0.5 mb-3">
                <div>IP: <span className="font-mono">{tv.ip || "—"}</span></div>
                <div>Дорожка: <span className="font-bold text-slate-700">{tv.lane ?? "—"}</span></div>
                {(tv.model || inf.model) && <div>Модель: {tv.model || inf.model}</div>}
                {(tv.android || inf.android) && <div>Android: {tv.android || inf.android}</div>}
                {tv.online && tv.last_seen_ago !== null && tv.last_seen_ago !== undefined && (
                  <div className="text-emerald-600">Был: {Math.round(tv.last_seen_ago)} с назад</div>
                )}
                {!tv.online && <div className="text-rose-500 font-bold">offline</div>}
                {inf.uptime_sec ? <div>Uptime: {fmtUptime(inf.uptime_sec)}</div> : null}
                {inf.mac ? <div>MAC: {inf.mac}</div> : null}
                {tv.last_url && <div className="truncate" title={tv.last_url}>URL: {tv.last_url.split("/").slice(-2).join("/")}</div>}
              </div>
              <div className="grid grid-cols-3 gap-1 mt-auto">
                <button onClick={() => cmd(tv, "info")} disabled={busy || !tv.online} className="px-1 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold disabled:opacity-40">ℹ</button>
                <button onClick={() => cmd(tv, "reboot")} disabled={busy || !tv.online} className="px-1 py-1.5 rounded bg-amber-100 hover:bg-amber-200 text-[10px] font-bold disabled:opacity-40">🔄</button>
                <button onClick={() => { setOpenUrlFor(tv); setUrl(`http://192.168.2.62:3000/tv/${tv.lane || 1}`); }} disabled={!tv.online} className="px-1 py-1.5 rounded bg-blue-100 hover:bg-blue-200 text-[10px] font-bold disabled:opacity-40">🌐</button>
                <button onClick={() => setScreenshotFor(tv.id)} disabled={!tv.online} className="px-1 py-1.5 rounded bg-emerald-100 hover:bg-emerald-200 text-[10px] font-bold disabled:opacity-40">📷</button>
                <button onClick={() => cmd(tv, "wake")} disabled={busy || !tv.online} className="px-1 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold disabled:opacity-40">💡</button>
                <button onClick={() => cmd(tv, "sleep")} disabled={busy || !tv.online} className="px-1 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold disabled:opacity-40">🌙</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Найденные */}
      {discovered.length > 0 && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3">
          <h3 className="text-sm font-bold mb-2 flex items-center gap-2">🔍 Найдено в сети <span className="text-xs font-normal text-indigo-600">({discovered.length})</span></h3>
          <div className="space-y-1.5">
            {discovered.map(d => (
              <div key={d.ip} className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 text-xs border border-indigo-100">
                <span className="font-mono font-bold">{d.ip}</span>
                <span className="text-slate-600">{d.model || "?"} · Android {d.android || "?"}</span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${d.adb_ok ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                  {d.adb_ok ? "ADB OK" : "ADB fail"}
                </span>
                {d.source && <span className="text-[10px] text-slate-400">via {d.source}</span>}
                <button onClick={() => { setBindFor(d); setBindLane(1); setBindName(`TV-1`); }} className="ml-auto px-2 py-1 rounded bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-700">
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
            <h3 className="text-base font-black">Привязать {"manual" in bindFor ? "новую приставку" : bindFor.ip}</h3>
            {"manual" in bindFor && (
              <div>
                <label className="text-xs font-bold text-slate-600">IP</label>
                <input value={bindIp} onChange={e => setBindIp(e.target.value)} placeholder="192.168.2.101" className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono" />
              </div>
            )}
            <div>
              <label className="text-xs font-bold text-slate-600">Имя</label>
              <input value={bindName} onChange={e => setBindName(e.target.value)} placeholder="TV-1" className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Дорожка</label>
              <select value={bindLane} onChange={e => setBindLane(parseInt(e.target.value))} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm">
                {[1,2,3,4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setBindFor(null)} className="flex-1 py-2 rounded-lg bg-slate-100 font-bold text-sm">Отмена</button>
              <button onClick={bindNow} disabled={busy} className="flex-1 py-2 rounded-lg bg-indigo-600 text-white font-bold text-sm disabled:opacity-50">Привязать</button>
            </div>
          </div>
        </div>
      )}

      {/* Open URL modal */}
      {openUrlFor && (
        <div className="fixed inset-0 z-[300] bg-black/60 flex items-center justify-center p-4" onClick={() => setOpenUrlFor(null)}>
          <div className="bg-white rounded-2xl p-5 max-w-md w-full space-y-3" onClick={e => e.stopPropagation()}>
            <h3 className="text-base font-black">🌐 URL на {openUrlFor.name}</h3>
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
              <h3 className="font-black text-sm">📷 Скриншот</h3>
              <button onClick={() => setScreenshotFor(null)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>
            <img src={`${API_BASE}/${encodeURIComponent(screenshotFor)}/screenshot?t=${Date.now()}`} alt="screenshot" className="w-full rounded" />
          </div>
        </div>
      )}
    </div>
  );
}

function fmtUptime(sec: number): string {
  if (!sec) return "—";
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (d > 0) return `${d}д ${h}ч`;
  if (h > 0) return `${h}ч ${m}м`;
  return `${m}м`;
}
TSXEOF
echo "  [3] AndroidTVPanel.tsx обновлён"

# ═══════════════════════════════════════════════════════════
# Verification
# ═══════════════════════════════════════════════════════════
echo ""
echo "════════ VERIFICATION ════════"
echo -n "  кнопок wizard (должно 1):  "; grep -c 'setActiveSubTab("wizard")' "$EP" || true
echo -n "  рендер android-tv:         "; grep -c 'activeSubTab === "android-tv"' "$EP" || true
echo -n "  AndroidTVPanel.tsx строк:  "; wc -l < "$ATV" || true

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
    cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"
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

# Restart
if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
fi

echo ""
echo "════════ ГОТОВО ════════"
echo "Что сделано:"
echo "  1. Удалён дубликат кнопки «Мастер» (остался 1)"
echo "  2. Добавлен рендер AndroidTVPanel (панель теперь показывается!)"
echo "  3. Улучшен AndroidTVPanel:"
echo "     • Кнопка «➕ Добавить вручную»"
echo "     • Групповые команды (Все → /tv/N, Wake all, Sleep all, Reboot all)"
echo "     • Детальные карточки (uptime, MAC, last URL)"
echo "     • Auto-refresh раз в 10 сек"
