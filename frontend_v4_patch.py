#!/usr/bin/env python3
"""frontend_v4_patch.py — create SystemPanel.tsx + TVMessages.tsx + mount hints."""
import argparse, json, re, shutil, sys
from datetime import datetime
from pathlib import Path

def ts(): return datetime.now().strftime("%Y%m%d-%H%M%S")
def read(p): return p.read_text(encoding="utf-8")
def write(p, c): p.write_text(c, encoding="utf-8")
def backup(p, bdir):
    bdir.mkdir(parents=True, exist_ok=True)
    b = bdir / (p.name + ".bak." + ts()); shutil.copy2(p, b); return b

SYSTEM_PANEL = '''import React, { useEffect, useState } from "react";

const API = "/api/system";

export const SystemPanel: React.FC = () => {
  const [info, setInfo] = useState<any>(null);
  const [sudoOk, setSudoOk] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<string>("");
  const [msg, setMsg] = useState<string>("");
  const [newTime, setNewTime] = useState<string>("");
  const [newTz, setNewTz] = useState<string>("");
  const [ntpOn, setNtpOn] = useState<boolean>(true);

  const load = async () => {
    try { const r = await fetch(`${API}/info`); if (r.ok) setInfo(await r.json()); } catch {}
  };
  const checkSudo = async () => {
    try { const r = await fetch(`${API}/sudo`); if (r.ok) setSudoOk((await r.json()).available); }
    catch { setSudoOk(false); }
  };
  useEffect(() => { load(); checkSudo(); const t = setInterval(load, 3000); return () => clearInterval(t); }, []);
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
'''

