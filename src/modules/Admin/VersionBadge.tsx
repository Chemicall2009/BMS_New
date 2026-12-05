import React, { useEffect, useState } from "react";

function normVer(v?: string): string {
  if (!v) return "";
  const clean = String(v).trim().replace(/^v/i, "");
  const parts = clean.split(".");
  while (parts.length < 3) parts.push("0");
  return parts.slice(0, 3).join(".");
}

export const VersionBadge: React.FC<{ onOpenSystem?: () => void }> = ({ onOpenSystem }) => {
  const [serverVer, setServerVer] = useState<string>("");
  const [adminVer, setAdminVer] = useState<string>("5.33.0");
  const [behindCount, setBehindCount] = useState<number>(0);

  useEffect(() => {
    let alive = true;

    const checkAll = async () => {
      try {
        const r = await fetch("/api/version", { cache: "no-store" });
        if (r.ok && alive) {
          const d = await r.json();
          const sv = normVer(d?.server || d?.version || "");
          const av = normVer(d?.admin || "5.33.0");
          if (sv) setServerVer(sv);
          if (av) setAdminVer(av);
        }
      } catch {}

      try {
        const ru = await fetch("/api/system/update-status", { cache: "no-store" });
        if (ru.ok && alive) {
          const du = await ru.json();
          setBehindCount(Number(du?.behind || 0));
        }
      } catch {}
    };

    checkAll();
    const timer = setInterval(checkAll, 60000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  const isMismatch = Boolean(serverVer && adminVer && serverVer !== adminVer);
  const hasGitUpdate = behindCount > 0;
  const isAlert = isMismatch || hasGitUpdate;

  const badgeText = isMismatch
    ? `server v${serverVer} · admin v${adminVer} · MISMATCH`
    : hasGitUpdate
      ? `v${serverVer || adminVer} · ДОСТУПНО ОБНОВЛЕНИЕ (+${behindCount})`
      : `server v${serverVer || adminVer} · admin v${adminVer}`;

  return (
    <button
      type="button"
      onClick={onOpenSystem}
      title={
        isMismatch
          ? "Версии сервера и интерфейса не совпадают — обновите страницу или перезапустите сервер"
          : hasGitUpdate
            ? `На GitHub доступно обновлений: ${behindCount}. Нажмите, чтобы перейти в Сервер и БД`
            : "Версии сервера и интерфейса совпадают, обновлений на GitHub нет"
      }
      className={`fixed bottom-3 right-4 z-50 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-mono text-xs font-bold shadow-lg border transition-all ${
        isAlert
          ? "bg-rose-900/95 border-rose-400 text-white animate-pulse cursor-pointer"
          : "bg-slate-900/90 border-slate-700 text-slate-200 hover:border-slate-500"
      }`}
    >
      <span
        className={`size-2 rounded-full ${
          isAlert ? "bg-amber-400" : "bg-emerald-400"
        }`}
      />
      <span>{badgeText}</span>
    </button>
  );
};
