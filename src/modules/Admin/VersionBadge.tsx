import React, { useState, useEffect } from "react";
import { APP_VERSION, FBOX_MIN_VERSION } from "../../version";

export function VersionBadge() {
  const [path, setPath] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : ""
  );
  const [srv, setSrv] = useState<any>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    const tick = () => {
      if (window.location.pathname !== path) setPath(window.location.pathname);
    };
    const t = setInterval(tick, 500);
    window.addEventListener("popstate", tick);
    return () => { clearInterval(t); window.removeEventListener("popstate", tick); };
  }, [path]);

  useEffect(() => {
    if (!path.startsWith("/admin")) return;
    fetch("/api/version")
      .then(r => r.json())
      .then(d => setSrv(d))
      .catch(() => setErr(true));
  }, [path]);

  if (!path.startsWith("/admin")) return null;

  const serverV = srv?.server || (err ? "offline" : "…");
  const mismatched = srv?.server && srv.server !== APP_VERSION;

  return (
    <div className="fixed bottom-2 right-2 z-40 select-none">
      <div
        className={
          "px-2.5 py-1 rounded-full text-[10px] font-mono flex items-center gap-2 shadow-lg backdrop-blur-sm border " +
          (mismatched
            ? "bg-rose-900/85 border-rose-400/60 text-rose-100"
            : "bg-slate-900/85 border-white/15 text-slate-200")
        }
        title={
          mismatched
            ? `Расхождение: сервер v${srv.server}, админка v${APP_VERSION}`
            : `Сервер: v${serverV} · Админка: v${APP_VERSION} · FBox min: v${FBOX_MIN_VERSION}`
        }
      >
        <span className={"inline-block size-1.5 rounded-full " + (err ? "bg-rose-500" : srv ? "bg-emerald-400" : "bg-amber-400 animate-pulse")} />
        <span>server <b className="text-emerald-300">v{serverV}</b></span>
        <span className="opacity-40">·</span>
        <span>admin <b className="text-sky-300">v{APP_VERSION}</b></span>
        {mismatched && <span className="text-rose-300 font-black">MISMATCH</span>}
      </div>
    </div>
  );
}
