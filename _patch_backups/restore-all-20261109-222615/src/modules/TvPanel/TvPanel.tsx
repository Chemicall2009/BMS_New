import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lane, SystemSettings } from "../../types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { tvSounds } from "./tvSounds";
import { TickerBar } from "./TickerBar";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ThemeConfig {
  bg: string;
  headerBg: string;
  accent: string;
  accentText: string;
  accentGlow: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  tableHeaderBg: string;
  tableRowHover: string;
  tableRowActive: string;
  timerBg: string;
  timerBorder: string;
  timerText: string;
  tickerBg: string;
  tickerText: string;
  glowColor: string;
  fontFamily?: string;
  bgImage?: string;
}

const THEMES: Record<string, ThemeConfig> = {
  "modern-dark": {
    bg: "bg-slate-950",
    headerBg: "bg-slate-900/50",
    accent: "bg-blue-600",
    accentText: "text-blue-500",
    accentGlow: "shadow-[0_0_30px_rgba(37,99,235,0.3)]",
    cardBg: "bg-slate-900/40",
    cardBorder: "border-white/5",
    textPrimary: "text-white",
    textSecondary: "text-slate-400",
    tableHeaderBg: "bg-white/5",
    tableRowHover: "hover:bg-white/[0.02]",
    tableRowActive: "bg-blue-600/10",
    timerBg: "bg-blue-600",
    timerBorder: "border-slate-950",
    timerText: "text-white",
    tickerBg: "bg-blue-600",
    tickerText: "text-white",
    glowColor: "rgba(37,99,235,0.1)",
  },
  "classic-wood": {
    bg: "bg-[#2a1b0a]",
    headerBg: "bg-[#3d2b1f]/80",
    accent: "bg-[#d97706]",
    accentText: "text-[#f59e0b]",
    accentGlow: "shadow-[0_0_30px_rgba(217,119,6,0.2)]",
    cardBg: "bg-[#3d2b1f]/40",
    cardBorder: "border-white/10",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-[#d97706]/70",
    tableHeaderBg: "bg-black/20",
    tableRowHover: "hover:bg-white/5",
    tableRowActive: "bg-[#d97706]/20",
    timerBg: "bg-[#d97706]",
    timerBorder: "border-[#2a1b0a]",
    timerText: "text-white",
    tickerBg: "bg-[#3d2b1f]",
    tickerText: "text-[#fef3c7]",
    glowColor: "rgba(217,119,6,0.05)",
    fontFamily: "font-serif",
  },
  "neon-night": {
    bg: "bg-[#050505]",
    headerBg: "bg-black/60",
    accent: "bg-fuchsia-600",
    accentText: "text-fuchsia-400",
    accentGlow: "shadow-[0_0_30px_rgba(192,38,211,0.5)]",
    cardBg: "bg-white/5",
    cardBorder: "border-fuchsia-500/20",
    textPrimary: "text-white",
    textSecondary: "text-fuchsia-300/50",
    tableHeaderBg: "bg-fuchsia-600/10",
    tableRowHover: "hover:bg-fuchsia-600/5",
    tableRowActive: "bg-fuchsia-600/20",
    timerBg: "bg-fuchsia-600",
    timerBorder: "border-black",
    timerText: "text-white",
    tickerBg: "bg-fuchsia-900",
    tickerText: "text-white",
    glowColor: "rgba(192,38,211,0.2)",
  },
  "minimal-light": {
    bg: "bg-slate-50",
    headerBg: "bg-white/80",
    accent: "bg-slate-900",
    accentText: "text-slate-900",
    accentGlow: "shadow-lg",
    cardBg: "bg-white",
    cardBorder: "border-slate-200",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-500",
    tableHeaderBg: "bg-slate-100",
    tableRowHover: "hover:bg-slate-50",
    tableRowActive: "bg-slate-100",
    timerBg: "bg-slate-900",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-slate-900",
    tickerText: "text-white",
    glowColor: "rgba(0,0,0,0.02)",
  },
  "retro-8bit": {
    bg: "bg-[#0000aa]",
    headerBg: "bg-[#000000]/50",
    accent: "bg-[#ff5555]",
    accentText: "text-[#ffff55]",
    accentGlow: "shadow-[4px_4px_0px_#000000]",
    cardBg: "bg-[#000000]/40",
    cardBorder: "border-white",
    textPrimary: "text-white",
    textSecondary: "text-[#55ffff]",
    tableHeaderBg: "bg-[#5555ff]",
    tableRowHover: "hover:bg-[#ffffff]/10",
    tableRowActive: "bg-[#ffff55]/20",
    timerBg: "bg-[#ff5555]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#00aaaa]",
    tickerText: "text-white",
    glowColor: "transparent",
    fontFamily: "font-mono",
  },
  "pro-league": {
    bg: "bg-[#f8fafc]",
    headerBg: "bg-[#1e293b]",
    accent: "bg-[#e11d48]",
    accentText: "text-[#e11d48]",
    accentGlow: "shadow-md",
    cardBg: "bg-white",
    cardBorder: "border-[#e2e8f0]",
    textPrimary: "text-[#1e293b]",
    textSecondary: "text-[#64748b]",
    tableHeaderBg: "bg-[#f1f5f9]",
    tableRowHover: "hover:bg-[#f8fafc]",
    tableRowActive: "bg-[#e11d48]/5",
    timerBg: "bg-[#e11d48]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#1e293b]",
    tickerText: "text-white",
    glowColor: "rgba(225,29,72,0.05)",
  },
  "cosmic": {
    bg: "bg-[#020617]",
    headerBg: "bg-[#1e1b4b]/60",
    accent: "bg-[#6366f1]",
    accentText: "text-[#a5b4fc]",
    accentGlow: "shadow-[0_0_40px_rgba(99,102,241,0.3)]",
    cardBg: "bg-[#1e1b4b]/30",
    cardBorder: "border-white/10",
    textPrimary: "text-white",
    textSecondary: "text-[#818cf8]/60",
    tableHeaderBg: "bg-[#312e81]/40",
    tableRowHover: "hover:bg-white/5",
    tableRowActive: "bg-[#6366f1]/20",
    timerBg: "bg-[#6366f1]",
    timerBorder: "border-[#020617]",
    timerText: "text-white",
    tickerBg: "bg-[#312e81]",
    tickerText: "text-white",
    glowColor: "rgba(99,102,241,0.15)",
  },
  "ocean": {
    bg: "bg-[#083344]",
    headerBg: "bg-[#155e75]/60",
    accent: "bg-[#06b6d4]",
    accentText: "text-[#22d3ee]",
    accentGlow: "shadow-[0_0_30px_rgba(6,182,212,0.3)]",
    cardBg: "bg-[#155e75]/30",
    cardBorder: "border-white/10",
    textPrimary: "text-[#ecfeff]",
    textSecondary: "text-[#22d3ee]/60",
    tableHeaderBg: "bg-[#164e63]/50",
    tableRowHover: "hover:bg-white/5",
    tableRowActive: "bg-[#06b6d4]/20",
    timerBg: "bg-[#06b6d4]",
    timerBorder: "border-[#083344]",
    timerText: "text-white",
    tickerBg: "bg-[#155e75]",
    tickerText: "text-white",
    glowColor: "rgba(6,182,212,0.1)",
  }
};

// ── Event banner helpers ───────────────────────────────────
const BANNER_CONFIG: Record<string, { text: string; color: string; glow: string }> = {
  STRIKE:   { text: "STRIKE!",   color: "text-amber-300",   glow: "drop-shadow-[0_0_40px_rgba(251,191,36,0.9)]" },
  SPARE:    { text: "SPARE!",    color: "text-sky-300",     glow: "drop-shadow-[0_0_40px_rgba(56,189,248,0.8)]" },
  TURKEY:   { text: "TURKEY! 🦃", color: "text-orange-300", glow: "drop-shadow-[0_0_60px_rgba(251,146,60,1)]" },
  DOUBLE:   { text: "DOUBLE!",   color: "text-amber-300",   glow: "drop-shadow-[0_0_50px_rgba(251,191,36,0.9)]" },
  PERFECT:  { text: "PERFECT GAME!", color: "text-yellow-200", glow: "drop-shadow-[0_0_80px_rgba(254,240,138,1)]" },
  FOUL:     { text: "FOUL",      color: "text-rose-400",    glow: "drop-shadow-[0_0_40px_rgba(244,63,94,0.9)]" },
  GUTTER:   { text: "GUTTER",    color: "text-slate-300",   glow: "drop-shadow-[0_0_30px_rgba(148,163,184,0.7)]" },
  SPLIT:    { text: "SPLIT",     color: "text-purple-300",  glow: "drop-shadow-[0_0_40px_rgba(168,85,247,0.8)]" },
  MISS:     { text: "MISS",      color: "text-slate-400",   glow: "drop-shadow-[0_0_20px_rgba(100,116,139,0.5)]" },
};
const CONFETTI_TYPES = new Set(["TURKEY", "PERFECT", "STRIKE"]);

// ====== v6.0.15 TV FX helpers ======
function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getBannerHex(type: string): string {
  const map: Record<string, string> = {
    STRIKE:  "#fbbf24", SPARE: "#38bdf8", TURKEY: "#fb923c",
    DOUBLE:  "#fbbf24", TRIPLE: "#fb923c", PERFECT: "#fef08a",
    FOUL:    "#f43f5e", GUTTER: "#94a3b8", SPLIT: "#a855f7",
    MISS:    "#64748b",
  };
  return map[type] || "#ffffff";
}

const EFFECT_VARIANTS: Record<string, string[]> = {
  STRIKE:  ["shockwave", "lightning", "rays"],
  SPARE:   ["sweep", "sparkle"],
  TURKEY:  ["flames", "confetti"],
  DOUBLE:  ["rays", "confetti"],
  TRIPLE:  ["flames", "shockwave"],
  PERFECT: ["rays", "confetti", "shockwave"],
  FOUL:    ["shake", "glitch", "vignette"],
  GUTTER:  ["slowmo", "flash-red"],
  SPLIT:   ["crack"],
  MISS:    [],
};

const ENTRY_VARIANTS = ["pop", "slide", "zoom", "drop"];

function FxLayer({ variant, color }: { variant: string; color: string }) {
  switch (variant) {
    case "shockwave":
      return (
        <>
          {[0, 0.2, 0.4].map((delay, i) => (
            <div key={i}
              className="tv-fx-shockwave absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
              style={{ width: 200, height: 200, borderColor: color, borderStyle: "solid", animationDelay: `${delay}s` }}
            />
          ))}
        </>
      );
    case "lightning":
      return <div className="tv-fx-lightning absolute inset-0 pointer-events-none" style={{ backgroundColor: color, mixBlendMode: "screen" }} />;
    case "rays":
      return (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="tv-fx-rays w-96 h-96 relative">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i}
                className="absolute left-1/2 top-1/2 origin-bottom"
                style={{
                  width: 4, height: 200,
                  background: `linear-gradient(to top, ${color}, transparent)`,
                  transform: `translate(-50%, -100%) rotate(${i * 30}deg)`,
                }}
              />
            ))}
          </div>
        </div>
      );
    case "sweep":
      return (
        <div className="tv-fx-sweep absolute inset-y-0 left-0 w-1/2 pointer-events-none"
          style={{ background: `linear-gradient(90deg, transparent, ${color}80, transparent)` }} />
      );
    case "sparkle":
      return (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i}
              className="tv-fx-sparkle absolute text-3xl"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 0.5}s`,
                color,
              }}
            >✦</div>
          ))}
        </div>
      );
    case "flames":
      return (
        <div className="absolute inset-x-0 bottom-1/4 flex justify-center gap-4 pointer-events-none">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="tv-fx-flames text-7xl" style={{ animationDelay: `${i * 0.1}s` }}>🔥</div>
          ))}
        </div>
      );
    case "shake":
      return <div className="tv-fx-shake-hard absolute inset-0 pointer-events-none" style={{ backgroundColor: `${color}15` }} />;
    case "glitch":
      return <div className="tv-fx-glitch absolute inset-0 pointer-events-none" style={{ background: `repeating-linear-gradient(0deg, transparent, transparent 8px, ${color}40 8px, ${color}40 10px)` }} />;
    case "vignette":
      return (
        <div
          className="tv-fx-vignette absolute inset-0 pointer-events-none"
          style={{
            boxShadow: `inset 0 0 200px 60px ${color}`,
            color,
          }}
        />
      );
    case "slowmo":
      return <div className="tv-fx-slowmo absolute inset-0 pointer-events-none" style={{ backgroundColor: `${color}20` }} />;
    case "flash-red":
      return <div className="tv-fx-flash-red absolute inset-0 pointer-events-none" style={{ backgroundColor: color }} />;
    case "crack":
      return <div className="tv-fx-crack absolute inset-0 pointer-events-none" style={{ backgroundColor: `${color}25` }} />;
    default:
      return null;
  }
}

function Confetti({ color, count = 22 }: { color: string; count?: number }) {
  const colors = ["#fbbf24", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6", "#10b981", color];
  return (
    <div className="tv-confetti-layer">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="tv-confetti-piece"
          style={{
            left: `${(i * 4.7) % 100}%`,
            backgroundColor: colors[i % colors.length],
            animationDelay: `${(i * 0.08) % 0.6}s`,
            animationDuration: `${1.8 + (i % 4) * 0.3}s`,
          }}
        />
      ))}
    </div>
  );
}
// ====== end v6.0.15 helpers ======

function EventBanner({ type, laneKey }: { type: string; laneKey: string }) {
  const cfg = BANNER_CONFIG[type];
  if (!cfg) return null;

  // v6.0.15: random variant per trigger
  const variant = React.useMemo(
    () => pickRandom(EFFECT_VARIANTS[type] || []),
    [laneKey, type]
  );
  const entry = React.useMemo(
    () => pickRandom(ENTRY_VARIANTS),
    [laneKey, type]
  );
  const hexColor = getBannerHex(type);
  const showConfetti = CONFETTI_TYPES.has(type) || variant === "confetti";

  return (
    <>
      {/* Fx layer */}
      <div className="absolute inset-0 z-[85] pointer-events-none overflow-hidden">
        <FxLayer variant={variant} color={hexColor} />
        {showConfetti && (
          <Confetti
            color={hexColor}
            count={type === "PERFECT" ? 40 : 22}
          />
        )}
      </div>

      {/* Banner text */}
      <div className="absolute inset-0 z-[90] flex items-center justify-center pointer-events-none">
        <div className={`tv-fx-enter-${entry} text-center`}>
          <h1 className={cn(
            "text-[10rem] font-black italic uppercase tracking-tighter",
            cfg.color, cfg.glow
          )}>
            {cfg.text}
          </h1>
        </div>
      </div>
    </>
  );
}


function calcPlayerScore(player: any): number {
  if (!player) return 0;
  if (typeof player.totalScore === 'number' && !isNaN(player.totalScore)) {
    return player.totalScore;
  }
  if (!player.frames || !Array.isArray(player.frames)) return 0;
  let total = 0;
  for (const f of player.frames) {
    if (Array.isArray(f)) {
      for (const v of f) {
        if (typeof v === 'number' && !isNaN(v)) total += v;
      }
    } else if (typeof f === 'number' && !isNaN(f)) {
      total += f;
    } else if (f && typeof f === 'object') {
      const rolls = (f as any).rolls;
      if (Array.isArray(rolls)) {
        for (const v of rolls) {
          if (typeof v === 'number' && !isNaN(v)) total += v;
        }
      }
    }
  }
  return isNaN(total) ? 0 : total;
}


// v10: pick animation helper (не state, вычисляется в JSX)
const ANIM_POOL = {
  celebration: ["anim-tada","anim-bounce","anim-jello","anim-heartbeat","anim-rainbow","anim-shine","anim-spin"],
  fun:         ["anim-float","anim-wobble","anim-swing","anim-roll","anim-bounce"],
  warning:     ["anim-shake","anim-flicker","anim-pulse","anim-zoom-fade"],
  default:     ["anim-pulse","anim-bounce","anim-float"],
};

function pickContentAnim(style: string): string {
  const pool = ANIM_POOL[(style as keyof typeof ANIM_POOL)] || ANIM_POOL.default;
  return pool[Math.floor(Math.random() * pool.length)];
}

function pickBannerAnim(type: string): string {
  switch (type) {
    case "STRIKE":    return "anim-banner-strike";
    case "SPARE":     return "anim-banner-spare";
    case "TURKEY":    return "anim-banner-turkey";
    case "QUAD":      return "anim-banner-quad";
    case "FIVE_PLUS": return "anim-banner-quad";
    case "PERFECT":   return "anim-banner-perfect";
    case "FOUL":      return "anim-banner-foul";
    case "GUTTER":    return "anim-banner-miss";
    case "MISS":      return "anim-banner-miss";
    default:          return "";
  }
}

function isShatterType(type: string): boolean {
  return ["TURKEY","QUAD","FIVE_PLUS","TRIPLE","PERFECT"].includes(type);
}

// v10: Shatter component
function Shatter() {
  const shards = React.useMemo(() => {
    const out: Array<{x:number;y:number;size:number;angle:number;delay:number;dur:number;dir:string}> = [];
    const dirs = ["left","right","up","down"];
    for (let i = 0; i < 6; i++) {
      out.push({
        x: 10 + (i * 37) % 80,
        y: 10 + (i * 53) % 80,
        size: 20 + (i * 13) % 40,
        angle: (i * 71) % 360,
        delay: (i * 0.03) % 0.2,
        dur: 1.2 + (i % 4) * 0.15,
        dir: dirs[i % dirs.length],
      });
    }
    return out;
  }, []);
  return (
    <div className="fixed inset-0 z-[194] overflow-hidden pointer-events-none">
      <div className="tv-fx-shatter-flash" />
      {shards.map((sh, i) => (
        <div
          key={i}
          className="tv-fx-shard"
          style={{
            left: `${sh.x}%`, top: `${sh.y}%`,
            width: sh.size, height: sh.size,
            animationName: `tvShatter${sh.dir.charAt(0).toUpperCase() + sh.dir.slice(1)}`,
            animationDelay: `${sh.delay}s`,
            animationDuration: `${sh.dur}s`,
            animationTimingFunction: "cubic-bezier(0.2, 0.8, 0.3, 1)",
            transform: `rotate(${sh.angle}deg)`,
          }}
        />
      ))}
    </div>
  );
}

export const TvPanel = ({ lane, settings }: { lane: Lane | undefined, settings: SystemSettings }) => {
  // v4: hard clear stuck overlays on lane change
  React.useEffect(() => {
    if (!lane || lane.status === "free" || lane.status === "finished") {
      setActiveBanner(null);
      lastBannerKeyRef.current = "";
    }
  }, [lane?.id, lane?.status]);



  // v4.1: multi-event unlock (autoplay policy)
  React.useEffect(() => {
    tvSounds.init();
    const unlock = async () => {
      try { await tvSounds.unlock(); } catch {}
    };
    const events = ["pointerdown", "keydown", "touchstart", "click", "mousedown"];
    events.forEach(ev => window.addEventListener(ev, unlock, { once: true, passive: true }));
    // Also try immediately (may work if page reloaded with prior gesture)
    unlock();
    return () => {
      events.forEach(ev => window.removeEventListener(ev, unlock));
    };
  }, []);


// ==== v4: TV_MESSAGE polling (emoji/sticker/text/animation from admin) ====
const [tvMsg, setTvMsg] = React.useState<{ kind: string; content: string; style: string } | null>(null);

  // v8: WS-instant TV_MESSAGE
  React.useEffect(() => {
    const ws = (window as any).__bowsys_ws;
    if (!ws) return;
    const handler = (ev: MessageEvent) => {
      try {
        const d = JSON.parse(ev.data);
        if (d?.type === "TV_MESSAGE" && d?.data) {
          const m = d.data;
          if (m.lane_id == null || Number(m.lane_id) === Number(lane?.id)) {
            setTvMsg({ kind: m.kind, content: m.content, style: m.style });
            if (tvTimerRef.current) clearTimeout(tvTimerRef.current);
            tvTimerRef.current = setTimeout(() => setTvMsg(null), m.duration_ms || 3000);
          }
        }
      } catch {}
    };
    ws.addEventListener("message", handler);
    return () => ws.removeEventListener("message", handler);
  }, [lane?.id]);
const tvLastTs = React.useRef<number>(Date.now() / 1000);
const tvTimerRef = React.useRef<any>(null);
React.useEffect(() => {
  if (!lane?.id) return;
  const poll = async () => {
    try {
      const r = await fetch(`/api/system/tv/messages?lane=${lane.id}&since=${tvLastTs.current}`);
      if (!r.ok) return;
      const j = await r.json();
      for (const m of j.messages || []) {
        tvLastTs.current = Math.max(tvLastTs.current, m.ts);
        setTvMsg({ kind: m.kind, content: m.content, style: m.style });
        try { tvSounds.tvMessage(m.style || "default"); } catch {}

        if (tvTimerRef.current) clearTimeout(tvTimerRef.current);
        tvTimerRef.current = setTimeout(() => setTvMsg(null), m.duration_ms || 3000);
      }
    } catch {}
  };
  poll();
  const t = setInterval(poll, 800);
  return () => { clearInterval(t); if (tvTimerRef.current) clearTimeout(tvTimerRef.current); };
}, [lane?.id]);
// ==== end TV_MESSAGE polling ====

  const { tvSettings } = settings;
  const theme = THEMES[tvSettings.themeId] || THEMES["modern-dark"];
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeBanner, setActiveBanner] = useState<{ type: string; key: string } | null>(null);
  // v6.0.14: post-game overlay (после "finished") — 40 сек
  const [postGameVisible, setPostGameVisible] = useState(false);
  const [postGameSecondsLeft, setPostGameSecondsLeft] = useState(40);
  const lastStatusRef = React.useRef<string>("");
  const lastBannerKeyRef = React.useRef<string>("");
  const prevScoreRef = React.useRef<number>(0);
  const [scoreBump, setScoreBump] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // v6.0.14: post-game overlay — показать при переходе в "finished",
  // скрыть при продлении/новой игре или через 40 сек.
  useEffect(() => {
    const status = lane?.status || "";
    const isGameOver = status === "finished" || lane?.gameOver === true;
    // Trigger once on transition into game-over state
    if (isGameOver && lastStatusRef.current !== "gameover") {
      setPostGameVisible(true);
      setPostGameSecondsLeft(40);
      lastStatusRef.current = "gameover";
    }
    if (!isGameOver) {
      setPostGameVisible(false);
      lastStatusRef.current = status;
    }
  }, [lane?.status, lane?.gameOver]);

  useEffect(() => {
    if (!postGameVisible) return;
    const t = setInterval(() => {
      setPostGameSecondsLeft(prev => {
        if (prev <= 1) {
          setPostGameVisible(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [postGameVisible]);





  // Event banner trigger — once per triggered_at, auto-hide after 3s
  useEffect(() => {
    const eb = (lane as any)?.event_banner;
    if (eb && eb.triggered_at) {
      const key = `${eb.type}-${eb.triggered_at}`;
      if (key !== lastBannerKeyRef.current) {
        lastBannerKeyRef.current = key;
        setActiveBanner({ type: eb.type, key });
        // v4: sound per event
        try {
          const _soundMap: Record<string, () => void> = {
            STRIKE: () => tvSounds.strike(),
            SPARE: () => tvSounds.spare(),
            DOUBLE: () => tvSounds.double(),
            TRIPLE: () => tvSounds.triple(),
            TURKEY: () => tvSounds.turkey(),
            QUAD: () => tvSounds.quad(),
            FIVE_PLUS: () => tvSounds.fivePlus(),
            PERFECT: () => tvSounds.perfect(),
            FOUL: () => tvSounds.foul(),
            GUTTER: () => tvSounds.gutter(),
            MISS: () => tvSounds.miss(),
            SPLIT: () => tvSounds.split(),
            CAMERA_FAILED: () => tvSounds.cameraFailed(),
          };
          _soundMap[eb.type]?.();
        } catch {}

        const t = setTimeout(() => setActiveBanner(null), 3000);
        return () => clearTimeout(t);
      }
    }
  }, [lane]);

  // Score bump animation
  useEffect(() => {
    const total = Array.isArray(lane?.players)
      ? lane.players.reduce((s: number, p: any) => s + (Number(p?.totalScore) || 0), 0)
      : 0;
    if (total !== prevScoreRef.current) {
      prevScoreRef.current = total;
      setScoreBump(true);
      const t = setTimeout(() => setScoreBump(false), 500);
      return () => clearTimeout(t);
    }
  }, [lane]);

  if (!lane || lane.status === "free") {
    return (
      <div className={cn("h-full flex flex-col items-center justify-center p-12 overflow-hidden relative", theme.bg, theme.textPrimary, theme.fontFamily)}>
        <div className="absolute inset-0 opacity-20">
          <img 
            src={theme.bgImage || "https://api.dicebear.com/7.x/initials/svg?seed=bowling-empty&size=1920?blur=10"} 
            className="w-full h-full object-cover grayscale" 
            alt="Background"
            referrerPolicy="no-referrer"
          />
          <div className={cn("absolute inset-0 bg-gradient-to-b", theme.bg.replace("bg-", "from-") + "/50", theme.bg.replace("bg-", "via-"), theme.bg.replace("bg-", "to-"))} />
        </div>
        
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative z-10 text-center space-y-12"
        >
          <div className={cn("size-40 rounded-[2.5rem] mx-auto flex items-center justify-center shadow-2xl border border-white/10", theme.accent)}>
            <span className="material-symbols-outlined text-7xl text-white">sports_score</span>
          </div>
          <div className="space-y-4">
            <h1 className="text-7xl font-black tracking-tighter uppercase italic">Дорожка {lane?.id || "?"}</h1>
            <p className={cn("text-3xl font-medium tracking-tight", theme.textSecondary)}>Свободна • Ждем новых игроков</p>
          </div>
          <div className="pt-8">
            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
              <div className="size-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className={cn("text-xs font-bold uppercase tracking-[0.3em]", theme.textSecondary)}>Система готова к работе</span>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  const rawTimeLeft = typeof lane.timeLeft === 'number' && !isNaN(lane.timeLeft) ? lane.timeLeft : 0;
  // v6.0.9: timeLeft is MINUTES (from Python time_left_min). Do NOT divide by 60.
  const isCritical = lane.status === "busy" && rawTimeLeft <= 5;
  const isPaused = lane.status === "paused";
  const isSettlement = lane.status === "settlement";
  const isFinished = lane.status === "finished" || (lane as any).gameOver === true;
  const isTimeExpired = lane.status === "time_expired";
  const isExpiredNow = isFinished || isTimeExpired;

  const players = Array.isArray(lane.players) ? lane.players : [];

  const sortedPlayers = [...players].sort((a, b) => {
    const scoreA = calcPlayerScore(a);
    const scoreB = calcPlayerScore(b);
    return scoreB - scoreA;
  });
  const leaderName = sortedPlayers[0]?.name;
  const currentPlayerIdx = typeof lane.currentPlayerIndex === 'number' && !isNaN(lane.currentPlayerIndex) ? lane.currentPlayerIndex : 0;
  const currentPlayer = players[currentPlayerIdx];
  const nextPlayer = (players || []).length > 0 ? players[(currentPlayerIdx + 1) % (players || []).length] : undefined;

  // v6.0.10: timeLeft is MINUTES. Display MM:00 with trailing marker.
  // Longer games (>= 60 min) show HH:MM:00.
  // v6.0.14: timer small when >5 min, big when <=5 min
  const isSmallTimer = !isTimeExpired && !isFinished && (Number(rawTimeLeft) || 0) > 5;
  const totalMins = Math.max(0, Math.floor(Number(rawTimeLeft) || 0));
  const hh = Math.floor(totalMins / 60);
  const mm = totalMins % 60;
  const timerStr = hh > 0
    ? `${hh.toString().padStart(2, '0')}:${mm.toString().padStart(2, '0')}:00`
    : `${mm.toString().padStart(2, '0')}:00`;

  const totalTeamScore = players.reduce((sum, p) => sum + calcPlayerScore(p), 0);

  const rawSpdCms = typeof lane.spd_cms === 'number' && !isNaN(lane.spd_cms) ? lane.spd_cms : 700;
  const speedKmh = ((rawSpdCms * 3.6) / 100);
  const speedDisplay = isNaN(speedKmh) ? "24.5" : speedKmh.toFixed(1);
  const speedBarWidth = isNaN(rawSpdCms) ? 50 : Math.min(100, Math.max(10, (rawSpdCms / 1200) * 100));

  const tvScale = typeof tvSettings?.scale === 'number' && !isNaN(tvSettings.scale) ? tvSettings.scale : 100;

  return (
    <div 
      className={cn("h-full flex flex-col overflow-hidden selection:bg-blue-500/30 relative", theme.bg, theme.textPrimary, theme.fontFamily)}
      style={{
        transform: `scale(${tvScale / 100})`,
        transformOrigin: 'top center',
      }}
    >
      {/* Status Overlays */}
      <AnimatePresence>
        {isPaused && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] bg-slate-900/60 backdrop-blur-md flex items-center justify-center"
          >
            <div className="text-center space-y-6">
              <div className="size-32 bg-amber-500 text-white rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl shadow-amber-500/20">
                <span className="material-symbols-outlined text-7xl animate-pulse">pause</span>
              </div>
              <h2 className="text-6xl font-black uppercase italic tracking-tighter">ИГРА ПРИОСТАНОВЛЕНА</h2>
              <p className={cn("text-2xl font-bold uppercase tracking-widest", theme.textSecondary)}>Ожидайте возобновления</p>
            </div>
          </motion.div>
        )}
        {isSettlement && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] bg-slate-900/80 backdrop-blur-xl flex items-center justify-center"
          >
            <div className="text-center space-y-8">
              <div className="size-32 bg-emerald-600 text-white rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/20">
                <span className="material-symbols-outlined text-7xl">receipt_long</span>
              </div>
              <div className="space-y-2">
                <h2 className="text-6xl font-black uppercase italic tracking-tighter">ИГРА ЗАВЕРШЕНА</h2>
                <p className={cn("text-2xl font-bold uppercase tracking-widest", theme.textSecondary)}>Пожалуйста, пройдите на ресепшн для расчета</p>
              </div>
              <div className="bg-white/5 border border-white/10 p-8 rounded-3xl inline-block">
                <p className={cn("text-xs font-black uppercase tracking-widest mb-4", theme.textSecondary)}>Финальный счет</p>
                <div className="flex gap-12">
                  {sortedPlayers.slice(0, 3).map((p, i) => (
                    <div key={i} className="text-center">
                      <p className="text-4xl font-black text-white">{calcPlayerScore(p)}</p>
                      <p className={cn("text-[10px] font-black uppercase tracking-widest", theme.textSecondary)}>{p.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Event banner (STRIKE!, SPARE!, FOUL!, TURKEY!, ...) — hide during post-game */}
            {postGameVisible && (
        <div className="absolute inset-0 z-[100] bg-slate-950/95 backdrop-blur-2xl flex flex-col items-center justify-center px-6 py-10 overflow-y-auto">
          <div className="text-7xl mb-2">🏆</div>
          <h2 className="text-white font-black text-3xl md:text-5xl uppercase italic tracking-tighter mb-8">
            ПАРТИЯ ЗАВЕРШЕНА
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full max-w-4xl">
            {/* Current game results */}
            <div className="bg-white/5 border border-amber-400/30 rounded-3xl p-5">
              <h3 className="text-amber-300 text-xs uppercase tracking-widest font-black mb-3">Итоги партии</h3>
              <table className="w-full">
                <tbody>
                  {((lane as any)?.gameResults || []).map((r: any) => (
                    <tr key={r.slot} className={r.place === 1 ? "text-amber-300" : "text-white"}>
                      <td className="py-2 text-2xl w-10 text-center">
                        {r.place === 1 ? "🥇" : r.place === 2 ? "🥈" : r.place === 3 ? "🥉" : r.place}
                      </td>
                      <td className="py-2 text-xl font-black uppercase italic">{r.name}</td>
                      <td className="py-2 text-2xl font-black text-right tabular-nums">{r.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tournament ranking */}
            {Array.isArray((lane as any)?.tournamentRanking) && (lane as any).tournamentRanking.length > 0 && (
              <div className="bg-white/5 border border-sky-400/30 rounded-3xl p-5">
                <h3 className="text-sky-300 text-xs uppercase tracking-widest font-black mb-3">Рейтинг турнира</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-400 text-[10px] uppercase">
                      <th className="text-left py-1 w-8">#</th>
                      <th className="text-left py-1">Игрок</th>
                      <th className="text-right py-1 w-10">Игр</th>
                      <th className="text-right py-1 w-10">Поб</th>
                      <th className="text-right py-1 w-14">Всего</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(lane as any).tournamentRanking.slice(0, 5).map((t: any) => (
                      <tr key={t.name} className="border-t border-white/10">
                        <td className="py-1">{t.rank === 1 ? "🥇" : t.rank === 2 ? "🥈" : t.rank === 3 ? "🥉" : t.rank}</td>
                        <td className="py-1 font-black uppercase italic">{t.name}</td>
                        <td className="py-1 text-right tabular-nums">{t.games}</td>
                        <td className="py-1 text-right tabular-nums text-amber-400 font-black">{t.wins}</td>
                        <td className="py-1 text-right tabular-nums font-black">{t.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="mt-8 text-center">
            <p className="text-3xl md:text-4xl font-black uppercase italic text-white animate-pulse">
              🎳 {((lane as any)?.gameResults?.[0]?.name) || "Игрок 1"} — кати шар!
            </p>
            <p className="mt-2 text-sm uppercase tracking-widest text-amber-300">
              Новая партия — продолжить турнир
            </p>
            {postGameSecondsLeft > 0 && (
              <p className="mt-1 text-xs uppercase text-slate-400">
                Скрытие через {postGameSecondsLeft} сек
              </p>
            )}
          </div>
        </div>
      )}

            {activeBanner && !postGameVisible && isShatterType(activeBanner.type) && <Shatter />}
      {activeBanner && !postGameVisible && <EventBanner type={activeBanner.type} laneKey={activeBanner.key} />}

      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] pointer-events-none" style={{ backgroundColor: theme.glowColor }} />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] pointer-events-none" style={{ backgroundColor: theme.glowColor }} />

      {/* Header */}
      <header
        className={cn("relative z-10 flex items-center justify-between px-12 py-8 border-b border-white/5 backdrop-blur-xl", theme.headerBg)}
        style={{
          filter: (lane.status === "finished")
            ? "grayscale(1) brightness(0.6)"
            : "none",
          transition: "filter 0.5s ease-out",
        }}
      >

        {/* v4: mute toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            tvSounds.setEnabled(!tvSounds.isEnabled);
            (e.currentTarget as HTMLElement).textContent = tvSounds.isEnabled ? "🔊" : "🔇";
          }}
          className="absolute top-2 right-2 z-30 text-2xl opacity-40 hover:opacity-100 transition-opacity"
          title={tvSounds.isEnabled ? "Mute" : "Unmute"}
        >{tvSounds.isEnabled ? "🔊" : "🔇"}</button>

        <div className="flex items-center gap-8">
          <div className={cn("p-4 -skew-x-12", theme.accent, theme.accentGlow)}>
            <div className="skew-x-12 text-white">
              <span className="material-symbols-outlined text-4xl font-bold">sports_score</span>
            </div>
          </div>
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tighter italic">{settings.clubName}</h1>
            <p className={cn("font-bold uppercase tracking-[0.2em] text-xs", theme.textSecondary)}>Дорожка {lane.id} • {lane.tariff?.name || "Стандарт"}</p>
          </div>
        </div>

        {/* Timer Centerpiece */}
        <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2">
          <div className={cn(
            "px-12 py-4 rounded-full border-4 flex flex-col items-center justify-center min-w-[240px] transition-colors duration-500",
            isCritical ? "bg-rose-600 border-rose-400 tv-timer-critical" : theme.timerBg,
            isCritical ? "shadow-[0_0_40px_rgba(225,29,72,0.5)]" : theme.accentGlow,
            theme.timerBorder
          )}>
            <span className="text-[10px] font-black uppercase tracking-widest leading-none mb-1 opacity-80">
              Осталось {Number(rawTimeLeft) >= 60 ? "часов" : "минут"}
            </span>
            <span className={cn("text-5xl font-black tabular-nums tracking-tighter leading-none", theme.timerText)}>
              {timerStr}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", theme.textSecondary)}>Текущий счет</p>
            <p className={cn("text-4xl font-black tabular-nums", theme.accentText, scoreBump && "tv-score-bump")}>
              {totalTeamScore}
            </p>
          </div>
          <div className="w-px h-12 bg-white/10" />
          <div className="text-right">
            <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", theme.textSecondary)}>Статус</p>
            <div className="flex items-center gap-2 justify-end">
              <div className="size-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-sm font-bold uppercase tracking-widest">Live</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className="flex-1 p-10 flex flex-col gap-8 relative z-10 overflow-hidden"
        style={{
          filter: (lane.status === "finished")
            ? "grayscale(1) brightness(0.6)"
            : "none",
          transition: "filter 0.5s ease-out",
        }}
      >
        {/* Score Table */}
        <div className={cn("flex-1 border rounded-[2rem] overflow-hidden backdrop-blur-sm flex flex-col shadow-2xl", theme.cardBg, theme.cardBorder)}>
          <table className="w-full h-full border-collapse">
            <thead>
              <tr className={cn("text-xs font-black tracking-[0.2em] uppercase", theme.tableHeaderBg, theme.textSecondary)}>
                <th className="py-6 px-10 text-left border-b border-white/5">Игрок</th>
                {Array.from({ length: 10 }).map((_, i) => (
                  <th key={i} className="border-l border-b border-white/5 text-center w-20">{i + 1}</th>
                ))}
                <th className={cn("border-l border-b border-white/5 text-right px-10 w-40 bg-white/5", theme.accentText)}>Итого</th>
              </tr>
            </thead>
            <tbody className="text-2xl font-black">
              <AnimatePresence mode="popLayout">
                {players.map((player, idx) => {
                  const totalScore = calcPlayerScore(player);
                  const isCurrent = idx === currentPlayerIdx;
                  const isLeader = player.name === leaderName && totalScore > 0;

                  return (
                    <motion.tr 
                      key={player.name}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      className={cn(
                        "border-b border-white/5 transition-colors group",
                        isCurrent ? theme.tableRowActive : theme.tableRowHover
                      )}
                    >
                      <td className="py-8 px-10">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "size-12 rounded-xl flex items-center justify-center text-xl font-black",
                            isCurrent ? theme.accent : "bg-white/5",
                            isCurrent ? "text-white" : theme.textSecondary
                          )}>
                            {idx + 1}
                          </div>
                          <div className="flex flex-col">
                            <span className={cn(
                              "uppercase italic tracking-tight",
                              isCurrent ? theme.textPrimary : theme.textSecondary
                            )}>
                              {player.name}
                            </span>
                            {isLeader && (
                              <span className="text-[9px] text-yellow-500 font-black uppercase tracking-widest flex items-center gap-1">
                                <span className="material-symbols-outlined text-[12px]">emoji_events</span> Лидер
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {Array.from({ length: 10 }).map((_, fIdx) => {
                        const frame = player.frames?.[fIdx];
                        let frameRolls: number[] = [];
                        if (Array.isArray(frame)) {
                          frameRolls = frame.filter((v: any) => typeof v === 'number' && !isNaN(v));
                        } else if (frame && typeof frame === 'object' && Array.isArray((frame as any).rolls)) {
                          frameRolls = (frame as any).rolls.filter((v: any) => typeof v === 'number' && !isNaN(v));
                        }
                        // v6.0.3: foul detection for this frame
                        const globalStart: number = (frame && typeof frame === "object") ? Number((frame as any).global_start ?? -1) : -1;
                        const foulRolls: number[] = Array.isArray((player as any).foul_rolls) ? (player as any).foul_rolls : [];
                        const isFirstFoul  = globalStart >= 0 && foulRolls.includes(globalStart);
                        const isSecondFoul = globalStart >= 0 && foulRolls.includes(globalStart + 1);
                        const isThirdFoul  = globalStart >= 0 && foulRolls.includes(globalStart + 2);

                        const frameSum = frameRolls.reduce((a, b) => a + b, 0);
                        const isStrike = frameSum === 10 && frameRolls.length === 1;
                        const isSpare = frameSum === 10 && frameRolls.length === 2;

                        const cumScore = calcPlayerScore({
                          ...player,
                          frames: (player.frames || []).slice(0, fIdx + 1)
                        });

                        return (
                          <td key={fIdx} className="border-l border-white/5 text-center">
                            <div className="flex flex-col items-center justify-center gap-1">
                              <div className={cn("flex gap-1 text-sm font-bold", theme.textSecondary)}>
                                {(frameRolls || []).length > 0 ? (
                                  <>
                                    <span className={isFirstFoul ? "text-rose-400 font-black" : undefined}>
                                      {isFirstFoul ? "F" : (isStrike ? "X" : frameRolls[0])}
                                    </span>
                                    {(frameRolls || []).length > 1 && (
                                      <span className={isSecondFoul ? "text-rose-400 font-black" : undefined}>
                                        {isSecondFoul ? "F" : (isSpare ? "/" : frameRolls[1])}
                                      </span>
                                    )}
                                  </>
                                ) : (
                                  <span className="opacity-20">—</span>
                                )}
                              </div>
                              <div className={cn(
                                "text-2xl font-black tabular-nums",
                                isCurrent ? theme.textPrimary : theme.textSecondary
                              )}>
                                {frame ? cumScore : ""}
                              </div>
                            </div>
                          </td>
                        );
                      })}

                      <td className={cn(
                        "px-10 text-right border-l border-white/5 text-6xl italic tabular-nums",
                        isCurrent ? theme.accentText : theme.textSecondary,
                        !isCurrent && "opacity-50"
                      )}>
                        {totalScore}
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Footer Widgets */}
        <footer
          className="grid grid-cols-4 gap-8"
          style={{
            filter: (lane.status === "finished")
              ? "grayscale(1) brightness(0.6)"
              : "none",
            transition: "filter 0.5s ease-out",
          }}
        >
          {/* Pin Diagram */}
          <div className={cn("border rounded-3xl p-6 flex items-center gap-6 backdrop-blur-sm", theme.cardBg, theme.cardBorder)}>
            {(() => {
              const standing = Array.isArray(lane.standingPins) ? lane.standingPins : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
              const isStanding = (p: number) => standing.includes(p);
              const remainingCount = (standing || []).length;
              return (
                <>
                  <div className="relative w-24 h-24 flex flex-col items-center justify-center gap-2">
                    <div className="flex gap-3">
                      {[7, 8, 9, 10].map(p => (
                        <div
                          key={p}
                          className={cn(
                            "size-3 rounded-full",
                            isStanding(p)
                              ? cn("shadow-sm tv-pin-stand-anim", theme.accent)
                              : "bg-rose-500/40 tv-pin-fall-anim"
                          )}
                        />
                      ))}
                    </div>
                    <div className="flex gap-3">
                      {[4, 5, 6].map(p => (
                        <div
                          key={p}
                          className={cn(
                            "size-3 rounded-full",
                            isStanding(p)
                              ? cn("shadow-sm tv-pin-stand-anim", theme.accent)
                              : "bg-rose-500/40 tv-pin-fall-anim"
                          )}
                        />
                      ))}
                    </div>
                    <div className="flex gap-3">
                      {[2, 3].map(p => (
                        <div
                          key={p}
                          className={cn(
                            "size-3 rounded-full",
                            isStanding(p)
                              ? cn("shadow-sm tv-pin-stand-anim", theme.accent)
                              : "bg-rose-500/40 tv-pin-fall-anim"
                          )}
                        />
                      ))}
                    </div>
                    <div className="flex">
                      <div
                        className={cn(
                          "size-3 rounded-full",
                          isStanding(1)
                            ? cn("shadow-sm tv-pin-stand-anim", theme.accent)
                            : "bg-rose-500/40 tv-pin-fall-anim"
                        )}
                      />
                    </div>
                  </div>
                  <div>
                    <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", theme.textSecondary)}>Кегли (FBox32)</p>
                    <p className="text-2xl font-black">{remainingCount} СТОИТ</p>
                    <p className={cn("text-xs font-bold uppercase tracking-widest", theme.accentText)}>
                      {remainingCount === 0 ? "Страйк / Спэр!" : `Сбито: ${10 - remainingCount}`}
                    </p>
                  </div>
                </>
              );
            })()}
          </div>

          {/* Speed Widget */}
          <div className={cn("border rounded-3xl p-6 flex items-center gap-6 backdrop-blur-sm", theme.cardBg, theme.cardBorder)}>
            <div className={cn("size-16 rounded-2xl flex items-center justify-center", theme.accent, "bg-opacity-10", theme.accentText)}>
              <span className="material-symbols-outlined text-4xl">speed</span>
            </div>
            <div>
              <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", theme.textSecondary)}>Скорость броска</p>
              <p className="text-3xl font-black tabular-nums">
                {speedDisplay} <span className={cn("text-sm font-bold", theme.textSecondary)}>км/ч</span>
              </p>
              <div className="mt-2 h-1.5 w-32 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className={cn("h-full rounded-full transition-all duration-500", theme.accent)} 
                  style={{ width: `${speedBarWidth}%` }} 
                />
              </div>
            </div>
          </div>

          {/* Next Player Widget */}
          <div className={cn("col-span-2 border rounded-3xl p-6 flex items-center justify-between backdrop-blur-sm", theme.cardBg, theme.cardBorder)}>
            <div className="flex items-center gap-6">
              <div className={cn("size-16 rounded-full border-2 overflow-hidden", theme.accent.replace("bg-", "border-") + "/30")}>
                <img src={`https://picsum.photos/seed/${currentPlayer?.name || "Player"}/100/100`} alt="Current" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div>
                <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", theme.textSecondary)}>Сейчас играет</p>
                <p className="text-3xl font-black italic uppercase tracking-tight">{currentPlayer?.name || "—"}</p>
              </div>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div className="text-right">
              <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", theme.textSecondary)}>Следующий</p>
              <p className={cn("text-xl font-bold", theme.textSecondary)}>{nextPlayer?.name || "—"}</p>
            </div>
          </div>
        </footer>
      </main>

      {/* v6.0.14: Ticker reserved for ads / running message (admin messages) */}
      <div
        className={cn("px-12 py-3 flex items-center relative z-20 overflow-hidden", theme.tickerBg)}
        data-tv-ticker="reserved-for-ads"
      >
        {(() => {
          const msgs = Array.isArray((lane as any)?.messages) ? (lane as any).messages : [];
          const text = msgs
            .map((m: any) => String(m?.text || "").trim())
            .filter(Boolean)
            .join("   •   ");
          if (text) {
            return (
              <div className={cn("text-sm font-black uppercase tracking-[0.2em] whitespace-nowrap", theme.tickerText)}>
                {text}
              </div>
            );
          }
          return (
            <div className={cn("text-[10px] font-black uppercase tracking-[0.3em] opacity-30", theme.tickerText)}>
              {/* TODO: место для бегущей строки (реклама/объявления из админки) */}
              &nbsp;
            </div>
          );
        })()}
      </div>
    
      <TickerBar laneId={lane?.id} theme={theme} />

