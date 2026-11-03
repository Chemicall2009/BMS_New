import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { Lane, Tariff, SystemSettings, Stats } from "../../types";
import { SystemPanel } from "./SystemPanel";
import { TVMessages } from "./TVMessages";
import { LaneEmojiButton } from "./LaneEmojiButton";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MaterialIcon = ({ name, className, onClick }: { name: string; className?: string; onClick?: () => void }) => (
  <span className={cn("material-symbols-outlined", className)} onClick={onClick}>{name}</span>
);

function getPlayerTotalScore(p: any): number {
  if (!p) return 0;
  if (typeof p.totalScore === "number" && !isNaN(p.totalScore)) {
    return p.totalScore;
  }
  if (!p.frames || !Array.isArray(p.frames)) return 0;
  let sum = 0;
  for (const f of p.frames) {
    if (Array.isArray(f)) {
      for (const v of f) {
        if (typeof v === "number" && !isNaN(v)) sum += v;
      }
    } else if (typeof f === "number" && !isNaN(f)) {
      sum += f;
    } else if (f && typeof f === "object") {
      if (typeof f.score === "number" && !isNaN(f.score)) {
        sum += f.score;
      } else if (Array.isArray(f.rolls)) {
        for (const v of f.rolls) {
          if (typeof v === "number" && !isNaN(v)) sum += v;
        }
      }
    }
  }
  return isNaN(sum) ? 0 : sum;
}

