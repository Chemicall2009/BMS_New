import React, { useEffect, useState } from "react";

const API = "/api/system";

export const SystemPanel: React.FC = () => {
  const [info, setInfo] = useState<any>(null);
  const [sudoOk, setSudoOk] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<string>("");
  const [msg, setMsg] = useState<string>("");
  const [newTime, setNewTime] = useState<string>("");
  const [newTz, setNewTz] = useState<string>("");
  const [ntpOn, setNtpOn] = useState<boolean>(true);
  const [backups, setBackups] = useState<string[]>([]);

  const load = async () => {
    try { const r = await fetch(`${API}/info`); if (r.ok) setInfo(await r.json()); } catch {}
  };
  const checkSudo = async () => {
    try { const r = await fetch(`${API}/sudo`); if (r.ok) setSudoOk((await r.json()).available); }
    catch { setSudoOk(false); }
  };
  const loadBackups = async () => {
    try { const r = await fetch("/api/backups"); if (r.ok) setBackups((await r.json()).backups || []); } catch {}
  };
  const createBackup = async () => {
    setBusy("backup");
    try {
      const r = await fetch("/api/backups/create", { method: "POST" });
      const j = await r.json();
      setMsg(j.success ? "✓ бэкап создан" : "✗ не удалось создать бэкап");
      loadBackups();
    } catch (e: any) { setMsg(`✗ ${e.message}`); }
    setBusy("");
  };
  const restoreBackup = async (name: string) => {
    if (!window.confirm(`Восстановить все файлы из бэкапа ${name}?\nТекущие настройки/снапшот будут перезаписаны.`)) return;
    setBusy("restore");
    try {
      const r = await fetch("/api/backups/restore", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const j = await r.json();
      setMsg(r.ok ? `✓ восстановлено файлов: ${j.restored_files}. Перезапустите сервер для применения.` : `✗ ${j.detail || "ошибка"}`);
    } catch (e: any) { setMsg(`✗ ${e.message}`); }
    setBusy("");
  };
  useEffect(() => { load(); checkSudo(); loadBackups(); const t = setInterval(load, 3000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (info && !newTime) {
      setNewTime(info.system_time_local.slice(0, 19).replace("T", " "));
      if (!newTz && info.timezone) setNewTz(info.timezone);
    }
  }, [info]);

  const doAction = async (action: "reboot" | "shutdown", confirm: string) => {
    if (!window.confirm(`Точно ${action.toUpperCase()}? Все активные игры прервутся!`)) return;
    setBusy(action);
    try {
      const r = await fetch(`${API}/${action}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm, delay_s: 0 }),
      });
      const j = await r.json();
      setMsg(j.ok ? `✓ ${j.message}` : `✗ ${j.detail || "ошибка"}`);
    } catch (e: any) { setMsg(`✗ ${e.message}`); }
    setBusy("");
  };
  const setTime = async () => {
    setBusy("time");
    try {
      const r = await fetch(`${API}/time`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ iso: newTime }) });
      const j = await r.json();
      setMsg(j.ok ? `✓ время установлено` : `✗ ${j.detail || "ошибка"}`); load();
    } catch (e: any) { setMsg(`✗ ${e.message}`); }
    setBusy("");
  };
  const setTz = async () => {
    setBusy("tz");
    try {
      const r = await fetch(`${API}/timezone`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tz: newTz }) });
      const j = await r.json();
      setMsg(j.ok ? `✓ TZ=${newTz}` : `✗ ${j.detail || "ошибка"}`); load();
    } catch (e: any) { setMsg(`✗ ${e.message}`); }
    setBusy("");
  };
  const setNtp = async (v: boolean) => {
    setBusy("ntp");
    try {
      const r = await fetch(`${API}/ntp`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled: v }) });
      const j = await r.json();
      setMsg(j.ok ? `✓ NTP=${v}` : `✗ ${j.detail || "ошибка"}`); setNtpOn(v);
    } catch (e: any) { setMsg(`✗ ${e.message}`); }
    setBusy("");
  };

  const Gauge = ({ pct, color }: { pct?: number; color: string }) => {
    if (pct == null) return <span className="text-slate-500">—</span>;
    const c = pct > 85 ? "bg-rose-500" : pct > 65 ? "bg-amber-500" : color;
    return (
      <span className="inline-flex items-center gap-2">
        <span className="w-28 h-2 bg-white/10 rounded-full overflow-hidden inline-block">
          <span className={`block h-full ${c}`} style={{ width: `${pct}%` }} />
        </span>
        <span className="text-sm tabular-nums">{pct.toFixed(1)}%</span>
      </span>
    );
  };

  return (
    <div className="p-6 space-y-4 text-slate-200">
      <h2 className="text-2xl font-black uppercase tracking-wider">Система</h2>
      {msg && <div className="p-3 bg-blue-500/10 border border-blue-400/30 rounded text-sm">{msg}</div>}

      <section className="bg-white/5 border border-white/10 rounded-2xl p-4">
        <h3 className="text-lg font-bold uppercase tracking-widest text-cyan-300 mb-3">Монитор ресурсов</h3>
        {info ? (
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div><b>Host:</b> {info.hostname}</div>
            <div><b>Uptime:</b> {info.uptime_human}</div>
            <div><b>Load:</b> {info.loadavg_1m.toFixed(2)} / {info.loadavg_5m.toFixed(2)} / {info.loadavg_15m.toFixed(2)}</div>
            <div><b>CPU:</b> <Gauge pct={info.cpu_percent} color="bg-emerald-500" /> {info.cpu_count && `(${info.cpu_count} cores)`}</div>
            <div><b>RAM:</b> <Gauge pct={info.ram_percent} color="bg-sky-500" /> {info.ram_used_mb}/{info.ram_total_mb} MB</div>
            <div><b>Disk:</b> <Gauge pct={info.disk_percent} color="bg-violet-500" /> {info.disk_free_gb != null && `${info.disk_free_gb} GB free`}</div>
            {info.net_sent_mb != null && <div><b>Net:</b> ↑{info.net_sent_mb} MB / ↓{info.net_recv_mb} MB</div>}
            <div className="col-span-2"><b>Время:</b> {info.system_time_local} {info.timezone && <span className="text-slate-500">({info.timezone})</span>}</div>
          </div>
        ) : <div className="text-slate-500">Загрузка...</div>}
      </section>

      <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
        <h3 className="text-lg font-bold uppercase tracking-widest text-cyan-300">Дата и время</h3>
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">Новое время (YYYY-MM-DD HH:MM:SS)</label>
            <input type="text" value={newTime} onChange={e => setNewTime(e.target.value)}
              className="bg-slate-800 border border-white/10 rounded px-3 py-2 w-64 font-mono" />
            <button onClick={setTime} disabled={busy === "time"}
              className="ml-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded font-bold disabled:opacity-50">Установить</button>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">Timezone</label>
            <input type="text" value={newTz} onChange={e => setNewTz(e.target.value)}
              className="bg-slate-800 border border-white/10 rounded px-3 py-2 w-64" />
            <button onClick={setTz} disabled={busy === "tz"}
              className="ml-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded font-bold disabled:opacity-50">Применить</button>
          </div>
          <button onClick={() => setNtp(!ntpOn)} disabled={busy === "ntp"}
            className={`ml-auto px-4 py-2 rounded font-bold ${ntpOn ? "bg-emerald-600" : "bg-slate-600"} disabled:opacity-50`}>
            {ntpOn ? "NTP ON" : "NTP OFF"}
          </button>
        </div>
      </section>

      <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold uppercase tracking-widest text-cyan-300">Резервные копии</h3>
          <button onClick={createBackup} disabled={!!busy}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded font-bold disabled:opacity-50">
            Создать бэкап
          </button>
        </div>
        <p className="text-xs text-slate-400">Автобэкапы: при старте, каждые 30 минут и при остановке. Хранится 30 последних.</p>
        <div className="max-h-56 overflow-y-auto space-y-1">
          {backups.length === 0 && <div className="text-slate-500 text-sm">Бэкапов пока нет</div>}
          {backups.map(b => (
            <div key={b} className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-black/20">
              <span className="font-mono text-xs">{b}</span>
              <button onClick={() => restoreBackup(b)} disabled={!!busy}
                className="px-3 py-1 bg-rose-600/80 hover:bg-rose-500 rounded text-xs font-bold disabled:opacity-50">
                Восстановить
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-rose-500/5 border border-rose-400/30 rounded-2xl p-4 space-y-3">
        <h3 className="text-lg font-bold uppercase tracking-widest text-rose-300">Питание</h3>
        {sudoOk === false && (
          <div className="text-sm text-amber-400">
            ⚠ sudo NOPASSWD не настроен — reboot/shutdown/time не работают. См. инструкцию в терминале.
          </div>
        )}
        <div className="flex gap-3">
          <button onClick={() => doAction("reboot", "reboot")} disabled={!!busy}
            className="px-5 py-3 bg-amber-600 hover:bg-amber-500 rounded-xl font-black uppercase disabled:opacity-50">Перезагрузить</button>
          <button onClick={() => doAction("shutdown", "shutdown")} disabled={!!busy}
            className="px-5 py-3 bg-rose-600 hover:bg-rose-500 rounded-xl font-black uppercase disabled:opacity-50">Выключить</button>
        </div>
      </section>
    </div>
  );
};
