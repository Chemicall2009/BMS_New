import React, { useEffect, useMemo, useRef, useState } from "react";

type Level = "ALL" | "INFO" | "WARN" | "ERROR";

const LEVELS: { id: Level; label: string; cls: string }[] = [
  { id: "ALL",   label: "Все",   cls: "bg-white/10 text-white" },
  { id: "INFO",  label: "INFO",  cls: "bg-sky-500/20 text-sky-300" },
  { id: "WARN",  label: "WARN",  cls: "bg-amber-500/20 text-amber-300" },
  { id: "ERROR", label: "ERROR", cls: "bg-rose-500/20 text-rose-300" },
];

function levelOf(line: string): Level {
  if (/\[(ERROR|CRITICAL)\]/i.test(line)) return "ERROR";
  if (/\[(WARNING|WARN)\]/i.test(line)) return "WARN";
  if (/\[INFO\]/i.test(line)) return "INFO";
  return "ALL";
}

export const ServerLogs = ({ logs }: { logs: string[] }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState<Level>("ALL");
  const [query, setQuery] = useState("");
  const [autoScroll, setAutoScroll] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((line) => {
      const lv = levelOf(line);
      const levelOk =
        level === "ALL" ? true : level === "WARN" ? lv === "WARN" || lv === "ERROR" : lv === level;
      const qOk = !q || line.toLowerCase().includes(q);
      return levelOk && qOk;
    });
  }, [logs, level, query]);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [filtered, autoScroll]);

  const counts = useMemo(() => {
    let info = 0, warn = 0, error = 0;
    for (const l of logs) {
      const lv = levelOf(l);
      if (lv === "ERROR") error++;
      else if (lv === "WARN") warn++;
      else if (lv === "INFO") info++;
    }
    return { info, warn, error };
  }, [logs]);

  const download = () => {
    try {
      const blob = new Blob([filtered.join("\n") + "\n"], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
      a.href = url;
      a.download = `bowsys-log-${stamp}.log`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {}
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 text-emerald-500 font-mono p-4 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="size-2 bg-emerald-500 rounded-full animate-pulse" />
          <h2 className="text-sm font-bold uppercase tracking-widest">Консоль сервера</h2>
          <span className="text-[10px] text-slate-500">{filtered.length} / {logs.length}</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
            {LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                onClick={() => setLevel(lvl.id)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition ${
                  level === lvl.id ? lvl.cls : "text-slate-400 hover:text-white"
                }`}
              >
                {lvl.label}
                {lvl.id === "ERROR" && counts.error > 0 ? ` ${counts.error}` : ""}
                {lvl.id === "WARN" && counts.warn > 0 ? ` ${counts.warn}` : ""}
              </button>
            ))}
          </div>

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по логам…"
            className="w-52 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-[11px] text-slate-200 placeholder:text-slate-500 outline-none focus:border-emerald-500/50"
          />

          <label className="flex items-center gap-1.5 text-[10px] text-slate-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
              className="accent-emerald-500"
            />
            Автоскролл
          </label>

          <button
            onClick={download}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wide transition"
            title="Скачать отфильтрованные логи"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            Выгрузить
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-0.5 text-xs custom-scrollbar">
        {filtered.length === 0 ? (
          <p className="opacity-40 italic">
            {logs.length === 0 ? "Ожидание системных событий..." : "Ничего не найдено по фильтру"}
          </p>
        ) : (
          filtered.map((log, i) => {
            const lv = levelOf(log);
            const color =
              lv === "ERROR" ? "text-rose-400" : lv === "WARN" ? "text-amber-300" : "text-emerald-500";
            return (
              <div key={i} className="flex gap-3 hover:bg-white/5 px-2 py-0.5 rounded transition-colors">
                <span className={`break-all ${color}`}>{log}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
