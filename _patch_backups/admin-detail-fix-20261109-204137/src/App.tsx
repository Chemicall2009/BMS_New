import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import { AdminPanel, type AdminSection } from "./modules/Admin/AdminPanel";
import { TvPanel } from "./modules/TvPanel/TvPanel";
import { ServerLogs } from "./modules/Server/ServerLogs";
import { EquipmentPanel } from "./modules/Equipment/EquipmentPanel";
import { Lane, Tariff, SystemSettings, Stats } from "./types";
import { VersionBadge } from "./modules/Admin/VersionBadge";
import { FBoxMonitor } from "./modules/Debug/FBoxMonitor";
import { CameraLiveView } from "./modules/Equipment/CameraLiveView";
import { TimeSyncBadge } from "./components/TimeSyncBadge";
import { SystemPanel } from "./modules/Admin/SystemPanel";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MaterialIcon = ({ name, className }: { name: string; className?: string }) => (
  <span className={cn("material-symbols-outlined", className)}>{name}</span>
);

// ── URL routing ───────────────────────────────────────
type Tab = "admin" | "tv" | "server" | "equipment" | "fbox-debug" | "camera-live" | "system";
// v6.0.11: safety net — convert snake_case lane to camelCase if backend slips
function normalizeLane(lane: any): any {
  if (!lane || typeof lane !== "object") return lane;
  if (lane.timeLeft !== undefined || lane.currentPlayerIndex !== undefined) return lane;
  const m: Record<string, string> = {
    time_left_min: "timeLeft", duration_min: "duration",
    current_frame: "currentFrame", current_player_idx: "currentPlayerIndex",
    ball_in_frame: "ballInFrame", standing_pins: "standingPins",
    spd_valid: "spdValid", is_paid: "isPaid",
    payment_type: "paymentType", shot_state: "shotState",
    game_over: "gameOver", game_count_left: "gameCountLeft",
    game_count_played: "gameCountPlayed", owed_minutes: "owedMinutes",
    last_game: "lastGame", intermission_started_at: "intermissionStartedAt",
    linked_lane_id: "linkedLaneId",
  };
  const out: any = {};
  for (const [k, v] of Object.entries(lane)) {
    out[m[k] || k] = v;
  }
  return out;
}

type AdminRouteSection = AdminSection;
const ADMIN_SECTIONS: AdminRouteSection[] = ["lanes", "dashboard", "stats", "prices", "settings", "messages", "tv-messages", "system"];

function parseRoute(): { tab: Tab; lane?: number; adminSection?: AdminRouteSection } {
  const p = window.location.pathname;
  const tv = p.match(/^\/tv(?:\/(\d+))?/);
  if (tv) return { tab: "tv", lane: tv[1] ? Number(tv[1]) : 1 };
  if (p.startsWith("/admin/fbox-debug")) return { tab: "fbox-debug" };
  if (p.startsWith("/admin/system")) return { tab: "system" };
  if (p.startsWith("/system")) return { tab: "system" };
  if (p.startsWith("/admin/camera-live")) return { tab: "camera-live" };
  if (p.startsWith("/server")) return { tab: "server" };
  if (p.startsWith("/equipment")) return { tab: "equipment" };
  if (p.startsWith("/admin")) {
    const m = p.match(/^\/admin\/([a-z-]+)/);
    const sec = m?.[1] as AdminRouteSection | undefined;
    return { tab: "admin", adminSection: sec && ADMIN_SECTIONS.includes(sec) ? sec : "lanes" };
  }
  return { tab: "admin", adminSection: "lanes" };
}

// ── Toasts (ошибки API видны оператору) ──────────────
function notify(text: string, kind: "error" | "success" = "error") {
  try { window.dispatchEvent(new CustomEvent("bowsys:toast", { detail: { text, kind } })); } catch {}
}

