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
