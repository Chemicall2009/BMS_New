/* __BUILD_MARKER__ */ console.log("[BoWSys] BUILD-MARKER-v20261113-192751");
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
import { installAuthFetchInterceptor, refreshAuthStatus, subscribeAuth, logoutAuth, hasPerm, type AuthState } from "./utils/authClient";
import { PinLockModal } from "./components/PinLockModal";
installAuthFetchInterceptor();

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MaterialIcon = ({ name, className }: { name: string; className?: string }) => (
  <span className={cn("material-symbols-outlined", className)}>{name}</span>
);

// ── URL routing ───────────────────────────────────────
type Tab = "admin" | "tv" | "server" | "equipment" | "fbox-debug" | "camera-live" | "system";
function laneNumber(raw: any): number {
  if (typeof raw === "number" && Number.isFinite(raw)) return Math.trunc(raw);
  const m = String(raw ?? "").match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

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
const ADMIN_SECTIONS: AdminRouteSection[] = ["lanes", "dashboard", "stats", "prices", "settings", "messages", "tv-messages", "system", "staff"];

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
  const [authState, setAuthState] = useState<AuthState>({ loaded: false, authEnabled: false, authenticated: false, user: null, members: [] });
  const [pinModalOpen, setPinModalOpen] = useState(false);

  useEffect(() => {
    const unsub = subscribeAuth(setAuthState);
    refreshAuthStatus();
    return unsub;
  }, []);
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
  const [sidebarHidden, setSidebarHidden] = useState(() => {
    try { return localStorage.getItem("bowsys_sidebar_hidden") === "1"; } catch { return false; }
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
  useEffect(() => {
    try { localStorage.setItem("bowsys_sidebar_hidden", sidebarHidden ? "1" : "0"); } catch {}
  }, [sidebarHidden]);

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
        const _fboxLane = laneNumber(dev.lane_id ?? key.replace(/^fbox_/, ""));
        bcms.push({
          id: key,
          registryKey: key,
          laneId: _fboxLane,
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
          id: key,
          registryKey: key,
          laneId: laneNumber(dev.lane_id ?? key.replace(/^cam_/, "")),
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
        d.lanes.forEach((l: any) => { map[l.id] = normalizeLane(l); });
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
              data.lanes.forEach((l: any) => { map[l.id] = normalizeLane(l); });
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
                const _oldTheme = (old as any).theme;
                if (_oldTheme !== undefined && _oldTheme !== null) {
                  merged.theme = _oldTheme;
                } else {
                  delete merged.theme;
                }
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
  const handleStartGame = (laneId: number, players: string[], duration: number, tariffId: string, paymentType: "prepaid" | "postpaid", tone: string = "standard", games?: number) => {
    const tariff = (tariffs || []).find((t: any) => t.id === tariffId);
    postJson(`/api/lanes/${laneId}/start`, { players, duration, tariff, payment_type: paymentType, mode: games && games > 0 ? "game" : "time", games: games || 0, tone });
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
      {(pinModalOpen || (authState.loaded && authState.authEnabled && !authState.authenticated)) && (
        <PinLockModal
          authState={authState}
          clubName={settings.clubName}
          forced={Boolean(authState.authEnabled && !authState.authenticated)}
          onClose={() => setPinModalOpen(false)}
        />
      )}
      <VersionBadge onOpenSystem={() => navigate("/admin/system")} />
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
          !isMobile && sidebarHidden && "w-0 opacity-0 overflow-hidden border-r-0",
          !isMobile && !sidebarHidden && sidebarCollapsed && "w-16",
          !isMobile && !sidebarHidden && !sidebarCollapsed && "w-64"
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
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">BoWSys v5.5</p>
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

        <nav className="flex-1 px-2.5 space-y-1 mt-2 overflow-y-auto pb-4">
          <p className={cn("px-3 pt-2 pb-1 text-[9px] font-black uppercase tracking-widest text-slate-400", !(!sidebarCollapsed || isMobile) && "hidden")}>Управление клубом</p>
          {[
            { id: "lanes",     icon: "sports_score", label: "Панель дорожек",    perm: "manageLanes" as const },
            { id: "dashboard", icon: "analytics",    label: "Аналитика и касса", perm: "manageShifts" as const },
            { id: "staff",     icon: "badge",        label: "Сотрудники и смены",perm: "manageLanes" as const },
            { id: "prices",    icon: "payments",     label: "Тарифы и цены",     perm: "managePrices" as const },
          ].filter(item => hasPerm(item.perm)).map(item => {
            const path = item.id === "lanes" ? "/admin" : `/admin/${item.id}`;
            const isActive = item.id === "server" ? activeTab === "server" : (activeTab === "admin" && adminSection === item.id);
            return (
              <button key={item.id}
                onClick={() => {
                  navigate(path);
                  if (isMobile) setSidebarMobileOpen(false);
                }}
                title={!(!sidebarCollapsed || isMobile) ? item.label : undefined}
                className={cn(
                  "w-full flex items-center rounded-xl transition-all",
                  (!sidebarCollapsed || isMobile) ? "gap-3 px-3.5 py-2" : "justify-center px-2 py-2.5",
                  isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-blue-600"
                )}>
                <MaterialIcon name={item.icon} className="text-[19px] shrink-0" />
                {(!sidebarCollapsed || isMobile) && <span className="font-bold text-[13px] truncate">{item.label}</span>}
              </button>
            );
          })}

          <p className={cn("px-3 pt-3 pb-1 text-[9px] font-black uppercase tracking-widest text-slate-400", !(!sidebarCollapsed || isMobile) && "hidden")}>ТВ, Реклама и Медиа</p>
          {hasPerm("manageTvAds") && (
          <button
            onClick={() => {
              if (window.location.pathname !== "/admin") history.pushState({}, "", "/admin");
              setActiveTab("admin");
              setAdminSection("lanes");
              setTimeout(() => window.dispatchEvent(new CustomEvent("bowsys:openAdsBuilder")), 40);
              if (isMobile) setSidebarMobileOpen(false);
            }}
            title={!(!sidebarCollapsed || isMobile) ? "Конструктор рекламы ТВ" : undefined}
            className={cn(
              "w-full flex items-center rounded-xl transition-all text-emerald-700 bg-emerald-50/70 hover:bg-emerald-100/80",
              (!sidebarCollapsed || isMobile) ? "gap-3 px-3.5 py-2" : "justify-center px-2 py-2.5"
            )}>
            <MaterialIcon name="auto_awesome" className="text-[19px] shrink-0" />
            {(!sidebarCollapsed || isMobile) && <span className="font-bold text-[13px] truncate">Конструктор рекламы</span>}
          </button>
          )}
          {hasPerm("manageTvAds") && [
            { id: "tv-messages", icon: "live_tv",  label: "Сообщения на ТВ" },
            { id: "messages",    icon: "campaign", label: "Объявления и рекорды" },
          ].map(item => {
            const path = `/admin/${item.id}`;
            const isActive = activeTab === "admin" && adminSection === item.id;
            return (
              <button key={item.id}
                onClick={() => {
                  if (window.location.pathname !== path) history.pushState({}, "", path);
                  setActiveTab("admin");
                  setAdminSection(item.id as AdminSection);
                  if (isMobile) setSidebarMobileOpen(false);
                }}
                title={!(!sidebarCollapsed || isMobile) ? item.label : undefined}
                className={cn(
                  "w-full flex items-center rounded-xl transition-all",
                  (!sidebarCollapsed || isMobile) ? "gap-3 px-3.5 py-2" : "justify-center px-2 py-2.5",
                  isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-blue-600"
                )}>
                <MaterialIcon name={item.icon} className="text-[19px] shrink-0" />
                {(!sidebarCollapsed || isMobile) && <span className="font-bold text-[13px] truncate">{item.label}</span>}
              </button>
            );
          })}
          <button
            onClick={() => { navigate("/tv/1"); if (isMobile) setSidebarMobileOpen(false); }}
            title={!(!sidebarCollapsed || isMobile) ? "Экраны ТВ дорожек" : undefined}
            className={cn(
              "w-full flex items-center rounded-xl transition-all",
              (!sidebarCollapsed || isMobile) ? "gap-3 px-3.5 py-2" : "justify-center px-2 py-2.5",
              activeTab === "tv" ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-blue-600"
            )}>
            <MaterialIcon name="tv" className="text-[19px] shrink-0" />
            {(!sidebarCollapsed || isMobile) && <span className="font-bold text-[13px] truncate">Экраны ТВ дорожек</span>}
          </button>

          <p className={cn("px-3 pt-3 pb-1 text-[9px] font-black uppercase tracking-widest text-slate-400", !(!sidebarCollapsed || isMobile) && "hidden")}>Система и Оборудование</p>
          <button
            onClick={() => { navigate("/equipment"); if (isMobile) setSidebarMobileOpen(false); }}
            title={!(!sidebarCollapsed || isMobile) ? "Оборудование и FBox" : undefined}
            className={cn(
              "w-full flex items-center rounded-xl transition-all",
              (!sidebarCollapsed || isMobile) ? "gap-3 px-3.5 py-2" : "justify-center px-2 py-2.5",
              activeTab === "equipment" ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-blue-600"
            )}>
            <MaterialIcon name="settings_input_component" className="text-[19px] shrink-0" />
            {(!sidebarCollapsed || isMobile) && <span className="font-bold text-[13px] truncate">Оборудование и FBox</span>}
          </button>
          {[
            { id: "settings",    icon: "settings", label: "Настройки клуба" },
            { id: "system",      icon: "dns",      label: "Сервер и БД" },
            { id: "server-logs", icon: "terminal", label: "Логи сервера и выгрузка" },
          ].filter(() => hasPerm("manageSystem")).map(item => {
            const isLogs = item.id === "server-logs";
            const path = isLogs ? "/server" : `/admin/${item.id}`;
            const isActive = isLogs ? activeTab === "server" : (activeTab === "admin" && adminSection === item.id);
            return (
              <button key={item.id}
                onClick={() => {
                  if (window.location.pathname !== path) history.pushState({}, "", path);
                  if (isLogs) {
                    setActiveTab("server");
                  } else {
                    setActiveTab("admin");
                    setAdminSection(item.id as AdminSection);
                  }
                  if (isMobile) setSidebarMobileOpen(false);
                }}
                title={!(!sidebarCollapsed || isMobile) ? item.label : undefined}
                className={cn(
                  "w-full flex items-center rounded-xl transition-all",
                  (!sidebarCollapsed || isMobile) ? "gap-3 px-3.5 py-2" : "justify-center px-2 py-2.5",
                  isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-blue-600"
                )}>
                <MaterialIcon name={item.icon} className="text-[19px] shrink-0" />
                {(!sidebarCollapsed || isMobile) && <span className="font-bold text-[13px] truncate">{item.label}</span>}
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
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-black text-slate-800 truncate">
                    {authState.user ? authState.user.name : "Свободный режим"}
                  </div>
                  <div className="text-[9px] font-bold text-slate-400 truncate">
                    {authState.user ? authState.user.roleName : "Вход по PIN не активен"}
                  </div>
                </div>
                {authState.user ? (
                  <button
                    onClick={() => logoutAuth()}
                    className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-black shrink-0"
                    title="Выйти из смены"
                  >
                    Выйти
                  </button>
                ) : (
                  <button
                    onClick={() => setPinModalOpen(true)}
                    className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 text-[10px] font-black shrink-0"
                    title="Войти по личному PIN"
                  >
                    PIN
                  </button>
                )}
              </div>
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
            <>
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
              <button
                onClick={() => setSidebarHidden(true)}
                className="mt-1 w-full flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                title="Скрыть меню полностью"
                aria-label="Скрыть меню полностью"
              >
                <MaterialIcon name="visibility_off" className="text-lg" />
                {!sidebarCollapsed && (
                  <span className="text-[10px] font-bold uppercase tracking-wider">Скрыть</span>
                )}
              </button>
            </>
          )}
        </div>
      </aside>

      {!isMobile && sidebarHidden && (
        <button
          onClick={() => setSidebarHidden(false)}
          className="fixed top-4 left-4 z-50 size-10 rounded-lg bg-white border border-slate-200 shadow-lg flex items-center justify-center hover:bg-blue-50 hover:shadow-xl transition-all"
          title="Показать меню"
          aria-label="Показать меню"
        >
          <MaterialIcon name="menu" className="text-xl text-slate-700" />
        </button>
      )}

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