import { useEffect, useRef, useState } from "react";

const SYNC_TTL_MS = 60 * 60 * 1000;          // повтор авто-синка не чаще раза в час
const AUTO_SYNC_THRESHOLD_S = 3;             // порог: >3 сек — синкаем
const MAX_SANE_DIFF_S = 24 * 60 * 60;        // >24ч — подозрительно, НЕ синкаем
const DRIFT_THRESHOLD_MIN = 10;             // badge виден только при |drift| > 10 мин
const STORAGE_KEY = "bowsys.clock.lastSync";

type ClockInfo = {
  epoch: number;
  iso: string;
  utc_iso: string;
  tz: string;
  ntp_synced: boolean;
  can_set_time: boolean;
  ok?: boolean;
  error?: string;
  results?: Array<{ op: string; ok: boolean; detail: string }>;
};

function getClientTz(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

async function fetchClock(): Promise<ClockInfo | null> {
  try {
    const r = await fetch("/api/system/clock", { cache: "no-store" });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

async function pushClock(setTz = false) {
  try {
    const r = await fetch("/api/system/clock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        epoch: Date.now() / 1000,
        tz: getClientTz(),
        set_time: true,
        set_tz: setTz,
        disable_ntp: true,
      }),
    });
    return await r.json();
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

export function TimeSyncBadge() {
  const [clock, setClock] = useState<ClockInfo | null>(null);
  const [localEpoch, setLocalEpoch] = useState<number>(Date.now() / 1000);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [syncTz, setSyncTz] = useState<boolean>(false);
  const autoRan = useRef(false);

  // Периодический опрос
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      const c = await fetchClock();
      if (!alive) return;
      if (c) setClock(c);
      setLocalEpoch(Date.now() / 1000);
    };
    tick();
    const t = setInterval(tick, 15000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  // Авто-синк — один раз за сессию, не чаще раза в час, не при огромной разнице
  useEffect(() => {
    if (autoRan.current || !clock) return;
    autoRan.current = true;

    const last = Number(localStorage.getItem(STORAGE_KEY) || 0);
    if (Date.now() - last < SYNC_TTL_MS) return;

    const diff = Math.abs(localEpoch - clock.epoch);
    if (diff < AUTO_SYNC_THRESHOLD_S) {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
      return;
    }
    if (diff > MAX_SANE_DIFF_S) {
      setMsg(`Δ${Math.round(diff / 3600)}ч — не синкаю, проверь вручную`);
      setTimeout(() => setMsg(""), 8000);
      return;
    }
    if (!clock.can_set_time) {
      setMsg("нет прав (см. setup-time-sudoers.sh)");
      setTimeout(() => setMsg(""), 8000);
      return;
    }

    (async () => {
      setBusy(true);
      const r = await pushClock(syncTz);
      if (r?.ok) {
        localStorage.setItem(STORAGE_KEY, String(Date.now()));
        setMsg(`✓ Синхр. Δ${diff.toFixed(1)}с`);
        setTimeout(() => setMsg(""), 4000);
      } else {
        setMsg(`✗ ${r?.error || r?.results?.[0]?.detail || "ошибка"}`);
        setTimeout(() => setMsg(""), 8000);
      }
      setBusy(false);
      const c = await fetchClock();
      if (c) setClock(c);
    })();
  }, [clock, localEpoch, syncTz]);

  const syncNow = async () => {
    setBusy(true);
    setMsg("");
    const r = await pushClock(syncTz);
    const c = await fetchClock();
    if (c) setClock(c);
    if (r?.ok) {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
      setMsg("✓ Синхронизировано");
    } else {
      setMsg("✗ " + (r?.error || r?.results?.[0]?.detail || "ошибка"));
    }
    setBusy(false);
    setTimeout(() => setMsg(""), 5000);
  };

  if (!clock) return null;

  const diff = localEpoch - clock.epoch;
  const absDiff = Math.abs(diff);

  // Показывать badge только если расхождение с сервером > 10 минут.
  // Автосинк и кнопка «Синхр.» работают в фоне — при успехе badge исчезнет.
  if (absDiff <= DRIFT_THRESHOLD_MIN * 60) return null;
  const tone =
    absDiff < 3 ? { border: "border-emerald-300", text: "text-emerald-700", bg: "bg-emerald-50" }
    : absDiff < 60 ? { border: "border-amber-300", text: "text-amber-700", bg: "bg-amber-50" }
    : { border: "border-rose-300", text: "text-rose-700", bg: "bg-rose-50" };

  const timeStr = clock.iso.replace("T", " ");

  return (
    <div className={`fixed bottom-4 left-4 z-[300] rounded-xl shadow-lg bg-white border px-3 py-2 text-xs font-bold flex items-center gap-2 ${tone.border} ${tone.bg}`}>
      <span className="text-base">🕐</span>
      <span className="font-mono text-slate-700">{timeStr}</span>
      <span className={`${tone.text} text-[10px] uppercase`}>{clock.tz}</span>
      <span className={`${tone.text}`}>
        {absDiff < 1 ? "✓" : `Δ${diff > 0 ? "+" : ""}${absDiff.toFixed(1)}с`}
      </span>
      {clock.ntp_synced && (
        <span className="text-emerald-600 text-[9px] px-1 rounded bg-emerald-100">NTP</span>
      )}
      <label className="flex items-center gap-1 text-[10px] text-slate-500 cursor-pointer">
        <input
          type="checkbox"
          checked={syncTz}
          onChange={(e) => setSyncTz(e.target.checked)}
          className="size-3"
        />
        TZ
      </label>
      <button
        onClick={syncNow}
        disabled={busy || !clock.can_set_time}
        title={clock.can_set_time ? "Синхронизировать с клиентом" : "Нет прав (sudoers не настроен)"}
        className="px-2 py-1 rounded bg-blue-600 text-white text-[10px] font-black uppercase disabled:opacity-40"
      >
        {busy ? "..." : "Синхр."}
      </button>
      {msg && <span className="text-slate-500 text-[10px] max-w-[180px] truncate">{msg}</span>}
    </div>
  );
}