TV_MESSAGES = '''import React, { useEffect, useState } from "react";

const API = "/api/system";

const EMOJI_PRESETS = ["🎉","🏆","🎯","🔥","💥","⭐","🎳","🥳","👏","💪","🚀","❤️","🦃","🎊","🎈","⚡","🍀","✨","😎","🤩","😱","😂","🙌","👑","💎","🌟","🪩","🥇","🍕","🍺"];
const TEXT_PRESETS = ["Молодец!", "Страйк!", "Спэр!", "Игра началась", "Скоро закрытие", "Спасибо за игру!", "Добро пожаловать!"];
const ANIM_PRESETS = ["popIn", "shake", "flash", "pulse", "spiral"];
const STYLE_PRESETS = ["default", "celebration", "warning", "fun"];
const KINDS = ["emoji", "sticker", "text", "animation"];

export const TVMessages: React.FC = () => {
  const [lane, setLane] = useState<number | null>(null);
  const [kind, setKind] = useState<string>("emoji");
  const [content, setContent] = useState<string>("🎉");
  const [duration, setDuration] = useState<number>(3000);
  const [style, setStyle] = useState<string>("celebration");
  const [busy, setBusy] = useState<boolean>(false);
  const [msg, setMsg] = useState<string>("");
  const [history, setHistory] = useState<any[]>([]);

  const send = async () => {
    if (!content.trim()) { setMsg("✗ пусто"); return; }
    setBusy(true);
    try {
      const r = await fetch(`${API}/tv/message`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lane_id: lane, kind, content, duration_ms: duration, style }),
      });
      const j = await r.json();
      setMsg(j.ok ? `✓ ${kind}='${content}' → ${lane ? `lane ${lane}` : "все"}` : `✗ ${j.detail || "ошибка"}`);
      loadHistory();
    } catch (e: any) { setMsg(`✗ ${e.message}`); }
    setBusy(false);
  };

  const loadHistory = async () => {
    try { const r = await fetch(`${API}/tv/messages?limit=15`); if (r.ok) setHistory((await r.json()).messages || []); } catch {}
  };
  useEffect(() => { loadHistory(); const t = setInterval(loadHistory, 5000); return () => clearInterval(t); }, []);

  const preset = kind === "text" ? TEXT_PRESETS : kind === "animation" ? ANIM_PRESETS : EMOJI_PRESETS;

  return (
    <div className="p-6 space-y-4 text-slate-200">
      <h2 className="text-2xl font-black uppercase tracking-wider">Сообщения на TV</h2>
      {msg && <div className="p-3 bg-blue-500/10 border border-blue-400/30 rounded text-sm">{msg}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
          <h3 className="text-lg font-bold uppercase tracking-widest text-violet-300">Дорожка</h3>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setLane(null)} className={`px-4 py-2 rounded font-bold ${lane === null ? "bg-violet-600" : "bg-slate-700 hover:bg-slate-600"}`}>Все</button>
            {[1,2,3,4,5,6,7,8].map(n => (
              <button key={n} onClick={() => setLane(n)} className={`px-4 py-2 rounded font-bold ${lane === n ? "bg-violet-600" : "bg-slate-700 hover:bg-slate-600"}`}>{n}</button>
            ))}
          </div>
        </section>

        <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
          <h3 className="text-lg font-bold uppercase tracking-widest text-violet-300">Тип / Стиль</h3>
          <div className="flex flex-wrap gap-2">
            {KINDS.map(k => (
              <button key={k} onClick={() => { setKind(k); setContent(k === "text" ? TEXT_PRESETS[0] : k === "animation" ? ANIM_PRESETS[0] : EMOJI_PRESETS[0]); }}
                className={`px-3 py-1.5 rounded font-bold uppercase text-sm ${kind === k ? "bg-violet-600" : "bg-slate-700 hover:bg-slate-600"}`}>{k}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {STYLE_PRESETS.map(s => (
              <button key={s} onClick={() => setStyle(s)} className={`px-3 py-1.5 rounded font-bold uppercase text-sm ${style === s ? "bg-cyan-600" : "bg-slate-700 hover:bg-slate-600"}`}>{s}</button>
            ))}
          </div>
        </section>
      </div>

      <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
        <h3 className="text-lg font-bold uppercase tracking-widest text-violet-300">Содержимое</h3>
        <div className="flex flex-wrap gap-1">
          {preset.map(p => (<button key={p} onClick={() => setContent(p)} className="text-2xl p-2 rounded hover:bg-violet-600/40 transition">{p}</button>))}
        </div>
        <input type="text" value={content} onChange={e => setContent(e.target.value)}
          className="bg-slate-800 border border-white/10 rounded px-3 py-2 w-full font-mono text-lg" />
        <div className="flex items-center gap-3">
          <label className="text-sm uppercase tracking-wider text-slate-400">Длительность</label>
          <input type="range" min={1000} max={15000} step={500} value={duration}
            onChange={e => setDuration(Number(e.target.value))} className="flex-1" />
          <span className="tabular-nums font-bold">{duration} ms</span>
        </div>
        <button onClick={send} disabled={busy}
          className="px-6 py-3 bg-violet-600 hover:bg-violet-500 rounded-xl font-black uppercase disabled:opacity-50">
          {busy ? "Отправка..." : "Отправить на TV"}
        </button>
      </section>

      <section className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
        <h3 className="text-lg font-bold uppercase tracking-widest text-violet-300">История</h3>
        {history.length === 0 ? <div className="text-slate-500 text-sm">пусто</div> : (
          <ul className="space-y-1 text-sm">
            {history.slice().reverse().map(m => (
              <li key={m.id} className="flex gap-3 items-center">
                <span className="text-xs tabular-nums text-slate-500">{new Date(m.ts*1000).toLocaleTimeString()}</span>
                <span className="text-slate-400">{m.lane_id ? `L${m.lane_id}` : "ALL"}</span>
                <span className="text-violet-400">{m.kind}</span>
                <span className="font-mono">{m.content}</span>
                <span className="text-slate-500">{m.duration_ms}ms</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
'''

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default="/home/rog/BoWSys")
    ap.add_argument("--apply", action="store_true")
    a = ap.parse_args()
    root = Path(a.root).resolve()
    dry = not a.apply
    bdir = root / "runtime" / "frontend_v4_backups"

    print("═" * 72)
    print(f"  {'DRY-RUN' if dry else 'APPLY'}  create SystemPanel + TVMessages")
    print("═" * 72)

    admin = root / "src/modules/Admin"
    admin.mkdir(parents=True, exist_ok=True)

    files = [("SystemPanel.tsx", SYSTEM_PANEL), ("TVMessages.tsx", TV_MESSAGES)]
    for name, content in files:
        p = admin / name
        if dry:
            print(f"  → dry-run: create {name} ({len(content)} B)")
        else:
            write(p, content)
            print(f"  ✓ created {name}")

    # Patch AdminPanel to import (auto-mount hints)
    p = root / "src/modules/Admin/AdminPanel.tsx"
    if p.exists():
        c = read(p)
        if "SystemPanel" not in c:
            lines = c.split("\n")
            idx = max(i for i, ln in enumerate(lines) if ln.startswith("import "))
            lines.insert(idx+1, 'import { SystemPanel } from "./SystemPanel";')
            lines.insert(idx+2, 'import { TVMessages } from "./TVMessages";')
            c2 = "\n".join(lines)
            if not dry:
                b = backup(p, bdir); write(p, c2)
                print(f"  ✓ imports added (backup: {b.name})")
            else:
                print("  → dry-run: add imports to AdminPanel.tsx")

        # Add mount hint comment
        if "// v4: add tab" not in c and not dry:
            c2 = read(p)
            hint = '\n// v4: добавь табы в switch:\n//   {activeTab === "system" && <SystemPanel />}\n//   {activeTab === "tv-messages" && <TVMessages />}\n'
            if hint not in c2:
                write(p, c2 + hint)
                print("  ✓ hint added (see end of AdminPanel.tsx)")

    if not dry:
        (root/"runtime").mkdir(parents=True, exist_ok=True)
        print("\n  NEXT:")
        print("  npm run build")
        print("  sudo systemctl restart bowsys.service")
        print("  # В AdminPanel.tsx найди switch по activeTab и добавь 2 строки (см. комментарий в конце файла)")
    return 0

if __name__ == "__main__":
    sys.exit(main())
