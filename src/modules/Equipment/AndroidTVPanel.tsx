// ANDROID_TV_APK_INSTALLER_V1
import React, { useState, useEffect, useRef } from "react";

type TV = {
  id: string; name: string; ip: string; lane: number | null;
  online: boolean; last_seen_ago?: number | null; last_url?: string;
  model?: string; android?: string; mac?: string; uptime_sec?: number; rssi?: number;
  role?: string; fps?: number; gpu_level?: number; ram_mb?: number;
  bench_report?: any;
};
type Discovered = { ip: string; model?: string; android?: string; adb_ok?: boolean; source?: string };
type Info = { model?: string; android?: string; uptime_sec?: number; mac?: string; battery?: string };

const APK_BENCHMARK_PROFILES: Record<number, {
  level: number; name: string; shortTitle: string;
  nodeCount: number; physicsSubsteps: number; glowPasses: number; targetFps: number;
  webDomLimit: string; webScriptRequirements: string; webMediaRequirements: string;
  animTargetFps: string; animTechnologies: string; animEffectsAndBlur: string; animParticlesAndLayers: string;
  avoidList: string[]; recommendedFpsLabel: string; recommendedMemoryResetMinutes: number;
}> = {
  1: { level:1, name:"Уровень 1 • Минимальный", shortTitle:"Минимальный", nodeCount:120, physicsSubsteps:1, glowPasses:0, targetFps:30, webDomLimit:"До 400 DOM-узлов, ≤8 уровней.", webScriptRequirements:"Минимум JS, обновление раз в 5–10 сек, CPU <15%.", webMediaRequirements:"WebP/JPEG до 1080p, 1–2 шрифта, без видео.", animTargetFps:"30 FPS", animTechnologies:"CSS transform/opacity.", animEffectsAndBlur:"Без blur, без многослойных теней.", animParticlesAndLayers:"≤120 частиц, ≤4 GPU-слоёв.", avoidList:["SPA с постоянным vDOM","backdrop-filter: blur","Анимация width/height"], recommendedFpsLabel:"30 FPS", recommendedMemoryResetMinutes:20 },
  2: { level:2, name:"Уровень 2 • Лёгкий", shortTitle:"Лёгкий", nodeCount:280, physicsSubsteps:1, glowPasses:0, targetFps:40, webDomLimit:"До 800 DOM-узлов, ≤12 уровней.", webScriptRequirements:"Лёгкий JS, API раз в 2–5 сек.", webMediaRequirements:"До 3 шрифтов, 1 видео ≤720p.", animTargetFps:"30–45 FPS", animTechnologies:"CSS Keyframes, SVG, лёгкий Canvas.", animEffectsAndBlur:"Плоские тени ≤4dp.", animParticlesAndLayers:"≤280 частиц, ≤8 слоёв.", avoidList:["setInterval(<100мс)","Несжатые PNG","SVG blur на весь экран"], recommendedFpsLabel:"30 FPS", recommendedMemoryResetMinutes:30 },
  3: { level:3, name:"Уровень 3 • Стандартный", shortTitle:"Стандартный", nodeCount:500, physicsSubsteps:1, glowPasses:1, targetFps:50, webDomLimit:"До 1500 DOM-узлов.", webScriptRequirements:"Async fetch/SSE 1–2 Гц, rAF батчинг.", webMediaRequirements:"WOFF2 до 4 семейств, 1 FHD H.264.", animTargetFps:"45–60 FPS", animTechnologies:"CSS GPU, SVG, Lottie, Canvas.", animEffectsAndBlur:"Умеренные тени, 1–2 свечения.", animParticlesAndLayers:"≤500 узлов, ≤14 слоёв.", avoidList:["Blur поверх Canvas","Утечки WebSocket","Пересчёт таблиц каждый кадр"], recommendedFpsLabel:"60 FPS", recommendedMemoryResetMinutes:45 },
  4: { level:4, name:"Уровень 4 • Повышенный", shortTitle:"Повышенный", nodeCount:800, physicsSubsteps:2, glowPasses:2, targetFps:55, webDomLimit:"До 3000 DOM-узлов.", webScriptRequirements:"Web Workers, 5–10 Гц.", webMediaRequirements:"Несколько 1080p, SVG-спрайты.", animTargetFps:"55–60 FPS", animTechnologies:"CSS 3D, Lottie, WebGL лёгкий.", animEffectsAndBlur:"Свечение ≤2 проходов, blur ≤25%.", animParticlesAndLayers:"≤800 частиц, ≤24 слоёв.", avoidList:["Alloc в цикле 60Гц","Fullscreen blur поверх WebGL","Нет виртуализации >300 строк"], recommendedFpsLabel:"60 FPS", recommendedMemoryResetMinutes:45 },
  5: { level:5, name:"Уровень 5 • Высокий", shortTitle:"Высокий", nodeCount:1150, physicsSubsteps:2, glowPasses:3, targetFps:60, webDomLimit:"До 5000 DOM-узлов.", webScriptRequirements:"OffscreenCanvas, телеметрия 15–30 Гц.", webMediaRequirements:"1080p60 или 4K30, атласы.", animTargetFps:"60 FPS стабильно", animTechnologies:"WebGL/Three.js, SVG, Lottie.", animEffectsAndBlur:"3 прохода свечения, glassmorphism.", animParticlesAndLayers:"≤1150 узлов, 2x физика, ≤36 слоёв.", avoidList:["Layout thrashing","Тяжёлые шейдеры","Нет сброса памяти 24/7"], recommendedFpsLabel:"60 FPS", recommendedMemoryResetMinutes:60 },
  6: { level:6, name:"Уровень 6 • Максимальный", shortTitle:"Максимальный", nodeCount:1600, physicsSubsteps:2, glowPasses:4, targetFps:60, webDomLimit:"5000+ без ограничений.", webScriptRequirements:"WebGL2/WASM, <8мс/кадр.", webMediaRequirements:"4K UHD, многослойная графика.", animTargetFps:"60–120 FPS", animTechnologies:"WebGL2/Three.js, шейдеры, CSS 3D.", animEffectsAndBlur:"4 прохода bloom, стекло.", animParticlesAndLayers:"1600+ узлов, 2x физика, 40+ слоёв.", avoidList:["Нет очистки WebGL-буферов","Нет троттлинга фона","JSON парсинг в UI-потоке"], recommendedFpsLabel:"Без ограничений", recommendedMemoryResetMinutes:90 },
};

