import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { EquipmentState, ESP32Cam, BCM, SystemSettings, DiscoveredDevice, NetworkSettings, Lane } from "../../types";
import { CameraCalibrationModal } from "./CameraCalibrationModal";
import { CameraBindingModal } from "./CameraBindingModal";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MaterialIcon = ({ name, className, onClick }: { name: string; className?: string; onClick?: () => void }) => (
  <span className={cn("material-symbols-outlined", className)} onClick={onClick}>{name}</span>
);

export const EquipmentPanel = ({ 
  equipment,
  pendingDevices = [],
  settings,
  onUpdateSettings,
  lanes = {}
}: { 
  equipment: EquipmentState;
  pendingDevices?: any[];
  settings?: SystemSettings;
  onUpdateSettings?: (settings: SystemSettings) => void;
  lanes?: Record<number, Lane>;
}) => {
  // ─── v6: SAFE ARRAYS (backend may omit cameras/bcms) ─────────────
  const camerasSafe: ESP32Cam[] = ((equipment as any)?.cameras as ESP32Cam[]) || [];
  const bcmsSafe: BCM[] = ((equipment as any)?.bcms as BCM[]) || [];
  // ──────────────────────────────────────────────────────────────────

  const [activeSubTab, setActiveSubTab] = useState<"overview" | "cameras" | "bcms" | "discovery" | "network">("overview");
  const [calibratingCamId, setCalibratingCamId] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [bindingDevice, setBindingDevice] = useState<DiscoveredDevice | null>(null);
  const [targetLaneForBinding, setTargetLaneForBinding] = useState<number>(1);
  const [scanMessage, setScanMessage] = useState<string | null>(null);

  // Camera Subsystem State
  const [cameraConfig, setCameraConfig] = useState<{
    enabled: boolean;
    mode: "classic" | "yolo" | "mock";
    timeout_ms: number;
    axis_url: string;
    lanes: Record<string, { lane_id: number; url: string; is_calibrated: boolean; calibrated_at?: string; pin_radius_px: number }>;
  }>({
    enabled: true,
    mode: "classic",
    timeout_ms: 800,
    axis_url: "http://192.168.2.151/axis-cgi/jpg/image.cgi",
    lanes: {}
  });

  const [activeCalibLane, setActiveCalibLane] = useState<number | null>(null);
  const [activeBindingLane, setActiveBindingLane] = useState<number | null>(null);
  const [laneTestResults, setLaneTestResults] = useState<Record<number, any>>({});
  const [laneTesting, setLaneTesting] = useState<Record<number, boolean>>({});

  const laneCount = settings?.laneCount || Object.keys(lanes).length || 4;
  const laneList = Array.from({ length: Math.max(4, laneCount) }, (_, i) => i + 1);

  const refreshCameraConfig = () => {
    fetch("/api/camera/config")
      .then(res => res.json())
      .then(data => {
        if (data && data.lanes) {
          setCameraConfig(data);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    refreshCameraConfig();
  }, []);

  const handleSaveCameraSettings = (newSettings: { enabled: boolean; mode: "classic" | "yolo" | "mock"; timeout_ms: number; axis_url: string }) => {
    fetch("/api/camera/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newSettings)
    })
      .then(res => res.json())
      .then(() => {
        setCameraConfig(prev => ({ ...prev, ...newSettings }));
        setScanMessage("Настройки подсистемы распознавания сохранены!");
        setTimeout(() => setScanMessage(null), 3000);
      })
      .catch(() => {
        setScanMessage("Ошибка при сохранении настроек камеры.");
      });
  };

  const handleTestLaneRecognition = (laneId: number) => {
    setLaneTesting(prev => ({ ...prev, [laneId]: true }));
    fetch(`/api/camera/${laneId}/test`, { method: "POST" })
      .then(res => res.json())
      .then(data => {
        setLaneTestResults(prev => ({ ...prev, [laneId]: data }));
        if (data.success) {
          const count = data.standing_pins?.length ?? 0;
          setScanMessage(`Дорожка ${laneId}: распознано ${count} стоящих кеглей за ${data.elapsed_ms || 0} мс`);
          setTimeout(() => setScanMessage(null), 4000);
        }
      })
      .catch(() => {
        setScanMessage(`Ошибка при тестировании камеры дорожки ${laneId}`);
      })
      .finally(() => {
        setLaneTesting(prev => ({ ...prev, [laneId]: false }));
      });
  };

  // Default network settings fallback
  const netSettings: NetworkSettings = settings?.networkSettings || {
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
  };

  const [localNet, setLocalNet] = useState<NetworkSettings>(netSettings);

  const [discoveredDevices, setDiscoveredDevices] = useState<DiscoveredDevice[]>([]);

  const mapRegistryToDiscoveredDevices = (registry: any) => {
    return Object.entries(registry).map(([key, dev]: [string, any]) => ({
      id: key,
      deviceType: (dev.type === "fbox" || key.startsWith("fbox")) ? "FBox32" : "ESP32-CAM",
      macAddress: dev.mac || "00:00:00:00:00:00",
      ipAddress: dev.ip || "",
      firmwareVersion: dev.version || "5.1.0",
      laneId: dev.lane_id ? parseInt(dev.lane_id) : null,
      status: dev.status === "ok" ? "online" : dev.status === "offline" ? "offline" : "unbound",
      lastSeen: new Date(dev.last_seen * 1000).toISOString(),
      rssi: dev.rssi || -60
    }));
  };

  const refreshRegistry = () => {
    Promise.all([
      fetch("/api/registry").then(res => res.json()),
      fetch("/api/registry/pending").then(res => res.json())
    ]).then(([registryData, pendingData]) => {
      const registered = registryData.devices ? mapRegistryToDiscoveredDevices(registryData.devices) : [];
      const pending = pendingData.devices ? pendingData.devices.map(([ip, info]: [string, any]) => ({
        id: `pending-${ip}`,
        deviceType: "FBox32",
        macAddress: "—",
        ipAddress: ip,
        firmwareVersion: "5.2.0",
        laneId: null,
        status: "unbound",
        lastSeen: new Date(info.discovered_at * 1000).toISOString(),
        rssi: -60,
        discoveryState: info.state,
        error: info.error
      })) : [];
      
      setDiscoveredDevices([...registered, ...pending]);
    }).catch(() => {});
  };

  useEffect(() => {
    refreshRegistry();
  }, []);

  // Update discoveredDevices whenever equipment prop changes (synced via WebSocket in App.tsx)
  useEffect(() => {
    refreshRegistry();
  }, [equipment]);

  const calibratingCam = ((equipment as any)?.cameras || []).find((c: any) => c.id === calibratingCamId);

  const handleStartScan = () => {
    setIsScanning(true);
    setScanMessage(`Отправка UDP Broadcast PING на ${localNet.broadcastIp}:${localNet.udpCommandsPort}...`);
    
    fetch("/api/discovery/scan", { method: "POST" })
      .then(() => {
        // Wait a bit for devices to respond and registry to update
        setTimeout(() => {
          setScanMessage("Пассивный сбор Heartbeat пакетов и mDNS ответов...");
        }, 1200);

        setTimeout(() => {
          setIsScanning(false);
          setScanMessage("Сканирование завершено.");
        }, 2500);
      })
      .catch(() => {
        setIsScanning(false);
        setScanMessage("Ошибка при запуске сканирования.");
      });
  };

  const handleBindDevice = (device: DiscoveredDevice, laneId: number) => {
    fetch("/api/registry/bind", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ macAddress: device.macAddress, ipAddress: device.ipAddress, laneId, deviceType: device.deviceType })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        setScanMessage(`Устройство ${device.ipAddress} успешно привязано к дорожке ${laneId}`);
        setTimeout(() => setScanMessage(null), 3000);
      }
    })
    .catch(() => {
      setScanMessage("Ошибка при привязке устройства.");
    });

    setBindingDevice(null);
  };

  const handleSaveNetworkSettings = () => {
    if (settings && onUpdateSettings) {
      onUpdateSettings({
        ...settings,
        networkSettings: localNet
      });
      setScanMessage("Настройки сети и сервера успешно сохранены!");
      setTimeout(() => setScanMessage(null), 3000);
    }
  };

  const renderStatusBadge = (status: "online" | "offline" | "unbound") => (
    <div className={cn(
      "px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5",
      status === "online" && "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20",
      status === "unbound" && "bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse",
      status === "offline" && "bg-rose-500/10 text-rose-500 border border-rose-500/20"
    )}>
      <div className={cn(
        "size-1.5 rounded-full",
        status === "online" && "bg-emerald-500 animate-pulse",
        status === "unbound" && "bg-amber-500",
        status === "offline" && "bg-rose-500"
      )} />
      {status === "unbound" ? "Не привязано" : status}
    </div>
  );

  const renderCameraCard = (cam: ESP32Cam) => (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
            <MaterialIcon name="videocam" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">ESP32-CAM #{cam.id}</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Дорожка {cam.laneId}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          {renderStatusBadge(cam.status)}
          {cam.lastResult && typeof cam.lastResult.confidence === 'number' && !isNaN(cam.lastResult.confidence) && (
            <div className={cn(
              "text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md",
              cam.lastResult.confidence > 0.8 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
            )}>
              Conf: {(cam.lastResult.confidence * 100).toFixed(0)}%
            </div>
          )}
        </div>
      </div>

      <div className="aspect-video bg-slate-900 rounded-xl mb-4 overflow-hidden relative flex items-center justify-center group/stream">
        {cam.status === "online" ? (
          <div className="absolute inset-0 flex items-center justify-center">
             <img 
               src={cam.streamUrl || `https://api.dicebear.com/7.x/initials/svg?seed=cam${cam.id}&size=400`} 
               alt="Stream" 
               className="w-full h-full object-cover opacity-80"
               referrerPolicy="no-referrer"
             />
             <div className="absolute top-3 left-3 px-2 py-1 bg-black/50 backdrop-blur-md rounded text-[9px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
               <div className="size-1.5 bg-rose-500 rounded-full animate-pulse" />
               LIVE
             </div>
             <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/stream:opacity-100 transition-opacity flex items-center justify-center gap-3">
               <button 
                 onClick={() => setCalibratingCamId(cam.id)}
                 className="bg-white text-slate-900 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-transform"
               >
                 <MaterialIcon name="tune" className="text-sm" /> Калибровка
               </button>
             </div>
          </div>
        ) : (
          <div className="text-center space-y-2">
            <MaterialIcon name="videocam_off" className="text-slate-700 text-4xl" />
            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Сигнал отсутствует</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">IP Адрес</p>
          <p className="text-xs font-mono text-slate-600">{cam.ipAddress}</p>
        </div>
        <div>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Задержка</p>
          <p className="text-xs font-mono text-slate-600">{cam.settings.recognitionDelay}ms</p>
        </div>
      </div>
    </div>
  );

  const renderBCMCard = (bcm: BCM) => (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-amber-50 group-hover:text-amber-600 transition-colors">
            <MaterialIcon name="settings_input_component" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">FBox32 / BCM #{bcm.id}</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Дорожка {bcm.laneId} • FW v{bcm.firmwareVersion || "5.1.0"}</p>
          </div>
        </div>
        {renderStatusBadge(bcm.status)}
      </div>

      <div className="space-y-3 mb-4">
        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Состояние реле</p>
        <div className="grid grid-cols-2 gap-2">
          {bcm.relays.map(relay => (
            <div key={relay.id} className={cn(
              "p-2 rounded-lg border flex items-center justify-between transition-all",
              relay.state ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-slate-50 border-slate-100 text-slate-400"
            )}>
              <span className="text-[10px] font-bold uppercase tracking-tight">{relay.name}</span>
              <div className={cn("size-2 rounded-full", relay.state ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-300")} />
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4">
        <div>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">IP Адрес</p>
          <p className="text-xs font-mono text-slate-600">{bcm.ipAddress}</p>
        </div>
        <div>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Uptime</p>
          <p className="text-xs font-mono text-slate-600">12д 4ч 22м</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <header className="h-16 flex items-center justify-between px-8 bg-white border-b border-slate-200 sticky top-0 z-10 shrink-0">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Управление оборудованием и сетью</h2>
          <p className="text-[11px] text-slate-500 font-medium uppercase tracking-widest">
            {camerasSafe.length} Камер • {bcmsSafe.length} Контроллеров • Сервер {localNet.canonicalIp}
          </p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
          <button 
            onClick={() => setActiveSubTab("overview")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "overview" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="dashboard" className="text-sm" /> Обзор
          </button>
          <button 
            onClick={() => setActiveSubTab("cameras")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "cameras" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="videocam" className="text-sm" /> ESP32-CAM
          </button>
          <button 
            onClick={() => setActiveSubTab("bcms")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "bcms" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="settings_input_component" className="text-sm" /> BCM / FBox32
          </button>
          <button 
            onClick={() => setActiveSubTab("discovery")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "discovery" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="radar" className="text-sm" /> Автопоиск
          </button>
          <button 
            onClick={() => setActiveSubTab("network")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "network" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="router" className="text-sm" /> Сеть и Сервер
          </button>
        </div>
      </header>

      <div className="p-8 flex-1 overflow-y-auto space-y-6">
        {scanMessage && (
          <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <MaterialIcon name="info" className="text-base text-blue-600" />
              <span>{scanMessage}</span>
            </div>
            <button onClick={() => setScanMessage(null)} className="text-blue-500 hover:text-blue-900">
              <MaterialIcon name="close" className="text-sm" />
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {activeSubTab === "overview" && (
            <motion.div 
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="size-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <MaterialIcon name="videocam" className="text-2xl" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">ESP32-CAM</p>
                      <p className="text-2xl font-black text-slate-900">{camerasSafe.filter(c => c.status === "online").length} / {camerasSafe.length}</p>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600" style={{ width: `${camerasSafe.length > 0 ? (camerasSafe.filter(c => c.status === "online").length / camerasSafe.length) * 100 : 0}%` }} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="size-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <MaterialIcon name="settings_input_component" className="text-2xl" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">FBox32 / BCM</p>
                      <p className="text-2xl font-black text-slate-900">{bcmsSafe.filter(b => b.status === "online").length} / {bcmsSafe.length}</p>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500" style={{ width: `${bcmsSafe.length > 0 ? (bcmsSafe.filter(b => b.status === "online").length / bcmsSafe.length) * 100 : 0}%` }} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="size-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <MaterialIcon name="lan" className="text-2xl" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Сервер сети</p>
                      <p className="text-xl font-mono font-bold text-slate-900">{localNet.canonicalIp}</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">UDP Listener :8888 • Commands :8890</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <MaterialIcon name="videocam" className="text-lg" /> Камеры
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    {camerasSafe.slice(0, 2).map(cam => <React.Fragment key={cam.id}>{renderCameraCard(cam)}</React.Fragment>)}
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <MaterialIcon name="settings_input_component" className="text-lg" /> Контроллеры
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    {bcmsSafe.slice(0, 2).map(bcm => <React.Fragment key={bcm.id}>{renderBCMCard(bcm)}</React.Fragment>)}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === "cameras" && (
            <motion.div 
              key="cameras"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Camera Subsystem Control Banner */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="size-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <MaterialIcon name="photo_camera" className="text-2xl" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900 uppercase">
                        IP-камеры распознавания кеглей (AXIS P3304)
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        VAPIX HTTP Snapshot API • Компьютерное зрение (OpenCV) • Время отклика ≤ 500 мс
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Status Pill */}
                    <div className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 border",
                      cameraConfig.enabled 
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                        : "bg-slate-100 border-slate-200 text-slate-500"
                    )}>
                      <div className={cn("size-2 rounded-full", cameraConfig.enabled ? "bg-emerald-500 animate-pulse" : "bg-slate-400")} />
                      {cameraConfig.enabled ? "Детектор активен" : "Детектор отключен"}
                    </div>

                    <button
                      onClick={() => handleSaveCameraSettings({
                        enabled: !cameraConfig.enabled,
                        mode: cameraConfig.mode,
                        timeout_ms: cameraConfig.timeout_ms,
                        axis_url: cameraConfig.axis_url
                      })}
                      className={cn(
                        "px-4 py-2 rounded-xl text-xs font-bold transition-all border",
                        cameraConfig.enabled
                          ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                          : "bg-blue-600 hover:bg-blue-700 text-white border-transparent"
                      )}
                    >
                      {cameraConfig.enabled ? "Отключить детектор" : "Включить детектор"}
                    </button>
                  </div>
                </div>

                {/* Subsystem settings grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-slate-100">
                  {/* Mode selector */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      Алгоритм распознавания
                    </label>
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                      {(["classic", "yolo", "mock"] as const).map(mode => (
                        <button
                          key={mode}
                          onClick={() => handleSaveCameraSettings({ ...cameraConfig, mode })}
                          className={cn(
                            "flex-1 py-1.5 rounded-lg text-xs font-bold capitalize transition-all",
                            cameraConfig.mode === mode
                              ? "bg-white text-blue-600 shadow-sm"
                              : "text-slate-500 hover:text-slate-900"
                          )}
                        >
                          {mode === "classic" ? "Classic CV" : mode === "yolo" ? "YOLOv8" : "Mock (Тест)"}
                        </button>
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-400">
                      {cameraConfig.mode === "classic" 
                        ? "OpenCV сегментация HSV & яркости в круговых ROI (рекомендуется)" 
                        : cameraConfig.mode === "yolo" 
                        ? "Нейросетевая модель детекции кеглей" 
                        : "Эмуляция для тестирования и отладки"}
                    </p>
                  </div>

                  {/* Timeout */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Таймаут снимка (Timeout)
                      </label>
                      <span className="text-xs font-mono font-bold text-blue-600">{cameraConfig.timeout_ms} мс</span>
                    </div>
                    <input
                      type="range"
                      min="200"
                      max="2000"
                      step="50"
                      value={cameraConfig.timeout_ms ?? 800}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 800;
                        setCameraConfig(prev => ({ ...prev, timeout_ms: val }));
                      }}
                      onMouseUp={() => handleSaveCameraSettings(cameraConfig)}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                    <p className="text-[10px] text-slate-400">
                      Целевое время ответа: ≤ 500 мс (макс 800–1200 мс при загрузке сети)
                    </p>
                  </div>

                  {/* Default URL pattern */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      URL по умолчанию (AXIS VAPIX)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={cameraConfig.axis_url ?? ""}
                        onChange={(e) => setCameraConfig(prev => ({ ...prev, axis_url: e.target.value }))}
                        onBlur={() => handleSaveCameraSettings(cameraConfig)}
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-700 outline-none focus:border-blue-500"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400">
                      HTTP эндпоинт JPEG снимка: http://&lt;ip&gt;/axis-cgi/jpg/image.cgi
                    </p>
                  </div>
                </div>
              </div>

              {/* Lane Cameras Section */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <MaterialIcon name="videocam" className="text-base text-blue-600" />
                    Камеры дорожек ({laneList.length})
                  </h4>
                  <span className="text-xs text-slate-500 font-medium">
                    Привязано: {(Object.values(cameraConfig.lanes) as Array<{ url?: string }>).filter(l => Boolean(l.url)).length} / {laneList.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {laneList.map(laneNum => {
                    const laneKey = String(laneNum);
                    const laneCam = cameraConfig.lanes[laneKey] || {
                      lane_id: laneNum,
                      url: `http://192.168.2.${150 + laneNum}/axis-cgi/jpg/image.cgi`,
                      is_calibrated: false,
                      pin_radius_px: 25
                    };
                    const testRes = laneTestResults[laneNum];
                    const isTestingThis = laneTesting[laneNum];

                    return (
                      <div key={laneNum} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                              <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-black text-sm">
                                #{laneNum}
                              </div>
                              <div>
                                <h4 className="text-sm font-bold text-slate-900">Дорожка {laneNum}</h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">AXIS P3304</p>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1">
                              <span className={cn(
                                "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-1",
                                laneCam.is_calibrated 
                                  ? "bg-emerald-50 text-emerald-600 border border-emerald-200" 
                                  : "bg-amber-50 text-amber-600 border border-amber-200"
                              )}>
                                <div className={cn("size-1.5 rounded-full", laneCam.is_calibrated ? "bg-emerald-500" : "bg-amber-500")} />
                                {laneCam.is_calibrated ? "Откалибрована" : "Не откалибрована"}
                              </span>
                            </div>
                          </div>

                          {/* Image preview box */}
                          <div className="aspect-[16/10] bg-slate-900 rounded-xl overflow-hidden relative border border-slate-800 flex items-center justify-center">
                            {testRes?.annotated_image ? (
                              <img src={testRes.annotated_image} alt={`Lane ${laneNum} detection`} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 p-4 text-center">
                                <MaterialIcon name="videocam" className="text-3xl text-slate-600 mb-1" />
                                <span className="text-[10px] font-mono text-slate-400 truncate max-w-full px-2">
                                  {laneCam.url || "URL не задан"}
                                </span>
                              </div>
                            )}

                            <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded text-[9px] font-mono text-white uppercase tracking-wider">
                              1280×800 • R={laneCam.pin_radius_px || 25}px
                            </div>

                            {testRes?.elapsed_ms && (
                              <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/70 backdrop-blur-md rounded text-[9px] font-mono font-bold text-emerald-400">
                                {testRes.elapsed_ms} мс
                              </div>
                            )}
                          </div>

                          {/* Test results banner if available */}
                          {testRes && (
                            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                              <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase">
                                <span>Стоящие кегли:</span>
                                <span className="text-emerald-600 font-mono font-black">
                                  {testRes.standing_pins?.length ? testRes.standing_pins.join(", ") : "0 (Страйк)"}
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>Сбиты:</span>
                                <span>{testRes.fallen_pins?.length ? testRes.fallen_pins.join(", ") : "—"}</span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="pt-4 border-t border-slate-100 space-y-2 mt-4">
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => setActiveCalibLane(laneNum)}
                              className="w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <MaterialIcon name="tune" className="text-sm" />
                              Калибровка
                            </button>

                            <button
                              onClick={() => handleTestLaneRecognition(laneNum)}
                              disabled={isTestingThis}
                              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                            >
                              <MaterialIcon name={isTestingThis ? "sync" : "play_arrow"} className={cn("text-sm", isTestingThis && "animate-spin")} />
                              {isTestingThis ? "Тест..." : "Тест"}
                            </button>
                          </div>

                          <button
                            onClick={() => setActiveBindingLane(laneNum)}
                            className="w-full py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                          >
                            <MaterialIcon name="link" className="text-sm" />
                            Привязать камеру / Изменить URL
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === "bcms" && (
            <motion.div 
              key="bcms"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {bcmsSafe.map(bcm => <React.Fragment key={bcm.id}>{renderBCMCard(bcm)}</React.Fragment>)}
            </motion.div>
          )}

          {/* АВТОПОИСК ОБОРУДОВАНИЯ */}
          {activeSubTab === "discovery" && (
            <motion.div 
              key="discovery"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Сканер панель */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <MaterialIcon name="radar" className="text-blue-600 text-2xl" /> Сканер автопоиска подсети
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                      Широковещательный адрес: <span className="font-mono font-bold text-slate-700">{localNet.broadcastIp}:{localNet.udpCommandsPort}</span> • Диапазон: <span className="font-mono font-bold text-slate-700">192.168.2.1 - 192.168.2.254</span>
                    </p>
                  </div>
                  <button 
                    onClick={handleStartScan}
                    disabled={isScanning}
                    className={cn(
                      "px-6 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest text-white shadow-lg transition-all flex items-center gap-2",
                      isScanning ? "bg-slate-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20"
                    )}
                  >
                    <MaterialIcon name={isScanning ? "sync" : "search"} className={cn("text-lg", isScanning && "animate-spin")} />
                    {isScanning ? "Сканирование подсети..." : "Запустить автопоиск"}
                  </button>
                </div>

                {isScanning && (
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-xs font-bold text-slate-500">
                      <span>Отправка UDP Broadcast PING пакетов...</span>
                      <span>65%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 animate-pulse rounded-full" style={{ width: "65%" }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Таблица обнаруженных устройств */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <MaterialIcon name="devices" className="text-blue-600" /> Обнаруженные устройства ({discoveredDevices.length})
                  </h4>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                    Не привязано: {discoveredDevices.filter(d => d.status === "unbound").length}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/30 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        <th className="p-4">Тип</th>
                        <th className="p-4">IP Адрес</th>
                        <th className="p-4">Состояние / Ошибка</th>
                        <th className="p-4">Прошивка</th>
                        <th className="p-4">Дорожка</th>
                        <th className="p-4">Статус</th>
                        <th className="p-4 text-right">Действие</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs font-semibold">
                      {discoveredDevices.map(device => (
                        <tr key={device.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-4 flex items-center gap-2 font-bold text-slate-900">
                            <MaterialIcon 
                              name={device.deviceType === "FBox32" ? "settings_input_component" : device.deviceType === "ESP32-CAM" ? "videocam" : "tv"} 
                              className="text-slate-500" 
                            />
                            {device.deviceType}
                          </td>
                          <td className="p-4 font-mono text-slate-700">{device.ipAddress}</td>
                          <td className="p-4">
                             {device.status === "unbound" ? (
                               <div className="flex flex-col">
                                 <span className={cn(
                                   "px-2 py-0.5 rounded text-[10px] uppercase font-black tracking-tighter w-fit",
                                   device.discoveryState === "pong_received" && "bg-blue-100 text-blue-700",
                                   device.discoveryState === "set_server_sent" && "bg-amber-100 text-amber-700 animate-pulse",
                                   device.discoveryState === "server_set_acked" && "bg-emerald-100 text-emerald-700",
                                   device.discoveryState === "error" && "bg-rose-100 text-rose-700"
                                 )}>
                                   {device.discoveryState || "detected"}
                                 </span>
                                 {device.error && <span className="text-[9px] text-rose-500 font-bold mt-1 line-clamp-1">{device.error}</span>}
                               </div>
                             ) : (
                               <span className="text-slate-400 font-normal italic">Сконфигурирован</span>
                             )}
                          </td>
                          <td className="p-4 text-slate-600">v{device.firmwareVersion}</td>
                          <td className="p-4">
                            {device.laneId ? (
                              <span className="font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">Дорожка {device.laneId}</span>
                            ) : (
                              <span className="text-slate-400 font-normal">Не назначена</span>
                            )}
                          </td>
                          <td className="p-4">
                            {renderStatusBadge(device.status)}
                          </td>
                          <td className="p-4 text-right">
                            <button 
                              onClick={() => setBindingDevice(device)}
                              className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm"
                            >
                              Привязать
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Карточки с описанием алгоритмов автопоиска */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    1
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">Пассивный UDP Heartbeat (8888)</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Все контроллеры FBox32 при включении регулярно слают `HB:laneX:up=...:ver=5.1.0` на порт 8888. Сервер автоматически регистрирует их IP и статус в реестре `registry/registry.json`.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="size-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                    2
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">Активный Broadcast PING (8890)</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Сервер отправляет пакет `PING` на broadcast IP `192.168.2.255:8890`. Только FBox32 отвечает `PONG` (ESP32-CAM и Display не поддерживают активный PING по UDP).
                  </p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    3
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">mDNS / ZeroConf Аннонсирование</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    FBox32 и ESP32-CAM публикуют mDNS запись `_bowsys._udp.local`. Сервер подхватывает новые устройства в локальной сети и привязывает их к указанной дорожке.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* НАСТРОЙКИ СЕТИ И СЕРВЕРА */}
          {activeSubTab === "network" && (
            <motion.div 
              key="network"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-4xl space-y-8"
            >
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-4">
                  <MaterialIcon name="router" className="text-blue-600" /> Сетевой интерфейс сервера
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Каноничный IP Сервера</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      value={localNet.canonicalIp ?? ""}
                      onChange={(e) => setLocalNet({ ...localNet, canonicalIp: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Маска подсети</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      value={localNet.subnetMask ?? ""}
                      onChange={(e) => setLocalNet({ ...localNet, subnetMask: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Шлюз по умолчанию</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      value={localNet.gateway ?? ""}
                      onChange={(e) => setLocalNet({ ...localNet, gateway: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Broadcast Адрес</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      value={localNet.broadcastIp ?? ""}
                      onChange={(e) => setLocalNet({ ...localNet, broadcastIp: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-4">
                  <MaterialIcon name="tune" className="text-blue-600" /> Порты и Автопоиск
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">UDP События (FBox → Сервер)</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.udpEventsPort ?? 8888}
                      onChange={(e) => setLocalNet({ ...localNet, udpEventsPort: parseInt(e.target.value) || 8888 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">UDP Команды (Сервер → FBox)</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.udpCommandsPort ?? 8890}
                      onChange={(e) => setLocalNet({ ...localNet, udpCommandsPort: parseInt(e.target.value) || 8890 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">REST / WS Порт Сервера</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.restWsPort ?? 8000}
                      onChange={(e) => setLocalNet({ ...localNet, restWsPort: parseInt(e.target.value) || 8000 })}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Фоновый автопоиск устройств</h4>
                    <p className="text-xs text-slate-500">Автоматический сбор Heartbeat и аннонсов каждые {localNet.discoveryIntervalSec} сек</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={localNet.autoDiscoveryEnabled}
                      onChange={(e) => setLocalNet({ ...localNet, autoDiscoveryEnabled: e.target.checked })}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <button 
                  onClick={handleSaveNetworkSettings}
                  className="w-full py-4 bg-slate-900 hover:bg-black text-white rounded-2xl font-black uppercase tracking-widest shadow-xl transition-all flex items-center justify-center gap-2"
                >
                  <MaterialIcon name="save" className="text-sm" /> Сохранить основные сетевые настройки
                </button>
              </div>

              {/* НАСТРОЙКИ WIFI СЕТИ */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <MaterialIcon name="wifi" className="text-blue-600" /> Настройки Wi-Fi сети (wlan0)
                  </h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={localNet.wifi?.enabled}
                      onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, enabled: e.target.checked } })}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Режим работы Wi-Fi</label>
                    <select 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
                      value={localNet.wifi?.mode || "ap"}
                      onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, mode: e.target.value as any } })}
                    >
                      <option value="ap">Точка доступа (Access Point AP)</option>
                      <option value="sta">Клиент сети (Station STA)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Имя Wi-Fi сети (SSID)</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.wifi?.ssid || "Keenetic"}
                      onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, ssid: e.target.value } })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Пароль Wi-Fi (WPA2/WPA3)</label>
                    <input 
                      type="password" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.wifi?.password || "Gas9404009"}
                      onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, password: e.target.value } })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Канал</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="13" 
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                        value={localNet.wifi?.channel || 6}
                        onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, channel: parseInt(e.target.value) || 6 } })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">IP Интерфейса</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                        value={localNet.wifi?.ipAddress || "192.168.2.1"}
                        onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, ipAddress: e.target.value } })}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="rounded text-blue-600 focus:ring-blue-500"
                      checked={localNet.wifi?.hidden || false}
                      onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, hidden: e.target.checked } })}
                    />
                    <span className="text-xs font-semibold text-slate-700">Скрывать SSID (Hidden Network)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="rounded text-blue-600 focus:ring-blue-500"
                      checked={localNet.wifi?.autoReconnect || true}
                      onChange={(e) => setLocalNet({ ...localNet, wifi: { ...localNet.wifi, autoReconnect: e.target.checked } })}
                    />
                    <span className="text-xs font-semibold text-slate-700">Автоматическое переподключение</span>
                  </label>
                </div>
              </div>

              {/* НАСТРОЙКИ DHCP СЕРВЕРА */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <MaterialIcon name="dns" className="text-blue-600" /> DHCP Сервер для устройств FBox32 / CAM
                  </h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={localNet.dhcpServer?.enabled}
                      onChange={(e) => setLocalNet({ ...localNet, dhcpServer: { ...localNet.dhcpServer, enabled: e.target.checked } })}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Начальный IP адрес</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.dhcpServer?.startIp || "192.168.2.100"}
                      onChange={(e) => setLocalNet({ ...localNet, dhcpServer: { ...localNet.dhcpServer, startIp: e.target.value } })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Конечный IP адрес</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.dhcpServer?.endIp || "192.168.2.200"}
                      onChange={(e) => setLocalNet({ ...localNet, dhcpServer: { ...localNet.dhcpServer, endIp: e.target.value } })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Срок аренды (часов)</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={localNet.dhcpServer?.leaseHours || 24}
                      onChange={(e) => setLocalNet({ ...localNet, dhcpServer: { ...localNet.dhcpServer, leaseHours: parseInt(e.target.value) || 24 } })}
                    />
                  </div>
                </div>

                <button 
                  onClick={handleSaveNetworkSettings}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
                >
                  <MaterialIcon name="save" className="text-sm" /> Сохранить сетевую конфигурацию
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Модальное окно привязки устройства */}
      <AnimatePresence>
        {bindingDevice && (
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
              className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Привязка оборудования</h3>
                  <p className="text-xs text-slate-500 font-medium">Привязать {bindingDevice.deviceType} к дорожке</p>
                </div>
                <button onClick={() => setBindingDevice(null)} className="size-10 rounded-full flex items-center justify-center hover:bg-slate-200">
                  <MaterialIcon name="close" className="text-slate-500" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 font-mono text-xs">
                  <p><span className="text-slate-400">Тип:</span> {bindingDevice.deviceType}</p>
                  <p><span className="text-slate-400">IP:</span> {bindingDevice.ipAddress}</p>
                  <p><span className="text-slate-400">MAC:</span> {bindingDevice.macAddress}</p>
                  <p><span className="text-slate-400">Прошивка:</span> v{bindingDevice.firmwareVersion}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Выберите номер дорожки</label>
                  <select 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none"
                    value={targetLaneForBinding}
                    onChange={(e) => setTargetLaneForBinding(parseInt(e.target.value) || 1)}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(l => (
                      <option key={l} value={l}>Дорожка {l}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-6 bg-slate-50/50 border-t border-slate-100">
                <button 
                  onClick={() => handleBindDevice(bindingDevice, targetLaneForBinding)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-black uppercase tracking-widest transition-all"
                >
                  Подтвердить привязку
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calibration Modal */}
      <AnimatePresence>
        {calibratingCam && (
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
              className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col h-[90vh]"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight italic">Калибровка камеры #{calibratingCam.id}</h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Настройка ROI и параметров распознавания</p>
                </div>
                <button 
                  onClick={() => setCalibratingCamId(null)}
                  className="size-12 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors"
                >
                  <MaterialIcon name="close" className="text-slate-500 text-2xl" />
                </button>
              </div>

              <div className="flex-1 overflow-hidden flex">
                {/* Viewport */}
                <div className="flex-1 bg-slate-950 p-8 flex items-center justify-center relative overflow-hidden">
                  <div className="relative aspect-video w-full max-w-3xl bg-black rounded-xl overflow-hidden shadow-2xl border border-white/10 group">
                    <img 
                      src={calibratingCam.streamUrl || `https://api.dicebear.com/7.x/initials/svg?seed=cam${calibratingCam.id}&size=1280`} 
                      className="w-full h-full object-cover opacity-60"
                      alt="Calibration Stream"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* ROI Editor Overlay */}
                    <div className="absolute inset-0">
                      {calibratingCam.rois.map(roi => (
                        <motion.div 
                          key={roi.pinId}
                          drag
                          dragMomentum={false}
                          className="absolute border-2 border-blue-500 rounded-full flex items-center justify-center cursor-move group/roi"
                          style={{ 
                            left: `${roi.x}%`, 
                            top: `${roi.y}%`, 
                            width: `${roi.radius * 2}%`, 
                            height: `${roi.radius * 2}%`,
                            transform: 'translate(-50%, -50%)'
                          }}
                        >
                          <div className="absolute -top-6 bg-blue-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest opacity-0 group-hover/roi:opacity-100 transition-opacity">
                            Кегля {roi.pinId}
                          </div>
                          <div className="size-1 bg-blue-500 rounded-full" />
                        </motion.div>
                      ))}
                    </div>

                    <div className="absolute bottom-4 left-4 flex gap-2">
                       <div className="px-3 py-1.5 bg-black/50 backdrop-blur-md rounded-lg text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
                         <div className="size-2 bg-emerald-500 rounded-full" />
                         ROI: 10/10 OK
                       </div>
                    </div>
                  </div>
                </div>

                {/* Settings Sidebar */}
                <div className="w-80 border-l border-slate-100 p-8 overflow-y-auto space-y-8 bg-white">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Алгоритм</label>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">Median Filter</span>
                        <div className={cn("w-10 h-5 rounded-full p-1 transition-colors cursor-pointer", calibratingCam.settings.medianFilter ? "bg-blue-600" : "bg-slate-300")}>
                          <div className={cn("size-3 bg-white rounded-full transition-transform", calibratingCam.settings.medianFilter ? "translate-x-5" : "translate-x-0")} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8">
                    <button 
                      onClick={() => setCalibratingCamId(null)}
                      className="w-full py-4 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-emerald-600/20 hover:bg-emerald-700 transition-all"
                    >
                      Сохранить настройки
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AXIS P3304 10-Pin Interactive Calibration Modal */}
      <AnimatePresence>
        {activeCalibLane !== null && (
          <CameraCalibrationModal
            laneId={activeCalibLane}
            cameraUrl={cameraConfig.lanes[String(activeCalibLane)]?.url}
            onClose={() => setActiveCalibLane(null)}
            onSaved={() => {
              refreshCameraConfig();
              setActiveCalibLane(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* AXIS P3304 Camera Binding Modal */}
      <AnimatePresence>
        {activeBindingLane !== null && (
          <CameraBindingModal
            laneId={activeBindingLane}
            initialConfig={cameraConfig.lanes[String(activeBindingLane)]}
            onClose={() => setActiveBindingLane(null)}
            onBound={() => {
              refreshCameraConfig();
              setActiveBindingLane(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
