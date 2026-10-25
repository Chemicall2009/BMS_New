import React, { useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { 
  LayoutDashboard, 
  Tv, 
  Server as ServerIcon, 
  Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Новые модули
import { AdminPanel } from "./modules/Admin/AdminPanel";
import { TvPanel } from "./modules/TvPanel/TvPanel";
import { ServerLogs } from "./modules/Server/ServerLogs";
import { EquipmentPanel } from "./modules/Equipment/EquipmentPanel";
import { Lane, Tariff, SystemSettings, Stats } from "./types";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MaterialIcon = ({ name, className }: { name: string; className?: string }) => (
  <span className={cn("material-symbols-outlined", className)}>{name}</span>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<"admin" | "tv" | "server" | "equipment">("admin");
  const [selectedTvLane, setSelectedTvLane] = useState<number>(1);
  const [lanes, setLanes] = useState<Record<number, Lane>>({});
  const [logs, setLogs] = useState<string[]>([]);
  const [pendingDevices, setPendingDevices] = useState<any[]>([]);
  const [tariffs, setTariffs] = useState<Tariff[]>([
    { id: "1", name: "Стандарт", price: 800 },
    { id: "2", name: "Студенческий", price: 500 },
    { id: "3", name: "Детский", price: 400 },
    { id: "4", name: "VIP", price: 1500 },
  ]);
  const [settings, setSettings] = useState<SystemSettings>({ 
    clubName: "Loading...", 
    currency: "RUB", 
    taxRate: 0,
    tvSettings: {
      themeId: "modern-dark",
      resolution: "1920x1080",
      scale: 100,
      showSpeed: true,
      showAverage: true,
      eventAnimations: true,
      showLeader: true,
      autoRefreshInterval: 30
    },
    dbSettings: {
      type: "sqlite",
      path: "./bowling.db"
    },
    mqttSettings: {
      enabled: false,
      brokerUrl: "mqtt://localhost",
      port: 1883,
      clientId: "bowling_server",
      topicPrefix: "bowling/lanes"
    },
    networkSettings: {
      canonicalIp: "192.168.2.20",
      subnetMask: "255.255.255.0",
      gateway: "192.168.2.1",
      broadcastIp: "192.168.2.255",
      udpEventsPort: 8888,
      udpCommandsPort: 8890,
      restWsPort: 8000,
      autoDiscoveryEnabled: true,
      discoveryIntervalSec: 30,
      mdnsPrefix: "bowsys-lane",
      wifi: {
        enabled: true,
        mode: "ap",
        ssid: "Keenetic",
        password: "Gas9404009",
        channel: 6,
        hidden: false,
        ipAddress: "192.168.2.1",
        netmask: "255.255.255.0",
        autoReconnect: true
      },
      ethernet: {
        interfaceName: "enp3s0",
        dhcpMode: "static",
        ipAddress: "192.168.2.20",
        netmask: "255.255.255.0",
        gateway: "192.168.2.1",
        dns1: "192.168.2.1",
        dns2: "8.8.8.8"
      },
      dhcpServer: {
        enabled: true,
        startIp: "192.168.2.100",
        endIp: "192.168.2.200",
        leaseHours: 24
      }
    }
  });
  const [stats, setStats] = useState<Stats>({ 
    totalRevenue: 0, 
    gamesToday: 0, 
    activeLanes: 0, 
    hourlyRevenue: [],
    centerLoad: 0,
    mqttStatus: "connected",
    activityLogs: [],
    currentShift: {
      id: "1",
      startTime: new Date().toISOString(),
      isOpen: true,
      revenue: 0,
      previousShiftRevenue: 0
    },
    equipment: {
      cameras: [],
      bcms: []
    }
  });
  const socketRef = useRef<Socket | null>(null);

  const updateEquipmentFromRegistry = (registry: any) => {
    const bcms: any[] = [];
    const cameras: any[] = [];

    Object.entries(registry).forEach(([key, dev]: [string, any]) => {
      if (dev.type === "fbox" || key.startsWith("fbox")) {
        bcms.push({
          id: dev.lane_id || key.replace("fbox_lane", ""),
          laneId: parseInt(dev.lane_id) || 1,
          status: dev.status === "ok" ? "online" : dev.status === "offline" ? "offline" : "unbound",
          lastHeartbeat: new Date(dev.last_seen * 1000).toISOString(),
          ipAddress: dev.ip || "",
          firmwareVersion: dev.version || "5.1.0",
          relays: [
            { id: 1, name: "Питание", state: dev.relays?.PWR === 1 },
            { id: 2, name: "Цикл", state: dev.relays?.CYC === 1 },
            { id: 3, name: "1/2 Цикла", state: dev.relays?.["1_2"] === 1 }
          ]
        });
      } else if (dev.type === "camera" || key.startsWith("cam")) {
        cameras.push({
          id: dev.lane_id || key.replace("cam_lane", ""),
          laneId: parseInt(dev.lane_id) || 1,
          status: dev.status === "ok" ? "online" : dev.status === "offline" ? "offline" : "unbound",
          lastHeartbeat: new Date(dev.last_seen * 1000).toISOString(),
          ipAddress: dev.ip || "",
          firmwareVersion: dev.version || "1.2.0",
          rois: [],
          settings: { threshold: 120, adaptiveK: 0.8, medianFilter: true, recognitionDelay: 2500 }
        });
      }
    });

    setStats(prev => ({
      ...prev,
      equipment: { bcms, cameras }
    }));
  };

  useEffect(() => {
    // 1. Initial REST fetch for lanes
    fetch("/api/lanes")
      .then(res => res.json())
      .then(data => {
        if (data.lanes && Array.isArray(data.lanes)) {
          const map: Record<number, Lane> = {};
          data.lanes.forEach((l: any) => { map[l.id] = l; });
          setLanes(prev => ({ ...map, ...prev }));
        }
      })
      .catch(() => {});

    // 2. Native WebSocket client connection to /ws
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);

    ws.onopen = () => {
      setLogs(prev => [...prev, `[WS] Подключено к BoWSys Server (/ws)`].slice(-50));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === "INIT_STATE") {
          if (msg.data.lanes) {
            const map: Record<number, Lane> = {};
            msg.data.lanes.forEach((l: any) => { map[l.id] = l; });
            setLanes(prev => ({ ...map, ...prev }));
          }
          if (msg.data.registry) {
            updateEquipmentFromRegistry(msg.data.registry);
          }
        } else if (msg.type === "STATUS" || msg.type === "GAME_UPDATE") {
          const updatedLane = msg.data.lane;
          if (updatedLane && updatedLane.id) {
            setLanes(prev => ({ ...prev, [updatedLane.id]: updatedLane }));
          }
        } else if (msg.type === "SHOT_EVENT") {
          const { lane_id, state, speed_cms, foul } = msg.data;
          setLogs(prev => [...prev, `[FBox32] Дорожка ${lane_id}: ${state || 'Бросок'} (spd: ${speed_cms || 0} cm/s${foul ? ', ФОЛ' : ''})`].slice(-50));
        } else if (msg.type === "REGISTRY_UPDATE") {
          if (msg.data.devices) {
            updateEquipmentFromRegistry(msg.data.devices);
          }
        } else if (msg.type === "DISCOVERY_UPDATE") {
          if (msg.data.registered) {
             updateEquipmentFromRegistry(msg.data.registered);
          }
          if (msg.data.pending) {
             setPendingDevices(msg.data.pending);
          }
        }
      } catch (e) {}
    };

    // 3. Socket.io connection for internal event bus
    const socket = io();
    socketRef.current = socket;

    socket.on("state:init", (data) => {
      setLanes(data.lanes);
      setLogs(data.logs);
      setTariffs(data.tariffs);
      setSettings(data.settings);
      setStats(prev => ({ ...prev, ...data.stats }));
    });

    socket.on("state:update", (updatedLanes) => setLanes(updatedLanes));
    socket.on("server:log", (log) => setLogs(prev => [...prev, log].slice(-50)));
    socket.on("tariffs:update", (t) => setTariffs(t));
    socket.on("settings:update", (s) => setSettings(s));
    socket.on("stats:update", (st) => setStats(prev => ({ ...prev, ...st })));

    return () => {
      ws.close();
      socket.disconnect();
    };
  }, []);

  const handleStartGame = (laneId: number, players: string[], duration: number, tariffId: string, paymentType: "prepaid" | "postpaid") => {
    fetch(`/api/lanes/${laneId}/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ players, duration, tariffId, paymentType })
    }).catch(() => {});
    socketRef.current?.emit("game:start", { laneId, players, duration, tariffId, paymentType });
  };

  const handlePauseGame = (laneId: number) => {
    socketRef.current?.emit("game:pause", laneId);
  };

  const handleResumeGame = (laneId: number) => {
    socketRef.current?.emit("game:resume", laneId);
  };

  const handleSetPaid = (laneId: number, isPaid: boolean) => {
    socketRef.current?.emit("game:set_paid", { laneId, isPaid });
  };

  const handleOpenShift = () => {
    socketRef.current?.emit("shift:open");
  };

  const handleCloseShift = () => {
    socketRef.current?.emit("shift:close");
  };

  const handleSimulateThrow = (laneId: number) => {
    fetch(`/api/lanes/${laneId}/manual_shot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pins_hit: Math.floor(Math.random() * 11) })
    }).catch(() => {});
    socketRef.current?.emit("game:simulate_throw", { laneId });
  };

  const handleAddTime = (laneId: number, minutes: number) => {
    socketRef.current?.emit("lane:add_time", { laneId, minutes });
  };

  const handleStopGame = (laneId: number) => {
    fetch(`/api/lanes/${laneId}/stop`, { method: "POST" }).catch(() => {});
    socketRef.current?.emit("lane:stop", laneId);
  };

  const handleUpdateGameSettings = (laneId: number, duration?: number, tariffId?: string) => {
    socketRef.current?.emit("game:update_settings", { laneId, duration, tariffId });
  };

  const handleAddPlayer = (laneId: number, playerName: string) => {
    socketRef.current?.emit("game:add_player", { laneId, playerName });
  };

  const handleRemovePlayer = (laneId: number, playerIndex: number) => {
    socketRef.current?.emit("game:remove_player", { laneId, playerIndex });
  };

  const handleEditScore = (laneId: number, playerIndex: number, frameIndex: number, rollIndex: number, value: number) => {
    socketRef.current?.emit("game:edit_score", { laneId, playerIndex, frameIndex, rollIndex, value });
  };

  const handleReopenGame = (laneId: number) => {
    socketRef.current?.emit("game:reopen", laneId);
  };

  const handleTransferGame = (laneId: number, targetLaneId: number) => {
    socketRef.current?.emit("game:transfer", { laneId, targetLaneId });
  };

  const handleLinkLanes = (laneId: number, targetLaneId: number) => {
    socketRef.current?.emit("game:link_lanes", { laneId, targetLaneId });
  };

  const handleRenamePlayer = (laneId: number, playerIndex: number, newName: string) => {
    socketRef.current?.emit("game:rename_player", { laneId, playerIndex, newName });
  };

  const handleUpdateTariffs = (t: Tariff[]) => {
    socketRef.current?.emit("tariffs:update", t);
  };

  const handleUpdateSettings = (s: SystemSettings) => {
    socketRef.current?.emit("settings:update", s);
  };


  return (
    <div className="flex min-h-screen overflow-hidden bg-slate-50 text-slate-900">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-slate-200 bg-white flex flex-col shrink-0 z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="size-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
            <MaterialIcon name="sports_score" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight tracking-tight">{settings.clubName}</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Strike Manager v2.4</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          <button 
            onClick={() => setActiveTab("admin")}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
              activeTab === "admin" ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
            )}
          >
            <MaterialIcon name="dashboard" className="text-xl" />
            <span className="font-semibold text-sm">Панель управления</span>
          </button>
          <button 
            onClick={() => setActiveTab("tv")}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
              activeTab === "tv" ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
            )}
          >
            <MaterialIcon name="tv" className="text-xl" />
            <span className="font-semibold text-sm">ТВ Панель</span>
          </button>
          <button 
            onClick={() => setActiveTab("server")}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
              activeTab === "server" ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
            )}
          >
            <MaterialIcon name="terminal" className="text-xl" />
            <span className="font-semibold text-sm">Логи сервера</span>
          </button>
          <button 
            onClick={() => setActiveTab("equipment")}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
              activeTab === "equipment" ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
            )}
          >
            <MaterialIcon name="settings_input_component" className="text-xl" />
            <span className="font-semibold text-sm">Оборудование</span>
          </button>
        </nav>

        <div className="p-6 mt-auto">
          <div className="flex items-center gap-3 px-2">
            <div className="size-8 rounded-full bg-slate-100 overflow-hidden">
              <img 
                className="w-full h-full object-cover" 
                src="https://picsum.photos/seed/admin/100/100" 
                alt="Admin"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold">Администратор</span>
              <span className="text-[9px] text-slate-400 uppercase font-bold">Менеджер</span>
            </div>
            <button className="ml-auto text-slate-300 hover:text-blue-600 transition-colors">
              <MaterialIcon name="settings" className="text-lg" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative flex flex-col">
        <AnimatePresence mode="wait">
          {activeTab === "admin" && (
            <motion.div 
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full overflow-hidden"
            >
              <AdminPanel 
                lanes={lanes} 
                onStartGame={handleStartGame} 
                onSimulateThrow={handleSimulateThrow} 
                onAddTime={handleAddTime}
                onStopGame={handleStopGame}
                onPauseGame={handlePauseGame}
                onResumeGame={handleResumeGame}
                onSetPaid={handleSetPaid}
                onUpdateGameSettings={handleUpdateGameSettings}
                onAddPlayer={handleAddPlayer}
                onRemovePlayer={handleRemovePlayer}
                onEditScore={handleEditScore}
                onReopenGame={handleReopenGame}
                onOpenShift={handleOpenShift}
                onCloseShift={handleCloseShift}
                tariffs={tariffs}
                onUpdateTariffs={handleUpdateTariffs}
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                stats={stats}
                onTransferGame={handleTransferGame}
                onLinkLanes={handleLinkLanes}
                onRenamePlayer={handleRenamePlayer}
              />
            </motion.div>
          )}
          {activeTab === "tv" && (
            <motion.div 
              key="tv"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col"
            >
              <div className="bg-white border-b border-slate-200 p-4 flex items-center gap-4 shrink-0">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Выберите дорожку:</span>
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {(Object.values(lanes) as Lane[]).map(lane => (
                    <button
                      key={lane.id}
                      onClick={() => setSelectedTvLane(lane.id)}
                      className={cn(
                        "px-4 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap",
                        selectedTvLane === lane.id 
                          ? "bg-blue-600 text-white shadow-sm" 
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      )}
                    >
                      Дорожка {lane.id}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 overflow-hidden">
                <TvPanel lane={lanes[selectedTvLane]} settings={settings} />
              </div>
            </motion.div>
          )}
          {activeTab === "server" && (
            <motion.div 
              key="server"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <ServerLogs logs={logs} />
            </motion.div>
          )}
          {activeTab === "equipment" && (
            <motion.div 
              key="equipment"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <EquipmentPanel 
                equipment={stats.equipment} 
                pendingDevices={pendingDevices}
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                lanes={lanes}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
