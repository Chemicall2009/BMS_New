import React, { useEffect, useState } from "react";
import { APP_VERSION } from "../../version";

function normVer(v?: string): string {
  if (!v) return "";
  const clean = String(v).trim().replace(/^v/i, "");
  const parts = clean.split(".");
  while (parts.length < 3) parts.push("0");
  return parts.slice(0, 3).join(".");
}

export const VersionBadge: React.FC<{ onOpenSystem?: () => void }> = ({ onOpenSystem }) => {
  const clientVer = normVer(APP_VERSION || "5.4.0");
  const [serverVer, setServerVer] = useState<string>("");
  const [adminVer, setAdminVer] = useState<string>(clientVer);
  const [behindCount, setBehindCount] = useState<number>(0);

  useEffect(() => {
    let alive = true;

    const checkAll = async () => {
      try {
        const r = await fetch("/api/version", { cache: "no-store" });
        if (r.ok && alive) {
          const d = await r.json();
          const sv = normVer(d?.server || d?.version || "");
          const av = normVer(d?.admin || clientVer);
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
  }, [clientVer]);

  const isMismatch = Boolean(
    (serverVer && clientVer && serverVer !== clientVer) ||
    (serverVer && adminVer && serverVer !== adminVer)
  );
  const hasGitUpdate = behindCount > 0;
  const isAlert = isMismatch || hasGitUpdate;

  if (!isAlert) return null;

  const badgeText = isMismatch
    ? `server v${serverVer} · client v${clientVer} · MISMATCH`
    : `v${serverVer || clientVer} · ДОСТУПНО ОБНОВЛЕНИЕ (+${behindCount})`;

  return (
    <button
      type="button"
      onClick={onOpenSystem}
      title={
        isMismatch
          ? "Версии сервера и интерфейса не совпадают — обновите страницу или перезапустите сервер"
          : `На GitHub доступно обновлений: ${behindCount}. Нажмите, чтобы перейти в Сервер и БД`
      }
      className="fixed bottom-3 right-4 z-50 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-mono text-xs font-bold shadow-lg border transition-all bg-rose-900/95 border-rose-400 text-white animate-pulse cursor-pointer"
    >
      <span className="size-2 rounded-full bg-amber-400" />
      <span>{badgeText}</span>
    </button>
  );
};
