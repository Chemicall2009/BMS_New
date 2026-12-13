import React, { useState } from "react";
import { motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MaterialIcon = ({ name, className, onClick }: { name: string; className?: string; onClick?: () => void }) => (
  <span className={cn("material-symbols-outlined select-none", className)} onClick={onClick}>{name}</span>
);

interface CameraBindingModalProps {
  laneId: number;
  initialConfig?: {
    url?: string;
    username?: string;
    password?: string;
    auth_type?: string;
    verify_ssl?: boolean;
    ignore_pin_calibration?: boolean;
  };
  onClose: () => void;
  onBound: (url: string) => void;
}


// ═══════════════════════════════════════════════════════════════════════
// v5.8.0: Camera presets — автоподстановка URL по бренду + ONVIF
// ═══════════════════════════════════════════════════════════════════════
function CameraVendorPresets({
  onChange,
  ip,
  user,
  pass,
  onAuthChange,
}: {
  onChange: (url: string) => void;
  ip: string;
  user: string;
  pass: string;
  onAuthChange: (auth: string) => void;
}) {
  const [presets, setPresets] = React.useState<any>(null);
  const [selectedVendor, setSelectedVendor] = React.useState<string>("");
  const [selectedUrlIdx, setSelectedUrlIdx] = React.useState<number>(0);
  const [onvifBusy, setOnvifBusy] = React.useState(false);
  const [onvifResults, setOnvifResults] = React.useState<any[]>([]);

  React.useEffect(() => {
    fetch("/api/camera/presets").then(r => r.json()).then(setPresets).catch(() => setPresets(null));
  }, []);

  const vendors = presets?.vendors || {};
  const vendor = selectedVendor ? vendors[selectedVendor] : null;
  const urls: string[] = vendor?.snapshot_urls || [];
  const buildUrl = (tpl: string) =>
    tpl
      .replace(/\{ip\}/g, ip || "<IP>")
      .replace(/\{user\}/g, user || "<USER>")
      .replace(/\{pass\}/g, pass || "<PASS>");

  const applyVendor = (vendorId: string) => {
    setSelectedVendor(vendorId);
    setSelectedUrlIdx(0);
    const v = vendors[vendorId];
    if (!v) return;
    if (v.snapshot_urls?.length) onChange(buildUrl(v.snapshot_urls[0]));
    if (v.auth_types?.length) onAuthChange(v.auth_types[0]);
  };

  const applyUrlIdx = (idx: number) => {
    setSelectedUrlIdx(idx);
    if (urls[idx]) onChange(buildUrl(urls[idx]));
  };

  const runOnvifDiscover = async () => {
    setOnvifBusy(true); setOnvifResults([]);
    try {
      const r = await fetch("/api/camera/onvif-discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeout: 3 }),
      });
      const j = await r.json();
      setOnvifResults(j.found || []);
    } catch (e) { console.error(e); }
    finally { setOnvifBusy(false); }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-black uppercase text-slate-500 w-24 shrink-0">Производитель</span>
        <select value={selectedVendor} onChange={e => applyVendor(e.target.value)}
                className="flex-1 px-2 py-1 text-xs border rounded bg-white">
          <option value="">— выберите бренд —</option>
          {Object.entries(vendors).map(([id, v]: any) => (
            <option key={id} value={id}>{v.name}</option>
          ))}
        </select>
      </div>
      {vendor?.hint && (
        <div className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1">
          ℹ️ {vendor.hint}
        </div>
      )}
      {urls.length > 1 && (
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase text-slate-500 w-24 shrink-0">Вариант URL</span>
          <select value={selectedUrlIdx} onChange={e => applyUrlIdx(Number(e.target.value))}
                  className="flex-1 px-2 py-1 text-xs border rounded bg-white font-mono">
            {urls.map((u, i) => <option key={i} value={i}>{buildUrl(u)}</option>)}
          </select>
        </div>
      )}
      <div className="flex items-center gap-2 pt-1">
        <button type="button" onClick={runOnvifDiscover} disabled={onvifBusy}
                className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold disabled:opacity-40">
          {onvifBusy ? "Поиск..." : "🔍 Найти ONVIF"}
        </button>
        {onvifResults.length > 0 && <span className="text-[10px] text-slate-500">найдено: {onvifResults.length}</span>}
      </div>
      {onvifResults.length > 0 && (
        <div className="text-[10px] font-mono bg-white border rounded p-1 space-y-0.5 max-h-24 overflow-y-auto">
          {onvifResults.map((r, i) => (
            <div key={i} className="flex justify-between gap-2 cursor-pointer hover:bg-blue-50 px-1"
                 onClick={() => onChange(`http://${r.ip}/`)}>
              <span>{r.ip}</span>
              <span className="text-slate-400 truncate">{r.xaddr}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


export const CameraBindingModal: React.FC<CameraBindingModalProps> = ({
  laneId,
  initialConfig,
  onClose,
  onBound,
}) => {
  const defaultAxisUrl = `http://192.168.2.${150 + laneId}/axis-cgi/jpg/image.cgi`;
  const [url, setUrl] = useState<string>(initialConfig?.url || defaultAxisUrl);
  const [username, setUsername] = useState<string>(initialConfig?.username || "root");
  const [password, setPassword] = useState<string>("");
  const [authType, setAuthType] = useState<string>(initialConfig?.auth_type || "auto");

  const _ipFromUrl = (() => {
    try { const m = url.match(/\/\/([^\/:]+)/); return m ? m[1] : ""; }
    catch { return ""; }
  })();
  const [verifySsl, setVerifySsl] = useState<boolean>(Boolean(initialConfig?.verify_ssl));
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [extraLanes, setExtraLanes] = useState<number[]>([]);
  const [ignorePinCalibration, setIgnorePinCalibration] = useState<boolean>(Boolean(initialConfig?.ignore_pin_calibration));

  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [testPreview, setTestPreview] = useState<string | null>(null);
  const [testStatus, setTestStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleTestConnection = () => {
    setIsTesting(true);
    setTestStatus({ ok: true, msg: "Проверка подключения и авторизации..." });
    setTestPreview(null);

    fetch(`/api/camera/${laneId}/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url,
        username,
        password: password || undefined,
        auth_type: authType,
        verify_ssl: verifySsl,
        ignore_pin_calibration: ignorePinCalibration
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.ok || data.success) {
          setTestPreview(data.annotated_image || null);
          const authUsed = data.auth_used ? ` (auth: ${data.auth_used})` : "";
          setTestStatus({ ok: true, msg: `Подключение успешно${authUsed}, распознано кеглей: ${data.standing_pins?.length ?? 10}` });
        } else {
          let errText = data.error || "Ошибка подключения";
          if (data.status === 401) {
            errText = "Неверный логин или пароль (HTTP 401)";
          } else if (data.status === 403) {
            errText = "Доступ запрещен (проверьте права пользователя камеры)";
          }
          setTestStatus({ ok: false, msg: errText });
        }
      })
      .catch((err) => {
        setTestStatus({ ok: false, msg: `Ошибка сети: ${err.message || "Таймаут"}` });
      })
      .finally(() => {
        setIsTesting(false);
      });
  };

  const handleSaveBinding = () => {
    setIsSaving(true);
    fetch("/api/camera/bind", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        laneId,
        laneIds: [laneId, ...extraLanes],
        url,
        username,
        password: password || undefined,
        auth_type: authType,
        verify_ssl: verifySsl
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          onBound(url);
          onClose();
        } else {
          setTestStatus({ ok: false, msg: "Ошибка при сохранении настроек камеры" });
        }
      })
      .catch(() => {
        setTestStatus({ ok: false, msg: "Ошибка сети" });
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/95"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <MaterialIcon name="videocam" className="text-xl" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 uppercase">
                Настройка камеры — Дорожка {laneId}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                AXIS P3304 / VAPIX HTTP Snapshot & Authentication
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="size-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center"
          >
            <MaterialIcon name="close" className="text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Lane (Readonly) */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Дорожка</label>
              <input
                type="text"
                readOnly
                value={`Дорожка ${laneId}`}
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 cursor-not-allowed"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Тип аутентификации</label>
              <select
                value={authType ?? "auto"}
                onChange={(e) => setAuthType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="auto">Auto (Рекомендуется)</option>
                <option value="digest">Digest Auth</option>
                <option value="basic">Basic Auth</option>
                <option value="none">Без пароля (None)</option>              </select>
            </div>
          </div>

          {/* v5.8.0: Camera presets */}
          <CameraVendorPresets
            onChange={setUrl}
            ip={_ipFromUrl}
            user={username}
            pass={password}
            onAuthChange={setAuthType}
          />

          {/* URL Input */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
              URL снимка камеры (Snapshot URL)
            </label>
            <input
              type="text"
              value={url ?? ""}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="http://192.168.2.133/axis-cgi/jpg/image.cgi"
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-all"
            />
          </div>

          {/* Username & Password */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Логин</label>
              <input
                type="text"
                value={username ?? ""}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="root"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Пароль</label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password ?? ""}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={initialConfig?.password === "********" ? "•••••••• (сохранен)" : "Введите пароль"}
                  className="w-full px-3 py-2 pr-9 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 text-slate-400 hover:text-slate-600"
                >
                  <MaterialIcon name={showPassword ? "visibility_off" : "visibility"} className="text-base" />
                </button>
              </div>
            </div>
          </div>

          {/* Verify SSL Checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="verifySsl"
              checked={verifySsl}
              onChange={(e) => setVerifySsl(e.target.checked)}
              className="size-4 rounded accent-blue-600 cursor-pointer"
            />
            <label htmlFor="verifySsl" className="text-xs font-medium text-slate-700 cursor-pointer select-none">
              Проверять SSL-сертификат (для HTTPS камер)
            </label>
          </div>

          {/* Quick Preset Buttons */}
          <div className="space-y-1 pt-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Шаблоны IP</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setUrl(`http://192.168.2.${150 + laneId}/axis-cgi/jpg/image.cgi`)}
                className="px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 rounded-lg text-[10px] font-bold transition-colors"
              >
                AXIS P3304 (.15{laneId})
              </button>
              <button
                type="button"
                onClick={() => setUrl(`http://192.168.2.133/axis-cgi/jpg/image.cgi`)}
                className="px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 rounded-lg text-[10px] font-bold transition-colors"
              >
                AXIS 133 (.133)
              </button>
            </div>
          </div>

          {/* Test Status & Preview */}
          {testStatus && (
            <div
              className={cn(
                "p-3 rounded-xl border text-xs font-bold flex items-center gap-2",
                testStatus.ok
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              )}
            >
              <MaterialIcon
                name={testStatus.ok ? "check_circle" : "error"}
                className={cn("text-base shrink-0", testStatus.ok ? "text-emerald-600" : "text-rose-600")}
              />
              <span className="truncate">{testStatus.msg}</span>
            </div>
          )}

          {testPreview && (
            <div className="aspect-video w-full bg-slate-900 rounded-xl overflow-hidden border border-slate-200 relative">
              <img src={testPreview} alt="Camera test frame" className="w-full h-full object-cover" />
              <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/60 text-white text-[9px] font-bold uppercase tracking-wider backdrop-blur-md">
                Тестовый кадр (Live)
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-3 border-t border-slate-100 bg-white">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Также привязать к дорожкам</p>
          <div className="flex flex-wrap gap-2">
            {[1,2,3,4].filter(n => n !== laneId).map(n => (
              <button key={n} type="button"
                onClick={() => setExtraLanes(prev => prev.includes(n) ? prev.filter(x => x !== n) : [...prev, n])}
                className={cn("px-3 py-1.5 rounded-lg text-xs font-bold border transition-all",
                  extraLanes.includes(n) ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-500 border-slate-200")}>
                Дорожка {n}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 mt-2">У каждой дорожки своя карта калибровки кегль и грабель — можно привязать одну камеру к двум дорожкам.</p>
          <label className="flex items-center gap-2 mt-2 cursor-pointer">
            <input type="checkbox" checked={ignorePinCalibration} onChange={(e) => setIgnorePinCalibration(e.target.checked)} className="size-4 accent-blue-600" />
            <span className="text-[10px] font-bold text-slate-600">Игнорировать калибровку кегль для этой дорожки</span>
          </label>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={isTesting}
            className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            <MaterialIcon name={isTesting ? "sync" : "verified"} className={cn("text-base", isTesting && "animate-spin")} />
            {isTesting ? "Проверка..." : "Проверить подключение"}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={handleSaveBinding}
              disabled={isSaving}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-blue-600/20 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              <MaterialIcon name={isSaving ? "sync" : "check"} className={cn("text-base", isSaving && "animate-spin")} />
              {isSaving ? "Сохранение..." : "Сохранить"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