const API_BASE = "/api/android-tv";
const QR_API = "/api/qr?size=280x280&data=";

function fmtUptime(sec: number): string {
  if (!sec) return "—";
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (d > 0) return `${d}д ${h}ч`;
  if (h > 0) return `${h}ч ${m}м`;
  return `${m}м`;
}

export function AndroidTVPanel() {
  const [tvs, setTvs] = useState<TV[]>([]);
  const [discovered, setDiscovered] = useState<Discovered[]>([]);
  const [busy, setBusy] = useState(false);
  const [installingId, setInstallingId] = useState<string | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [inspectedBenchLevel, setInspectedBenchLevel] = useState<number | null>(null);
  const [benchReport, setBenchReport] = useState<{ tv: TV; report: any } | null>(null);
  const [remoteFor, setRemoteFor] = useState<TV | null>(null);
  const [msg, setMsg] = useState("");
  const [apkInfo, setApkInfo] = useState<{ exists: boolean; version?: string; notes?: string; size_mb?: number; mtime?: number; versions?: { id: string; version: string; label: string; size_mb: number; url: string }[] } | null>(null);
  const [selectedApkVer, setSelectedApkVer] = useState<string>("v5");
  const [showQr, setShowQr] = useState(false);
  const [screenshotFor, setScreenshotFor] = useState<string | null>(null);
  const [openUrlFor, setOpenUrlFor] = useState<TV | null>(null);
  const [url, setUrl] = useState("");
  const [bindFor, setBindFor] = useState<Discovered | { manual: true } | null>(null);
  const [bindLane, setBindLane] = useState(1);
  const [bindName, setBindName] = useState("");
  const [bindIp, setBindIp] = useState("");
  const [info, setInfo] = useState<{ [id: string]: Info }>({});
  const [groupLane, setGroupLane] = useState(1);
  const apkInputRef = useRef<HTMLInputElement | null>(null);

  const serverOrigin = typeof window !== "undefined" ? window.location.origin : "http://192.168.2.99:3000";
  const apkDownloadUrl = `${serverOrigin}/downloads/bowsys-kiosk.apk`;

  async function loadApkInfo() {
    try { const r = await fetch(`${API_BASE}/apk-info`); if (r.ok) setApkInfo(await r.json()); } catch {}
  }
  async function load(probe = false) {
    try { const r = await fetch(`${API_BASE}/list${probe ? "?probe=1" : ""}`); const j = await r.json(); setTvs(j.devices || []); }
    catch (e: any) { setMsg("list: " + e.message); }
  }
  useEffect(() => { load(); loadApkInfo(); const t = setInterval(load, 10000); return () => clearInterval(t); }, []);

  async function discover() {
    setBusy(true); setMsg("");
    try {
      const r = await fetch(`${API_BASE}/discover`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const j = await r.json();
      setDiscovered(j.found || []);
      setMsg(`Найдено устройств в сети: ${(j.found || []).length}`);
    } catch (e: any) { setMsg("discover: " + e.message); }
    finally { setBusy(false); }
  }

  async function installApkToDevice(tvId: string, ip: string, label: string) {
    if (!ip) { setMsg(`${label}: не указан IP-адрес`); return; }
    setInstallingId(tvId);
    setMsg(`📲 Установка bowsys-kiosk.apk на ${label} (${ip})...`);
    try {
      const r = await fetch(`${API_BASE}/${encodeURIComponent(tvId)}/install-apk`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ip, version_id: selectedApkVer }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) setMsg(`❌ ${label}: ${j.detail || j.error || "Ошибка установки APK"}`);
      else { setMsg(`✅ ${label}: BoWSysKiosk установлен и запущен!`); load(); }
    } catch (e: any) { setMsg(`❌ ${label}: ${e.message}`); }
    finally { setInstallingId(null); }
  }

  async function installApkAll() {
    if (!confirm("Установить/обновить bowsys-kiosk.apk на всех приставках из реестра по ADB?")) return;
    setInstallingId("ALL");
    setMsg("📲 Массовая установка bowsys-kiosk.apk на все приставки...");
    try {
      const r = await fetch(`${API_BASE}/install-apk-all`, { method: "POST" });
      const j = await r.json();
      if (!r.ok) setMsg(`❌ ${j.detail || "Ошибка массовой установки"}`);
      else { setMsg(`✅ Установка завершена: успешно ${j.installed} из ${j.total}`); load(); }
    } catch (e: any) { setMsg(`❌ ${e.message}`); }
    finally { setInstallingId(null); }
  }

  async function handleApkUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setMsg(`📤 Загрузка ${file.name} на сервер...`);
    try {
      const fd = new FormData(); fd.append("file", file);
      const r = await fetch(`${API_BASE}/upload-apk`, { method: "POST", body: fd });
      const j = await r.json();
      if (!r.ok) setMsg(`❌ Ошибка загрузки: ${j.detail || r.status}`);
      else { setMsg(`✅ APK обновлён на сервере (${j.size_mb} МБ)`); loadApkInfo(); }
    } catch (err: any) { setMsg(`❌ Ошибка загрузки: ${err.message}`); }
    finally { setBusy(false); e.target.value = ""; }
  }

  async function cmd(tv: TV, command: string, extra: any = {}) {
    setBusy(true); setMsg("");
    try {
      const r = await fetch(`${API_BASE}/${encodeURIComponent(tv.id)}/command`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cmd: command, ip: tv.ip, ...extra }),
      });
      const j = await r.json();
      if (j.error) setMsg(`${tv.name}: ${command} → ${j.error}`);
      else {
        setMsg(`${tv.name}: ${command} → OK`);
        if (command === "info" && j.info) setInfo((prev) => ({ ...prev, [tv.id]: j.info }));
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
    setBusy(false); load();
  }

  async function bindNow() {
    if (!bindFor) return;
    const isManual = "manual" in bindFor;
    const ip = isManual ? bindIp.trim() : (bindFor as Discovered).ip;
    if (!ip) { setMsg("Нужен IP"); return; }
    setBusy(true);
    try {
      const tvId = bindName.trim() || `tv-${bindLane}`;
      const r = await fetch(`${API_BASE}/${encodeURIComponent(tvId)}/bind`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lane: bindLane, name: bindName || `TV-${bindLane}`, ip }),
      });
      const j = await r.json().catch(() => ({}));
      const targetUrl = j.tv_url || `${serverOrigin}/tv/${bindLane}`;
      await fetch(`${API_BASE}/${encodeURIComponent(tvId)}/command`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cmd: "open_url", ip, url: targetUrl }),
      });
      setMsg(`✅ Привязано к Дорожке ${bindLane} • Открыто: ${targetUrl}`);
      setBindFor(null); setBindName(""); setBindIp(""); load();
    } finally { setBusy(false); }
  }

  async function changeLane(tv: TV, newLane: number) {
    setBusy(true);
    try {
      await fetch(`${API_BASE}/${encodeURIComponent(tv.id)}/bind`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lane: newLane, name: tv.name, ip: tv.ip }),
      });
      const targetUrl = `${serverOrigin}/tv/${newLane}`;
      await fetch(`${API_BASE}/${encodeURIComponent(tv.id)}/command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cmd: "open_url", ip: tv.ip, url: targetUrl }),
      });
      setMsg(`✅ ${tv.name}: назначена Дорожка ${newLane}`);
      load();
    } catch (e: any) {
      setMsg(`❌ ${tv.name}: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }


  async function runDeviceStressBenchmark(tv: TV) {
    if (!tv.ip) { setMsg(`${tv.name}: не указан IP`); return; }
    setTestingId(tv.id);
    setMsg(`🧪 Запуск 6-уровневого теста + диагностика ${tv.name} (~15 сек)...`);
    try {
      const r = await fetch(`${API_BASE}/${encodeURIComponent(tv.id)}/run-device-benchmark`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip: tv.ip }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) { setMsg(`❌ ${tv.name}: ${j.detail || j.error || "Ошибка"}`); }
      else {
        setMsg(`✅ ${tv.name}: GPU ${j.recommended_quality} (${j.recommended_resolution})`);
        setBenchReport({ tv, report: j }); load();
      }
    } catch (e: any) { setMsg(`❌ ${tv.name}: ${e.message}`); }
    finally { setTestingId(null); }
  }

  async function runBenchmark(tv: TV) {
    if (!tv.ip) { setMsg(`${tv.name}: не указан IP`); return; }
    setTestingId(tv.id);
    setMsg(`📊 Тестирование ${tv.name} (${tv.ip}) — ~4 сек...`);
    try {
      const r = await fetch(`${API_BASE}/${encodeURIComponent(tv.id)}/benchmark`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip: tv.ip }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) { setMsg(`❌ ${tv.name}: ${j.detail || j.error || "Ошибка"}`); }
      else {
        setMsg(`✅ ${tv.name}: ${j.measured_fps} FPS, GPU ${j.recommended_quality}`);
        setBenchReport({ tv, report: j });
        load();
      }
    } catch (e: any) { setMsg(`❌ ${tv.name}: ${e.message}`); }
    finally { setTestingId(null); }
  }

  async function applyRecommendedProfile(tv: TV, report: any, overrideLevel?: number) {
    const lane = tv.lane || 1;
    const lvl = Math.max(1, Math.min(6, overrideLevel ?? report.recommended_quality ?? 3));
    const q = Math.max(1, Math.min(6, lvl));
    const res = q <= 2 ? "1280x720" : (report.recommended_resolution || "1920x1080");
    const url = `${serverOrigin}/tv/${lane}?kiosk=1&quality=${q}&res=${res}`;
    try {
      // Профиль качества передаётся напрямую через URL ?kiosk=1&quality=...&res=... без кросс-доменного CORS-запроса
      await fetch(`${API_BASE}/${encodeURIComponent(tv.id)}/command`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cmd: "open_url", ip: tv.ip, url }),
      });
      setMsg(`✅ ${tv.name}: Уровень ${lvl} (GPU ${q}, ${res}) → Дорожка ${lane}`);
      setBenchReport(null);
      load();
    } catch (e: any) { setMsg(`❌ Применение: ${e.message}`); }
  }

  async function unbindLane(tv: TV) {
    setBusy(true);
    try {
      const r = await fetch(`${API_BASE}/${encodeURIComponent(tv.id)}/unbind`, { method: "POST" });
      if (r.ok) { setMsg(`🔓 ${tv.name}: отвязана от дорожки`); load(); }
    } catch (e: any) { setMsg(`❌ ${tv.name}: ${e.message}`); }
    finally { setBusy(false); }
  }

  async function unbind(tv: TV) {
    if (!confirm(`Удалить ${tv.name}?`)) return;
    await fetch(`${API_BASE}/${encodeURIComponent(tv.id)}`, { method: "DELETE" });
    load();
  }

  const onlineCount = tvs.filter((t) => t.online).length;
  const lanesList = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">📺</span>
          <div>
            <h2 className="text-lg font-black uppercase italic tracking-tight text-slate-900">Android TV</h2>
            <div className="flex items-center gap-2 text-xs">
              <span className={`px-2 py-0.5 rounded-full font-bold ${onlineCount > 0 ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                ● {onlineCount} online
              </span>
              <span className="text-slate-400">всего {tvs.length}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => load(true)} disabled={busy} className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold disabled:opacity-50">🔄 Обновить</button>
          <button onClick={discover} disabled={busy} className="px-3 py-1.5 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-800 text-xs font-bold disabled:opacity-50">🔍 Найти в сети</button>
          <button onClick={() => { setBindFor({ manual: true }); setBindLane(1); setBindName("TV-1"); setBindIp(""); }}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">➕ Добавить вручную</button>
        </div>
      </div>

      {/* APK Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">📦</span>
            <div>
              <h3 className="text-sm font-black uppercase text-slate-800">Киоск-приложение BoWSysKiosk (APK) {apkInfo?.version ? `• v${apkInfo.version}` : ''}
              {Array.isArray(apkInfo?.versions) && apkInfo.versions.length > 1 && (
                <select
                  value={selectedApkVer}
                  onChange={(e) => setSelectedApkVer(e.target.value)}
                  className="ml-2 px-2 py-0.5 rounded-lg bg-slate-900 text-cyan-300 border border-cyan-500/40 text-[11px] font-bold"
                  title="Выберите версию APK для установки на приставки"
                >
                  {apkInfo.versions.map((v) => (
                    <option key={v.id} value={v.id}>{v.label} ({v.size_mb} МБ)</option>
                  ))}
                </select>
              )} {apkInfo?.version ? `• v${apkInfo.version}` : ''}</h3>
              <p className="text-[11px] text-slate-400">
                {apkInfo?.exists ? `Готов · ${apkInfo.size_mb} МБ` : "APK не загружен"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <a href={apkDownloadUrl} target="_blank" rel="noopener noreferrer"
              className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition">⬇️ Скачать APK</a>
            <button type="button" onClick={() => { navigator.clipboard?.writeText(apkDownloadUrl); setMsg(`📋 Ссылка скопирована: ${apkDownloadUrl}`); }}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold transition">📋 Копировать URL</button>
            <button type="button" onClick={() => setShowQr((v) => !v)}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold transition">📱 QR-код</button>
            <button type="button" onClick={() => apkInputRef.current?.click()} disabled={busy}
              className="px-3 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold transition disabled:opacity-50">📤 Загрузить APK</button>
            <input ref={apkInputRef} type="file" accept=".apk" className="hidden" onChange={handleApkUpload} />
            {tvs.length > 0 && (
              <button type="button" onClick={installApkAll} disabled={installingId !== null || !apkInfo?.exists}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-black uppercase tracking-wider transition disabled:opacity-50">
                {installingId === "ALL" ? "⏳ Установка..." : "📲 Установить на все ТВ"}
              </button>
            )}
          </div>
        </div>
        <div className="text-[11px] font-mono text-slate-400 break-all">{apkDownloadUrl}</div>

        {showQr && (
          <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <img src={`${QR_API}${encodeURIComponent(apkDownloadUrl)}`} alt="QR APK"
              className="size-36 rounded-xl border border-slate-200 p-1 bg-white shrink-0" />
            <div className="space-y-1">
              <p className="text-xs font-black text-slate-800">Быстрая установка через браузер ТВ-приставки</p>
              <p className="text-[11px] text-slate-500">
                Откройте браузер на Android TV и перейдите по адресу <code className="bg-slate-200 px-1 rounded">{apkDownloadUrl}</code>,
                либо используйте кнопку «📲 Установить APK» на карточке приставки (если включена отладка по сети ADB).
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Group commands */}
      {tvs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[10px] font-bold text-slate-500 uppercase">Групповые:</span>
          <select value={groupLane} onChange={(e) => setGroupLane(parseInt(e.target.value))}
            className="px-2 py-1 rounded border border-slate-200 text-xs font-bold">
            <option value={0}>— Не привязана —</option>
                    {lanesList.map((n) => (<option key={n} value={n}>Дорожка {n}</option>))}
          </select>
          <button onClick={() => groupCmd("open_url", { url: `${serverOrigin}/tv/${groupLane}` })} disabled={busy || onlineCount === 0}
            className="px-2.5 py-1 rounded bg-blue-600 text-white text-[10px] font-bold disabled:opacity-40">🌐 Все → /tv/{groupLane}</button>
          <button onClick={() => groupCmd("reload")} disabled={busy || onlineCount === 0}
            className="px-2.5 py-1 rounded bg-indigo-600 text-white text-[10px] font-bold disabled:opacity-40">🔁 Перезагрузить ТВ</button>
          <button onClick={() => groupCmd("wake")} disabled={busy || onlineCount === 0}
            className="px-2.5 py-1 rounded bg-amber-600 text-white text-[10px] font-bold disabled:opacity-40">💡 Wake all</button>
          <button onClick={() => groupCmd("sleep")} disabled={busy || onlineCount === 0}
            className="px-2.5 py-1 rounded bg-slate-500 text-white text-[10px] font-bold disabled:opacity-40">🌙 Sleep all</button>
          <button onClick={() => groupCmd("optimize_box")} disabled={busy || tvs.length === 0}
            className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold disabled:opacity-40">⚡ Оптимизировать все</button>
          <button onClick={() => groupCmd("setup_autostart")} disabled={busy || tvs.length === 0}
            className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-700 text-white text-[10px] font-bold disabled:opacity-40">🔒 Автозапуск всем</button>
          <button onClick={() => groupCmd("reboot")} disabled={busy || onlineCount === 0}
            className="px-2.5 py-1 rounded bg-rose-600 text-white text-[10px] font-bold disabled:opacity-40">🔄 Reboot all</button>
        </div>
      )}

      {msg && (
        <div className={`px-4 py-2.5 rounded-xl text-xs font-bold border ${msg.startsWith("✅") ? "bg-emerald-50 border-emerald-200 text-emerald-800" : msg.startsWith("❌") ? "bg-rose-50 border-rose-200 text-rose-800" : "bg-blue-50 border-blue-200 text-blue-800"}`}>
          {msg}
        </div>
      )}

      {/* Empty state */}
      {tvs.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <span className="text-4xl block mb-3">📺</span>
          <p className="text-sm font-bold">Нет приставок в реестре</p>
          <p className="text-xs mt-1">Нажмите «🔍 Найти в сети», «➕ Добавить вручную» или установите APK на приставку</p>
        </div>
      )}

      {/* Device cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {tvs.map((tv) => {
          const inf = info[tv.id] || {};
          const isInst = installingId === tv.id || installingId === "ALL";
          return (
            <div key={tv.id} className={`p-4 rounded-2xl border-2 transition-all ${tv.online ? "border-emerald-200 bg-white shadow-sm" : "border-slate-200 bg-slate-50 opacity-75"}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`size-2.5 rounded-full shrink-0 ${tv.online ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`} />
                  <span className="text-sm font-black text-slate-900 truncate">{tv.name}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${tv.role === "MASTER" ? "bg-amber-100 text-amber-800" : "bg-sky-100 text-sky-800"}`}>
                    {tv.role || "SLAVE"}
                  </span>
                </div>
                <button onClick={() => unbindLane(tv)} className="px-1.5 py-0.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-700 text-[10px] font-bold mr-1" title="Отвязать от дорожки">⛓️‍💥</button>
                  <button onClick={() => unbind(tv)} className="text-slate-300 hover:text-rose-500 text-xs" title="Удалить">🗑</button>
              </div>
              <div className="space-y-0.5 text-[11px] text-slate-500 font-mono mb-3">
                <p>IP: {tv.ip || "—"}</p>
                <div className="flex items-center gap-2 py-0.5">
                  <span>Дорожка:</span>
                  <select
                    value={tv.lane ?? 0}
                    onChange={(e) => { const v = parseInt(e.target.value, 10); if (v === 0) unbindLane(tv); else changeLane(tv, v); }}
                    disabled={busy}
                    className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-900 font-bold text-[11px]"
                  >
                    <option value={0}>— Не привязана —</option>
                    {lanesList.map((n) => (
                      <option key={n} value={n}>№ {n}</option>
                    ))}
                  </select>
                </div>
                {(tv.fps != null || tv.gpu_level != null || tv.ram_mb != null) && (
                  <p className="text-indigo-700 font-bold">
                    {tv.fps != null ? `FPS: ${tv.fps} · ` : ""}
                    {tv.gpu_level != null ? `GPU: Ур.${tv.gpu_level} · ` : ""}
                    {tv.ram_mb != null ? `RAM: ${tv.ram_mb} МБ` : ""}
                  </p>
                )}
                {(tv.model || inf.model) && <p>Модель: {tv.model || inf.model}</p>}
                {(tv.android || inf.android) && <p>Android: {tv.android || inf.android}</p>}
                {((tv as any).app_version || (inf as any).app_version) && (
                  <p className="text-emerald-700 font-bold">
                    APK Киоск: v{(tv as any).app_version || (inf as any).app_version}
                  </p>
                )}
                {tv.online && tv.last_seen_ago != null && <p>Был: {Math.round(tv.last_seen_ago)} с назад</p>}
                {!tv.online && <p className="text-rose-500 font-bold">offline</p>}
                {inf.uptime_sec ? <p>Uptime: {fmtUptime(inf.uptime_sec)}</p> : null}
                {inf.mac ? <p>MAC: {inf.mac}</p> : null}
                {tv.last_url && <p className="truncate">URL: {tv.last_url.split("/").slice(-2).join("/")}</p>}
              </div>

              <div className="grid grid-cols-3 gap-1.5 mb-2">
                <button type="button" onClick={() => installApkToDevice(tv.id, tv.ip, tv.name)}
                  disabled={isInst || !tv.ip}
                  className="col-span-2 py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-[10px] font-black uppercase tracking-wider transition flex items-center justify-center gap-1">
                  {isInst ? "⏳ Установка..." : "📲 Обновить APK"}
                </button>
                <button type="button" onClick={() => cmd(tv, "launch_kiosk")}
                  disabled={busy || !tv.ip}
                  className="py-2 px-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white text-[10px] font-black uppercase tracking-wider transition flex items-center justify-center gap-1"
                  title="Запустить BoWSys Kiosk и выдать права автостарта">
                  🚀 Киоск
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 mb-1.5">
                <button type="button" onClick={() => runDeviceStressBenchmark(tv)}
                  disabled={testingId === tv.id || !tv.ip}
                  className="col-span-2 py-2 px-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-[10px] font-black uppercase tracking-wider transition flex items-center justify-center gap-1"
                  title="Запустить 6-уровневый тест производительности на приставке и диагностику">
                  {testingId === tv.id ? "⏳ Тест ТВ (~15с)..." : "🧪 Тест ТВ + Диагностика"}
                </button>
                <button type="button"
                  onClick={() => tv.bench_report ? setBenchReport({ tv, report: tv.bench_report }) : runDeviceStressBenchmark(tv)}
                  disabled={!tv.ip}
                  className="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-900 disabled:opacity-40 text-white text-[10px] font-black uppercase tracking-wider transition flex items-center justify-center gap-1">
                  {tv.bench_report ? `📄 GPU ${tv.bench_report.recommended_quality}` : "📄 Отчёт"}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5 mb-1.5">
                <button type="button" onClick={() => cmd(tv, "optimize_box")}
                  disabled={busy || !tv.ip}
                  className="py-1.5 px-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 disabled:opacity-40 text-emerald-800 text-[10px] font-black uppercase tracking-wider transition flex items-center justify-center gap-1"
                  title="Отключить системные анимации, запретить сон экрана/Wi-Fi и очистить кэш">
                  ⚡ Оптимизация ТВ
                </button>
                <button type="button" onClick={() => cmd(tv, "setup_autostart")}
                  disabled={busy || !tv.ip}
                  className="py-1.5 px-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 disabled:opacity-40 text-sky-800 text-[10px] font-black uppercase tracking-wider transition flex items-center justify-center gap-1"
                  title="Добавить BoWSys Kiosk в автозапуск, отключить энергосбережение и назначить Home-экраном">
                  🔒 Автозапуск
                </button>
              </div>

              <button type="button" onClick={() => setRemoteFor(tv)}
                disabled={!tv.ip}
                className="w-full mb-2 py-1.5 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 disabled:opacity-40 text-slate-800 text-[10px] font-black uppercase tracking-wider transition flex items-center justify-center gap-1">
                🎛 Пульт D-Pad, звук и питание
              </button>

              <div className="grid grid-cols-6 gap-1">
                <button onClick={() => cmd(tv, "info")} disabled={busy || !tv.ip}
                  className="px-1 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold disabled:opacity-40" title="Информация ADB">ℹ Инфо</button>
                <button onClick={() => cmd(tv, "reload")} disabled={busy || !tv.online}
                  className="px-1 py-1.5 rounded bg-indigo-100 hover:bg-indigo-200 text-indigo-800 text-[10px] font-bold disabled:opacity-40" title="Перезагрузить экран">🔁 Экран</button>
                <button onClick={() => { setOpenUrlFor(tv); setUrl(`${serverOrigin}/tv/${tv.lane || 1}`); }} disabled={!tv.ip && !tv.online}
                  className="px-1 py-1.5 rounded bg-blue-100 hover:bg-blue-200 text-blue-800 text-[10px] font-bold disabled:opacity-40" title="Сменить URL">🌐 URL</button>
                <button onClick={() => setScreenshotFor(tv.id)} disabled={!tv.ip}
                  className="px-1 py-1.5 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold disabled:opacity-40" title="Скриншот">📷 Экран</button>
                <button onClick={() => cmd(tv, "wake")} disabled={busy || !tv.ip}
                  className="px-1 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold disabled:opacity-40" title="Разбудить">💡 Wake</button>
                <button onClick={() => cmd(tv, "reboot")} disabled={busy || !tv.ip}
                  className="px-1 py-1.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-800 text-[10px] font-bold disabled:opacity-40" title="Перезагрузить">🔄 Reboot</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Discovered devices */}
      {discovered.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-black uppercase text-slate-800">🔍 Найдено в сети ({discovered.length})</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {discovered.map((d) => {
              const discId = `disc-${d.ip}`;
              const isInst = installingId === discId;
              return (
                <div key={d.ip} className="p-3 rounded-xl border border-slate-200 bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-mono font-bold text-slate-800">{d.ip}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${d.adb_ok ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                      {d.adb_ok ? "ADB OK" : "ADB off"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">{d.model || "?"} · Android {d.android || "?"}</p>
                  {d.source && <p className="text-[10px] text-slate-400">via {d.source}</p>}
                  <div className="flex gap-1.5">
                    {d.adb_ok && (
                      <button type="button" onClick={() => installApkToDevice(discId, d.ip, d.ip)} disabled={isInst}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold disabled:opacity-50">
                        {isInst ? "⏳..." : "📲 Установить APK"}
                      </button>
                    )}
                    <button onClick={() => { setBindFor(d); setBindLane(1); setBindName("TV-1"); }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-700">Привязать</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bind modal */}
      {bindFor && (
        <div className="fixed inset-0 z-[300] bg-black/60 flex items-center justify-center p-4" onClick={() => setBindFor(null)}>
          <div className="bg-white rounded-2xl p-5 max-w-sm w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-black uppercase text-slate-900">Привязать {"manual" in bindFor ? "новую приставку" : (bindFor as Discovered).ip}</h3>
            {"manual" in bindFor && (
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">IP</label>
                <input value={bindIp} onChange={(e) => setBindIp(e.target.value)} placeholder="192.168.2.101"
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono" />
              </div>
            )}
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase">Имя</label>
              <input value={bindName} onChange={(e) => setBindName(e.target.value)} placeholder="TV-1"
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase">Дорожка</label>
              <select value={bindLane} onChange={(e) => setBindLane(parseInt(e.target.value))}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm">
                {lanesList.map((n) => (<option key={n} value={n}>Дорожка {n}</option>))}
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => setBindFor(null)} className="flex-1 py-2 rounded-lg bg-slate-100 font-bold text-sm">Отмена</button>
              <button onClick={bindNow} disabled={busy} className="flex-1 py-2 rounded-lg bg-blue-600 text-white font-bold text-sm disabled:opacity-50">Привязать</button>
            </div>
          </div>
        </div>
      )}

      {/* Open URL modal */}
      {openUrlFor && (
        <div className="fixed inset-0 z-[300] bg-black/60 flex items-center justify-center p-4" onClick={() => setOpenUrlFor(null)}>
          <div className="bg-white rounded-2xl p-5 max-w-md w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-black uppercase text-slate-900">🌐 URL на {openUrlFor.name}</h3>
            <input value={url} onChange={(e) => setUrl(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono" />
            <div className="flex flex-wrap gap-1">
              {lanesList.map((n) => (
                <button key={n} onClick={() => setUrl(`${serverOrigin}/tv/${n}`)}
                  className="px-2 py-1 rounded bg-slate-100 text-xs font-bold">/tv/{n}</button>
              ))}
              <button onClick={() => setUrl(`${serverOrigin}/admin`)} className="px-2 py-1 rounded bg-slate-100 text-xs font-bold">/admin</button>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => setOpenUrlFor(null)} className="flex-1 py-2 rounded-lg bg-slate-100 font-bold text-sm">Отмена</button>
              <button onClick={() => { cmd(openUrlFor, "open_url", { url }); setOpenUrlFor(null); }} disabled={busy}
                className="flex-1 py-2 rounded-lg bg-blue-600 text-white font-bold text-sm disabled:opacity-50">Открыть</button>
            </div>
          </div>
        </div>
      )}


      {/* Remote Control & Full Device Management Modal */}
      {remoteFor && (
        <div className="fixed inset-0 z-[325] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setRemoteFor(null)}>
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black uppercase text-slate-900">🎛 Управление: {remoteFor.name}</h3>
                <p className="text-xs text-slate-500 font-mono">{remoteFor.ip} • Дорожка №{remoteFor.lane || "—"}</p>
              </div>
              <button onClick={() => setRemoteFor(null)} className="size-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold">✕</button>
            </div>

            <div className="bg-slate-900 rounded-2xl p-4 text-white space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Навигация пульта (D-Pad)</p>
              <div className="grid grid-cols-3 gap-2 max-w-[220px] mx-auto pt-1">
                <div />
                <button onClick={() => cmd(remoteFor, "dpad_up")} className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-black text-sm">▲</button>
                <div />
                <button onClick={() => cmd(remoteFor, "dpad_left")} className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-black text-sm">◀</button>
                <button onClick={() => cmd(remoteFor, "dpad_ok")} className="py-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-black text-xs uppercase">OK</button>
                <button onClick={() => cmd(remoteFor, "dpad_right")} className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-black text-sm">▶</button>
                <button onClick={() => cmd(remoteFor, "back")} className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-[10px] uppercase">↩ Назад</button>
                <button onClick={() => cmd(remoteFor, "dpad_down")} className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-black text-sm">▼</button>
                <button onClick={() => cmd(remoteFor, "home")} className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-[10px] uppercase">⌂ Домой</button>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Звук ТВ-приставки</p>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => cmd(remoteFor, "vol_down")} className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black">🔉 Тише</button>
                <button onClick={() => cmd(remoteFor, "mute")} className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black">🔇 Mute</button>
                <button onClick={() => cmd(remoteFor, "vol_up")} className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black">🔊 Громче</button>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Киоск и питание</p>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => cmd(remoteFor, "optimize_box")} className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black">⚡ Оптимизировать ТВ</button>
                <button onClick={() => cmd(remoteFor, "setup_autostart")} className="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black">🔒 Автозапуск Киоска</button>
                <button onClick={() => cmd(remoteFor, "launch_kiosk")} className="py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black">🚀 Запустить Киоск</button>
                <button onClick={() => cmd(remoteFor, "stop_kiosk")} className="py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black">⏹ Остановить Киоск</button>
                <button onClick={() => cmd(remoteFor, "wake")} className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black">💡 Разбудить ТВ</button>
                <button onClick={() => cmd(remoteFor, "sleep")} className="py-2.5 rounded-xl bg-slate-700 hover:bg-slate-800 text-white text-xs font-black">🌙 Сон ТВ</button>
                <button onClick={() => { setScreenshotFor(remoteFor.id); setRemoteFor(null); }} className="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black">📷 Скриншот</button>
                <button onClick={() => cmd(remoteFor, "reboot")} className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black">🔄 Перезагрузить</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Benchmark Report Modal */} 
      {benchReport && (
        <div className="fixed inset-0 z-[320] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setBenchReport(null)}>
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900 uppercase">📊 Отчёт теста производительности</h3>
              <button onClick={() => setBenchReport(null)} className="size-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold">✕</button>
            </div>
            <p className="text-xs text-slate-500">{benchReport.tv.name} • {benchReport.report.ip} • Дорожка №{benchReport.tv.lane || 1}</p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 rounded-xl p-3 border"><div className="text-[10px] font-black text-slate-400 uppercase">Модель / Android</div><div className="font-bold mt-1">{benchReport.report.model} (Android {benchReport.report.android})</div></div>
              <div className="bg-slate-50 rounded-xl p-3 border"><div className="text-[10px] font-black text-slate-400 uppercase">SoC / ABI</div><div className="font-bold mt-1">{benchReport.report.soc} · {benchReport.report.cpu_cores} ядер ({benchReport.report.abi})</div></div>
              <div className="bg-slate-50 rounded-xl p-3 border"><div className="text-[10px] font-black text-slate-400 uppercase">GPU</div><div className="font-bold mt-1">{benchReport.report.gpu}</div></div>
              <div className="bg-slate-50 rounded-xl p-3 border"><div className="text-[10px] font-black text-slate-400 uppercase">RAM</div><div className="font-bold mt-1">{benchReport.report.total_ram_mb} МБ (свободно {benchReport.report.avail_ram_mb} МБ)</div></div>
              <div className="bg-slate-50 rounded-xl p-3 border"><div className="text-[10px] font-black text-slate-400 uppercase">FPS / Jank</div><div className="font-bold mt-1">{benchReport.report.measured_fps} FPS · {benchReport.report.jank_percent}% jank · p90: {benchReport.report.p90_frame_ms} мс</div></div>
              <div className={`rounded-xl p-3 border-2 ${benchReport.report.recommended_quality >= 4 ? "bg-emerald-50 border-emerald-300" : benchReport.report.recommended_quality >= 3 ? "bg-sky-50 border-sky-300" : "bg-amber-50 border-amber-300"}`}>
                <div className="text-[10px] font-black text-slate-400 uppercase">Рекомендация</div>
                <div className="font-black text-lg mt-1">GPU {benchReport.report.recommended_quality}</div>
                <div className="font-bold">{benchReport.report.recommended_resolution}</div>
              </div>
            </div>

            <p className="text-xs text-slate-600 italic">
            {/* 6-level interactive specs */}
            {(() => {
              const activeLvl = inspectedBenchLevel ?? benchReport.report.recommended_quality ?? 2;
              const spec = APK_BENCHMARK_PROFILES[activeLvl] || APK_BENCHMARK_PROFILES[2];
              return (
                <div className="space-y-3">
                  <div className="text-[10px] font-black uppercase text-slate-400">Уровни нагрузки (нажмите для описания)</div>
                  <div className="grid grid-cols-6 gap-1.5 text-xs">
                    {[1,2,3,4,5,6].map((lvl) => {
                      const fps = benchReport.report.recorded_levels?.[String(lvl)];
                      const pm = APK_BENCHMARK_PROFILES[lvl];
                      const ok = typeof fps === "number" && fps >= 45;
                      const isSel = activeLvl === lvl;
                      return (
                        <button key={lvl} type="button" onClick={() => setInspectedBenchLevel(lvl)}
                          className={`p-2 rounded-xl border-2 transition text-center ${isSel ? "ring-2 ring-indigo-500 border-indigo-600 bg-indigo-50/70" : fps == null ? "bg-slate-50 border-slate-200 text-slate-500" : ok ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-amber-50 border-amber-200 text-amber-800"}`}>
                          <div className="font-black">Ур.{lvl}</div>
                          <div className="text-[9px]">{pm?.shortTitle}</div>
                          <div className="font-bold">{fps != null ? `${fps}` : "—"}</div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm text-slate-900">{spec.name}</span>
                      <span className="text-[10px] font-bold text-slate-500">{spec.nodeCount} узлов · {spec.animTargetFps}</span>
                    </div>
                    <div className="text-[10px] text-indigo-700 font-bold">Киоск: {spec.recommendedFpsLabel}, сброс памяти каждые {spec.recommendedMemoryResetMinutes} мин</div>
                    <div className="grid grid-cols-1 gap-1.5 text-[11px] text-slate-700">
                      <div><span className="font-bold text-slate-500">DOM:</span> {spec.webDomLimit}</div>
                      <div><span className="font-bold text-slate-500">CPU:</span> {spec.webScriptRequirements}</div>
                      <div><span className="font-bold text-slate-500">Технологии:</span> {spec.animTechnologies}</div>
                      <div><span className="font-bold text-slate-500">Эффекты:</span> {spec.animEffectsAndBlur} {spec.animParticlesAndLayers}</div>
                    </div>
                    <div className="text-[10px] text-rose-700"><span className="font-bold">Избегать:</span> {spec.avoidList.join(" • ")}</div>
                  </div>
                </div>
              );
            })()}

            {/* Diagnostics checklist */}
            {benchReport.report.diagnostics?.checks && (
              <div className="space-y-1.5">
                <div className="text-[10px] font-black uppercase text-slate-400">Диагностика</div>
                {benchReport.report.diagnostics.checks.map((ch: any, i: number) => (
                  <div key={i} className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-xs ${ch.ok ? "bg-emerald-50/60 border-emerald-200 text-emerald-900" : "bg-rose-50 border-rose-200 text-rose-900"}`}>
                    <span>{ch.ok ? "✅" : "⚠️"} {ch.name}</span>
                    <span className="font-bold text-[11px]">{ch.detail}</span>
                  </div>
                ))}
              </div>
            )}

            {benchReport.report.recommendation_reason}</p>

            <div className="flex gap-3 pt-2">
              <button onClick={() => { setBenchReport(null); runDeviceStressBenchmark(benchReport.tv); }} disabled={testingId === benchReport.tv.id}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black uppercase">🔄 Повторить</button>
              <button onClick={() => applyRecommendedProfile(benchReport.tv, benchReport.report, inspectedBenchLevel ?? benchReport.report.recommended_quality)}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase shadow-md">
                ✅ Применить Ур.{inspectedBenchLevel ?? benchReport.report.recommended_quality} к Дорожке №{benchReport.tv.lane || 1}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Screenshot modal */}
      {screenshotFor && (
        <div className="fixed inset-0 z-[300] bg-black/80 flex items-center justify-center p-4" onClick={() => setScreenshotFor(null)}>
          <div className="bg-white rounded-2xl p-3 max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-black uppercase text-slate-900">📷 Скриншот</h3>
              <button onClick={() => setScreenshotFor(null)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>
            <img src={`${API_BASE}/${encodeURIComponent(screenshotFor)}/screenshot?t=${Date.now()}`} alt="screenshot" className="w-full rounded" />
          </div>
        </div>
      )}
    </div>
  );



}
