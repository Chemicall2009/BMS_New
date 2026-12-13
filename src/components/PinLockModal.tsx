import React, { useState } from "react";
import { AuthState, loginWithPin } from "../utils/authClient";

export function PinLockModal({
  authState,
  clubName,
  forced,
  onClose,
}: {
  authState: AuthState;
  clubName: string;
  forced: boolean;
  onClose?: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string>("");
  const [pin, setPin] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);

  const appendDigit = (d: string) => {
    if (busy || pin.length >= 8) return;
    setError("");
    const next = pin + d;
    setPin(next);
    if (next.length === 4 && !selectedId) {
      // Пробуем быстрый вход по 4-значному PIN
      submitPin(next, "");
    }
  };

  const submitPin = async (pinCode = pin, empId = selectedId) => {
    if (!pinCode || busy) return;
    setBusy(true);
    setError("");
    const res = await loginWithPin(pinCode, empId || undefined);
    setBusy(false);
    if (res.ok) {
      setPin("");
      onClose?.();
    } else {
      setError(res.error || "Неверный PIN-код");
      setPin("");
    }
  };

  return (
    <div className="fixed inset-0 z-[500] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-blue-400">Контроль доступа BoWSys</div>
            <h2 className="text-lg font-black tracking-tight mt-0.5">{clubName || "Боулинг Центр"}</h2>
          </div>
          {!forced && onClose && (
            <button
              onClick={onClose}
              className="size-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-sm font-bold"
              title="Закрыть"
            >
              ✕
            </button>
          )}
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
              Сотрудник (необязательно при уникальном PIN)
            </label>
            <select
              value={selectedId}
              onChange={(e) => { setSelectedId(e.target.value); setError(""); }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-slate-50 text-slate-900"
            >
              <option value="">— Быстрый вход по личному PIN —</option>
              {authState.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.roleName})
                </option>
              ))}
            </select>
          </div>

          <div className="bg-slate-100 rounded-2xl p-3.5 text-center border border-slate-200">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Введите PIN-код</div>
            <div className="h-8 flex items-center justify-center gap-2.5">
              {pin.length === 0 ? (
                <span className="text-xs font-bold text-slate-400">••••</span>
              ) : (
                Array.from({ length: pin.length }).map((_, idx) => (
                  <span key={idx} className="size-3.5 rounded-full bg-blue-600 shadow-sm" />
                ))
              )}
            </div>
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold text-center">
              {error}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
              <button
                key={d}
                type="button"
                disabled={busy}
                onClick={() => appendDigit(d)}
                className="h-14 rounded-2xl bg-slate-50 hover:bg-blue-50 active:bg-blue-100 border border-slate-200 text-xl font-black text-slate-900 transition-all"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              disabled={busy}
              onClick={() => { setPin(""); setError(""); }}
              className="h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 text-xs font-black uppercase text-slate-600"
            >
              Сброс
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => appendDigit("0")}
              className="h-14 rounded-2xl bg-slate-50 hover:bg-blue-50 active:bg-blue-100 border border-slate-200 text-xl font-black text-slate-900 transition-all"
            >
              0
            </button>
            <button
              type="button"
              disabled={busy || !pin}
              onClick={() => submitPin()}
              className="h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-black uppercase tracking-wider shadow-sm"
            >
              {busy ? "..." : "Войти"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
