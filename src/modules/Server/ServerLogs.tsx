import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Level = "ALL" | "INFO" | "WARN" | "ERROR";

const LEVELS: { id: Level; label: string; cls: string }[] = [
  { id: "ALL",   label: "Все",   cls: "bg-white/10 text-white" },
  { id: "INFO",  label: "INFO",  cls: "bg-sky-500/20 text-sky-300" },
  { id: "WARN",  label: "WARN",  cls: "bg-amber-500/20 text-amber-300" },
  { id: "ERROR", label: "ERROR", cls: "bg-rose-500/20 text-rose-300" },
];

function levelOf(line: string): Level {
  if (/\[(ERROR|CRITICAL)\]|Traceback|Exception/i.test(line)) return "ERROR";
  if (/\[(WARNING|WARN)\]/i.test(line)) return "WARN";
  if (/\[INFO\]/i.test(line)) return "INFO";
  return "ALL";
}

export const ServerLogs = ({ logs }: { logs: string[] }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState<Level>("ALL");

  const [gitModalOpen, setGitModalOpen] = useState(false);
  const [gitComment, setGitComment] = useState("");
  const [gitSending, setGitSending] = useState(false);
  const [gitStatus, setGitStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSendLogsToGit = async () => {
    if (gitSending) return;
    setGitSending(true);
    setGitStatus(null);
    try {
      const payloadLines = (typeof filtered !== "undefined" ? filtered : allLogs).slice(-500);
      const res = await fetch("/api/system/logs/push-git", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          comment: gitComment.trim() || "Отправка логов из админ-панели",
          lines: payloadLines,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        setGitStatus({ ok: true, text: `Логи отправлены в Git (${data.file || "OK"})` });
        setGitComment("");
        setTimeout(() => { setGitModalOpen(false); setGitStatus(null); }, 1800);
      } else {
        setGitStatus({ ok: false, text: data?.error || data?.detail || "Не удалось отправить логи в Git" });
      }
    } catch (e: any) {
      setGitStatus({ ok: false, text: e?.message || "Ошибка сети" });
    } finally {
      setGitSending(false);
    }
  };
  const [query, setQuery] = useState("");
  const [autoScroll, setAutoScroll] = useState(true);
  const [newestFirst, setNewestFirst] = useState(true);
  const [recording, setRecording] = useState(true);
  const [serverLines, setServerLines] = useState<string[]>([]);
  const [recordedBuffer, setRecordedBuffer] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchServerLogs = useCallback(async () => {
    setLoading(true);
    try {
      const [rSys, rApi] = await Promise.all([
        fetch("/api/system/logs?lines=300", { cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null),
        fetch("/api/logs", { cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null),
      ]);
      const sysList: string[] = Array.isArray(rSys?.lines) ? rSys.lines.map((x: any) => String(x).trimEnd()) : [];
      const apiList: string[] = Array.isArray(rApi?.logs) ? rApi.logs.map((l: any) => String(l.line || l.message || l).trimEnd()) : [];
      const combined = sysList.length > 0 ? sysList : apiList;
      if (combined.length > 0) {
        setServerLines(combined);
        if (recording) {
          setRecordedBuffer(prev => {
            const merged = [...prev];
            const tail = new Set(merged.slice(-150));
            for (const line of combined) {
              if (!tail.has(line)) { merged.push(line); tail.add(line); }
            }
            return merged.slice(-2000);
          });
        }
      }
    } finally { setLoading(false); }
  }, [recording]);

  useEffect(() => {
    fetchServerLogs();
    const timer = setInterval(() => { if (recording) fetchServerLogs(); }, 3000);
    return () => clearInterval(timer);
  }, [fetchServerLogs, recording]);

  const allLogs = useMemo(() => {
    const base = recordedBuffer.length > 0 ? recordedBuffer : (serverLines.length > 0 ? serverLines : logs);
    if (logs.length === 0) return base;
    const seen = new Set(base.slice(-150));
    const merged = [...base];
    for (const l of logs) { if (!seen.has(l)) { merged.push(l); seen.add(l); } }
    return merged.slice(-2000);
  }, [recordedBuffer, serverLines, logs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allLogs.filter((line) => {
      const lv = levelOf(line);
      const levelOk = level === "ALL" ? true : level === "WARN" ? lv === "WARN" || lv === "ERROR" : lv === level;
      const qOk = !q || line.toLowerCase().includes(q);
      return levelOk && qOk;
    });
    return newestFirst ? [...list].reverse() : list;
  }, [allLogs, level, query, newestFirst]);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = newestFirst ? 0 : scrollRef.current.scrollHeight;
    }
  }, [filtered, autoScroll, newestFirst]);

  const counts = useMemo(() => {
    let info = 0, warn = 0, error = 0;
    for (const l of allLogs) {
      const lv = levelOf(l);
      if (lv === "ERROR") error++; else if (lv === "WARN") warn++; else if (lv === "INFO") info++;
    }
    return { info, warn, error };
  }, [allLogs]);

  const download = () => {
    try {
      const content = (filtered.length > 0 ? filtered : allLogs).join("\n") + "\n";
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
      a.href = url; a.download = `bowsys-server-log-${stamp}.log`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {}
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 text-emerald-500 font-mono p-4 overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className={`size-2.5 rounded-full ${recording ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
          <h2 className="text-sm font-bold uppercase tracking-widest text-white">Логи сервера и выгрузка</h2>
          <span className="text-[11px] text-slate-400">{filtered.length} / {allLogs.length} строк</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Level filter */}
          <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
            {LEVELS.map((lvl) => (
              <button key={lvl.id} onClick={() => setLevel(lvl.id)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition ${level === lvl.id ? lvl.cls : "text-slate-400 hover:text-white"}`}>
                {lvl.label}
                {lvl.id === "ERROR" && counts.error > 0 ? ` ${counts.error}` : ""}
                {lvl.id === "WARN" && counts.warn > 0 ? ` ${counts.warn}` : ""}
              </button>
            ))}
          </div>

          {/* Search */}
          <input value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск (BD1, SHOT, CAMERA, IP)…"
            className="w-56 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-[11px] text-slate-200 placeholder:text-slate-500 outline-none focus:border-emerald-500/50" />

          {/* Sort toggle */}
          <button onClick={() => setNewestFirst(v => !v)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-sky-300 text-[10px] font-bold uppercase transition"
            title="Переключить порядок сортировки">
            <span className="material-symbols-outlined text-sm">swap_vert</span>
            {newestFirst ? "Свежие сверху" : "Свежие снизу"}
          </button>

          {/* Record toggle */}
          <button onClick={() => setRecording(r => !r)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide transition ${recording ? "bg-rose-600/90 hover:bg-rose-500 text-white" : "bg-slate-800 hover:bg-slate-700 text-slate-300"}`}
            title="Включить или приостановить запись логов">
            <span className="material-symbols-outlined text-sm">{recording ? "fiber_manual_record" : "pause"}</span>
            {recording ? "Запись идёт" : "Пауза записи"}
          </button>

          {/* Refresh */}
          <button onClick={fetchServerLogs} disabled={loading}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-[10px] font-bold uppercase transition disabled:opacity-50">
            <span className={`material-symbols-outlined text-sm ${loading ? "animate-spin" : ""}`}>refresh</span>
            Обновить
          </button>

          {/* Clear */}
          <button onClick={() => { setRecordedBuffer([]); setServerLines([]); }}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-[10px] font-bold uppercase transition">
            Очистить
          </button>

          {/* Auto-scroll */}
          <label className="flex items-center gap-1.5 text-[10px] text-slate-400 cursor-pointer select-none">
            <input type="checkbox" checked={autoScroll} onChange={(e) => setAutoScroll(e.target.checked)} className="accent-emerald-500" />
            Автоскролл
          </label>

          {/* Download */}
          <button onClick={download}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wide transition shadow-sm">
            <span className="material-symbols-outlined text-sm">download</span>
            Выгрузить .log
          </button>
        </div>
      </div>

      {/* Log lines */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-0.5 text-xs scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {filtered.length === 0 ? (
          <p className="opacity-50 italic py-4 text-center">
            {loading ? "Загрузка журнала с сервера..." : "Логи пока пусты — нажмите «Обновить»."}
          </p>
        ) : (
          filtered.map((log, i) => {
            const lv = levelOf(log);
            const color = lv === "ERROR" ? "text-rose-400" : lv === "WARN" ? "text-amber-300" : "text-emerald-400";
            return (
              <div key={i} className="flex gap-3 hover:bg-white/5 px-2 py-0.5 rounded transition-colors">
                <span className={`break-all ${color}`}>{log}</span>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="mt-2 pt-2 border-t border-white/10 text-[10px] text-slate-500">
        Автообновление каждые 3 сек • Максимум 2000 строк в буфере
      </div>
    
      {gitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-5 shadow-2xl text-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-400">cloud_upload</span>
                Отправка логов в Git
              </h3>
              <button
                onClick={() => !gitSending && setGitModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Отфильтрованные строки логов (до 500 последних) будут сохранены в <code className="text-slate-200">docs/logs_archive/</code> и отправлены в репозиторий.
            </p>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Комментарий к логу
              </label>
              <textarea
                rows={3}
                value={gitComment}
                onChange={(e) => setGitComment(e.target.value)}
                placeholder="Например: Дорожка 4, проверка 7-й кегли и тайминга грабель..."
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            {gitStatus && (
              <div className={`text-xs font-bold px-3 py-2 rounded-lg ${gitStatus.ok ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-rose-500/20 text-rose-300 border border-rose-500/40"}`}>
                {gitStatus.text}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setGitModalOpen(false)}
                disabled={gitSending}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 disabled:opacity-50"
              >
                Отмена
              </button>
              <button
                onClick={handleSendLogsToGit}
                disabled={gitSending}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5 disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-base">send</span>
                <span>{gitSending ? "Отправка..." : "Отправить в Git"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
</div>
  );
};
