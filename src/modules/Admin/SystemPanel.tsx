import React, { useEffect, useRef, useState } from "react";

const API = "/api/system";
const HISTORY_LEN = 150;  // 150 × 2s = 5 минут
const POLL_MS = 2000;

type Sample = { t: number; cpu: number; ram: number; disk: number; net_rx: number; net_tx: number };

// ─── SVG Sparkline с градиентом ────────────────────────────────────
function Sparkline({
  data, color, max = 100, height = 64,
}: { data: number[]; color: string; max?: number; height?: number }) {
  const w = 400, h = height;
  if (!data.length) return <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} />;
  const stepX = w / Math.max(1, data.length - 1);
  const pts = data.map((v, i) => {
    const x = i * stepX;
    const y = h - Math.min(1, Math.max(0, v / max)) * (h - 4) - 2;
    return [x, y] as [number, number];
  });
  const line = pts.map(([x, y], i) => (i === 0 ? `M${x},${y}` : `L${x},${y}`)).join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;
  const gradId = `grad-${color.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// ─── Цвет по значению ──────────────────────────────────────────────
function toneFor(pct: number | null | undefined): { color: string; bg: string; border: string; text: string; label: string } {
  if (pct == null) return { color: "#94a3b8", bg: "bg-slate-800/60", border: "border-slate-700", text: "text-slate-400", label: "—" };
  if (pct >= 85) return { color: "#ef4444", bg: "bg-rose-950/50", border: "border-rose-500/50", text: "text-rose-300", label: "критично" };
  if (pct >= 65) return { color: "#f59e0b", bg: "bg-amber-950/50", border: "border-amber-500/50", text: "text-amber-300", label: "высоко" };
  return { color: "#10b981", bg: "bg-emerald-950/50", border: "border-emerald-500/40", text: "text-emerald-300", label: "норма" };
}

// ─── Карточка с графиком ───────────────────────────────────────────
function ChartCard({
  title, icon, value, suffix, history, max, pct, hint,
}: {
  title: string; icon: string; value: string; suffix?: string;
  history: number[]; max?: number; pct?: number | null; hint?: string;
}) {
  const t = toneFor(pct);
  return (
    <div className={`${t.bg} ${t.border} border-2 rounded-2xl p-4 shadow-lg`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <span className="text-[11px] font-black uppercase tracking-widest text-slate-300">{title}</span>
        </div>
        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${t.text} bg-black/30`}>{t.label}</span>
      </div>
      <div className="flex items-baseline gap-1 mb-2">
        <span className={`text-3xl font-black tabular-nums leading-none ${t.text}`}>{value}</span>
        {suffix && <span className="text-xs font-bold text-slate-400">{suffix}</span>}
      </div>
      <Sparkline data={history} color={t.color} max={max ?? 100} height={56} />
      {hint && <p className="text-[10px] text-slate-400 mt-1 font-semibold">{hint}</p>}
    </div>
  );
}