export const AdminPanel = ({ 
  lanes, 
  onStartGame, 
  onSimulateThrow,
  onAddTime,
  onStopGame,
  onPauseGame,
  onResumeGame,
  onSetPaid,
  onUpdateGameSettings,
  onAddPlayer,
  onRemovePlayer,
  onEditScore,
  onReopenGame,
  onOpenShift,
  onCloseShift,
  tariffs,
  onUpdateTariffs,
  settings,
  onUpdateSettings,
  stats,
  onTransferGame,
  onLinkLanes,
  onRenamePlayer
}: { 
  lanes: Record<number, Lane>, 
  onStartGame: (laneId: number, players: string[], duration: number, tariffId: string, paymentType: "prepaid" | "postpaid") => void,
  onSimulateThrow: (laneId: number) => void,
  onAddTime: (laneId: number, minutes: number) => void,
  onStopGame: (laneId: number) => void,
  onPauseGame: (laneId: number) => void,
  onResumeGame: (laneId: number) => void,
  onSetPaid: (laneId: number, isPaid: boolean) => void,
  onUpdateGameSettings: (laneId: number, duration?: number, tariffId?: string) => void,
  onAddPlayer: (laneId: number, playerName: string) => void,
  onRemovePlayer: (laneId: number, playerIndex: number) => void,
  onEditScore: (laneId: number, playerIndex: number, frameIndex: number, rollIndex: number, value: number) => void,
  onReopenGame: (laneId: number) => void,
  onOpenShift: () => void,
  onCloseShift: () => void,
  tariffs: Tariff[],
  onUpdateTariffs: (tariffs: Tariff[]) => void,
  settings: SystemSettings,
  onUpdateSettings: (settings: SystemSettings) => void,
  stats: Stats,
  onTransferGame?: (laneId: number, targetLaneId: number) => void,
  onLinkLanes?: (laneId: number, targetLaneId: number) => void,
  onRenamePlayer?: (laneId: number, playerIndex: number, newName: string) => void
}) => {
  const [adminSubTab, setAdminSubTab] = useState<"lanes" | "dashboard" | "stats" | "prices" | "settings" | "messages" | "system" | "tv-messages">("lanes");
  const [messages, setMessages] = useState<any[]>([]);
  const [msgText, setMsgText] = useState("");
  const [msgSeverity, setMsgSeverity] = useState<"info" | "warning" | "critical">("info");
  const [msgLanes, setMsgLanes] = useState<string | string[]>("all");
  const [msgTtl, setMsgTtl] = useState<number>(60);
  const [laneCheckboxes, setLaneCheckboxes] = useState<Record<string, boolean>>({ "1": true, "2": true, "3": true, "4": true });

  const fetchMessages = async () => {
    try {
      const res = await fetch("/api/messages");
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (e) {}
  };

  React.useEffect(() => {
    if (adminSubTab === "messages") {
      fetchMessages();
    }
  }, [adminSubTab]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    let lanesTarget: string | string[] = "all";
    if (msgLanes !== "all") {
      lanesTarget = Object.keys(laneCheckboxes).filter(k => laneCheckboxes[k]);
      if (lanesTarget.length === Object.keys(laneCheckboxes).length) {
        lanesTarget = "all";
      }
    }

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: msgText,
          lanes: lanesTarget,
          severity: msgSeverity,
          ttl_minutes: msgTtl
        })
      });
      if (res.ok) {
        setMsgText("");
        fetchMessages();
      }
    } catch (err) {}
  };

  const handleDeleteMessage = async (id: number) => {
    try {
      const res = await fetch(`/api/messages/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchMessages();
      }
    } catch (err) {}
  };
  const [showStartModal, setShowStartModal] = useState<number | null>(null);
  const [newPlayers, setNewPlayers] = useState<string[]>(["Игрок 1"]);
  const [duration, setDuration] = useState<number>(60);
  const [selectedTariff, setSelectedTariff] = useState<string>(tariffs[0]?.id || "");
  const [paymentType, setPaymentType] = useState<"prepaid" | "postpaid">("prepaid");
  const [filter, setFilter] = useState<"all" | "active" | "available">("all");
  const [editingLaneId, setEditingLaneId] = useState<number | null>(null);
  const [addPlayerName, setAddPlayerName] = useState("");
  const [editingPlayerIndex, setEditingPlayerIndex] = useState<number | null>(null);
  const [editingPlayerName, setEditingPlayerName] = useState("");
  const [showTransferModal, setShowTransferModal] = useState<number | null>(null);
  const [showLinkModal, setShowLinkModal] = useState<number | null>(null);
  const [editingTariff, setEditingTariff] = useState<Tariff | null>(null);
  const [showTariffModal, setShowTariffModal] = useState<boolean>(false);
  const [tariffName, setTariffName] = useState<string>("");
  const [tariffPrice, setTariffPrice] = useState<number>(800);

  const selectedLane = editingLaneId ? (lanes[editingLaneId] || lanes[String(editingLaneId)] || Object.values(lanes || {}).find((l: any) => l.id === editingLaneId)) : null;

  const filteredLanes = Object.values(lanes).filter(lane => {
    if (filter === "active") return lane.status === "busy";
    if (filter === "available") return lane.status === "free";
    return true;
  });

  // Dashboard View
  const renderDashboardView = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Выручка смены</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-bold text-slate-900">{(Number(stats.currentShift?.revenue) || 0).toLocaleString()} {settings.currency}</p>
            <span className={cn(
              "text-xs font-medium flex items-center gap-1",
              (Number(stats.currentShift?.revenue) || 0) >= (Number(stats.currentShift?.previousShiftRevenue) || 0) ? "text-emerald-600" : "text-rose-600"
            )}>
              <MaterialIcon name={(Number(stats.currentShift?.revenue) || 0) >= (Number(stats.currentShift?.previousShiftRevenue) || 0) ? "trending_up" : "trending_down"} className="text-sm" /> 
              {(Number(stats.currentShift?.previousShiftRevenue) || 0) > 0 
                ? `${Math.abs((((Number(stats.currentShift?.revenue) || 0) - (Number(stats.currentShift?.previousShiftRevenue) || 0)) / (Number(stats.currentShift?.previousShiftRevenue) || 1)) * 100).toFixed(0)}%`
                : "0%"}
            </span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Игр сегодня</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-bold text-slate-900">{Number(stats.gamesToday) || 0}</p>
            <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
              <MaterialIcon name="trending_up" className="text-sm" /> +4
            </span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Активные дорожки</p>
          <p className="text-2xl font-bold text-blue-600">{Number(stats.activeLanes) || 0} / {Object.keys(lanes).length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Загрузка зала</p>
          <div className="flex flex-col gap-2">
            <p className="text-2xl font-bold text-slate-900">{Number(stats.centerLoad) || 0}%</p>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full" style={{ width: `${Math.min(100, Math.max(0, Number(stats.centerLoad) || 0))}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-base font-bold mb-6">Выручка по часам</h3>
          <div className="h-64" style={{ minHeight: 256 }}>
            <ResponsiveContainer width="100%" height={256} minWidth={200} minHeight={200}>
              <AreaChart data={stats.hourlyRevenue}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#64748b'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold">Последние события</h3>
              <MaterialIcon name="history" className="text-slate-400" />
            </div>
            <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
              {stats.activityLogs.map(log => (
                <div key={log.id} className="flex gap-3 items-start">
                  <div className={cn(
                    "size-2 rounded-full mt-1.5 shrink-0",
                    log.type === "game_start" && "bg-blue-500",
                    log.type === "game_stop" && "bg-slate-500",
                    log.type === "payment" && "bg-emerald-500",
                    log.type === "error" && "bg-rose-500",
                    log.type === "shift_open" && "bg-amber-500",
                    log.type === "shift_close" && "bg-indigo-500"
                  )} />
                  <div>
                    <p className="text-xs font-medium text-slate-900 leading-tight">{log.message}</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold">MQTT Статус</h3>
              <div className={cn(
                "size-2 rounded-full animate-pulse",
                stats.mqttStatus === "connected" ? "bg-emerald-500" : "bg-rose-500"
              )} />
            </div>
            <div className="flex items-center gap-4">
              <div className={cn(
                "size-12 rounded-xl flex items-center justify-center",
                stats.mqttStatus === "connected" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
              )}>
                <MaterialIcon name="sensors" className="text-2xl" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {stats.mqttStatus === "connected" ? "Подключено" : "Отключено"}
                </p>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Heartbeat: 1.2s</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Messages View
  const renderMessagesView = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-6 space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-black uppercase text-slate-900">Управление объявлениями (Бегущая строка / TV)</h3>
        <p className="text-xs text-slate-500 font-medium">Отправка экстренных или информационных сообщений на ТВ-табло дорожек</p>
      </div>

      <form onSubmit={handleSendMessage} className="space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-200">
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Текст сообщения</label>
            <span className={cn("text-xs font-mono", msgText.length > 200 ? "text-rose-600 font-bold" : "text-slate-400")}>{msgText.length} / 200</span>
          </div>
          <textarea
            value={msgText}
            onChange={(e) => setMsgText(e.target.value.slice(0, 200))}
            placeholder="Введите текст объявления для бегущей строки на табло..."
            rows={3}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-blue-500 shadow-sm"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Важность</label>
            <select 
              value={msgSeverity} 
              onChange={(e: any) => setMsgSeverity(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
            >
              <option value="info">Инфо (Синий)</option>
              <option value="warning">Предупреждение (Желтый)</option>
              <option value="critical">Критическое (Красный)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Время показа (TTL)</label>
            <select 
              value={msgTtl} 
              onChange={(e) => setMsgTtl(parseInt(e.target.value))}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
            >
              <option value={15}>15 минут</option>
              <option value={60}>1 час</option>
              <option value={240}>4 часа</option>
              <option value={0}>До удаления</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Целевые дорожки</label>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setMsgLanes(msgLanes === "all" ? ["1"] : "all")}
                className={cn("px-3 py-1.5 rounded-lg text-xs font-bold", msgLanes === "all" ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-600")}
              >
                Все
              </button>
              <span className="text-xs text-slate-500">{msgLanes === "all" ? "Все дорожки" : "Выборочно"}</span>
            </div>
          </div>
        </div>

        {msgLanes !== "all" && (
          <div className="flex items-center gap-3 pt-2">
            {[1, 2, 3, 4].map(l => (
              <label key={l} className="flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={laneCheckboxes[String(l)] || false}
                  onChange={(e) => setLaneCheckboxes({ ...laneCheckboxes, [String(l)]: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Дорожка {l}
              </label>
            ))}
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-blue-600/20 transition-all active:scale-95 flex items-center gap-2"
          >
            <MaterialIcon name="send" className="text-sm" /> Отправить объявление
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Активные объявления ({(messages || []).length})</h4>
        {messages.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs font-medium bg-slate-50 rounded-xl border border-dashed border-slate-200">
            Нет активных объявлений
          </div>
        ) : (
          <div className="space-y-2">
            {messages.map(m => (
              <div key={m.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-start gap-3">
                  <span className={cn(
                    "px-2 py-0.5 rounded text-[10px] font-black uppercase",
                    m.severity === "critical" ? "bg-rose-100 text-rose-700" : m.severity === "warning" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                  )}>
                    {m.severity}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{m.text}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Дорожки: {Array.isArray(m.lanes) ? m.lanes.join(", ") : "Все"} • Создано: {new Date(m.created_at * 1000).toLocaleTimeString()}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteMessage(m.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="Удалить объявление"
                >
                  <MaterialIcon name="delete" className="text-base" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Prices View
  const renderPricesView = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-6 space-y-6">
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-black uppercase text-slate-900">Управление тарифами</h3>
          <p className="text-xs text-slate-500 font-medium">Редактирование названий и стоимости игровых тарифов</p>
        </div>
        <button 
          onClick={() => {
            setEditingTariff(null);
            setTariffName("");
            setTariffPrice(800);
            setShowTariffModal(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all active:scale-95"
        >
          <MaterialIcon name="add" className="text-sm" /> Добавить тариф
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
              <th className="px-6 py-3.5">ID</th>
              <th className="px-6 py-3.5">Наименование</th>
              <th className="px-6 py-3.5">Цена / Час</th>
              <th className="px-6 py-3.5 text-right">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tariffs.map(tariff => (
              <tr key={tariff.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-6 py-4 font-mono text-xs text-slate-400">#{tariff.id}</td>
                <td className="px-6 py-4 font-bold text-slate-800 text-sm">{tariff.name}</td>
                <td className="px-6 py-4 font-mono font-bold text-blue-600 text-sm">{tariff.price} {settings.currency}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button 
                      onClick={() => {
                        setEditingTariff(tariff);
                        setTariffName(tariff.name);
                        setTariffPrice(tariff.price);
                        setShowTariffModal(true);
                      }}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Редактировать тариф"
                    >
                      <MaterialIcon name="edit" className="text-base" />
                    </button>
                    <button 
                      onClick={() => {
                        const updated = tariffs.filter(t => t.id !== tariff.id);
                        onUpdateTariffs(updated);
                      }}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Удалить тариф"
                    >
                      <MaterialIcon name="delete" className="text-base" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal for Edit / Create Tariff */}
      {showTariffModal && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden p-6 space-y-5">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <MaterialIcon name="payments" className="text-xl" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 uppercase">
                    {editingTariff ? "Редактирование тарифа" : "Новый тариф"}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">Стоимость и параметры тарифа</p>
                </div>
              </div>
              <button 
                onClick={() => setShowTariffModal(false)}
                className="size-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center"
              >
                <MaterialIcon name="close" className="text-lg" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Наименование тарифа</label>
                <input 
                  type="text" 
                  value={tariffName}
                  onChange={(e) => setTariffName(e.target.value)}
                  placeholder="Например, Вечерний VIP"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Цена за час ({settings.currency})</label>
                <input 
                  type="number" 
                  value={tariffPrice}
                  onChange={(e) => setTariffPrice(Number(e.target.value) || 0)}
                  placeholder="800"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button 
                onClick={() => setShowTariffModal(false)}
                className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Отмена
              </button>
              <button 
                onClick={() => {
                  if (!tariffName.trim()) return;
                  if (editingTariff) {
                    const updated = tariffs.map(t => t.id === editingTariff.id ? { ...t, name: tariffName, price: tariffPrice } : t);
                    onUpdateTariffs(updated);
                  } else {
                    const newId = String(Date.now());
                    const updated = [...tariffs, { id: newId, name: tariffName, price: tariffPrice }];
                    onUpdateTariffs(updated);
                  }
                  setShowTariffModal(false);
                }}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-blue-600/20 transition-all active:scale-95"
              >
                Сохранить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Settings View
  const renderSettingsView = () => (
    <div className="max-w-4xl space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Основные настройки */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <MaterialIcon name="settings" className="text-blue-600" /> Настройки системы
          </h3>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Название клуба</label>
            <input 
              type="text" 
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              value={settings.clubName ?? ""}
              onChange={(e) => onUpdateSettings({ ...settings, clubName: e.target.value })}
            />
          </div>

          {/* Auto-stop + grace */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="text-xs font-bold text-slate-700">Авто-стоп по окончании времени</span>
                <p className="text-[10px] text-slate-400 mt-0.5">Останавливать дорожку и отключать питание</p>
              </div>
              <div className="relative">
                <input type="checkbox" className="sr-only peer"
                  checked={Boolean((settings as any).gameSettings?.autoStopOnTimeout ?? true)}
                  onChange={(e) => onUpdateSettings({
                    ...settings,
                    gameSettings: { ...((settings as any).gameSettings || {}), autoStopOnTimeout: e.target.checked }
                  } as any)} />
                <div className="w-12 h-6 bg-slate-200 rounded-full peer peer-checked:bg-blue-600 transition-all"></div>
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full peer-checked:translate-x-6 transition-all"></div>
              </div>
            </label>
            <div className="flex items-center gap-3 pt-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Grace, сек</label>
              <input type="number" min="0" max="600"
                className="w-20 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                value={Number((settings as any).gameSettings?.postExpireGraceSec ?? 90)}
                onChange={(e) => onUpdateSettings({
                  ...settings,
                  gameSettings: { ...((settings as any).gameSettings || {}), postExpireGraceSec: parseInt(e.target.value) || 0 }
                } as any)} />
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-4">Долг, мин</label>
              <input type="number" min="0" max="999"
                className="w-20 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                value={Number((settings as any).gameSettings?.maxOwedMinutes ?? 0)}
                onChange={(e) => onUpdateSettings({
                  ...settings,
                  gameSettings: { ...((settings as any).gameSettings || {}), maxOwedMinutes: parseInt(e.target.value) || 0 }
                } as any)} />

            <div className="flex items-center gap-3 pt-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Сон PWR, сек</label>
              <input type="number" min="10" max="3600" step="5"
                className="w-24 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                value={Number((settings as any).gameSettings?.pwrIdleTimeoutSec ?? 30)}
                onChange={(e) => onUpdateSettings({
                  ...settings,
                  gameSettings: { ...((settings as any).gameSettings || {}), pwrIdleTimeoutSec: Math.max(10, parseInt(e.target.value) || 30) }
                } as any)} />
              <span className="text-[10px] text-slate-400">
                бездействие → POWER_OFF (проснётся при броске)
              </span>
            </div>
            </div>
          </div>

          {/* Foul toggle */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="text-xs font-bold text-slate-700">Отслеживать фолы</span>
                <p className="text-[10px] text-slate-400 mt-0.5">Заступ за линию = 0 очков за бросок</p>
              </div>
              <div className="relative">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={Boolean((settings as any).gameSettings?.foulsEnabled)}
                  onChange={(e) => onUpdateSettings({
                    ...settings,
                    gameSettings: { ...((settings as any).gameSettings || {}), foulsEnabled: e.target.checked }
                  } as any)}
                />
                <div className="w-12 h-6 bg-slate-200 rounded-full peer peer-checked:bg-rose-500 transition-all"></div>
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full peer-checked:translate-x-6 transition-all"></div>
              </div>
            </label>
          </div>
          <div className="grid grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Валюта</label>
              <select 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                value={settings.currency ?? "RUB"}
                onChange={(e) => onUpdateSettings({ ...settings, currency: e.target.value })}
              >
                <option value="RUB">RUB (₽)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Налоги (%)</label>
              <input 
                type="number" 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                value={settings.taxRate ?? 0}
                onChange={(e) => onUpdateSettings({ ...settings, taxRate: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Дорожек</label>
              <input 
                type="number" 
                min="1"
                max="24"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                value={settings.laneCount ?? 4}
                onChange={(e) => onUpdateSettings({ ...settings, laneCount: parseInt(e.target.value) || 1 })}
              />
            </div>
          </div>
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-bold transition-all">
            Сохранить основные настройки
          </button>
        </div>

        {/* Настройки Базы Данных */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <MaterialIcon name="database" className="text-blue-600" /> Настройки БД
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Тип базы данных</label>
              <select 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                value={settings.dbSettings?.type ?? "sqlite"}
                onChange={(e) => onUpdateSettings({ 
                  ...settings, 
                  dbSettings: { ...settings.dbSettings, type: e.target.value as any } 
                })}
              >
                <option value="sqlite">SQLite (Локальная)</option>
                <option value="postgresql">PostgreSQL (Удаленная)</option>
              </select>
            </div>
            {settings.dbSettings?.type === "sqlite" ? (
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Путь к файлу БД</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  value={settings.dbSettings?.path ?? ""}
                  onChange={(e) => onUpdateSettings({ 
                    ...settings, 
                    dbSettings: { ...settings.dbSettings, path: e.target.value } 
                  })}
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Хост</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                    value={settings.dbSettings?.host ?? ""}
                    onChange={(e) => onUpdateSettings({ 
                      ...settings, 
                      dbSettings: { ...settings.dbSettings, host: e.target.value } 
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Порт</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                    value={settings.dbSettings?.port ?? 5432}
                    onChange={(e) => onUpdateSettings({ 
                      ...settings, 
                      dbSettings: { ...settings.dbSettings, port: parseInt(e.target.value) || 5432 } 
                    })}
                  />
                </div>
              </div>
            )}
          </div>
          <button className="w-full bg-slate-900 hover:bg-black text-white py-3.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
            <MaterialIcon name="save" className="text-sm" /> Сохранить настройки БД
          </button>
        </div>

        {/* Настройки MQTT */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <MaterialIcon name="sensors" className="text-blue-600" /> Сервер MQTT
            </h3>
            <label className="flex items-center gap-2 cursor-pointer">
              <div className="relative">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={settings.mqttSettings?.enabled ?? false}
                  onChange={(e) => onUpdateSettings({ 
                    ...settings, 
                    mqttSettings: { ...settings.mqttSettings, enabled: e.target.checked } 
                  })}
                />
                <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:bg-emerald-500 transition-all"></div>
                <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full peer-checked:translate-x-5 transition-all"></div>
              </div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Включен</span>
            </label>
          </div>

          <div className={cn("space-y-4 transition-all", !settings.mqttSettings?.enabled && "opacity-40 pointer-events-none grayscale")}>
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">URL Брокера</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  placeholder="mqtt://localhost"
                  value={settings.mqttSettings?.brokerUrl ?? ""}
                  onChange={(e) => onUpdateSettings({ 
                    ...settings, 
                    mqttSettings: { ...settings.mqttSettings, brokerUrl: e.target.value } 
                  })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Порт</label>
                <input 
                  type="number" 
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  value={settings.mqttSettings?.port ?? 1883}
                  onChange={(e) => onUpdateSettings({ 
                    ...settings, 
                    mqttSettings: { ...settings.mqttSettings, port: parseInt(e.target.value) || 1883 } 
                  })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Client ID</label>
              <input 
                type="text" 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                value={settings.mqttSettings?.clientId ?? ""}
                onChange={(e) => onUpdateSettings({ 
                  ...settings, 
                  mqttSettings: { ...settings.mqttSettings, clientId: e.target.value } 
                })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Префикс топиков</label>
              <input 
                type="text" 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                value={settings.mqttSettings?.topicPrefix ?? ""}
                onChange={(e) => onUpdateSettings({ 
                  ...settings, 
                  mqttSettings: { ...settings.mqttSettings, topicPrefix: e.target.value } 
                })}
              />
            </div>
          </div>
          <button className="w-full bg-slate-900 hover:bg-black text-white py-3.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
            <MaterialIcon name="save" className="text-sm" /> Сохранить настройки MQTT
          </button>
        </div>

        {/* Настройки ТВ-панели */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <MaterialIcon name="tv" className="text-blue-600" /> Настройки ТВ-панелей
          </h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Тема оформления (8 вариантов)</label>
              <div className="grid grid-cols-4 gap-2">
                {["modern-dark", "classic-wood", "neon-night", "minimal-light", "retro-8bit", "pro-league", "cosmic", "ocean"].map((theme) => (
                  <button
                    key={theme}
                    onClick={() => onUpdateSettings({ 
                      ...settings, 
                      tvSettings: { ...settings.tvSettings, themeId: theme } 
                    })}
                    className={cn(
                      "aspect-square rounded-lg border-2 transition-all flex items-center justify-center text-[8px] font-bold uppercase text-center p-1",
                      settings.tvSettings?.themeId === theme 
                        ? "border-blue-600 bg-blue-50 text-blue-600 shadow-sm" 
                        : "border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200"
                    )}
                  >
                    {theme.replace("-", "\n")}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Разрешение</label>
                <select 
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                  value={settings.tvSettings?.resolution ?? "1920x1080"}
                  onChange={(e) => onUpdateSettings({ 
                    ...settings, 
                    tvSettings: { ...settings.tvSettings, resolution: e.target.value } 
                  })}
                >
                  <option value="1920x1080">1920x1080 (FHD)</option>
                  <option value="2560x1440">2560x1440 (2K)</option>
                  <option value="3840x2160">3840x2160 (4K)</option>
                  <option value="1280x720">1280x720 (HD)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Масштаб (%)</label>
                <input 
                  type="number" 
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                  value={settings.tvSettings?.scale ?? 100}
                  onChange={(e) => onUpdateSettings({ 
                    ...settings, 
                    tvSettings: { ...settings.tvSettings, scale: parseInt(e.target.value) || 100 } 
                  })}
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only peer"
                    checked={settings.tvSettings?.showSpeed ?? true}
                    onChange={(e) => onUpdateSettings({ 
                      ...settings, 
                      tvSettings: { ...settings.tvSettings, showSpeed: e.target.checked } 
                    })}
                  />
                  <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:bg-blue-600 transition-all"></div>
                  <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full peer-checked:translate-x-5 transition-all"></div>
                </div>
                <span className="text-xs font-semibold text-slate-700">Показывать скорость броска</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only peer"
                    checked={settings.tvSettings?.showAverage ?? true}
                    onChange={(e) => onUpdateSettings({ 
                      ...settings, 
                      tvSettings: { ...settings.tvSettings, showAverage: e.target.checked } 
                    })}
                  />
                  <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:bg-blue-600 transition-all"></div>
                  <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full peer-checked:translate-x-5 transition-all"></div>
                </div>
                <span className="text-xs font-semibold text-slate-700">Показывать средний результат</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only peer"
                    checked={settings.tvSettings?.eventAnimations ?? true}
                    onChange={(e) => onUpdateSettings({ 
                      ...settings, 
                      tvSettings: { ...settings.tvSettings, eventAnimations: e.target.checked } 
                    })}
                  />
                  <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:bg-blue-600 transition-all"></div>
                  <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full peer-checked:translate-x-5 transition-all"></div>
                </div>
                <span className="text-xs font-semibold text-slate-700">Анимации событий (Страйк/Спэр)</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only peer"
                    checked={settings.tvSettings?.showLeader ?? true}
                    onChange={(e) => onUpdateSettings({ 
                      ...settings, 
                      tvSettings: { ...settings.tvSettings, showLeader: e.target.checked } 
                    })}
                  />
                  <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:bg-blue-600 transition-all"></div>
                  <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full peer-checked:translate-x-5 transition-all"></div>
                </div>
                <span className="text-xs font-semibold text-slate-700">Выделять лидера игры</span>
              </label>
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Интервал автообновления (сек)</label>
              <input 
                type="range" 
                min="5" 
                max="120" 
                step="5"
                className="w-full h-1.5 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600"
                value={settings.tvSettings?.autoRefreshInterval ?? 30}
                onChange={(e) => onUpdateSettings({ 
                  ...settings, 
                  tvSettings: { ...settings.tvSettings, autoRefreshInterval: parseInt(e.target.value) || 30 } 
                })}
              />
              <div className="flex justify-between text-[10px] font-bold text-slate-400">
                <span>5 сек</span>
                <span className="text-blue-600">{settings.tvSettings?.autoRefreshInterval ?? 30} сек</span>
                <span>120 сек</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-8 bg-white border-b border-slate-200 sticky top-0 z-10 shrink-0">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            {adminSubTab === "lanes" && "Панель дорожек"}
            {adminSubTab === "dashboard" && "Обзор производительности"}
            {adminSubTab === "stats" && "Детальная аналитика"}
            {adminSubTab === "prices" && "Цены и тарифы"}
            {adminSubTab === "settings" && "Настройки системы"}
            {adminSubTab === "system" && "Система"}
            {adminSubTab === "tv-messages" && "Сообщения на TV"}
          </h2>
          <p className="text-[11px] text-slate-500 font-medium">
            Всего {Object.keys(lanes).length} дорожек • {stats.activeLanes} занято • {Object.keys(lanes).length - stats.activeLanes} свободно
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {adminSubTab === "lanes" && (
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button 
                onClick={() => setFilter("all")}
                className={cn(
                  "px-3 py-1.5 rounded-md text-[11px] font-bold transition-all",
                  filter === "all" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
                )}
              >
                Все
              </button>
              <button 
                onClick={() => setFilter("active")}
                className={cn(
                  "px-3 py-1.5 rounded-md text-[11px] font-bold transition-all",
                  filter === "active" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
                )}
              >
                Занятые
              </button>
              <button 
                onClick={() => setFilter("available")}
                className={cn(
                  "px-3 py-1.5 rounded-md text-[11px] font-bold transition-all",
                  filter === "available" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
                )}
              >
                Свободные
              </button>
            </div>
          )}
          <div className="h-6 w-[1px] bg-slate-200 mx-1"></div>
          <button className="size-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors">
            <MaterialIcon name="notifications" className="text-slate-400 text-lg" />
          </button>
        </div>
      </header>
      
      <div className="p-8 flex-1 overflow-y-auto relative">
        {/* Shift Management Overlay */}
        {stats.currentShift && !stats.currentShift.isOpen && (
          <div className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-8">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white p-12 rounded-[2.5rem] shadow-2xl max-w-md w-full text-center space-y-8"
            >
              <div className="size-24 bg-amber-50 text-amber-500 rounded-3xl flex items-center justify-center mx-auto">
                <MaterialIcon name="lock" className="text-5xl" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Смена закрыта</h3>
                <p className="text-slate-500 font-medium mt-2">Для управления дорожками и приема оплат необходимо открыть рабочую смену.</p>
              </div>
              <button 
                onClick={onOpenShift}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-3"
              >
                <MaterialIcon name="key" /> Открыть смену
              </button>
            </motion.div>
          </div>
        )}

        {/* Shift Warning */}
        {stats.currentShift?.isOpen && (
          (() => {
            const startTime = stats.currentShift?.startTime ? new Date(stats.currentShift.startTime).getTime() : NaN;
            const shiftDuration = !isNaN(startTime) ? (new Date().getTime() - startTime) / (1000 * 60 * 60) : 0;
            if (shiftDuration > 12) {
              return (
                <div className="mb-6 bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="size-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                      <MaterialIcon name="warning" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-amber-900">Смена длится слишком долго ({shiftDuration.toFixed(1)} ч.)</p>
                      <p className="text-xs text-amber-700">Рекомендуется закрыть смену для корректного биллинга и отчетности.</p>
                    </div>
                  </div>
                  <button 
                    onClick={onCloseShift}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
                  >
                    Закрыть смену
                  </button>
                </div>
              );
            }
            return null;
          })()
        )}

        <AnimatePresence mode="wait">
          {adminSubTab === "lanes" && (
            <motion.div 
              key="lanes"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredLanes.map((lane) => {
                const rawTimeLeft = typeof lane.timeLeft === "number" && !isNaN(lane.timeLeft) ? lane.timeLeft : 0;
                const isCritical = lane.status === "busy" && rawTimeLeft <= 5;
                const totalScore = (lane.players || []).reduce((sum, p) => sum + getPlayerTotalScore(p), 0);
                
                return (
                  <div 
                    key={lane.id} 
                    className={cn(
                      "bg-white rounded-[2rem] p-6 border-2 transition-all group flex flex-col gap-4 relative overflow-hidden",
                      lane.status === "busy" && !isCritical && "border-blue-100 shadow-blue-500/5",
                      lane.status === "busy" && isCritical && "border-rose-200 bg-rose-50/30 shadow-rose-500/10 animate-pulse-subtle",
                      lane.status === "paused" && "border-amber-100 bg-amber-50/20",
                      lane.status === "settlement" && "border-emerald-100 bg-emerald-50/20",
                      lane.status === "free" && "border-slate-100 hover:border-blue-200"
                    )}
                  >
                    <LaneEmojiButton laneId={lane.id} />
                    {/* Status Badge & Actions */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5",
                          lane.status === "busy" && !isCritical && "bg-blue-600 text-white",
                          lane.status === "busy" && isCritical && "bg-rose-600 text-white",
                          lane.status === "paused" && "bg-amber-500 text-white",
                          lane.status === "settlement" && "bg-emerald-600 text-white",
                          lane.status === "free" && "bg-slate-100 text-slate-400"
                        )}>
                          <div className={cn(
                            "size-1.5 rounded-full",
                            lane.status === "free" ? "bg-slate-300" : "bg-white animate-pulse"
                          )} />
                          {lane.status === "busy" && "В игре"}
                          {lane.status === "paused" && "Пауза"}
                          {lane.status === "settlement" && "Расчет"}
                          {lane.status === "free" && "Свободна"}
                        </div>
                        
                        {lane.status !== "free" && (
                          <div className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                            lane.isPaid ? "border-emerald-200 text-emerald-600 bg-emerald-50" : "border-rose-200 text-rose-600 bg-rose-50"
                          )}>
                            {lane.isPaid ? "Оплачено" : "Долг"}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <button className="p-2 text-slate-300 hover:text-blue-600 transition-colors">
                          <MaterialIcon name="more_vert" className="text-xl" />
                        </button>
                      </div>
                    </div>

                    {/* Lane Info */}
                    <div className="flex items-center justify-between mt-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-3xl font-black text-slate-900 italic tracking-tighter">ДОРОЖКА {lane.id.toString().padStart(2, '0')}</h3>
                          {lane.linkedLaneId && (
                            <div className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[9px] font-black uppercase tracking-widest flex items-center gap-1 border border-blue-100" title={`Связана с дорожкой ${lane.linkedLaneId}`}>
                              <MaterialIcon name="link" className="text-[10px]" /> {lane.linkedLaneId}
                            </div>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
                          {lane.status === "free" ? "Готова к запуску" : lane.tariff?.name}
                        </p>
                      </div>
                      <div className="flex -space-x-3">
                        {lane.players.slice(0, 3).map((p, i) => (
                          <div key={i} className="size-10 rounded-full border-2 border-white overflow-hidden bg-slate-100 shadow-sm">
                            <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${p.name}&size=100`} alt={p.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                        ))}
                        {(lane.players || []).length > 3 && (
                          <div className="size-10 rounded-full border-2 border-white bg-slate-900 text-white flex items-center justify-center text-[10px] font-black">
                            +{(lane.players || []).length - 3}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Progress & Timer */}
                    <div className="mt-4 space-y-3">
                      {lane.status === "free" ? (
                        <div className="h-20 flex items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl">
                          <MaterialIcon name="add_circle" className="text-slate-100 text-4xl" />
                        </div>
                      ) : (
                        <>
                          <div className="flex justify-between items-end">
                            <div className="flex flex-col">
                              <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Осталось</span>
                              <span className={cn(
                                "text-3xl font-black tabular-nums tracking-tighter",
                                isCritical ? "text-rose-600" : "text-slate-900"
                              )}>
                                {(() => {
                                  const mins = Math.floor(rawTimeLeft / 60);
                                  const secs = rawTimeLeft % 60;
                                  const safeMinsStr = (isNaN(mins) ? 0 : mins).toString().padStart(2, '0');
                                  const safeSecsStr = (isNaN(secs) ? 0 : secs).toString().padStart(2, '0');
                                  return `${safeMinsStr}:${safeSecsStr}`;
                                })()}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Счет</span>
                              <p className="text-2xl font-black text-blue-600 tabular-nums">{totalScore}</p>
                            </div>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${(() => {
                                const dur = typeof lane.duration === "number" && !isNaN(lane.duration) && lane.duration > 0 ? lane.duration : (rawTimeLeft || 1);
                                const pct = Math.min(100, Math.max(0, (rawTimeLeft / dur) * 100));
                                return isNaN(pct) || !isFinite(pct) ? 0 : pct;
                              })()}%` }}
                              className={cn(
                                "h-full rounded-full",
                                isCritical ? "bg-rose-600" : "bg-blue-600"
                              )}
                            />
                          </div>
                        </>
                      )}
                    </div>

                    {/* Quick Actions */}
                    <div className="mt-auto pt-4 grid grid-cols-2 gap-2">
                      {lane.status === "free" ? (
                        <>
                          <button 
                            onClick={() => setShowStartModal(lane.id)}
                            className="col-span-2 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
                          >
                            <MaterialIcon name="play_arrow" /> ПУСК
                          </button>
                          {lane.lastGame && (
                            <button 
                              onClick={() => onReopenGame(lane.id)}
                              className="col-span-2 py-3 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2"
                            >
                              <MaterialIcon name="history" className="text-sm" /> Повтор
                            </button>
                          )}
                        </>
                      ) : (
                        <>
                          {lane.status === "busy" ? (
                            <button 
                              onClick={() => onPauseGame(lane.id)}
                              className="py-3 bg-amber-50 hover:bg-amber-100 text-amber-600 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2"
                            >
                              <MaterialIcon name="pause" className="text-sm" /> Пауза
                            </button>
                          ) : (
                            <button 
                              onClick={() => onResumeGame(lane.id)}
                              className="py-3 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2"
                            >
                              <MaterialIcon name="play_arrow" className="text-sm" /> Прод.
                            </button>
                          )}
                          <button 
                            onClick={() => onStopGame(lane.id)}
                            className="py-3 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2"
                          >
                            <MaterialIcon name="stop" className="text-sm" /> Стоп
                          </button>
                          <button 
                            onClick={() => onSimulateThrow(lane.id)}
                            className="col-span-2 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-1.5 border border-blue-200"
                            title="Смоделировать прокат шара через датчики BD1/BD2 и фиксацию SHOT_NOW"
                          >
                            <MaterialIcon name="sports_baseball" className="text-sm" /> Симуляция броска (FBox32)
                          </button>
                          <button 
                            onClick={() => setEditingLaneId(lane.id)}
                            className="col-span-2 py-3 bg-slate-900 hover:bg-black text-white rounded-xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2 shadow-sm"
                            title="Открыть настройки и расчет сессии"
                          >
                            <MaterialIcon name="settings_suggest" className="text-sm" /> Настройки / Расчет
                          </button>
                          {(lane.status === "time_expired" || lane.status === "finished" || (lane.status === "busy" && (lane.timeLeft ?? 0) <= 5)) && (
                            <div className="col-span-2 grid grid-cols-3 gap-1 mt-1">
                              {[10, 30, 60].map(min => (
                                <button
                                  key={min}
                                  onClick={async () => {
                                    await fetch(`/api/lanes/${lane.id}/extend`, {
                                      method: "POST",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({ add_minutes: min }),
                                    });
                                  }}
                                  className="py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-black uppercase tracking-widest text-[9px] transition-all"
                                  title={`Продлить на ${min} мин (${Math.round(((lane.tariff?.price || 800) * min) / 60)}₽)`}
                                >
                                  +{min}м
                                </button>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
          {adminSubTab === "dashboard" && <motion.div key="dash" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderDashboardView()}</motion.div>}
          {adminSubTab === "stats" && <motion.div key="stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderDashboardView()}</motion.div>}
          {adminSubTab === "prices" && <motion.div key="prices" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderPricesView()}</motion.div>}
          {adminSubTab === "settings" && <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderSettingsView()}</motion.div>}
          {adminSubTab === "messages" && <motion.div key="messages" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderMessagesView()}</motion.div>}
          {adminSubTab === "system" && <motion.div key="system" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><SystemPanel /></motion.div>}
          {adminSubTab === "tv-messages" && <motion.div key="tvmsg" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><TVMessages /></motion.div>}
        </AnimatePresence>
      </div>

      {/* Модальное окно запуска игры */}
      <AnimatePresence>
        {showStartModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight italic">Запуск дорожки {showStartModal}</h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Настройка новой игровой сессии</p>
                </div>
                <button 
                  onClick={() => setShowStartModal(null)}
                  className="size-12 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors"
                >
                  <MaterialIcon name="close" className="text-slate-500 text-2xl" />
                </button>
              </div>

              <div className="p-8 space-y-8 overflow-y-auto max-h-[70vh]">
                {/* Список игроков */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Игроки ({newPlayers.length})</label>
                    <button 
                      onClick={() => setNewPlayers([...newPlayers, `Игрок ${newPlayers.length + 1}`])}
                      className="text-blue-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-1 hover:underline"
                    >
                      <MaterialIcon name="add" className="text-sm" /> Добавить
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {newPlayers.map((name, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input 
                          type="text" 
                          className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm font-bold"
                          value={name}
                          onChange={(e) => {
                            const updated = [...newPlayers];
                            updated[idx] = e.target.value;
                            setNewPlayers(updated);
                          }}
                        />
                        <button 
                          onClick={() => setNewPlayers(newPlayers.filter((_, i) => i !== idx))}
                          className="size-11 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-100 transition-colors"
                        >
                          <MaterialIcon name="delete" className="text-lg" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  {/* Время */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Длительность (мин)</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[30, 60, 120].map(m => (
                        <button 
                          key={m}
                          onClick={() => setDuration(m)}
                          className={cn(
                            "py-3 rounded-xl text-xs font-black transition-all border-2",
                            duration === m ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-white border-slate-100 text-slate-500 hover:border-slate-200"
                          )}
                        >
                          {m}м
                        </button>
                      ))}
                    </div>
                    <input 
                      type="number" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold"
                      value={duration}
                      onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                    />
                  </div>

                  {/* Тариф и Оплата */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Тариф и Оплата</label>
                    <select 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold"
                      value={selectedTariff}
                      onChange={(e) => setSelectedTariff(e.target.value)}
                    >
                      {tariffs.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                      <button 
                        onClick={() => setPaymentType("prepaid")}
                        className={cn(
                          "flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                          paymentType === "prepaid" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
                        )}
                      >
                        Предоплата
                      </button>
                      <button 
                        onClick={() => setPaymentType("postpaid")}
                        className={cn(
                          "flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                          paymentType === "postpaid" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
                        )}
                      >
                        Постоплата
                      </button>
                    </div>
                  </div>
                </div>

                {/* Калькулятор */}
                <div className="bg-blue-50 p-6 rounded-3xl flex justify-between items-center">
                  <div>
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Предварительная стоимость</p>
                    <p className="text-3xl font-black text-blue-600 tabular-nums">
                      {((duration / 60) * ((tariffs || []).find((t: any) => t.id === selectedTariff)?.price || tariffs[0]?.price || 800)).toLocaleString()} {settings.currency}
                    </p>
                  </div>
                  <MaterialIcon name="calculate" className="text-4xl text-blue-200" />
                </div>
              </div>

              <div className="p-8 bg-slate-50/50 border-t border-slate-100">
                <button 
                  onClick={() => {
                    if (newPlayers.length > 0 && showStartModal) {
                      onStartGame(showStartModal, newPlayers, duration, selectedTariff, paymentType);
                      setShowStartModal(null);
                      setNewPlayers(["Игрок 1"]);
                    }
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-3"
                >
                  <MaterialIcon name="rocket_launch" /> ЗАПУСТИТЬ ИГРУ
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Модальное окно редактирования игры */}
      <AnimatePresence>
        {editingLaneId && selectedLane && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight italic">Управление дорожкой {selectedLane.id}</h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Редактирование активной сессии и счета</p>
                </div>
                <button 
                  onClick={() => setEditingLaneId(null)}
                  className="size-12 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors"
                >
                  <MaterialIcon name="close" className="text-slate-500 text-2xl" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                {/* Настройки игры */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Тариф</label>
                    <select 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold"
                      value={selectedLane.tariff?.id || ""}
                      onChange={(e) => onUpdateGameSettings(selectedLane.id, undefined, e.target.value)}
                    >
                      {tariffs.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Время (мин)</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold"
                      value={selectedLane.timeLeft}
                      onChange={(e) => onUpdateGameSettings(selectedLane.id, parseInt(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Статус оплаты</label>
                    <button 
                      onClick={() => onSetPaid(selectedLane.id, !selectedLane.isPaid)}
                      className={cn(
                        "w-full py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all border-2",
                        selectedLane.isPaid ? "bg-emerald-50 border-emerald-200 text-emerald-600" : "bg-rose-50 border-rose-200 text-rose-600"
                      )}
                    >
                      {selectedLane.isPaid ? "Оплачено" : "Долг"}
                    </button>
                  </div>
                  <div className="flex items-end">
                    <button 
                      onClick={() => onStopGame(selectedLane.id)}
                      className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-rose-600/20"
                    >
                      <MaterialIcon name="stop" className="text-sm" /> Стоп
                    </button>
                  </div>
                </div>

                {/* Калькулятор */}
                <div className="bg-blue-50 p-6 rounded-3xl flex justify-between items-center">
                  <div>
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Текущая стоимость</p>
                    <p className="text-3xl font-black text-blue-600 tabular-nums">
                      {(() => {
                        const tariffId = typeof selectedLane.tariff === 'object' && selectedLane.tariff ? selectedLane.tariff.id : selectedLane.tariff;
                        const tariffObj = typeof selectedLane.tariff === 'object' && selectedLane.tariff ? selectedLane.tariff : (tariffs || []).find((t: any) => t.id === tariffId);
                        const price = tariffObj?.price || tariffs[0]?.price || 800;
                        const durationMins = selectedLane.duration || selectedLane.timeLeft || 60;
                        return ((durationMins / 60) * price).toLocaleString();
                      })()} {settings.currency}
                    </p>
                  </div>
                  <MaterialIcon name="calculate" className="text-4xl text-blue-200" />
                </div>

                {/* Дополнительные действия */}
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setShowTransferModal(selectedLane.id)}
                    className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                  >
                    <MaterialIcon name="swap_horiz" className="text-sm" /> Перенос игры
                  </button>
                  <button 
                    onClick={() => setShowLinkModal(selectedLane.id)}
                    className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                  >
                    <MaterialIcon name="link" className="text-sm" /> Дорожка на дорожку
                  </button>
                </div>

                {/* Игроки */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400">Игроки</h4>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Имя нового игрока"
                        className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                        value={addPlayerName}
                        onChange={(e) => setAddPlayerName(e.target.value)}
                      />
                      <button 
                        onClick={() => {
                          if (addPlayerName) {
                            onAddPlayer(selectedLane.id, addPlayerName);
                            setAddPlayerName("");
                          }
                        }}
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold"
                      >
                        Добавить
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {selectedLane.players.map((player, pIdx) => (
                      <div key={pIdx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="size-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs shrink-0">
                            {player.name[0].toUpperCase()}
                          </div>
                          {editingPlayerIndex === pIdx ? (
                            <input 
                              type="text"
                              autoFocus
                              className="px-3 py-1 bg-white border border-blue-300 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20 w-full max-w-[200px]"
                              value={editingPlayerName}
                              onChange={(e) => setEditingPlayerName(e.target.value)}
                              onBlur={() => {
                                if (editingPlayerName.trim() && onRenamePlayer) {
                                  onRenamePlayer(selectedLane.id, pIdx, editingPlayerName.trim());
                                }
                                setEditingPlayerIndex(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  if (editingPlayerName.trim() && onRenamePlayer) {
                                    onRenamePlayer(selectedLane.id, pIdx, editingPlayerName.trim());
                                  }
                                  setEditingPlayerIndex(null);
                                } else if (e.key === 'Escape') {
                                  setEditingPlayerIndex(null);
                                }
                              }}
                            />
                          ) : (
                            <span 
                              className="font-bold text-slate-700 cursor-pointer hover:text-blue-600 transition-colors"
                              onClick={() => {
                                setEditingPlayerIndex(pIdx);
                                setEditingPlayerName(player.name);
                              }}
                              title="Нажмите для редактирования"
                            >
                              {player.name}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-black text-blue-600">{getPlayerTotalScore(player)}</span>
                          <button 
                            onClick={() => onRemovePlayer(selectedLane.id, pIdx)}
                            className="text-slate-300 hover:text-red-500 transition-colors"
                          >
                            <MaterialIcon name="delete" className="text-sm" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Таблица счета */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400">Редактирование счета (Фреймы)</h4>
                  <div className="overflow-x-auto pb-4">
                    <div className="min-w-[800px] space-y-6">
                      {selectedLane.players.map((player, pIdx) => (
                        <div key={pIdx} className="space-y-2">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{player.name}</span>
                          </div>
                          <div className="grid grid-cols-10 gap-1">
                            {player.frames.map((frame, fIdx) => (
                              <div key={fIdx} className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
                                <div className="bg-slate-50 text-[9px] font-bold text-center py-1 border-b border-slate-100 text-slate-400">
                                  {fIdx + 1}
                                </div>
                                <div className="grid grid-cols-2 h-10">
                                  <input 
                                    type="number"
                                    min="0"
                                    max="10"
                                    className="w-full h-full text-center text-xs font-bold border-r border-slate-100 outline-none focus:bg-blue-50"
                                    value={frame[0] ?? ""}
                                    onChange={(e) => onEditScore(selectedLane.id, pIdx, fIdx, 0, parseInt(e.target.value) || 0)}
                                  />
                                  <input 
                                    type="number"
                                    min="0"
                                    max="10"
                                    className="w-full h-full text-center text-xs font-bold outline-none focus:bg-blue-50"
                                    value={frame[1] ?? ""}
                                    onChange={(e) => onEditScore(selectedLane.id, pIdx, fIdx, 1, parseInt(e.target.value) || 0)}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                <button 
                  onClick={() => setEditingLaneId(null)}
                  className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:bg-black transition-all"
                >
                  Готово
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Модальное окно переноса игры */}
      <AnimatePresence>
        {showTransferModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col p-8"
            >
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight italic mb-2">Перенос игры</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-6">Выберите свободную дорожку</p>
              
              <div className="grid grid-cols-3 gap-3 mb-8">
                {Object.values(lanes).filter(l => l.status === "free" && l.id !== showTransferModal).map(lane => (
                  <button
                    key={lane.id}
                    onClick={() => {
                      if (onTransferGame) onTransferGame(showTransferModal, lane.id);
                      setShowTransferModal(null);
                      setEditingLaneId(null);
                    }}
                    className="py-4 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-600 border border-slate-200 hover:border-blue-200 rounded-xl font-black text-lg transition-all"
                  >
                    {lane.id}
                  </button>
                ))}
                {Object.values(lanes).filter(l => l.status === "free" && l.id !== showTransferModal).length === 0 && (
                  <div className="col-span-3 text-center py-4 text-slate-400 text-sm font-bold">
                    Нет свободных дорожек
                  </div>
                )}
              </div>

              <button 
                onClick={() => setShowTransferModal(null)}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold uppercase tracking-widest text-xs transition-all"
              >
                Отмена
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Модальное окно Дорожка на дорожку */}
      <AnimatePresence>
        {showLinkModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col p-8"
            >
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight italic mb-2">Дорожка на дорожку</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-6">Связать с другой активной дорожкой</p>
              
              <div className="grid grid-cols-3 gap-3 mb-8">
                {Object.values(lanes).filter(l => l.status !== "free" && l.id !== showLinkModal).map(lane => (
                  <button
                    key={lane.id}
                    onClick={() => {
                      if (onLinkLanes) onLinkLanes(showLinkModal, lane.id);
                      setShowLinkModal(null);
                      setEditingLaneId(null);
                    }}
                    className="py-4 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-600 border border-slate-200 hover:border-blue-200 rounded-xl font-black text-lg transition-all"
                  >
                    {lane.id}
                  </button>
                ))}
                {Object.values(lanes).filter(l => l.status !== "free" && l.id !== showLinkModal).length === 0 && (
                  <div className="col-span-3 text-center py-4 text-slate-400 text-sm font-bold">
                    Нет других активных дорожек
                  </div>
                )}
              </div>

              <button 
                onClick={() => setShowLinkModal(null)}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold uppercase tracking-widest text-xs transition-all"
              >
                Отмена
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary Footer */}
      <div className="px-8 pb-8 shrink-0">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-wrap gap-8 items-center">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Активных игроков</span>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-slate-900">
                {Object.values(lanes).reduce((acc, lane) => acc + (lane.players?.length || 0), 0)}
              </span>
              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                <MaterialIcon name="trending_up" className="text-xs" /> 12%
              </span>
            </div>
          </div>
          <div className="w-[1px] bg-slate-100 self-stretch"></div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Выручка в час</span>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-slate-900">
                {stats.hourlyRevenue[stats.hourlyRevenue.length - 1]?.revenue || 0} {settings.currency === "RUB" ? "₽" : settings.currency === "USD" ? "$" : "€"}
              </span>
              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                <MaterialIcon name="trending_up" className="text-xs" /> 8%
              </span>
            </div>
          </div>
          <div className="w-[1px] bg-slate-100 self-stretch"></div>
          <div className="flex-1 flex flex-col gap-2">
            {(() => {
              const totalLanesCount = Object.keys(lanes || {}).length;
              const activeCount = Number(stats.activeLanes) || 0;
              const loadPercent = totalLanesCount > 0 ? Math.min(100, Math.max(0, Math.round((activeCount / totalLanesCount) * 100))) : 0;
              return (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Загрузка заведения</span>
                    <span className="text-[10px] font-bold text-blue-600 uppercase">
                      {loadPercent}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${loadPercent}%` }}
                      className="h-full bg-blue-600 rounded-full"
                    />
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Sub-Tabs Nav */}
      <div className="fixed left-8 bottom-32 flex flex-col gap-2 z-20">
        <button 
          onClick={() => setAdminSubTab("lanes")}
          className={cn(
            "size-11 rounded-xl flex items-center justify-center transition-all shadow-md",
            adminSubTab === "lanes" ? "bg-blue-600 text-white scale-105" : "bg-white text-slate-400 hover:text-blue-600"
          )}
          title="Дорожки"
        >
          <MaterialIcon name="lan" />
        </button>
        <button 
          onClick={() => setAdminSubTab("dashboard")}
          className={cn(
            "size-11 rounded-xl flex items-center justify-center transition-all shadow-md",
            adminSubTab === "dashboard" ? "bg-blue-600 text-white scale-105" : "bg-white text-slate-400 hover:text-blue-600"
          )}
          title="Дашборд"
        >
          <MaterialIcon name="dashboard" />
        </button>
        <button 
          onClick={() => setAdminSubTab("prices")}
          className={cn(
            "size-11 rounded-xl flex items-center justify-center transition-all shadow-md",
            adminSubTab === "prices" ? "bg-blue-600 text-white scale-105" : "bg-white text-slate-400 hover:text-blue-600"
          )}
          title="Цены"
        >
          <MaterialIcon name="payments" />
        </button>
        <button 
          onClick={() => setAdminSubTab("settings")}
          className={cn(
            "size-11 rounded-xl flex items-center justify-center transition-all shadow-md",
            adminSubTab === "settings" ? "bg-blue-600 text-white scale-105" : "bg-white text-slate-400 hover:text-blue-600"
          )}
          title="Настройки"
        >
          <MaterialIcon name="settings" />
        </button>
        <button 
          onClick={() => setAdminSubTab("messages")}
          className={cn(
            "size-11 rounded-xl flex items-center justify-center transition-all shadow-md",
            adminSubTab === "messages" ? "bg-blue-600 text-white scale-105" : "bg-white text-slate-400 hover:text-blue-600"
          )}
          title="Объявления"
        >
          <MaterialIcon name="campaign" />
        </button>
        <button 
          onClick={() => setAdminSubTab("system")}
          className={cn(
            "size-11 rounded-xl flex items-center justify-center transition-all shadow-md",
            adminSubTab === "system" ? "bg-blue-600 text-white scale-105" : "bg-white text-slate-400 hover:text-blue-600"
          )}
          title="Объявления"
        >
          <MaterialIcon name="monitor" />
        </button>
        <button 
          onClick={() => setAdminSubTab("tv-messages")}
          className={cn(
            "size-11 rounded-xl flex items-center justify-center transition-all shadow-md",
            adminSubTab === "tv-messages" ? "bg-blue-600 text-white scale-105" : "bg-white text-slate-400 hover:text-blue-600"
          )}
          title="Объявления"
        >
          <MaterialIcon name="campaign" />
        </button>
      </div>
    </div>
  );
};

// v4: добавь табы в switch:
//   {activeTab === "system" && <SystemPanel />}
//   {activeTab === "tv-messages" && <TVMessages />}
