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
  };
  onClose: () => void;
  onBound: (url: string) => void;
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
  const [verifySsl, setVerifySsl] = useState<boolean>(Boolean(initialConfig?.verify_ssl));
  const [showPassword, setShowPassword] = useState<boolean>(false);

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
        verify_ssl: verifySsl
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
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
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
              </select>
            </div>
          </div>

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