function GitUpdateCard() {
  const [status, setStatus] = React.useState<any>(null);
  const [checking, setChecking] = React.useState(false);
  const [updating, setUpdating] = React.useState(false);
  const [updateLog, setUpdateLog] = React.useState<string>("");

  const checkStatus = React.useCallback(async () => {
    setChecking(true);
    try {
      const r = await fetch("/api/system/update-status", { cache: "no-store" });
      if (r.ok) setStatus(await r.json());
    } catch {
      setStatus({ ok: false, fetch_error: "Нет связи с сервером" });
    } finally {
      setChecking(false);
    }
  }, []);

  React.useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const [restartingSvc, setRestartingSvc] = React.useState(false);

  const restartService = async () => {
    if (!window.confirm("Перезапустить процесс сервера BoWSys (без перезагрузки ПК)?\nСвязь прервётся на 2–3 секунды.")) return;
    setRestartingSvc(true);
    setUpdateLog("⏳ Отправка команды перезапуска процесса сервера...");
    try {
      const r = await fetch("/api/system/restart-service", { method: "POST" });
      const d = await r.json();
      setUpdateLog(d?.message || "⏳ Перезапуск процесса...");
      // Опрашиваем готовность нового процесса и перезагружаем страницу
      let tries = 0;
      const waitAlive = setInterval(async () => {
        tries++;
        try {
          const ping = await fetch("/api/system/info", { cache: "no-store" });
          if (ping.ok && tries >= 2) {
            clearInterval(waitAlive);
            setUpdateLog((prev) => prev + "\n✓ Сервер успешно перезапущен! Обновление интерфейса...");
            setTimeout(() => window.location.reload(), 600);
          }
        } catch {}
        if (tries >= 20) {
          clearInterval(waitAlive);
          window.location.reload();
        }
      }, 1000);
    } catch (e: any) {
      setUpdateLog("Ошибка перезапуска: " + (e?.message || "сеть"));
      setRestartingSvc(false);
    }
  };

  const [pushingGit, setPushingGit] = React.useState(false);

  const pushToGit = async () => {
    const msg = window.prompt(
      "Отправить текущие изменения (темы, настройки, сборку) в GitHub (origin/main)?\nВведите комментарий к коммиту:",
      "chore(admin): sync themes and updates"
    );
    if (msg === null) return;
    setPushingGit(true);
    setUpdateLog("⏳ Подготовка, сборка и отправка в GitHub (git push origin main)...");
    try {
      const r = await fetch("/api/system/git-push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });
      const d = await r.json();
      setUpdateLog(d?.log || (d?.ok ? "✓ Успешно отправлено в GitHub" : "✗ Ошибка отправки в Git"));
      await checkStatus();
    } catch (e: any) {
      setUpdateLog("Ошибка отправки в Git: " + (e?.message || "сеть"));
    } finally {
      setPushingGit(false);
    }
  };

  const runUpdate = async () => {
    if (!window.confirm("Скачать обновления с GitHub, пересобрать интерфейс и перезапустить сервер?")) return;
    setUpdating(true);
    setUpdateLog("Запуск обновления: git pull origin main && npm run build...");
    try {
      const r = await fetch("/api/system/update-run", { method: "POST" });
      const d = await r.json();
      setUpdateLog(d?.log || "Готово");
      if (d?.restarting) {
        setUpdateLog((prev) => prev + "\n⏳ Служба bowsys.service перезапускается, страница обновится через 5 сек...");
        setTimeout(() => window.location.reload(), 5000);
      }
    } catch (e: any) {
      setUpdateLog("Ошибка запроса обновления: " + (e?.message || "сеть"));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-blue-200 p-5 shadow-sm mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-blue-600">cloud_sync</span>
            <h3 className="text-base font-black text-slate-900 uppercase tracking-wide">
              Обновление системы с GitHub и статус сервера
            </h3>
            {status?.service && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase ${
                  status.service === "active"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-rose-100 text-rose-700"
                }`}
              >
                bowsys: {status.service}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Оборудование: Wi-Fi (192.168.2.99) • Интернет: LAN (192.168.43.1)
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={restartService}
            disabled={restartingSvc || updating || checking}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wide shadow-sm transition disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-base ${restartingSvc ? "animate-spin" : ""}`}>
              restart_alt
            </span>
            {restartingSvc ? "Перезапуск..." : "Перезапустить процесс"}
          </button>

          <button
            onClick={checkStatus}
            disabled={checking || updating || restartingSvc}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black uppercase tracking-wide transition disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-base ${checking ? "animate-spin" : ""}`}>
              sync
            </span>
            {checking ? "Проверка..." : "Проверить статус"}
          </button>

          <button
            onClick={pushToGit}
            disabled={pushingGit || updating || checking || restartingSvc}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wide shadow-sm transition disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-base ${pushingGit ? "animate-spin" : ""}`}>
              cloud_upload
            </span>
            {pushingGit ? "Отправка..." : "Отправить в Git"}
          </button>

          <button
            onClick={runUpdate}
            disabled={updating || checking}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wide shadow-sm transition disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-base ${updating ? "animate-spin" : ""}`}>
              system_update_alt
            </span>
            {updating ? "Обновление..." : "Обновить и перезапустить"}
          </button>
        </div>
      </div>

      {status && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
            <div className="text-[10px] font-black uppercase text-slate-400">Текущая сборка на сервере</div>
            <div className="font-mono font-bold text-slate-900 mt-1">
              {status.local_commit || "—"}
            </div>
            <div className="text-[11px] text-slate-600 truncate mt-0.5" title={status.local_msg}>
              {status.local_msg || "Нет данных"}
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
            <div className="text-[10px] font-black uppercase text-slate-400">Репозиторий GitHub (main)</div>
            {status.has_updates ? (
              <div className="font-bold text-amber-600 mt-1">
                Доступно обновлений: {status.behind} ({status.remote_commit})
              </div>
            ) : (
              <div className="font-bold text-emerald-600 mt-1">
                {status.fetch_ok === false ? "Нет доступа к GitHub" : "Установлена актуальная версия"}
              </div>
            )}
            <div className="text-[11px] text-slate-600 truncate mt-0.5" title={status.remote_msg || status.fetch_error}>
              {status.fetch_error || status.remote_msg || "—"}
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
            <div className="text-[10px] font-black uppercase text-slate-400">Сеть и интерфейсы</div>
            <div className="font-bold text-slate-800 mt-1">
              Шлюз LAN: <span className={status.lan_gw === "OK" ? "text-emerald-600" : "text-rose-600"}>{status.lan_gw || "—"}</span>
              {" • "}
              Интернет: <span className={status.internet === "OK" ? "text-emerald-600" : "text-rose-600"}>{status.internet || "—"}</span>
            </div>
            <div className="text-[11px] font-mono text-slate-600 truncate mt-0.5">
              {(status.interfaces || []).join(" | ") || "—"}
            </div>
          </div>
        </div>
      )}

      {updateLog && (
        <pre className="mt-3 p-3 rounded-xl bg-slate-950 text-emerald-400 font-mono text-[11px] max-h-56 overflow-y-auto whitespace-pre-wrap">
          {updateLog}
        </pre>
      )}
    </div>
  );
}

export const SystemPanel: React.FC = () => {
  const [info, setInfo] = useState<any>(null);
  const [monitor, setMonitor] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [sudoOk, setSudoOk] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<string>("");
  const [msg, setMsg] = useState<string>("");
  const [newTime, setNewTime] = useState<string>("");
  const [newTz, setNewTz] = useState<string>("");
  const [ntpOn, setNtpOn] = useState<boolean>(true);
  const [backups, setBackups] = useState<string[]>([]);
  const [resetScope, setResetScope] = useState<"stats_and_shifts" | "games_and_lanes" | "full_club_reset">("stats_and_shifts");
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetConfirmWord, setResetConfirmWord] = useState("");
  const [wifiStatus, setWifiStatus] = useState<any>(null);
  const [wifiNets, setWifiNets] = useState<any[]>([]);
  const [wifiScanning, setWifiScanning] = useState(false);
  const [wifiConnecting, setWifiConnecting] = useState(false);
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");

  const loadWifi = async () => {
    try {
      const r = await fetch(`${API}/wifi/status`);
      if (r.ok) {
        const j = await r.json();
        setWifiStatus(j);
        if (j?.ssid && !wifiSsid) setWifiSsid(j.ssid);
      }
    } catch {}
  };

  const scanWifi = async () => {
    setWifiScanning(true);
    try {
      const r = await fetch(`${API}/wifi/scan`, { method: "POST" });
      const j = await r.json();
      if (j.ok) {
        setWifiNets(j.networks || []);
        setMsg("📶 Найдено Wi-Fi сетей: " + (j.networks || []).length);
      } else {
        setMsg("✗ Wi-Fi scan: " + (j.error || "ошибка"));
      }
    } catch (e: any) {
      setMsg("✗ Wi-Fi scan: " + e.message);
    } finally {
      setWifiScanning(false);
    }
  };

  const connectWifi = async (targetSsid?: string) => {
    const ssidToUse = (targetSsid ?? wifiSsid).trim();
    if (!ssidToUse) {
      setMsg("✗ Укажите имя Wi-Fi сети (SSID)");
      return;
    }
    setWifiConnecting(true);
    setMsg("📶 Подключение к Wi-Fi «" + ssidToUse + "»...");
    try {
      const r = await fetch(`${API}/wifi/connect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ssid: ssidToUse, password: wifiPass }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setMsg("✗ Ошибка Wi-Fi: " + (j.detail || j.error || r.status));
      } else {
        setMsg("✓ Подключено к Wi-Fi «" + ssidToUse + "»" + (j.status?.ip ? " (IP: " + j.status.ip + ")" : ""));
        setWifiPass("");
        await loadWifi();
      }
    } catch (e: any) {
      setMsg("✗ Ошибка Wi-Fi: " + e.message);
    } finally {
      setWifiConnecting(false);
    }
  };

  const disconnectWifi = async () => {
    setWifiConnecting(true);
    try {
      const r = await fetch(`${API}/wifi/disconnect`, { method: "POST" });
      const j = await r.json();
      setMsg(j.ok ? "✓ Wi-Fi отключён" : "✗ " + (j.detail || j.error || "ошибка"));
      await loadWifi();
    } catch (e: any) {
      setMsg("✗ " + e.message);
    } finally {
      setWifiConnecting(false);
    }
  };

  // История для графиков
  const [histCpu, setHistCpu] = useState<number[]>([]);
  const [histRam, setHistRam] = useState<number[]>([]);
  const [histDisk, setHistDisk] = useState<number[]>([]);
  const [histLag, setHistLag] = useState<number[]>([]);
  const [histNetRx, setHistNetRx] = useState<number[]>([]);
  const [histNetTx, setHistNetTx] = useState<number[]>([]);
  const lastNetRef = useRef<{ rx: number; tx: number; t: number } | null>(null);

  const push = (arr: number[], v: number) => {
    const next = [...arr, v];
    return next.length > HISTORY_LEN ? next.slice(-HISTORY_LEN) : next;
  };

  const load = async () => {
    try {
      const r = await fetch(`${API}/info`);
      if (r.ok) setInfo(await r.json());
    } catch {}
    // monitor-v2 — детальные данные + процессы
    try {
      const r = await fetch(`${API}/monitor-v2`);
      if (r.ok) {
        const m = await r.json();
        setMonitor(m);
        // CPU / RAM / Disk %
        if (m?.cpu?.percent != null) setHistCpu(push(histCpu, m.cpu.percent));
        if (m?.mem?.percent != null) setHistRam(push(histRam, m.mem.percent));
        if (m?.disk?.percent != null) setHistDisk(push(histDisk, m.disk.percent));
        // Net rx/tx — прирост в MB/s
        const rx = m?.net?.rx_bytes ?? 0;
        const tx = m?.net?.tx_bytes ?? 0;
        const now = Date.now();
        const prev = lastNetRef.current;
        if (prev && now > prev.t) {
          const dt = (now - prev.t) / 1000;
          const dRx = Math.max(0, (rx - prev.rx) / 1024 / 1024 / dt);
          const dTx = Math.max(0, (tx - prev.tx) / 1024 / 1024 / dt);
          setHistNetRx(push(histNetRx, dRx));
          setHistNetTx(push(histNetTx, dTx));
        }
        lastNetRef.current = { rx, tx, t: now };
      }
    } catch {}
    // profile snapshot — event loop lag
    try {
      const r = await fetch(`${API}/profile`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "snapshot" }),
      });
      if (r.ok) {
        const p = await r.json();
        setProfile(p);
        if (p?.app?.event_loop_lag_ms != null) setHistLag(push(histLag, p.app.event_loop_lag_ms));
      }
    } catch {}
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
      loadBackups(); loadWifi();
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
  useEffect(() => {
    load(); checkSudo(); loadBackups();
    const t = setInterval(load, POLL_MS);
    return () => clearInterval(t);
  }, []);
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

  // Текущие значения
  const cpuPct = monitor?.cpu?.percent ?? info?.cpu_percent ?? null;
  const ramPct = monitor?.mem?.percent ?? info?.ram_percent ?? null;
  const diskPct = monitor?.disk?.percent ?? info?.disk_percent ?? null;
  const lagMs = profile?.app?.event_loop_lag_ms ?? null;
  const processes: any[] = monitor?.processes ?? [];

  return (
    <div className="p-4 md:p-6 space-y-4 bg-slate-950 min-h-full text-slate-100">
      <GitUpdateCard />

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-2xl md:text-3xl font-black uppercase tracking-wider text-white">Система</h2>
        {info && (
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="px-2 py-1 rounded bg-slate-800 text-emerald-300 border border-emerald-500/40">● LIVE</span>
            <span className="text-slate-400">{info.hostname}</span>
            <span className="text-slate-500">uptime {info.uptime_human}</span>
          </div>
        )}
      </div>

      {msg && <div className="p-3 bg-blue-500/15 border-2 border-blue-400/40 rounded-xl text-sm font-bold text-blue-200">{msg}</div>}

      {/* Wi-Fi подключение сервера */}
      <section className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 space-y-4 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-emerald-400 flex items-center gap-2">
              📶 Беспроводная сеть (Wi-Fi сервера)
              {wifiStatus?.iface && (
                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">
                  {wifiStatus.iface}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {wifiStatus?.connected
                ? `Подключено к «${wifiStatus.ssid}» · IP: ${wifiStatus.ip || "получение..."}`
                : wifiStatus?.available === false
                ? `Модуль Wi-Fi недоступен: ${wifiStatus.error || ""}`
                : "Wi-Fi не подключён (сервер работает по кабелю или ожидает настройки)"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadWifi}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
            >
              🔄 Статус
            </button>
            <button
              type="button"
              onClick={scanWifi}
              disabled={wifiScanning}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-black uppercase tracking-wider text-white"
            >
              {wifiScanning ? "⏳ Поиск..." : "🔍 Найти Wi-Fi сети"}
            </button>
            {wifiStatus?.connected && (
              <button
                type="button"
                onClick={disconnectWifi}
                disabled={wifiConnecting}
                className="px-3 py-1.5 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-xs font-bold text-white"
              >
                Отключить
              </button>
            )}
          </div>
        </div>

        {wifiNets.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
            {wifiNets.map((net) => (
              <button
                key={net.ssid}
                type="button"
                onClick={() => setWifiSsid(net.ssid)}
                className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
                  wifiSsid === net.ssid
                    ? "bg-emerald-500/20 border-emerald-400 text-white"
                    : "bg-slate-800/70 border-slate-700 hover:border-slate-500 text-slate-200"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-black truncate flex items-center gap-1.5">
                    {net.in_use && <span className="size-2 rounded-full bg-emerald-400 shrink-0" />}
                    <span>{net.ssid}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {net.security} {net.freq ? `· ${net.freq}` : ""}
                  </div>
                </div>
                <span className="text-xs font-mono font-black text-emerald-300 shrink-0">
                  {net.signal}%
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
          <input
            type="text"
            value={wifiSsid}
            onChange={(e) => setWifiSsid(e.target.value)}
            placeholder="Имя сети (SSID)"
            className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-white outline-none focus:border-emerald-400"
          />
          <input
            type="text" autoComplete="off" style={{ WebkitTextSecurity: "disc" } as any}
            value={wifiPass}
            onChange={(e) => setWifiPass(e.target.value)}
            placeholder="Пароль Wi-Fi (если есть)"
            className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-white outline-none focus:border-emerald-400"
          />
          <button
            type="button"
            onClick={() => connectWifi()}
            disabled={wifiConnecting || !wifiSsid.trim()}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-black uppercase tracking-wider text-white"
          >
            {wifiConnecting ? "⏳ Подключение..." : "🔗 Подключить Wi-Fi"}
          </button>
        </div>
      </section>

      {/* Графики нагрузки */}
      <section>
        <h3 className="text-sm font-black uppercase tracking-widest text-cyan-400 mb-2">📊 Нагрузка (5 мин)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          <ChartCard
            title="CPU" icon="⚙️"
            value={cpuPct != null ? cpuPct.toFixed(1) : "—"} suffix="%"
            history={histCpu} max={100} pct={cpuPct}
            hint={monitor?.cpu?.count ? `${monitor.cpu.count} cores · load ${monitor.cpu.load_avg?.[0]?.toFixed(2) ?? "—"}` : undefined}
          />
          <ChartCard
            title="RAM" icon="💾"
            value={ramPct != null ? ramPct.toFixed(1) : "—"} suffix="%"
            history={histRam} max={100} pct={ramPct}
            hint={monitor?.mem ? `${(monitor.mem.used / 1024**3).toFixed(1)} / ${(monitor.mem.total / 1024**3).toFixed(1)} GB` : undefined}
          />
          <ChartCard
            title="Disk" icon="💿"
            value={diskPct != null ? diskPct.toFixed(1) : "—"} suffix="%"
            history={histDisk} max={100} pct={diskPct}
            hint={monitor?.disk ? `${(monitor.disk.free / 1024**3).toFixed(1)} GB free` : undefined}
          />
          <ChartCard
            title="Event loop lag" icon="⏱️"
            value={lagMs != null ? lagMs.toFixed(1) : "—"} suffix="ms"
            history={histLag} max={200} pct={lagMs != null ? Math.min(100, lagMs / 2) : null}
            hint="< 50 ms — норма, > 200 — блокирующий код"
          />
          <ChartCard
            title="Net RX" icon="↓"
            value={(histNetRx[histNetRx.length - 1] ?? 0).toFixed(2)} suffix="MB/s"
            history={histNetRx} max={Math.max(1, ...histNetRx)}
            pct={null}
            hint="входящий трафик"
          />
          <ChartCard
            title="Net TX" icon="↑"
            value={(histNetTx[histNetTx.length - 1] ?? 0).toFixed(2)} suffix="MB/s"
            history={histNetTx} max={Math.max(1, ...histNetTx)}
            pct={null}
            hint="исходящий трафик"
          />
        </div>
      </section>

      {/* Система */}
      {info && (
        <section className="bg-slate-900/60 border-2 border-slate-700/60 rounded-2xl p-4">
          <h3 className="text-sm font-black uppercase tracking-widest text-cyan-400 mb-3">🖥 Система</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div>
              <div className="text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1">Load avg</div>
              <div className="font-mono font-black text-base text-white tabular-nums">
                {info.loadavg_1m?.toFixed(2)} · {info.loadavg_5m?.toFixed(2)} · {info.loadavg_15m?.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1">Net total</div>
              <div className="font-mono font-black text-base text-white tabular-nums">
                ↓{info.net_recv_mb ?? "—"} / ↑{info.net_sent_mb ?? "—"} MB
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1">Время</div>
              <div className="font-mono font-black text-sm text-white">
                {info.system_time_local?.replace("T", " ").slice(0, 19)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1">Timezone</div>
              <div className="font-mono font-black text-sm text-white">{info.timezone}</div>
            </div>
          </div>
        </section>
      )}

      {/* Топ процессов */}
      {processes.length > 0 && (
        <section className="bg-slate-900/60 border-2 border-slate-700/60 rounded-2xl p-4">
          <h3 className="text-sm font-black uppercase tracking-widest text-cyan-400 mb-3">🔝 Топ процессов (CPU)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-700">
                  <th className="py-1.5 font-black uppercase tracking-wider">PID</th>
                  <th className="py-1.5 font-black uppercase tracking-wider">Имя</th>
                  <th className="py-1.5 font-black uppercase tracking-wider text-right">CPU %</th>
                  <th className="py-1.5 font-black uppercase tracking-wider text-right">RAM MB</th>
                </tr>
              </thead>
              <tbody>
                {processes.slice(0, 10).map((p: any, i: number) => (
                  <tr key={i} className="border-b border-slate-800 hover:bg-slate-800/40">
                    <td className="py-1.5 font-mono text-slate-400">{p.pid}</td>
                    <td className="py-1.5 font-bold text-white">{p.name}</td>
                    <td className={`py-1.5 text-right font-mono font-black tabular-nums ${p.cpu_percent > 50 ? "text-rose-300" : p.cpu_percent > 20 ? "text-amber-300" : "text-emerald-300"}`}>
                      {p.cpu_percent?.toFixed(1) ?? "—"}
                    </td>
                    <td className="py-1.5 text-right font-mono font-bold text-slate-200 tabular-nums">
                      {p.memory_mb?.toFixed(0) ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Дата и время */}
      <section className="bg-slate-900/60 border-2 border-slate-700/60 rounded-2xl p-4 space-y-3">
        <h3 className="text-sm font-black uppercase tracking-widest text-cyan-400">🕐 Дата и время</h3>
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-300 mb-1">Новое время (YYYY-MM-DD HH:MM:SS)</label>
            <input type="text" value={newTime} onChange={e => setNewTime(e.target.value)}
              className="bg-slate-800 border-2 border-slate-600 rounded-lg px-3 py-2 w-64 font-mono font-bold text-white focus:border-cyan-400 outline-none" />
            <button onClick={setTime} disabled={busy === "time"}
              className="ml-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg font-black uppercase text-xs disabled:opacity-50">Установить</button>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-300 mb-1">Timezone</label>
            <input type="text" value={newTz} onChange={e => setNewTz(e.target.value)}
              className="bg-slate-800 border-2 border-slate-600 rounded-lg px-3 py-2 w-64 font-mono font-bold text-white focus:border-cyan-400 outline-none" />
            <button onClick={setTz} disabled={busy === "tz"}
              className="ml-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg font-black uppercase text-xs disabled:opacity-50">Применить</button>
          </div>
          <button onClick={() => setNtp(!ntpOn)} disabled={busy === "ntp"}
            className={`ml-auto px-4 py-2 rounded-lg font-black uppercase text-xs disabled:opacity-50 ${ntpOn ? "bg-emerald-600 hover:bg-emerald-500" : "bg-slate-600 hover:bg-slate-500"}`}>
            {ntpOn ? "NTP ON" : "NTP OFF"}
          </button>
        </div>
      </section>

      {/* Бэкапы */}
      <section className="bg-slate-900/60 border-2 border-slate-700/60 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-widest text-cyan-400">💾 Резервные копии</h3>
          <button onClick={createBackup} disabled={!!busy}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg font-black uppercase text-xs disabled:opacity-50">
            Создать бэкап
          </button>
        </div>
        <p className="text-[10px] font-bold text-slate-400">Автобэкапы: при старте, каждые 30 мин, при остановке. Хранится 30 последних.</p>
        <div className="max-h-56 overflow-y-auto space-y-1">
          {backups.length === 0 && <div className="text-slate-500 text-sm font-semibold">Бэкапов пока нет</div>}
          {backups.map(b => (
            <div key={b} className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700">
              <span className="font-mono text-xs font-bold text-slate-200">{b}</span>
              <button onClick={() => restoreBackup(b)} disabled={!!busy}
                className="px-3 py-1 bg-rose-600/80 hover:bg-rose-500 rounded text-xs font-black uppercase disabled:opacity-50">
                Восстановить
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Очистка базы данных и данных клуба */}
      <section className="bg-rose-950/30 border-2 border-rose-500/40 rounded-2xl p-4 space-y-3 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-rose-300">🧹 Очистка базы данных и статистики</h3>
            <p className="text-xs text-slate-300 mt-1">
              Перед удалением данных сервер автоматически создаст резервную копию в разделе выше. Настройки FBox, ТВ, камер и PIN-коды сотрудников не затрагиваются.
            </p>
          </div>
          <button
            type="button"
            onClick={() => { setResetConfirmWord(""); setResetModalOpen(true); }}
            disabled={!!busy}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 rounded-xl text-xs font-black uppercase tracking-wider text-white shadow-sm disabled:opacity-50 shrink-0"
          >
            🗑 Очистить БД и данные...
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
          {[
            {
              id: "stats_and_shifts" as const,
              title: "Касса, статистика и смены",
              desc: "Обнуляет выручку, счётчики игр, историю смен, рекорды клуба и турниры.",
            },
            {
              id: "games_and_lanes" as const,
              title: "Сброс дорожек и игр",
              desc: "Принудительно завершает все активные игры и очищает снапшот дорожек.",
            },
            {
              id: "full_club_reset" as const,
              title: "Полная очистка данных клуба",
              desc: "Очищает кассу, смены, дорожки, рекорды, турниры и объявления (кроме настроек и персонала).",
            },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setResetScope(opt.id)}
              className={`p-3 rounded-xl border text-left transition ${
                resetScope === opt.id
                  ? "bg-rose-500/20 border-rose-400 text-white"
                  : "bg-slate-900/70 border-slate-700 hover:border-slate-500 text-slate-300"
              }`}
            >
              <div className="text-xs font-black">{opt.title}</div>
              <div className="text-[11px] text-slate-400 mt-1 leading-snug">{opt.desc}</div>
            </button>
          ))}
        </div>
      </section>

      {resetModalOpen && (
        <div className="fixed inset-0 z-[500] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border-2 border-rose-500/60 rounded-3xl p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-rose-400 font-black text-base uppercase">
              <span>⚠️ Подтверждение очистки данных</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Вы выбрали режим:{" "}
              <strong className="text-white">
                {resetScope === "stats_and_shifts"
                  ? "Касса, статистика и смены"
                  : resetScope === "games_and_lanes"
                  ? "Сброс дорожек и игр"
                  : "Полная очистка данных клуба"}
              </strong>.
              <br />
              Сервер автоматически сохранит резервную копию перед очисткой. Для подтверждения введите слово{" "}
              <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono font-black">ОЧИСТИТЬ</span>:
            </p>
            <input
              type="text"
              value={resetConfirmWord}
              onChange={(e) => setResetConfirmWord(e.target.value)}
              placeholder="Введите ОЧИСТИТЬ"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border-2 border-slate-600 focus:border-rose-400 text-sm font-mono font-black text-white outline-none uppercase"
            />
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="flex-1 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300"
              >
                Отмена
              </button>
              <button
                type="button"
                disabled={busy === "reset" || resetConfirmWord.trim().toUpperCase() !== "ОЧИСТИТЬ"}
                onClick={async () => {
                  setBusy("reset");
                  try {
                    const r = await fetch(`${API}/reset-data`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ scope: resetScope, confirm: resetConfirmWord.trim() }),
                    });
                    const j = await r.json();
                    if (!r.ok || !j.ok) {
                      setMsg(`✗ ${j.detail || "Ошибка очистки БД"}`);
                    } else {
                      setMsg(`✓ ${j.message}`);
                      setResetModalOpen(false);
                      loadBackups();
                    }
                  } catch (e: any) {
                    setMsg(`✗ ${e.message}`);
                  } finally {
                    setBusy("");
                  }
                }}
                className="flex-1 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-xs font-black uppercase text-white"
              >
                {busy === "reset" ? "⏳ Очистка..." : "Подтвердить очистку"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Питание */}
      <section className="bg-rose-950/40 border-2 border-rose-500/40 rounded-2xl p-4 space-y-3">
        <h3 className="text-sm font-black uppercase tracking-widest text-rose-300">⚡ Питание</h3>
        {sudoOk === false && (
          <div className="text-sm font-bold text-amber-300 bg-amber-950/40 border border-amber-500/40 rounded-lg p-2">
            ⚠ sudo NOPASSWD не настроен — reboot/shutdown/time не работают.
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={async () => {
              if (!window.confirm("Перезапустить процесс сервера BoWSys (без перезагрузки ПК)?")) return;
              setBusy("restart-svc");
              setMsg("⏳ Перезапуск процесса сервера...");
              try {
                await fetch(`${API}/restart-service`, { method: "POST" });
                setTimeout(() => window.location.reload(), 3000);
              } catch (e: any) {
                setMsg(`✗ ${e.message}`);
                setBusy("");
              }
            }}
            disabled={!!busy}
            className="px-5 py-3 bg-cyan-600 hover:bg-cyan-500 rounded-xl font-black uppercase disabled:opacity-50"
          >
            Перезапустить процесс
          </button>
          <button onClick={() => doAction("reboot", "reboot")} disabled={!!busy}
            className="px-5 py-3 bg-amber-600 hover:bg-amber-500 rounded-xl font-black uppercase disabled:opacity-50">Перезагрузить</button>
          <button onClick={() => doAction("shutdown", "shutdown")} disabled={!!busy}
            className="px-5 py-3 bg-rose-600 hover:bg-rose-500 rounded-xl font-black uppercase disabled:opacity-50">Выключить</button>
        </div>
      </section>
    </div>
  );
};