// ── REST helpers ─────────────────────────────────────
async function postJson(url: string, body?: any) {
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) notify(`Ошибка ${r.status}`);
    return await r.json().catch(() => null);
  } catch { notify("Нет связи с сервером"); return null; }
}
async function putJson(url: string, body?: any) {
  try {
    const r = await fetch(url, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    if (!r.ok) notify(`Ошибка ${r.status}`);
    return await r.json().catch(() => null);
  } catch { notify("Нет связи с сервером"); return null; }
}
async function patchJson(url: string, body?: any) {
  try {
    const r = await fetch(url, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    if (!r.ok) notify(`Ошибка ${r.status}`);
    return await r.json().catch(() => null);
  } catch { notify("Нет связи с сервером"); return null; }
}
async function delJson(url: string) {
  try {
    const r = await fetch(url, { method: "DELETE" });
    if (!r.ok) notify(`Ошибка ${r.status}`);
    return await r.json().catch(() => null);
  } catch { notify("Нет связи с сервером"); return null; }
}

function TvConnectionOverlay() {
  const [online, setOnline] = React.useState(true);
  const [since, setSince] = React.useState<number>(Date.now());
  React.useEffect(() => {
    let alive = true;
    const ping = () => {
      fetch("/api/health", { cache: "no-store" })
        .then(r => { if (alive) { setOnline(r.ok); if (!r.ok) setSince(Date.now()); } })
        .catch(() => { if (alive) { setOnline(false); setSince(Date.now()); } });
    };
    ping();
    const t = setInterval(ping, 4000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  if (online) return null;
  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center bg-slate-950/90 backdrop-blur-sm">
      <div className="text-center px-10 py-8 rounded-3xl border border-rose-500/40 bg-slate-900/80 shadow-2xl">
        <div className="mx-auto mb-4 size-16 rounded-full bg-rose-500/15 flex items-center justify-center">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fb7185" strokeWidth="2" strokeLinecap="round">
            <path d="M1 1l22 22" /><path d="M16.7 13.3A6 6 0 0 0 8.6 8.2" />
            <path d="M5 12.5a10 10 0 0 1 4.2-2.4" /><path d="M8.5 16.3a5 5 0 0 1 5.6-1.1" />
            <path d="M12 20h.01" />
          </svg>
        </div>
        <p className="text-rose-300 text-2xl font-black uppercase italic tracking-wide">Нет связи с сервером</p>
        <p className="text-slate-400 text-sm font-bold uppercase tracking-[0.25em] mt-2">Переподключение…</p>
        <p className="text-slate-600 text-[11px] mt-4">Проверьте кабель/сеть. Панель восстановится автоматически.</p>
        <p className="text-slate-600 text-[10px] mt-1">нет ответа {Math.max(1, Math.round((Date.now() - since) / 1000))} с</p>
      </div>
    </div>
  );
}

export default function App() {

  // toasts listener
  React.useEffect(() => {
    const h = (e: any) => {
      const t = { id: Date.now() + Math.random(), text: String(e.detail?.text || "Ошибка"), kind: e.detail?.kind || "error" };
      setToasts(prev => [...prev.slice(-3), t]);
      setTimeout(() => setToasts(prev => prev.filter(x => x.id !== t.id)), 4000);
    };
    window.addEventListener("bowsys:toast", h);
    return () => window.removeEventListener("bowsys:toast", h);
  }, []);

  // v4: TV panel requests lane refresh (WS may be delayed)
  React.useEffect(() => {
    const handler = (e: any) => {
      const { lane_id } = e.detail || {};
      if (!lane_id) return;
      // Refetch from backend
      fetch(`/api/lanes/${lane_id}`)
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data && data.lane) {
            setLanes((prev: any) => ({ ...prev, [lane_id]: data.lane }));
          }
        })
        .catch(() => {});
    };
    window.addEventListener("tv:lane-changed", handler);
    return () => window.removeEventListener("tv:lane-changed", handler);
  }, []);


  const initial = parseRoute();
  const [activeTab, setActiveTab] = useState<Tab>(initial.tab);
  const [adminSection, setAdminSection] = useState<AdminRouteSection>(initial.adminSection ?? "lanes");
  const [selectedTvLane, setSelectedTvLane] = useState<number>(initial.lane ?? 1);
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
    clubName: "Боулинг Центр", currency: "RUB", taxRate: 0,
    tvSettings: { themeId: "modern-dark", resolution: "1920x1080", scale: 100, showSpeed: true, showAverage: true, eventAnimations: true, showLeader: true, autoRefreshInterval: 30 },
    dbSettings: { type: "sqlite", path: "./bowling.db" },
    mqttSettings: { enabled: false, brokerUrl: "mqtt://localhost", port: 1883, clientId: "bowling_server", topicPrefix: "bowling/lanes" },
    networkSettings: { canonicalIp: "192.168.2.20", subnetMask: "255.255.255.0", gateway: "192.168.2.1", broadcastIp: "192.168.2.255", udpEventsPort: 8888, udpCommandsPort: 8890, restWsPort: 3000, autoDiscoveryEnabled: true, discoveryIntervalSec: 30, mdnsPrefix: "bowsys-lane" },
  } as any);
  const [wsOnline, setWsOnline] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; text: string; kind: string }[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalRevenue: 0, gamesToday: 0, activeLanes: 0, hourlyRevenue: [],
    centerLoad: 0, mqttStatus: "connected", activityLogs: [],
    currentShift: { id: "1", startTime: new Date().toISOString(), isOpen: true, revenue: 0, previousShiftRevenue: 0 },
    equipment: { cameras: [], bcms: [] },
  } as any);


  // Sidebar collapse (persistent) + mobile drawer
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try { return localStorage.getItem("bowsys_sidebar_collapsed") === "1"; } catch { return false; }
  });
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" && window.innerWidth < 768
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    try { localStorage.setItem("bowsys_sidebar_collapsed", sidebarCollapsed ? "1" : "0"); } catch {}
  }, [sidebarCollapsed]);

  // PWA service worker (register only in production build)
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    if (!(import.meta as any).env?.PROD) return;
    navigator.serviceWorker.register("/sw.js").catch(e => {
      console.warn("[PWA] SW register failed:", e);
    });
  }, []);

  // ── Navigation ───────────────────────────────────────
  const navigate = useCallback((path: string) => {
    if (window.location.pathname === path) return;
    history.pushState({}, "", path);
    const r = parseRoute();
    setActiveTab(r.tab);
    if (r.adminSection) setAdminSection(r.adminSection);
    if (r.lane) setSelectedTvLane(r.lane);
  }, []);

  useEffect(() => {
    const onPop = () => {
      const r = parseRoute();
      setActiveTab(r.tab);
      if (r.adminSection) setAdminSection(r.adminSection);
      if (r.lane) setSelectedTvLane(r.lane);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // ── Equipment helper ─────────────────────────────────
  const updateEquipmentFromRegistry = useCallback((registry: any) => {
    const bcms: any[] = [];
    const cameras: any[] = [];
    Object.entries(registry || {}).forEach(([key, dev]: [string, any]) => {
      if (!dev || typeof dev !== "object") return;
      if (dev.type === "fbox" || key.startsWith("fbox")) {
        bcms.push({
          id: dev.lane_id || key.replace("fbox_lane", ""),
          laneId: parseInt(dev.lane_id) || 1,
          status: dev.status === "ok" ? "online" : dev.status === "offline" ? "offline" : "unbound",
          lastHeartbeat: dev.last_seen ? new Date(dev.last_seen * 1000).toISOString() : new Date().toISOString(),
          ipAddress: dev.ip || "",
          uptimeSec: Number(dev.uptime_s) || 0,
          firmwareVersion: dev.version || "5.1.0",
          inputs: dev.inputs || {},
          rssi: typeof dev.rssi === "number" ? dev.rssi : null,
          relays: [
            { id: 1, name: "Питание", state: dev.relays?.PWR === 1 },
            { id: 2, name: "Цикл", state: dev.relays?.CYC === 1 },
            { id: 3, name: "1/2 Цикла", state: dev.relays?.["1_2"] === 1 },
          ],
        });
      } else if (dev.type === "camera" || key.startsWith("cam")) {
        cameras.push({
          id: dev.lane_id || key.replace("cam_lane", ""),
          laneId: parseInt(dev.lane_id) || 1,
          status: dev.status === "ok" ? "online" : dev.status === "offline" ? "offline" : "unbound",
          lastHeartbeat: dev.last_seen ? new Date(dev.last_seen * 1000).toISOString() : new Date().toISOString(),
          ipAddress: dev.ip || "",
          firmwareVersion: dev.version || "1.2.0",
          rois: [],
          settings: { threshold: 120, adaptiveK: 0.8, medianFilter: true, recognitionDelay: 2500 },
        });
      }
    });
    setStats((prev: any) => ({ ...prev, equipment: { bcms, cameras } }));
  }, []);

  // ── Initial REST fetch ─────────────────────────────
  useEffect(() => {
    fetch("/api/lanes").then(r => r.json()).then(d => {
      if (Array.isArray(d?.lanes)) {
        const map: Record<number, Lane> = {};
        d.lanes.forEach((l: any) => { map[l.id] = l; });
        setLanes(map);
      }
    }).catch(() => {});
    fetch("/api/settings").then(r => r.json()).then(d => d?.settings && setSettings(d.settings)).catch(() => {});
    fetch("/api/tariffs").then(r => r.json()).then(d => Array.isArray(d?.tariffs) && setTariffs(d.tariffs)).catch(() => {});
    fetch("/api/stats").then(r => r.json()).then(d => d?.stats && setStats((prev: any) => ({ ...prev, ...d.stats }))).catch(() => {});
    fetch("/api/logs").then(r => r.json()).then(d => Array.isArray(d?.logs) && setLogs(d.logs.map((l: any) => l.line || l.message || String(l)).slice(-200))).catch(() => {});
    const settingsTimer = setInterval(() => {
      fetch(`/api/settings?_=${Date.now()}`, { cache: "no-store" })
        .then(r => r.json()).then(d => { if (d?.settings) setSettings(d.settings); })
        .catch(() => {});
    }, 8000);
    const onFocus = () => {
      fetch(`/api/settings?_=${Date.now()}`, { cache: "no-store" })
        .then(r => r.json()).then(d => { if (d?.settings) setSettings(d.settings); })
        .catch(() => {});
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    const lanesTimer = setInterval(() => {
      fetch("/api/lanes", { cache: "no-store" }).then(r => r.json()).then(d => {
        if (!Array.isArray(d?.lanes)) return;
        setLanes(prev => {
          const map: Record<number, any> = { ...prev };
          d.lanes.forEach((l: any) => { map[l.id] = { ...(map[l.id] || {}), ...l, id: l.id }; });
          return map;
        });
      }).catch(() => {});
    }, 5000);
    const logsTimer = setInterval(() => {
      fetch("/api/logs").then(r => r.json()).then(d => {
        if (Array.isArray(d?.logs)) setLogs(d.logs.map((l: any) => l.line || l.message || String(l)).slice(-200));
      }).catch(() => {});
    }, 3000);
    return () => {
      clearInterval(logsTimer); clearInterval(lanesTimer); clearInterval(settingsTimer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, []);

  // ── Native WebSocket ───────────────────────────────
  useEffect(() => {
    let closed = false;
    let reconnect: any = null;
    let ws: WebSocket | null = null;

    const connect = () => {
      if (closed) return;
      const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
      try { ws = new WebSocket(`${proto}//${window.location.host}/ws`); } catch { return; }

      ws.onopen = () => {
        setWsOnline(true);
        setLogs(prev => [...prev, "[WS] connected"].slice(-200));
      };
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          const { type, data } = msg || {};
          if (type === "INIT_STATE") {
            if (Array.isArray(data?.lanes)) {
              const map: Record<number, Lane> = {};
              data.lanes.forEach((l: any) => { map[l.id] = l; });
              setLanes(map);
            }
            if (data?.registry) updateEquipmentFromRegistry(data.registry);
            if (data?.settings) setSettings(data.settings);
            if (Array.isArray(data?.tariffs)) setTariffs(data.tariffs);
            if (data?.stats) setStats((prev: any) => ({ ...prev, ...data.stats }));
            if (Array.isArray(data?.logs)) setLogs(data.logs.map((l: any) => l.line || l.message || String(l)).slice(-200));
            return;
          }
          if (type === "STATUS" || type === "GAME_UPDATE") {
            const lane = data?.lane;
            const lid = data?.lane_id ?? lane?.id;
            if (lane && lid) setLanes(prev => {
              const old = (prev[lid] as any) || {};
              const merged: any = { ...old, ...lane, id: lid };
              // BoWSys: preserve theme if not present in update (prevents phantom theme flashes)
              if (!("theme" in lane)) {
                merged.theme = (old as any).theme ?? null;
              }
              return { ...prev, [lid]: merged };
            });
            return;
          }
          if (type === "SETTINGS_UPDATE" && data?.settings) { setSettings(data.settings); return; }
          if (type === "TARIFFS_UPDATE" && Array.isArray(data?.tariffs)) { setTariffs(data.tariffs); return; }
          if (type === "STATS_UPDATE" && data?.stats) { setStats((prev: any) => ({ ...prev, ...data.stats })); return; }
          if (type === "SHOT_EVENT") {
            setLogs(prev => [...prev, `[FBox32] Дорожка ${data?.lane_id}: ${data?.state || "Бросок"} (spd: ${data?.speed_cms || 0} cm/s)`].slice(-200));
            return;
          }
          if (type === "SERVER_LOG") {
            const line = data?.line || data?.message || "";
            if (line) setLogs(prev => [...prev, line].slice(-200));
            return;
          }
          if (type === "GAME_OVER") {
            setLogs(prev => [...prev, `[GAME_OVER] Дорожка ${data?.lane_id}: победитель ${data?.winner}`].slice(-200));
            // v9: force-refetch lane — GAME_OVER не несёт полный lane объект
            const _lid = Number(data?.lane_id);
            if (!isNaN(_lid)) {
              fetch(`/api/lanes/${_lid}`)
                .then(r => r.ok ? r.json() : null)
                .then(j => { if (j?.lane) setLanes(prev => ({ ...prev, [_lid]: { ...j.lane, id: _lid } })); })
                .catch(() => {});
            }
            return;
          }
          if (type === "PLAYERS_UPDATED") {
            const lid = Number(data?.lane_id);
            if (!isNaN(lid)) setLanes(prev => {
              const lane = prev[lid]; if (!lane) return prev;
              const players = (lane.players || []).map((p: any, i: number) => {
                const upd = (data.players || []).find((x: any) => Number(x.slot) === i);
                return upd ? { ...p, name: upd.name } : p;
              });
              return { ...prev, [lid]: { ...lane, players } };
            });
            return;
          }
          if (type === "REGISTRY_UPDATE" && data?.devices) { updateEquipmentFromRegistry(data.devices); return; }
          if (type === "DISCOVERY_UPDATE") {
            if (data?.registered) updateEquipmentFromRegistry(data.registered);
            if (data?.pending) setPendingDevices(data.pending);
            return;
          }
        } catch {}
      };
      ws.onclose = () => {
        setWsOnline(false);
        if (!closed) reconnect = setTimeout(connect, 2000);
      };
      ws.onerror = () => {};
    };
    connect();

    return () => {
      closed = true;
      if (reconnect) clearTimeout(reconnect);
      try { ws?.close(); } catch {}
    };
  }, [updateEquipmentFromRegistry]);

  // ── Actions (all REST) ──────────────────────────────
  const handleStartGame = (laneId: number, players: string[], duration: number, tariffId: string, paymentType: "prepaid" | "postpaid", tone: string = "standard") => {
    const tariff = (tariffs || []).find((t: any) => t.id === tariffId);
    postJson(`/api/lanes/${laneId}/start`, { players, duration, tariff, payment_type: paymentType, mode: "time", games: 0, tone });
  };
  const handlePauseGame = (laneId: number) => postJson(`/api/lanes/${laneId}/pause`);
  const handleResumeGame = (laneId: number) => postJson(`/api/lanes/${laneId}/resume`);
  const handleSetPaid = (laneId: number, isPaid: boolean) => postJson(`/api/lanes/${laneId}/paid`, { is_paid: isPaid });
  const handleOpenShift = () => postJson(`/api/shift/open`);
  const handleCloseShift = () => postJson(`/api/shift/close`);
  const handleSimulateThrow = (laneId: number) => postJson(`/api/lanes/${laneId}/manual_shot`, {
    pins_hit: Math.floor(Math.random() * 11),
    speed_cms: 700 + Math.floor(Math.random() * 300),
  });
  const handleAddTime = (laneId: number, minutes: number) => postJson(`/api/lanes/${laneId}/extend`, { add_minutes: minutes });
  const handleStopGame = (laneId: number) => postJson(`/api/lanes/${laneId}/stop`);
  const handleUpdateGameSettings = (laneId: number, duration?: number, tariffId?: string) => patchJson(`/api/lanes/${laneId}`, { duration, tariffId });
  const handleAddPlayer = (laneId: number, playerName: string) => postJson(`/api/lanes/${laneId}/players`, { name: playerName });
  const handleRemovePlayer = (laneId: number, playerIndex: number) => delJson(`/api/lanes/${laneId}/players/${playerIndex}`);
  const handleRenamePlayer = async (laneId: number, playerIndex: number, newName: string) => {
    const res = await patchJson(`/api/lanes/${laneId}/players/${playerIndex}`, { name: newName });
    // Обновить lane из ответа сервера или перезапросить
    if (res?.lane) {
      const lid = Number(laneId);
      setLanes(prev => ({ ...prev, [lid]: { ...res.lane, id: lid } }));
    } else {
      // fallback: перезапросить
      try {
        const r = await fetch(`/api/lanes/${laneId}`);
        const d = await r.json();
        if (d?.lane) {
          const lid = Number(laneId);
          setLanes(prev => ({ ...prev, [lid]: { ...d.lane, id: lid } }));
        }
      } catch {}
    }
  };
  const handleReopenGame = (laneId: number) => postJson(`/api/lanes/${laneId}/reopen`);
  const handleTransferGame = (laneId: number, targetLaneId: number) => postJson(`/api/lanes/${laneId}/transfer`, { to_lane_id: targetLaneId });
  const handleLinkLanes = (laneId: number, targetLaneId: number) => postJson(`/api/lanes/${laneId}/link/${targetLaneId}`);
  const handleUpdateTariffs = (t: Tariff[]) => putJson(`/api/tariffs`, { tariffs: t });
  const handleUpdateSettings = (s: SystemSettings) => putJson(`/api/settings`, s);

  const handleEditScore = (laneId: number, playerIndex: number, frameIndex: number, rollIndex: number, value: number) => {
    const lane: any = lanes[laneId];
    const player: any = lane?.players?.[playerIndex];
    if (!player) return;
    // BoWSys: send full rolls array to /rolls endpoint (correct splice by server)
    const flat: number[] = [...(player.rolls || [])];
    const frames: any[] = player.frames || [];
    const frame = frames[frameIndex];
    const gs = typeof frame?.global_start === "number" ? frame.global_start : 0;
    while (flat.length <= gs + rollIndex) flat.push(0);
    flat[gs + rollIndex] = Number(value) || 0;
    putJson(`/api/lanes/${laneId}/players/${playerIndex}/rolls`, { rolls: flat });
  };

  // ── Fullscreen TV ───────────────────────────────────
  if (activeTab === "tv") {
    return (
      <div className="h-screen w-screen overflow-hidden relative">
        <TvPanel lane={lanes[selectedTvLane]} settings={settings} />
        <TvConnectionOverlay />
      </div>
    );
  }

  // ── Full UI ─────────────────────────────────────────
  return (
    <div className="flex min-h-screen overflow-hidden bg-slate-50 text-slate-900">
      <TimeSyncBadge />
      <VersionBadge />
      <div className="fixed bottom-4 right-4 z-[300] space-y-2 w-80">
        {toasts.map(t => (
          <div key={t.id} className={cn("rounded-xl px-4 py-3 text-sm font-bold shadow-lg border",
            t.kind === "success" ? "bg-emerald-600 text-white border-emerald-500" : "bg-rose-600 text-white border-rose-500")}>
            {t.text}
          </div>
        ))}
      </div>
      {/* Mobile top header */}
      {isMobile && (
        <header className="fixed top-0 left-0 right-0 z-30 h-14 bg-white border-b border-slate-200 flex items-center justify-between px-3 shadow-sm">
          <button
            onClick={() => setSidebarMobileOpen(true)}
            className="size-10 rounded-lg flex items-center justify-center hover:bg-slate-100 active:bg-slate-200"
            aria-label="Меню"
          >
            <MaterialIcon name="menu" className="text-2xl" />
          </button>
          <div className="text-center flex-1 min-w-0 px-2">
            <div className="font-bold text-sm truncate">{settings.clubName}</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Admin</div>
          </div>
          <div className="size-10" />
        </header>
      )}

      {/* Mobile overlay */}
      {isMobile && sidebarMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          onClick={() => setSidebarMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "bg-white border-r border-slate-200 flex flex-col shrink-0",
          isMobile
            ? "fixed top-0 bottom-0 left-0 w-72 z-50 transition-transform duration-300 ease-out"
            : "relative z-20 transition-all duration-300",
          isMobile && !sidebarMobileOpen && "-translate-x-full",
          !isMobile && sidebarCollapsed && "w-16",
          !isMobile && !sidebarCollapsed && "w-64"
        )}
      >
        <div className={cn(
          "flex items-center shrink-0",
          (!isMobile && sidebarCollapsed) ? "p-3 justify-center" : "p-5 gap-3"
        )}>
          <div className="size-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
            <MaterialIcon name="sports_score" />
          </div>
          {(!sidebarCollapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <h1 className="font-bold text-base leading-tight tracking-tight truncate">{settings.clubName}</h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Strike Manager v3.0</p>
            </div>
          )}
          {isMobile && (
            <button
              onClick={() => setSidebarMobileOpen(false)}
              className="size-9 rounded-lg flex items-center justify-center hover:bg-slate-100 ml-auto"
              aria-label="Закрыть"
            >
              <MaterialIcon name="close" />
            </button>
          )}
        </div>

        <nav className="flex-1 px-2 space-y-1 mt-2 overflow-y-auto">
          <p className={cn("px-3 pt-2 pb-1 text-[9px] font-black uppercase tracking-widest text-slate-400", !(!sidebarCollapsed || isMobile) && "hidden")}>Администрирование</p>
          {[
            { id: "lanes",      icon: "lan",        label: "Панель дорожек" },
            { id: "dashboard",  icon: "dashboard",  label: "Дашборд и аналитика" },
            { id: "prices",     icon: "payments",   label: "Цены и тарифы" },
            { id: "settings",   icon: "settings",   label: "Настройки" },
            { id: "messages",   icon: "campaign",   label: "Объявления" },
            { id: "tv-messages",icon: "live_tv",    label: "ТВ-сообщения" },
            { id: "system",     icon: "monitor",    label: "Система" },
          ].map(item => {
            const path = item.id === "lanes" ? "/admin" : `/admin/${item.id}`;
            const isActive = activeTab === "admin" && adminSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (window.location.pathname !== path) history.pushState({}, "", path);
                  setActiveTab("admin");
                  setAdminSection(item.id as AdminSection);
                  if (isMobile) setSidebarMobileOpen(false);
                }}
                title={!(!sidebarCollapsed || isMobile) ? item.label : undefined}
                className={cn(
                  "w-full flex items-center rounded-xl transition-all",
                  (!sidebarCollapsed || isMobile) ? "gap-3 px-4 py-2" : "justify-center px-2 py-2.5",
                  isActive ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
                )}
              >
                <MaterialIcon name={item.icon} className="text-[20px] shrink-0" />
                {(!sidebarCollapsed || isMobile) && <span className="font-semibold text-[13px] truncate">{item.label}</span>}
              </button>
            );
          })}

          <p className={cn("px-3 pt-3 pb-1 text-[9px] font-black uppercase tracking-widest text-slate-400", !(!sidebarCollapsed || isMobile) && "hidden")}>Оборудование и экраны</p>
          {[
            { path: "/tv/1", icon: "tv", label: "ТВ Панель", tab: "tv" as Tab },
            { path: "/server", icon: "terminal", label: "Логи сервера", tab: "server" as Tab },
            { path: "/equipment", icon: "settings_input_component", label: "Оборудование", tab: "equipment" as Tab },
          ].map(item => {
            const isActive = activeTab === item.tab;
            return (
              <button
                key={item.path}
                onClick={() => { navigate(item.path); if (isMobile) setSidebarMobileOpen(false); }}
                title={!(!sidebarCollapsed || isMobile) ? item.label : undefined}
                className={cn(
                  "w-full flex items-center rounded-xl transition-all",
                  (!sidebarCollapsed || isMobile) ? "gap-3 px-4 py-2" : "justify-center px-2 py-2.5",
                  isActive ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
                )}
              >
                <MaterialIcon name={item.icon} className="text-[20px] shrink-0" />
                {(!sidebarCollapsed || isMobile) && <span className="font-semibold text-[13px] truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className={cn("border-t border-slate-100 shrink-0", (!isMobile && sidebarCollapsed) ? "p-2" : "p-4")}>
          {(!sidebarCollapsed || isMobile) ? (
            <>
              <div className="flex items-center gap-2">
                <span className={cn("size-2 rounded-full shrink-0", wsOnline ? "bg-emerald-500" : "bg-rose-500")} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
                  {wsOnline ? "Сервер на связи" : "Нет связи"}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono break-all mt-1">
                {typeof window !== "undefined" ? window.location.host : ""}
              </p>
            </>
          ) : (
            <div className="flex justify-center py-1">
              <span
                className={cn("size-2.5 rounded-full", wsOnline ? "bg-emerald-500" : "bg-rose-500")}
                title={wsOnline ? "Сервер на связи" : "Нет связи"}
              />
            </div>
          )}

          {!isMobile && (
            <button
              onClick={() => setSidebarCollapsed(v => !v)}
              className="mt-2 w-full flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
              title={sidebarCollapsed ? "Развернуть меню" : "Свернуть меню"}
              aria-label={sidebarCollapsed ? "Развернуть" : "Свернуть"}
            >
              <MaterialIcon name={sidebarCollapsed ? "chevron_right" : "chevron_left"} className="text-lg" />
              {!sidebarCollapsed && (
                <span className="text-[10px] font-bold uppercase tracking-wider">Свернуть</span>
              )}
            </button>
          )}
        </div>
      </aside>

      <main className={cn("flex-1 overflow-hidden relative flex flex-col", isMobile && "pt-14")}>

        <AnimatePresence mode="wait">
          {activeTab === "admin" && (
            <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full overflow-hidden">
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
                subTab={adminSection}
                onSubTabChange={setAdminSection}
              />
            </motion.div>
          )}
          {activeTab === "tv" && (
            <motion.div key="tv" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full flex flex-col">
              <div className="bg-white border-b border-slate-200 p-4 flex items-center gap-4 shrink-0">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Дорожка:</span>
                <div className="flex gap-2">
                  {[1, 2, 3, 4].map(laneId => (
                    <button key={laneId} onClick={() => navigate(`/tv/${laneId}`)}
                      className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                        selectedTvLane === laneId ? "bg-blue-600 text-white shadow-sm" : "bg-slate-100 text-slate-500 hover:bg-slate-200")}>
                      Дорожка {laneId}
                    </button>
                  ))}
                </div>
                <button onClick={() => window.open(`/tv/${selectedTvLane}`, "_blank")}
                  className="ml-auto text-xs font-bold text-blue-600 hover:underline">
                  Открыть на весь экран ↗
                </button>
              </div>
              <div className="flex-1 overflow-hidden relative">
                <TvPanel lane={lanes[selectedTvLane]} settings={settings} />
                <TvConnectionOverlay />
              </div>
            </motion.div>
          )}
          {activeTab === "server" && (
            <motion.div key="server" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <ServerLogs logs={logs} />
            </motion.div>
          )}
          {activeTab === "camera-live" && (
            <motion.div key="camera-live" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <CameraLiveView />
            </motion.div>
          )}
          {activeTab === "system" && (
            <motion.div key="system" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full overflow-y-auto">
              <SystemPanel />
            </motion.div>
          )}
          {activeTab === "fbox-debug" && (
            <motion.div key="fbox-debug" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <FBoxMonitor />
            </motion.div>
          )}
          {activeTab === "equipment" && (
            <motion.div key="equipment" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <EquipmentPanel equipment={stats.equipment} pendingDevices={pendingDevices}
                settings={settings} onUpdateSettings={handleUpdateSettings} lanes={lanes} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

/* ===== BOWSYS_LANE_MODAL_V1 ===== */
// Lane card → button "Статус и рейтинг игры" → modal with:
//   A) Текущая игра · игроки        — live: Игрок / Фрейм / Счёт / Общий
//   B) Рейтинг за всю игру (сессию) — sorted by session total, with places
// Self-contained WS + MutationObserver. No React coupling.
function bowsysInstallLaneModal() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('bowsys-lpm-style')) return;

  const style = document.createElement('style');
  style.id = 'bowsys-lpm-style';
  style.textContent = `
    .bowsys-lpm-open {
      display: inline-flex; align-items: center; gap: 6px;
      margin-top: 10px; padding: 6px 12px; border-radius: 8px;
      background: rgba(59,130,246,0.14); color: #93c5fd;
      border: 1px solid rgba(59,130,246,0.30);
      font-size: 12px; font-weight: 600; cursor: pointer;
      transition: background .15s, border-color .15s, color .15s;
    }
    .bowsys-lpm-open:hover { background: rgba(59,130,246,0.22); border-color: rgba(59,130,246,0.5); color: #dbeafe; }
    .bowsys-lpm-open::before { content: "📊"; font-size: 13px; }

    .bowsys-lpm-modal { position: fixed; inset: 0; z-index: 10000; display: flex; align-items: center; justify-content: center; }
    .bowsys-lpm-modal[hidden] { display: none; }
    .bowsys-lpm-modal__overlay { position: absolute; inset: 0; background: rgba(2,6,23,0.72); backdrop-filter: blur(6px); }
    .bowsys-lpm-modal__dialog {
      position: relative; width: min(720px, 92vw); max-height: 88vh;
      background: #0f172a; color: #e2e8f0; border: 1px solid rgba(148,163,184,0.22);
      border-radius: 14px; box-shadow: 0 24px 80px rgba(0,0,0,0.7);
      display: flex; flex-direction: column; overflow: hidden;
      font-family: ui-sans-serif, system-ui, sans-serif;
    }
    .bowsys-lpm-modal__header { display: flex; align-items: center; justify-content: space-between;
      padding: 14px 18px; border-bottom: 1px solid rgba(148,163,184,0.18); background: rgba(30,41,59,0.6); }
    .bowsys-lpm-modal__header h3 { margin: 0; font-size: 16px; font-weight: 700; color: #f1f5f9; }
    .bowsys-lpm-modal__header h3 small { font-weight: 500; color: #94a3b8; margin-left: 8px; font-size: 12px; }
    .bowsys-lpm-modal__close { background: transparent; border: 0; color: #94a3b8;
      font-size: 24px; line-height: 1; cursor: pointer; padding: 4px 10px; border-radius: 6px; }
    .bowsys-lpm-modal__close:hover { color: #fff; background: rgba(148,163,184,0.15); }

    .bowsys-lpm-modal__body { overflow-y: auto; padding: 18px; display: flex; flex-direction: column; gap: 18px; }
    .bowsys-lpm-section__title { font-size: 12px; font-weight: 700; color: #94a3b8;
      letter-spacing: 0.10em; text-transform: uppercase; margin-bottom: 8px;
      display: flex; align-items: center; gap: 8px; }
    .bowsys-lpm-section__title::before { content: ""; width: 3px; height: 12px; background: #3b82f6; border-radius: 1px; }

    .bowsys-lpm-table { width: 100%; border-collapse: collapse; font-size: 14px; }
    .bowsys-lpm-table th { text-align: left; padding: 7px 10px; color: #94a3b8;
      font-weight: 600; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase;
      border-bottom: 1px solid rgba(148,163,184,0.22); }
    .bowsys-lpm-table th:nth-child(n+2) { text-align: right; }
    .bowsys-lpm-table td { padding: 9px 10px; border-bottom: 1px solid rgba(148,163,184,0.08); }
    .bowsys-lpm-table td:nth-child(n+2) { text-align: right; font-variant-numeric: tabular-nums; }
    .bowsys-lpm-table tr.is-current td { background: rgba(250,204,21,0.10); }
    .bowsys-lpm-table tr.is-current td:first-child { color: #fbbf24; font-weight: 700;
      box-shadow: inset 3px 0 0 #fbbf24; padding-left: 14px; }
    .bowsys-lpm-table td.frame-col { color: #64748b; font-size: 12px; }
    .bowsys-lpm-table td.total-col { font-weight: 700; color: #f8fafc; }
    .bowsys-lpm-table td.place-col { font-weight: 700; width: 56px; text-align: center; }
    .bowsys-lpm-table tr.is-top1 td.place-col { color: #fbbf24; }
    .bowsys-lpm-table tr.is-top2 td.place-col { color: #cbd5e1; }
    .bowsys-lpm-table tr.is-top3 td.place-col { color: #d97706; }
    .bowsys-lpm-empty { color: #64748b; font-size: 13px; padding: 8px 0; font-style: italic; }
    .bowsys-lpm-badge { display: inline-block; padding: 2px 7px; border-radius: 6px;
      background: rgba(34,197,94,0.15); color: #4ade80; font-size: 11px; font-weight: 600; margin-left: 8px; }
  `;
  document.head.appendChild(style);

  // ---- WS state ----
  const state: { lanes: any[] } = { lanes: [] };

  function applyMessage(msg: any) {
    if (!msg || typeof msg !== 'object') return;
    const type = msg.type || msg.event;
    const data = msg.data ?? msg;

    if (type === 'INIT_STATE' && Array.isArray(data.lanes)) {
      state.lanes = data.lanes;
      kick();
      return;
    }
    if (type === 'STATUS' || type === 'GAME_UPDATE' || type === 'GAME_OVER') {
      const lane = data.lane || data;
      if (!lane || typeof lane !== 'object') return;
      const id = data.lane_id ?? lane.lane_id ?? lane.laneId ?? lane.id;
      const idx = state.lanes.findIndex((l: any) =>
        (l.lane_id ?? l.laneId ?? l.id) === id);
      if (idx >= 0) state.lanes[idx] = { ...state.lanes[idx], ...lane, lane_id: id };
      else state.lanes.push({ ...lane, lane_id: id });
      kick();
    }
  }

  function connectWS() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    let ws: WebSocket;
    try { ws = new WebSocket(`${proto}//${location.host}/ws`); } catch { return; }
    ws.onmessage = (ev) => {
      try { applyMessage(JSON.parse(ev.data)); } catch {}
    };
    ws.onclose = () => setTimeout(connectWS, 2000);
    ws.onerror = () => { try { ws.close(); } catch {} };
  }

  function escapeHtml(s: string): string {
    return String(s).replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as any)[c] || c);
  }

  function laneKey(lane: any): string {
    return String(lane?.lane_id ?? lane?.laneId ?? lane?.id ?? '');
  }

  // ---- Session-total: current game + all completed games in this session ----
  function sessionTotal(lane: any, player: any): { total: number; games: number } {
    const name = player?.name || '';
    let total = Number(player?.totalScore ?? player?.total_score ?? 0) || 0;
    let games = 1;

    const history =
      lane?.gameCompletedResults ?? lane?.game_completed_results ?? lane?.gameResults ?? lane?.game_results ?? [];
    if (Array.isArray(history)) {
      for (const completed of history) {
        if (!completed) continue;
        if (Array.isArray(completed)) {
          for (const res of completed) {
            if ((res?.name ?? res?.player_name) === name) {
              total += Number(res?.score ?? 0) || 0;
              games += 1;
            }
          }
        }
      }
    }
    return { total, games };
  }

  function frameRollSum(player: any, frameIdx: number): number {
    const frames = Array.isArray(player?.frames) ? player.frames : [];
    const f = frames[frameIdx];
    if (!f || !Array.isArray(f.rolls)) return 0;
    return f.rolls.reduce((a: number, b: any) => a + (Number(b) || 0), 0);
  }

  // ---- Render helpers ----
  function renderCurrentGame(lane: any): string {
    const players = Array.isArray(lane?.players) ? lane.players : [];
    if (!players.length) return `<div class="bowsys-lpm-empty">Игра не начата</div>`;
    const cf = lane.currentFrame ?? lane.current_frame ?? 1;
    const cpi = lane.currentPlayerIndex ?? lane.current_player_index ?? 0;

    const rows = players.map((p: any, i: number) => {
      const name = p.name || `Игрок ${i + 1}`;
      const cur = frameRollSum(p, cf - 1);
      const total = Number(p.totalScore ?? p.total_score ?? 0);
      const isCur = i === cpi;
      return `<tr class="${isCur ? 'is-current' : ''}">
        <td>${escapeHtml(name)}</td>
        <td class="frame-col">${cf}/10</td>
        <td>${cur}</td>
        <td class="total-col">${total}</td>
      </tr>`;
    }).join('');

    return `<table class="bowsys-lpm-table">
      <thead><tr><th>Игрок</th><th>Фрейм</th><th>Счёт</th><th>Общий счёт</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
  }

  function renderRating(lane: any): string {
    const players = Array.isArray(lane?.players) ? lane.players : [];
    if (!players.length) return `<div class="bowsys-lpm-empty">Игра не начата</div>`;

    const ranked = players
      .map((p: any, i: number) => {
        const name = p.name || `Игрок ${i + 1}`;
        const { total, games } = sessionTotal(lane, p);
        const inGameTotal = Number(p.totalScore ?? p.total_score ?? 0);
        return { name, total, games, inGameTotal };
      })
      .sort((a, b) => b.total - a.total);

    const medal = (pos: number) => pos === 1 ? '🥇' : pos === 2 ? '🥈' : pos === 3 ? '🥉' : `#${pos}`;

    const rows = ranked.map((r, i) => {
      const pos = i + 1;
      const cls = pos === 1 ? 'is-top1' : pos === 2 ? 'is-top2' : pos === 3 ? 'is-top3' : '';
      const gamesBadge = r.games > 1 ? `<span class="bowsys-lpm-badge">${r.games} игры</span>` : '';
      return `<tr class="${cls}">
        <td class="place-col">${medal(pos)}</td>
        <td>${escapeHtml(r.name)}${gamesBadge}</td>
        <td class="total-col">${r.total}</td>
      </tr>`;
    }).join('');

    const hasHistory = ranked.some((r) => r.games > 1);
    const hint = hasHistory ? '' : `<div class="bowsys-lpm-empty" style="margin-top:6px">Завершённых игр в этой сессии пока нет — показана текущая.</div>`;

    return `<table class="bowsys-lpm-table">
      <thead><tr><th style="width:56px;text-align:center">Место</th><th>Игрок</th><th>Сумма за сессию</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>${hint}`;
  }

  // ---- Modal ----
  let modalEl: HTMLElement | null = null;
  let openLaneId: string | null = null;

  function ensureModal(): HTMLElement {
    if (modalEl) return modalEl;
    const wrap = document.createElement('div');
    wrap.className = 'bowsys-lpm-modal';
    wrap.id = 'bowsys-lpm-modal';
    wrap.hidden = true;
    wrap.innerHTML = `
      <div class="bowsys-lpm-modal__overlay" data-close="1"></div>
      <div class="bowsys-lpm-modal__dialog" role="dialog" aria-modal="true">
        <header class="bowsys-lpm-modal__header">
          <h3 id="bowsys-lpm-title">Статус и рейтинг игры</h3>
          <button class="bowsys-lpm-modal__close" data-close="1" aria-label="Закрыть">×</button>
        </header>
        <div class="bowsys-lpm-modal__body">
          <section>
            <div class="bowsys-lpm-section__title">Текущая игра · игроки</div>
            <div id="bowsys-lpm-current"></div>
          </section>
          <section>
            <div class="bowsys-lpm-section__title">Рейтинг за всю игру</div>
            <div id="bowsys-lpm-rating"></div>
          </section>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    wrap.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).dataset?.close === '1') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !wrap.hidden) closeModal();
    });
    modalEl = wrap;
    return wrap;
  }

  function openModal(laneId: string) {
    openLaneId = laneId;
    const m = ensureModal();
    m.hidden = false;
    const lane = state.lanes.find((l: any) => laneKey(l) === laneId);
    renderModal(lane);
  }
  function closeModal() {
    if (modalEl) modalEl.hidden = true;
    openLaneId = null;
  }

  function renderModal(lane: any) {
    if (!modalEl || !lane) return;
    const title = modalEl.querySelector('#bowsys-lpm-title');
    const cur = modalEl.querySelector('#bowsys-lpm-current') as HTMLElement | null;
    const rat = modalEl.querySelector('#bowsys-lpm-rating') as HTMLElement | null;
    if (title) {
      const id = laneKey(lane);
      const idNum = id.replace(/\D+/g, '') || id;
      title.innerHTML = `Дорожка ${escapeHtml(idNum)} <small>· Статус и рейтинг игры</small>`;
    }
    if (cur) cur.innerHTML = renderCurrentGame(lane);
    if (rat) rat.innerHTML = renderRating(lane);
  }

  // ---- Buttons on cards ----
  function findCardHeader(card: HTMLElement): HTMLElement | null {
    const nodes = card.querySelectorAll<HTMLElement>('h1,h2,h3,h4,h5,h6,div,span,strong,b,p');
    for (const el of nodes) {
      if (el.children.length > 3) continue;
      const t = (el.textContent || '').trim().toLowerCase();
      if (t.length < 3) continue;
      if (t.includes('статус') && (t.includes('рейтинг') || t.includes('rating'))) return el;
    }
    return null;
  }

  function laneKeyOfCard(card: HTMLElement): string | null {
    if (card.dataset.bowsysLpmFor) return card.dataset.bowsysLpmFor;
    const m = (card.textContent || '').match(/(?:Дорожка|Lane)\s*(\d+)/i);
    if (m) { card.dataset.bowsysLpmFor = m[1]; return m[1]; }
    return null;
  }

  function renderButtons() {
    const cards = Array.from(document.querySelectorAll<HTMLElement>(
      '[class*="admin-lane-card"], [data-lane-id]'
    ));
    for (const card of cards) {
      const key = laneKeyOfCard(card);
      if (!key) continue;
      if (card.querySelector('.bowsys-lpm-open')) continue;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bowsys-lpm-open';
      btn.dataset.laneId = key;
      btn.textContent = 'Статус и рейтинг игры';
      btn.addEventListener('click', (e) => { e.stopPropagation(); openModal(key); });

      const header = findCardHeader(card);
      let anchor: HTMLElement | null = header;
      while (anchor && anchor.parentElement && anchor.parentElement !== card) {
        anchor = anchor.parentElement;
      }
      if (anchor && anchor.parentElement === card) {
        anchor.appendChild(btn);
      } else {
        card.appendChild(btn);
      }
    }
  }

  let rafId = 0;
  function kick() {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      renderButtons();
      if (openLaneId) {
        const lane = state.lanes.find((l: any) => laneKey(l) === openLaneId);
        if (lane) renderModal(lane);
      }
    });
  }

  new MutationObserver(() => kick()).observe(document.body, { childList: true, subtree: true });
  connectWS();
  kick();
}

if (typeof window !== 'undefined' && !(window as any).__bowsys_lpm_installed) {
  (window as any).__bowsys_lpm_installed = true;
  const tryInstall = () => {
    if (document.body) bowsysInstallLaneModal();
    else setTimeout(tryInstall, 50);
  };
  setTimeout(tryInstall, 300);
}
/* ===== /BOWSYS_LANE_MODAL_V1 ===== */

