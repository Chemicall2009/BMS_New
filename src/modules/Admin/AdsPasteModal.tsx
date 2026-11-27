import React, { useCallback, useEffect, useRef, useState } from "react";

type Ad = {
  id: string; name: string; ad_type: string;
  url?: string | null; raw_url?: string | null;
  duration_sec: number; enabled: boolean;
  target: "idle" | "sleep" | "both"; kind?: string;
};
type AdsSettings = {
  enabled: boolean; showOnIdle: boolean; showOnSleep: boolean;
  idleIntervalSec: number; sleepIntervalSec: number; volume: number;
};

const EXAMPLES = [
  { label: "Text Fade", emoji: "✨", html: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:#F26C00;color:#fff;font-family:'Arial Black',sans-serif;
display:flex;flex-direction:column;align-items:center;justify-content:center;
height:100vh;overflow:hidden;text-align:center;padding:5vh 8vw}
h1{font-size:clamp(80px,16vw,240px);letter-spacing:-0.02em;
animation:fade 1.2s ease-out both;text-shadow:0 4px 20px rgba(0,0,0,0.3)}
p{font-size:clamp(24px,4vw,52px);margin-top:2vh;font-weight:700;
animation:fade 1.2s ease-out 0.3s both}
@keyframes fade{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}
</style></head><body>
<h1>ДомRu</h1><p>Интернет до 1 Гбит/с · +7 918 940-40-09</p>
</body></html>` },
  { label: "Countdown", emoji: "⏱️", html: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:#0a0a0a;color:#ff3a1a;font-family:'Arial Black',sans-serif;
display:flex;flex-direction:column;align-items:center;justify-content:center;
height:100vh;overflow:hidden;text-align:center}
#n{font-size:clamp(180px,32vw,520px);line-height:1;font-variant-numeric:tabular-nums;
animation:pulse 1s ease-in-out infinite}
p{font-size:clamp(24px,3.5vw,56px);color:#fff;font-weight:700;margin-top:2vh}
@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
</style></head><body>
<div id="n">10</div><p>До конца акции · +7 918 940-40-09</p>
<script>let n=10;const el=document.getElementById('n');
setInterval(()=>{n=(n>0?n-1:10);el.textContent=n;},1000);</script>
</body></html>` },
  { label: "QR", emoji: "📱", html: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:#fff;color:#2c2c2c;font-family:'Arial Black',sans-serif;
display:flex;flex-direction:column;align-items:center;justify-content:center;
height:100vh;overflow:hidden;gap:3vh}
img{height:44vh;border:8px solid #F26C00;border-radius:24px;padding:16px;background:#fff}
h1{font-size:clamp(32px,5vw,72px)}
p{font-size:clamp(24px,3.5vw,48px);color:#F26C00;font-weight:900}
</style></head><body>
<img src="https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=tel:79189404009" alt="QR">
<h1>Сканируй — звони</h1><p>+7 918 940-40-09</p></body></html>` },
];

export function AdsPasteModal({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<"paste" | "list" | "settings" | "validate">("paste");
  const [ads, setAds] = useState<Ad[]>([]);

  // ADS_VALIDATE_V1
  const [validationMap, setValidationMap] = useState<Record<string, { errors: number; warnings: number; issues: any[]; loading?: boolean }>>({});
  const [playNowLane, setPlayNowLane] = useState<Record<string, number | null>>({});
  const [settings, setSettings] = useState<AdsSettings>({
    enabled: true, showOnIdle: true, showOnSleep: true,
    idleIntervalSec: 30, sleepIntervalSec: 15, volume: 0,
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [html, setHtml] = useState("");
  const [duration, setDuration] = useState(10);
  const [target, setTarget] = useState<"idle" | "sleep" | "both">("both");
  // ADS_FILE_UPLOAD_V1
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileError, setFileError] = useState<string>("");
  const [bulkAds, setBulkAds] = useState<any[]>([]);
  const [bulkSaving, setBulkSaving] = useState(false);

  const taRef = useRef<HTMLTextAreaElement | null>(null);

  const reload = useCallback(async () => {
    try {
      const j = await (await fetch("/api/ads")).json();
      setAds(Array.isArray(j.ads) ? j.ads : []);
      if (j.settings) setSettings(prev => ({ ...prev, ...j.settings }));
    } catch (e: any) { setMsg("Ошибка: " + (e?.message || e)); }
  }, []);
  useEffect(() => { reload(); }, [reload]);

  function resetForm() { setEditingId(null); setName(""); setHtml(""); setDuration(10); setTarget("both"); }

  async function save() {
    if (!html.trim()) { setMsg("Вставь HTML"); return; }
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/ads/paste", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingId || undefined, name: name || "Реклама", html, duration_sec: duration, target }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j?.detail || "save failed");
      setMsg(editingId ? "✅ Обновлено" : "✅ Сохранено — появится на TV в течение 15 сек");
      resetForm(); await reload(); setTab("list");
    } catch (e: any) { setMsg("❌ " + (e?.message || e)); }
    finally { setBusy(false); }
  }
  async function del(id: string) {
    if (!confirm("Удалить?")) return;
    await fetch(`/api/ads/${id}`, { method: "DELETE" });
    await reload();
  }
  async function toggle(ad: Ad) {
    await fetch(`/api/ads/${ad.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled: !ad.enabled }) });
    await reload();
  }
  async function edit(ad: Ad) {
    setEditingId(ad.id); setName(ad.name); setDuration(ad.duration_sec); setTarget(ad.target);
    try {
      const r = await fetch(ad.raw_url || `/api/ads/${ad.id}/raw`);
      setHtml(r.ok ? await r.text() : "");
    } catch { setHtml(""); }
    setTab("paste");
  }
  async function saveSettings() {
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/settings/ads", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
      if (!r.ok) throw new Error("save failed");
      setMsg("✅ Сохранено");
    } catch (e: any) { setMsg("❌ " + (e?.message || e)); }
    finally { setBusy(false); }
  }
  function loadExample(i: number) {
    setHtml(EXAMPLES[i].html);
    if (!name) setName(EXAMPLES[i].label);
    setTimeout(() => taRef.current?.focus(), 50);
  }
  // ADS_FILE_HANDLER_V1
  const handleAdFile = async (file: File) => {
    setFileError("");
    setBulkAds([]);
    const maxBytes = 2 * 1024 * 1024; // 2 MB
    if (file.size > maxBytes) {
      setFileError(`Файл слишком большой: ${(file.size/1024/1024).toFixed(2)} MB > 2 MB`);
      return;
    }
    const name = file.name.toLowerCase();
    const isJson = name.endsWith(".json");
    const isHtml = name.endsWith(".html") || name.endsWith(".htm");
    if (!isJson && !isHtml) {
      setFileError("Поддерживаются только .html, .htm, .json");
      return;
    }
    let text = "";
    try {
      text = await file.text();
    } catch (e: any) {
      setFileError(`Не удалось прочитать файл: ${e?.message || e}`);
      return;
    }
    const baseName = file.name.replace(/\.(html?|json)$/i, "");

    if (isHtml) {
      // Простой HTML → в content
      setEditingId(null);
      setName(baseName);
      setHtml(text);
      setTarget("both");
      return;
    }

    // JSON — три варианта
    try {
      const parsed = JSON.parse(text);
      const arr: any[] | null =
        Array.isArray(parsed) ? parsed
        : Array.isArray(parsed?.ads) ? parsed.ads
        : null;
      if (arr) {
        // Bulk
        const clean = arr
          .filter((a: any) => a && (a.content || a.html))
          .map((a: any) => ({
            name: a.name || `Ad ${Math.random().toString(36).slice(2,6)}`,
            ad_type: a.ad_type || (a.html ? "html" : "css_template"),
            content: a.content ?? a.html ?? "",
            target: a.target || "both",
            enabled: a.enabled !== false,
          }));
        if (clean.length === 0) {
          setFileError("В JSON нет ни одного объявления с полем content/html");
          return;
        }
        setBulkAds(clean);
      } else if (parsed && typeof parsed === "object") {
        // Single ad
        setEditingId(null);
        setName(parsed.name || baseName);
        setHtml(parsed.content ?? parsed.html ?? "");
        setTarget((parsed.target || "both") as "idle" | "sleep" | "both");
        if (parsed.duration_sec) setDuration(Number(parsed.duration_sec));
      } else {
        setFileError("JSON должен быть объектом или массивом объявлений");
      }
    } catch (e: any) {
      setFileError(`Невалидный JSON: ${e?.message || e}`);
    }
  };

  const saveBulkAds = async () => {
    if (bulkAds.length === 0 || bulkSaving) return;
    setBulkSaving(true);
    setFileError("");
    const created: string[] = [];
    const failed: {name: string; err: string}[] = [];
    for (const ad of bulkAds) {
      try {
        const r = await fetch("/api/ads/paste", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: ad.name,
            html: ad.content ?? ad.html ?? "",
            duration_sec: 10,
            target: ad.target || "both",
          }),
        });
        if (!r.ok) {
          const j = await r.json().catch(() => ({}));
          failed.push({ name: ad.name, err: j?.detail || `HTTP ${r.status}` });
        } else {
          created.push(ad.name);
        }
      } catch (e: any) {
        failed.push({ name: ad.name, err: e?.message || "сеть" });
      }
    }
    setBulkSaving(false);
    setBulkAds([]);
    if (failed.length === 0) {
      onClose();
      window.dispatchEvent(new CustomEvent("bowsys:toast", {
        detail: { text: `Добавлено ${created.length} объявл.`, kind: "success" }
      }));
    } else {
      setFileError(
        `Добавлено ${created.length}, ошибок ${failed.length}: ` +
        failed.map(f => `${f.name} (${f.err})`).join("; ")
      );
    }
  };

  const openFilePicker = () => fileInputRef.current?.click();

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleAdFile(f);
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) handleAdFile(f);
  };

  // ADS_VALIDATE_V1: helpers
  const validateAd = async (adId: string) => {
    setValidationMap(m => ({ ...m, [adId]: { errors: 0, warnings: 0, issues: [], loading: true } }));
    try {
      const raw = await fetch(`/api/ads/${adId}/raw`).then(r => r.text());
      const r = await fetch("/api/ads/validate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: raw }),
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const j = await r.json();
      setValidationMap(m => ({ ...m, [adId]: { errors: j.errors, warnings: j.warnings, issues: j.issues || [] } }));
    } catch (e: any) {
      setValidationMap(m => ({ ...m, [adId]: { errors: 999, warnings: 0, issues: [{ level: "err", rule: 0, msg: String(e) }] } }));
    }
  };

  const validateAll = async () => {
    for (const a of (ads || []).filter(x => x.ad_type === "html")) {
      await validateAd(a.id);
    }
  };

  const makeTvSafe = async (adId: string) => {
    const ad = (ads || []).find(a => a.id === adId);
    if (!ad) return;
    try {
      const raw = await fetch(`/api/ads/${adId}/raw`).then(r => r.text());
      const r = await fetch("/api/ads/tv-safe-html", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: raw }),
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const j = await r.json();
      if (!j.ok) throw new Error(j.detail || "transform failed");
      const save = await fetch("/api/ads/paste", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: adId, name: ad.name, html: j.html,
          duration_sec: (ad as any).duration_sec || 10,
          target: (ad as any).target || "both",
        }),
      });
      if (!save.ok) throw new Error("save failed");
      window.dispatchEvent(new CustomEvent("bowsys:toast", {
        detail: { text: `🚀 TV-safe: ${j.before?.errors ?? "?"} → ${j.after?.errors ?? "?"}`, kind: "success" }
      }));
      if (typeof (window as any).__bowsysAdsReload === "function") await (window as any).__bowsysAdsReload();
      setValidationMap(m => ({ ...m, [adId]: { errors: j.after?.errors ?? 0, warnings: j.after?.warnings ?? 0, issues: [] } }));
    } catch (e: any) {
      window.dispatchEvent(new CustomEvent("bowsys:toast", { detail: { text: "Ошибка TV-safe: " + (e?.message || e), kind: "error" } }));
    }
  };

  const playNow = async (adId: string, laneId: number | null, ad: any) => {
    try {
      const r = await fetch(`/api/ads/${adId}/play-now`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lane_id: laneId, duration_sec: Number(ad?.duration_sec || 10), name: ad?.name }),
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      window.dispatchEvent(new CustomEvent("bowsys:toast", {
        detail: { text: laneId ? `▶ Показать на дорожке ${laneId}` : "▶ Показать на всех", kind: "success" }
      }));
    } catch (e: any) {
      window.dispatchEvent(new CustomEvent("bowsys:toast", { detail: { text: "Ошибка: " + (e?.message || e), kind: "error" } }));
    }
  };

  const openPreview = (ad: any) => {
    // Открыть в новой вкладке (без modal — упростим)
    window.open(`/api/ads/${ad.id}/raw?t=${Date.now()}`, "_blank", "width=1280,height=720");
  };


  return (
    <div className="fixed inset-0 z-[300] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !busy && onClose()}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[94vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-4 border-b flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-black">📺 Реклама на TV</h2>
            <p className="text-xs text-slate-500">Вставь готовый HTML-скрипт — он появится на TV в простое</p>
          </div>
          <button onClick={onClose} className="size-9 rounded-lg hover:bg-slate-100">✕</button>
        </div>
        <div className="flex gap-1 px-6 py-2 border-b bg-slate-50 shrink-0">
          <button onClick={() => setTab("paste")} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${tab === "paste" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-200"}`}>
            ✏️ {editingId ? "Редактировать" : "Вставить скрипт"}
          </button>
          <button onClick={() => setTab("list")} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${tab === "list" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-200"}`}>
            📋 Список ({ads.length})
          </button>
          <button onClick={() => setTab("validate")} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${tab === "validate" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-200"}`}>🔍 Проверка TV</button>
          <button onClick={() => setTab("settings")} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${tab === "settings" ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-200"}`}>
            ⚙️ Настройки
          </button>
          {editingId && (
            <button onClick={resetForm} className="ml-auto px-3 py-1.5 rounded-lg bg-rose-100 text-rose-700 text-xs font-bold">Отменить</button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {msg && <div className="mb-3 px-3 py-2 rounded-lg bg-blue-50 text-blue-800 text-xs font-bold">{msg}</div>}

          {tab === "paste" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Название</label>
                  <input value={name} onChange={e => setName(e.target.value)} placeholder="ДомRu — акция" className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Длительность (сек)</label>
                  <input type="number" min={3} max={120} value={duration} onChange={e => setDuration(parseInt(e.target.value) || 10)} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Где показывать</label>
                  <select value={target} onChange={e => setTarget(e.target.value as any)} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold">
                    <option value="both">Idle + Sleep</option>
                    <option value="idle">Только Idle</option>
                    <option value="sleep">Только Sleep</option>
                  </select>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-600">HTML-скрипт</label>
                  <div className="flex gap-1">
                    {EXAMPLES.map((ex, i) => (
                      <button key={i} onClick={() => loadExample(i)} className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">
                        {ex.emoji} {ex.label}
                      </button>
                    ))}
                  </div>
                </div>
{/* ADS_FILE_JSX_V1 */}
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 mb-4 bg-slate-50/50"
               onDragOver={(e) => e.preventDefault()}
               onDrop={onDrop}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".html,.htm,.json,application/json,text/html"
              className="hidden"
              onChange={onFileChange}
            />
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-700">
                  📎 Прикрепить готовый файл <span className="text-slate-400 font-mono">(.html / .json)</span>
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Перетащите файл сюда или нажмите — до 2 МБ.
                  JSON может содержать массив объявлений.
                </p>
              </div>
              <button
                type="button"
                onClick={openFilePicker}
                className="shrink-0 px-3 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider transition-all"
              >
                Выбрать файл
              </button>
            </div>
            {fileError && (
              <div className="mt-2 px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                ⚠ {fileError}
              </div>
            )}
            {bulkAds.length > 0 && (
              <div className="mt-3 px-3 py-2 rounded-lg bg-blue-50 border border-blue-200">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-blue-900">
                    📦 Найдено <b>{bulkAds.length}</b> объявл. в файле
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={saveBulkAds}
                      disabled={bulkSaving}
                      className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[10px] font-black uppercase"
                    >
                      {bulkSaving ? "..." : "Сохранить все"}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setBulkAds([]); setFileError(""); }}
                      className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-600 text-[10px] font-black uppercase"
                    >
                      Отмена
                    </button>
                  </div>
                </div>
                <ul className="mt-2 max-h-24 overflow-y-auto text-[10px] text-slate-600">
                  {bulkAds.map((a, i) => (
                    <li key={i} className="truncate">
                      • {a.name} <span className="text-slate-400">({a.ad_type}, {a.target})</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          
                <textarea ref={taRef} value={html} onChange={e => setHtml(e.target.value)} spellCheck={false} rows={18}
                  placeholder="<!DOCTYPE html>... Вставь сюда полный HTML-файл"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono resize-y" />
                <p className="text-[10px] text-slate-400 mt-1">
                  Полный HTML (со &lt;style&gt; и &lt;script&gt;). Макс 500 KB. Рендерится в sandbox-iframe.
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={save} disabled={busy || !html.trim()} className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm disabled:opacity-50">
                  {busy ? "..." : editingId ? "💾 Обновить" : "💾 Сохранить и показать"}
                </button>
                <button onClick={resetForm} disabled={busy} className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-sm">Очистить</button>
              </div>
            </div>
          )}

          {tab === "list" && (
            <div className="space-y-2">
              {ads.length === 0 && <p className="text-center text-slate-400 py-8 text-sm">Пока нет рекламы</p>}
              {ads.map(ad => (
                <div key={ad.id} className={`flex items-center gap-3 px-3 py-2 rounded-xl border ${ad.enabled ? "border-slate-200 bg-white" : "border-slate-100 bg-slate-50 opacity-60"}`}>
                  <div className="size-10 rounded-lg bg-slate-100 flex items-center justify-center text-xl shrink-0">
                    {ad.ad_type === "html" ? "📄" : ad.ad_type === "css_template" ? "✨" : ad.kind === "video" ? "🎬" : "🖼️"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate">{ad.name}</p>
                    <p className="text-[10px] text-slate-500">{ad.ad_type} · {ad.duration_sec}с · {ad.target}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {ad.ad_type === "html" && <button onClick={() => edit(ad)} className="size-7 rounded hover:bg-blue-100 text-blue-600 text-xs">✏️</button>}
                    <button onClick={() => toggle(ad)} className={`px-2 py-1 rounded text-[10px] font-bold ${ad.enabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>{ad.enabled ? "ON" : "OFF"}</button>
                    <button onClick={() => del(ad.id)} className="size-7 rounded hover:bg-rose-100 text-rose-500 text-xs">🗑</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "validate" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="text-sm font-black uppercase text-slate-700">Проверка TV-совместимости</h4>
                  <p className="text-xs text-slate-500">Найди проблемные ролики, дёргающиеся на TV</p>
                </div>
                <button onClick={validateAll} className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">🔍 Проверить все</button>
              </div>
              <div className="space-y-2">
                {(ads || []).filter(a => a.ad_type === "html").map(ad => {
                  const v = validationMap[ad.id];
                  const vc = !v ? "bg-slate-100 text-slate-500" : v.loading ? "bg-slate-100 text-slate-500" : v.errors > 0 ? "bg-rose-100 text-rose-700" : v.warnings > 0 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700";
                  const vlabel = !v ? "не проверено" : v.loading ? "..." : v.errors > 0 ? `❌ ${v.errors}` : v.warnings > 0 ? `⚠️ ${v.warnings}` : "✅ TV-safe";
                  return (
                    <div key={ad.id} className="border border-slate-200 rounded-xl p-3 bg-white">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-slate-800">{ad.name}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${vc}`}>{vlabel}</span>
                          <span className="text-[10px] text-slate-400">{ad.size ? Math.round(ad.size / 1024) : 0} KB</span>
                        </div>
                        <div className="flex gap-1 flex-wrap">
                          <button onClick={() => openPreview(ad)} className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700">▶ Превью</button>
                          <button onClick={() => validateAd(ad.id)} disabled={!!v?.loading} className="px-2 py-1 rounded bg-blue-100 hover:bg-blue-200 text-xs font-bold text-blue-700 disabled:opacity-50">🔍 Проверить</button>
                          {v && v.errors > 0 && (
                            <button onClick={() => makeTvSafe(ad.id)} className="px-2 py-1 rounded bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold">🚀 TV-safe</button>
                          )}
                          <select className="px-2 py-1 rounded border border-slate-200 text-xs font-bold text-slate-700" value={playNowLane[ad.id] ?? ""} onChange={(e) => setPlayNowLane(m => ({ ...m, [ad.id]: e.target.value === "" ? null : Number(e.target.value) }))}>
                            <option value="">Все</option>
                            {[1, 2, 3, 4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
                          </select>
                          <button onClick={() => playNow(ad.id, playNowLane[ad.id] ?? null, ad)} className="px-2 py-1 rounded bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold">📺 На TV</button>
                        </div>
                      </div>
                      {v && v.issues.length > 0 && (
                        <ul className="mt-2 text-[11px] text-slate-600 space-y-0.5">
                          {v.issues.slice(0, 5).map((it: any, i: number) => (
                            <li key={i} className={it.level === "err" ? "text-rose-600" : "text-amber-600"}>
                              {it.level === "err" ? "❌" : "⚠️"} [r{it.rule}] {it.msg}
                            </li>
                          ))}
                          {v.issues.length > 5 && <li className="text-slate-400">...ещё {v.issues.length - 5}</li>}
                        </ul>
                      )}
                    </div>
                  );
                })}
                {(ads || []).filter(a => a.ad_type === "html").length === 0 && (
                  <div className="text-center py-8 text-slate-400 text-xs">Нет HTML роликов</div>
                )}
              </div>
            </div>
          )}

          {tab === "settings" && (
            <div className="space-y-3 max-w-md">
              <label className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50">
                <span className="text-sm font-bold">Включить рекламу</span>
                <input type="checkbox" checked={settings.enabled} onChange={e => setSettings({ ...settings, enabled: e.target.checked })} className="accent-blue-600 w-5 h-5" />
              </label>
              <label className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50">
                <span className="text-sm font-bold">Показывать в idle</span>
                <input type="checkbox" checked={settings.showOnIdle} onChange={e => setSettings({ ...settings, showOnIdle: e.target.checked })} className="accent-blue-600 w-5 h-5" />
              </label>
              <label className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50">
                <span className="text-sm font-bold">Показывать в sleep</span>
                <input type="checkbox" checked={settings.showOnSleep} onChange={e => setSettings({ ...settings, showOnSleep: e.target.checked })} className="accent-blue-600 w-5 h-5" />
              </label>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Интервал в idle (сек)</label>
                <input type="number" min={10} max={300} value={settings.idleIntervalSec} onChange={e => setSettings({ ...settings, idleIntervalSec: Math.max(10, parseInt(e.target.value) || 30) })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Интервал в sleep (сек)</label>
                <input type="number" min={5} max={120} value={settings.sleepIntervalSec} onChange={e => setSettings({ ...settings, sleepIntervalSec: Math.max(5, parseInt(e.target.value) || 15) })} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              </div>
              <button onClick={saveSettings} disabled={busy} className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm disabled:opacity-50">
                {busy ? "..." : "Сохранить"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
