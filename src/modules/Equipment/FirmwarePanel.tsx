import { useState, useEffect, useCallback } from "react";

const MaterialIcon = ({ name, className }: any) => (
  <span className={`material-symbols-outlined ${className || ""}`}>{name}</span>
);

function cn(...c: any[]) { return c.filter(Boolean).join(" "); }

interface FwFile { name: string; size: number; size_human: string; mtime_iso: string; sha256: string; version: string | null; }
interface FwLane { lane_id: number; ip: string | null; ver: string | null; rssi: number | null; hb_age_sec: number | null; hb_fresh: boolean; online: boolean; game_status: string; game_time_left_min: number | null; game_in_progress: boolean; }
interface FlashProgress { state: "running" | "done" | "error"; pct?: number; log?: string; error?: string; ver?: string; file?: string; }
interface FwStatus { files: FwFile[]; lanes: FwLane[]; progress: Record<string, FlashProgress>; espota_available: boolean; settings: { otaPassword?: string; githubRepo?: string; flashWarningMinutes?: number; }; }

export function FirmwarePanel() {
  const [status, setStatus] = useState<FwStatus | null>(null);
  const [github, setGithub] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState("");
  const [selectedLanes, setSelectedLanes] = useState<number[]>([]);
  const [password, setPassword] = useState("");
  const [force, setForce] = useState(false);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState<"ok" | "err" | "info">("info");
  const [showSettings, setShowSettings] = useState(false);
  const [compiling, setCompiling] = useState(false);

  const showMsg = (t: string, type: "ok" | "err" | "info" = "info") => {
    setMsg(t); setMsgType(type);
    setTimeout(() => setMsg(""), 5000);
  };

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/firmware/status");
      if (r.ok) {
        const j = await r.json();
        setStatus(j);
      }
    } catch (e) { console.warn("[FirmwarePanel] refresh failed:", e); }
  }, []);

  // Initial password load (once)
  useEffect(() => {
    fetch("/api/firmware/status")
      .then(r => r.ok ? r.json() : null)
      .then(j => { if (j?.settings?.otaPassword) setPassword(j.settings.otaPassword); })
      .catch(() => {});
  }, []);

  // Poll every 2s (no loop)
  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 2000);
    return () => clearInterval(t);
  }, [refresh]);

  const handleUpload = async (file: File) => {
    setBusy("upload");
    try {
      const form = new FormData();
      form.append("file", file);
      const r = await fetch("/api/firmware/upload", { method: "POST", body: form });
      const j = await r.json();
      if (r.ok) { showMsg(`Загружено: ${file.name}`, "ok"); refresh(); }
      else showMsg(j.detail || j.error || "Ошибка", "err");
    } catch (e: any) { showMsg(e?.message || "Ошибка", "err"); }
    finally { setBusy(""); }
  };

  const handleFlash = async () => {
    if (!selectedFile) { showMsg("Выбери прошивку", "err"); return; }
    if (selectedLanes.length === 0) { showMsg("Выбери дорожки", "err"); return; }
    setBusy("flash");
    try {
      const r = await fetch("/api/firmware/flash", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file: selectedFile, lane_ids: selectedLanes, password, force }),
      });
      const j = await r.json();
      if (j.started) {
        const skip = Object.keys(j.skipped || {}).length;
        showMsg(`Запущено: ${j.queued.join(", ")}${skip ? ` · пропущено: ${skip}` : ""}`, "ok");
        setSelectedLanes([]);
        refresh();
      } else {
        showMsg(j.error || "Не удалось", "err");
      }
    } catch (e: any) { showMsg(e?.message || "Ошибка", "err"); }
    finally { setBusy(""); }
  };

  const handleRollback = async (laneId: number) => {
    if (!confirm(`Откатить дорожку ${laneId} на предыдущую прошивку?`)) return;
    setBusy(`rb-${laneId}`);
    try {
      const r = await fetch("/api/firmware/rollback", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lane_id: laneId, password, force }),
      });
      const j = await r.json();
      if (j.started) { showMsg(`Rollback lane ${laneId} запущен`, "ok"); refresh(); }
      else showMsg(j.error || "Ошибка", "err");
    } catch (e: any) { showMsg(e?.message, "err"); }
    finally { setBusy(""); }
  };

  const handleDelete = async (filename: string) => {
    if (!confirm(`Удалить ${filename}?`)) return;
    try {
      const r = await fetch(`/api/firmware/${encodeURIComponent(filename)}`, { method: "DELETE" });
      if (r.ok) { showMsg(`Удалено: ${filename}`, "ok"); refresh(); }
    } catch {}
  };

  const handleGithubCheck = async () => {
    setBusy("gh-check");
    try {
      const r = await fetch("/api/firmware/github-check", { method: "POST" });
      const j = await r.json();
      if (j.ok) { setGithub(j); showMsg(`Найдено ${j.releases.length} релизов`, "ok"); }
      else showMsg(j.error || "Ошибка", "err");
    } catch (e: any) { showMsg(e?.message, "err"); }
    finally { setBusy(""); }
  };

  const handleGithubDownload = async (url: string, name: string) => {
    setBusy("gh-dl");
    try {
      const r = await fetch("/api/firmware/github-download", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ download_url: url, filename: name }),
      });
      const j = await r.json();
      if (j.ok) { showMsg(`Скачано: ${j.saved_as}`, "ok"); refresh(); }
      else showMsg(j.error, "err");
    } catch (e: any) { showMsg(e?.message, "err"); }
    finally { setBusy(""); }
  };

  const updateSettings = async (patch: any) => {
    try {
      await fetch("/api/firmware/settings", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      refresh();
    } catch {}
  };

  if (!status) return <div className="p-8 text-slate-400">Загрузка…</div>;
  const anyFlash = Object.values(status.progress).some((p: any) => p.state === "running");

  const compileFromSource = async () => {
    setCompiling(true);
    showMsg("🔨 Компиляция Fbox7.ino из исходников (30–90 сек)...", "info");
    try {
      const r = await fetch("/api/firmware/compile", { method: "POST" });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        showMsg("Ошибка сборки: " + (j.detail || j.error || r.status), "err");
      } else {
        showMsg("✅ Собрана прошивка " + j.filename + " (" + j.size_human + ")", "ok");
        await refresh();
      }
    } catch (e: any) {
      showMsg("Ошибка сети: " + (e?.message || e), "err");
    } finally {
      setCompiling(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="size-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white flex items-center justify-center shadow-lg">
            <MaterialIcon name="system_update" className="text-2xl" />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase italic tracking-tight text-slate-900">Прошивки FBox32</h3>
            <p className="text-[11px] text-slate-500">OTA-обновление · ArduinoOTA :3232 · SHA256</p>
          </div>
          <button type="button" onClick={compileFromSource} disabled={compiling}
              className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all"
              title="Скомпилировать прошивку из fbox32/Fbox7/Fbox7.ino">
              <MaterialIcon name={compiling ? "hourglass_top" : "build_circle"} className="text-base" />
              {compiling ? "Сборка..." : "Собрать из исходников"}
            </button>
            <button onClick={() => setShowSettings(s => !s)} className="ml-auto px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold">
            <MaterialIcon name="settings" className="text-base" />
          </button>
        </div>

        {msg && <div className={cn("text-[11px] font-bold px-3 py-2 rounded-lg mb-3",
          msgType === "ok" ? "bg-emerald-50 text-emerald-700" :
          msgType === "err" ? "bg-rose-50 text-rose-700" : "bg-blue-50 text-blue-700"
        )}>{msg}</div>}

        {!status.espota_available && (
          <div className="bg-amber-50 border border-amber-300 text-amber-800 p-3 rounded-xl text-xs">
            ⚠️ espota.py не найден. Установи arduino-cli + ESP32 core или положи espota.py в server/modules/.
          </div>
        )}

        {showSettings && (
          <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <p className="text-[10px] font-black uppercase text-slate-500">Настройки</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <label className="flex flex-col gap-0.5 text-xs">
                <span className="text-[10px] text-slate-500">OTA password</span>
                <input type="password" value={status.settings.otaPassword ?? ""}
                  onChange={e => updateSettings({ otaPassword: e.target.value })}
                  className="px-2 py-1 rounded border border-slate-200 text-xs font-mono" />
              </label>
              <label className="flex flex-col gap-0.5 text-xs">
                <span className="text-[10px] text-slate-500">GitHub repo</span>
                <input type="text" value={status.settings.githubRepo ?? ""}
                  onChange={e => updateSettings({ githubRepo: e.target.value })}
                  placeholder="user/repo" className="px-2 py-1 rounded border border-slate-200 text-xs font-mono" />
              </label>
              <label className="flex flex-col gap-0.5 text-xs">
                <span className="text-[10px] text-slate-500">Warning мин до конца</span>
                <input type="number" min={0} max={60} value={status.settings.flashWarningMinutes ?? 5}
                  onChange={e => updateSettings({ flashWarningMinutes: Number(e.target.value) })}
                  className="px-2 py-1 rounded border border-slate-200 text-xs font-mono" />
              </label>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-black uppercase text-slate-700">📦 Прошивки ({status.files.length})</h4>
          <label className={cn("px-3 py-2 rounded-xl text-xs font-black uppercase cursor-pointer",
            busy === "upload" ? "bg-slate-300 text-white" : "bg-blue-600 text-white hover:bg-blue-700")}>
            <MaterialIcon name="upload" className="text-base mr-1" />
            {busy === "upload" ? "..." : "Загрузить .bin"}
            <input type="file" accept=".bin" className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f); e.target.value = ""; }} />
          </label>
        </div>

        {status.files.length === 0 ? (
          <p className="text-[11px] text-slate-400 text-center py-4">
            Нет прошивок. Соберите: <code className="bg-slate-100 px-1 rounded">arduino-cli compile --fqbn esp32:esp32:esp32 fbox32/Fbox7</code>
            → получите <code className="bg-slate-100 px-1 rounded">Fbox7.ino.bin</code> → загрузите сюда.
          </p>
        ) : (
          <div className="space-y-2">
            {status.files.map(f => (
              <div key={f.name} className={cn(
                "flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer",
                selectedFile === f.name ? "border-blue-400 bg-blue-50" : "border-slate-200 hover:border-slate-300"
              )} onClick={() => setSelectedFile(f.name)}>
                <input type="radio" checked={selectedFile === f.name} onChange={() => setSelectedFile(f.name)} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono font-bold truncate">{f.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    {f.version ? `v${f.version} · ` : ""}{f.size_human} · {new Date(f.mtime_iso).toLocaleString("ru-RU")} · sha: {f.sha256.slice(0, 12)}
                  </p>
                </div>
                <button onClick={(e) => { e.stopPropagation(); handleDelete(f.name); }}
                  className="size-8 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center">
                  <MaterialIcon name="delete" className="text-base" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h4 className="text-sm font-black uppercase text-slate-700">📡 Дорожки</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[9px] uppercase text-slate-400 border-b border-slate-100">
                <th className="text-left p-2"></th>
                <th className="text-left">IP</th>
                <th className="text-left">Вер.</th>
                <th className="text-left">HB</th>
                <th className="text-left">Игра</th>
                <th className="text-left">Прогресс</th>
                <th className="text-right"></th>
              </tr>
            </thead>
            <tbody>
              {status.lanes.map(l => {
                const prog = status.progress[l.lane_id];
                const isFlashing = prog?.state === "running";
                return (
                  <tr key={l.lane_id} className={cn("border-b border-slate-100",
                    !l.online && "opacity-50", isFlashing && "bg-blue-50")}>
                    <td className="p-2">
                      <input type="checkbox" checked={selectedLanes.includes(l.lane_id)}
                        onChange={e => setSelectedLanes(s => e.target.checked ? [...s, l.lane_id] : s.filter(x => x !== l.lane_id))} />
                      <span className="ml-2 font-bold">#{l.lane_id}</span>
                    </td>
                    <td className="font-mono text-slate-600">{l.ip || "—"}</td>
                    <td className="font-mono font-bold">{l.ver ? `v${l.ver}` : "—"}</td>
                    <td>
                      {l.online ? <span className="text-emerald-600">✓ {Math.round(l.hb_age_sec ?? 0)}с</span>
                                 : <span className="text-rose-600">offline</span>}
                    </td>
                    <td>
                      {l.game_in_progress
                        ? <span className="text-amber-600">{l.game_status} · {l.game_time_left_min}м</span>
                        : <span className="text-slate-400">{l.game_status}</span>}
                    </td>
                    <td>
                      {isFlashing && <span className="text-blue-600 font-bold">{prog?.pct ?? 0}%</span>}
                      {prog?.state === "done" && <span className="text-emerald-600 font-bold">✓ v{prog.ver}</span>}
                      {prog?.state === "error" && <span className="text-rose-600 text-[10px]">{prog.error}</span>}
                    </td>
                    <td className="text-right">
                      <button onClick={() => handleRollback(l.lane_id)} disabled={!l.online || isFlashing}
                        className="text-[10px] px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-40"
                        title="Rollback">↶</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
          <input type="password" value={password} onChange={e => setPassword(e.target.value)}
            placeholder="OTA password" className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono" />
          <label className="flex items-center gap-2 text-[11px] font-bold cursor-pointer">
            <input type="checkbox" checked={force} onChange={e => setForce(e.target.checked)} />
            Force (даже во время игры)
          </label>
          <button onClick={handleFlash}
            disabled={busy === "flash" || !selectedFile || selectedLanes.length === 0 || anyFlash}
            className="ml-auto px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black uppercase disabled:opacity-40">
            <MaterialIcon name="bolt" className="text-base mr-1" />
            Прошить выбранные ({selectedLanes.length})
          </button>
        </div>
      </div>

      {status.settings.githubRepo && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-black uppercase text-slate-700">
              🔗 GitHub: <span className="font-mono text-xs text-slate-500">{status.settings.githubRepo}</span>
            </h4>
            <button onClick={handleGithubCheck} disabled={busy === "gh-check"}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold">
              {busy === "gh-check" ? "..." : "Проверить обновления"}
            </button>
          </div>
          {github?.ok && github.releases.slice(0, 5).map((r: any) => (
            <div key={r.tag} className="p-3 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-xs">{r.tag} · {r.name}</span>
                {r.prerelease && <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-black uppercase">pre</span>}
              </div>
              {r.assets.map((a: any) => (
                <div key={a.name} className="flex items-center justify-between py-1 text-xs">
                  <span className="font-mono text-slate-600">{a.name} ({(a.size/1024/1024).toFixed(2)} MB)</span>
                  <button onClick={() => handleGithubDownload(a.download_url, a.name)}
                    className="text-[10px] px-2 py-1 rounded bg-blue-100 text-blue-700 font-bold hover:bg-blue-200">
                    Скачать
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
