import React, { useState, useEffect } from 'react';
import { RefreshCw, Trash2, Power, Info } from 'lucide-react';

export interface TvBoxKioskProps {
  boxId: string | number;
  ip?: string;
  isOnline?: boolean;
  initialVersion?: string | null;
  initialAutostart?: boolean;
  apiPrefix?: string;
}

export const TvBoxKioskControls: React.FC<TvBoxKioskProps> = ({
  boxId,
  ip,
  isOnline = true,
  initialVersion = null,
  initialAutostart = true,
  apiPrefix = '/api/tv-boxes',
}) => {
  const [version, setVersion] = useState<string | null>(initialVersion);
  const [autostart, setAutostart] = useState<boolean>(initialAutostart);
  const [loadingInfo, setLoadingInfo] = useState<boolean>(false);
  const [clearingCache, setClearingCache] = useState<boolean>(false);
  const [togglingAutostart, setTogglingAutostart] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const fetchKioskInfo = async () => {
    setLoadingInfo(true);
    try {
      const query = ip ? `?ip=${encodeURIComponent(ip)}` : '';
      const res = await fetch(`${apiPrefix}/${boxId}/kiosk-info${query}`);
      if (res.ok) {
        const data = await res.json();
        if (data.version !== undefined) setVersion(data.version);
        if (data.autostart !== undefined) setAutostart(Boolean(data.autostart));
      }
    } catch {
      // Игнорируем сетевую ошибку опроса
    } finally {
      setLoadingInfo(false);
    }
  };

  useEffect(() => {
    fetchKioskInfo();
  }, [boxId, ip]);

  const showTempMessage = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleClearCache = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setClearingCache(true);
    try {
      const res = await fetch(`${apiPrefix}/${boxId}/clear-cache`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip }),
      });
      if (!res.ok) throw new Error('Ошибка очистки кэша');
      showTempMessage('Кэш очищен');
    } catch {
      showTempMessage('Ошибка очистки');
    } finally {
      setClearingCache(false);
    }
  };

  const handleToggleAutostart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setTogglingAutostart(true);
    const nextState = !autostart;
    try {
      const res = await fetch(`${apiPrefix}/${boxId}/autostart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: nextState, ip }),
      });
      if (!res.ok) throw new Error('Ошибка автозапуска');
      setAutostart(nextState);
      showTempMessage(nextState ? 'Автозапуск вкл.' : 'Автозапуск выкл.');
    } catch {
      showTempMessage('Ошибка настройки');
    } finally {
      setTogglingAutostart(false);
    }
  };

  return (
    <div
      className="mt-3 pt-2.5 border-t border-slate-700/60 flex flex-col gap-2 text-xs"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Версия приложения Киоск */}
      <div className="flex items-center justify-between">
        <span className="text-slate-400 flex items-center gap-1">
          <Info className="w-3.5 h-3.5 text-sky-400" />
          Версия киоска:
        </span>
        <div className="flex items-center gap-1.5">
          <span className="font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-800/90 text-emerald-400 border border-slate-700">
            {version ? (version.startsWith('v') ? version : `v${version}`) : 'неизвестно'}
          </span>
          <button
            type="button"
            onClick={fetchKioskInfo}
            disabled={loadingInfo}
            title="Обновить версию"
            className="p-1 rounded hover:bg-slate-700/70 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <RefreshCw className={`w-3 h-3 ${loadingInfo ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Настройка автозапуска */}
      <div className="flex items-center justify-between">
        <span className="text-slate-400 flex items-center gap-1">
          <Power className="w-3.5 h-3.5 text-indigo-400" />
          Автозапуск киоска:
        </span>
        <button
          type="button"
          disabled={!isOnline || togglingAutostart}
          onClick={handleToggleAutostart}
          title={autostart ? 'Выключить автозапуск' : 'Включить автозапуск'}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-50 ${
            autostart ? 'bg-emerald-500' : 'bg-slate-600'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
              autostart ? 'translate-x-4' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Кнопка очистки кэша */}
      <div className="flex items-center gap-2 mt-0.5">
        <button
          type="button"
          disabled={!isOnline || clearingCache}
          onClick={handleClearCache}
          className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/60 transition-colors disabled:opacity-50"
        >
          {clearingCache ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
          ) : (
            <Trash2 className="w-3.5 h-3.5 text-amber-400" />
          )}
          <span>{clearingCache ? 'Очистка...' : 'Очистить кэш'}</span>
        </button>
      </div>

      {statusMsg && (
        <div className="text-[11px] text-center text-emerald-400 font-medium">
          {statusMsg}
        </div>
      )}
    </div>
  );
};
