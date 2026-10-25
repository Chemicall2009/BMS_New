import React, { useEffect, useRef } from "react";

export const ServerLogs = ({ logs }: { logs: string[] }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="h-full flex flex-col bg-slate-950 text-emerald-500 font-mono p-6 overflow-hidden">
      <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-4">
        <div className="size-2 bg-emerald-500 rounded-full animate-pulse" />
        <h2 className="text-sm font-bold uppercase tracking-widest">Консоль сервера</h2>
      </div>
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-1 text-xs custom-scrollbar"
      >
        {logs.length === 0 ? (
          <p className="opacity-40 italic">Ожидание системных событий...</p>
        ) : (
          logs.map((log, i) => (
            <div key={i} className="flex gap-4 hover:bg-white/5 px-2 py-0.5 rounded transition-colors">
              <span className="opacity-30 shrink-0">[{new Date().toLocaleTimeString()}]</span>
              <span className="break-all">{log}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
