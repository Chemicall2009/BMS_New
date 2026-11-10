import React, { useEffect, useState } from "react";

interface Msg { id: number; text: string; lanes: any; severity: string; expires_at: number; }

export const TickerBar: React.FC<{ laneId?: number; theme: any }> = ({ laneId, theme }) => {
  const [msgs, setMsgs] = useState<Msg[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const r = await fetch("/api/messages");
        if (!r.ok) return;
        const d = await r.json();
        const now = Date.now() / 1000;
        const all: Msg[] = (d.messages || []).filter((m: Msg) => m.expires_at > now);
        const forLane = all.filter(m => {
          const l = m.lanes;
          if (l === "all" || l === null || l === undefined) return true;
          if (Array.isArray(l)) return l.includes(laneId) || l.includes(String(laneId));
          if (typeof l === "string") return l.split(",").map((s: string) => s.trim()).includes(String(laneId));
          return false;
        });
        setMsgs(forLane);
      } catch {}
    };
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [laneId]);

  const text = msgs.map(m => m.text).join("   •   ");

  return (
    <div className={`tv-ticker px-6 flex items-center relative z-20 overflow-hidden ${theme?.tickerBg || "bg-slate-900"} ${!text ? "tv-ticker--empty" : ""}`}>
      <div className="overflow-hidden w-full">
        <div
          className={`text-sm font-black uppercase tracking-[0.2em] whitespace-nowrap inline-block ${theme?.tickerText || "text-white"}`}
          style={text ? { animation: "tv-marquee 25s linear infinite" } : undefined}
        >
          {text || "\u00A0"}
        </div>
      </div>
    </div>
  );
};