{/* ==== v4: TV_MESSAGE overlay ==== */}
{tvMsg && (
  <div className="fixed inset-0 z-[200] pointer-events-none flex items-center justify-center">

    {/* v5: celebration confetti rain */}
    {tvMsg.style === "celebration" && (
      <div className="tv-msg-rain-layer">
        {Array.from({ length: 14 }).map((_, i) => (
          <div
            key={i}
            className="tv-msg-rain-item"
            style={{
              left: `${(i * 7.3) % 100}%`,
              animationDelay: `${i * 0.12}s`,
              animationDuration: `${2 + (i % 3) * 0.4}s`,
            }}
          >
            {["🎉", "✨", "🎊", "⭐", "🎆"][i % 5]}
          </div>
        ))}
      </div>
    )}
    {/* v5: fun sparkles */}
    {tvMsg.style === "fun" && (
      <div className="tv-msg-sparkle-layer">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="tv-msg-sparkle"
            style={{
              left: `${(i * 7.7) % 100}%`,
              top: `${(i * 13.9) % 100}%`,
              animationDelay: `${(i % 5) * 0.3}s`,
            }}
          >
            {["✨", "⭐", "💫", "🌟"][i % 4]}
          </div>
        ))}
      </div>
    )}
    <div className={`${
      tvMsg.style === "celebration" ? "tv-msg-celebration" :
      tvMsg.style === "warning"     ? "tv-msg-warning" :
      tvMsg.style === "fun"         ? "tv-msg-fun" :
                                      "tv-msg-default"
    } animate-[popIn_0.3s_ease-out]`}>
      {tvMsg.kind === "text" ? (
        <div className={`tv-msg-text ${pickContentAnim(tvMsg.style || "default")}`}
             style={{ fontSize: "clamp(64px, 14vw, 180px)" }}>{tvMsg.content}</div>
      ) : tvMsg.kind === "animation" ? (
        <div style={{ fontSize: "clamp(120px, 28vw, 340px)" }}>✨</div>
      ) : (
        <div className={pickContentAnim(tvMsg.style || "default")}
             style={{ fontSize: "clamp(120px, 30vw, 400px)", lineHeight: 1 }}>{tvMsg.content}</div>
      )}
    </div>
  </div>
)}
</div>
  );
};
