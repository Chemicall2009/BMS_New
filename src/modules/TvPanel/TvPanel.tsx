import React, { useState, useEffect, useRef } from "react";
import { AdPlayer } from "./AdPlayer";
import { motion, AnimatePresence } from "framer-motion";
import { Lane, SystemSettings } from "../../types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { tvSounds } from "./tvSounds";
import { TickerBar } from "./TickerBar";
import { BallIndicator } from "./BallIndicator";
import { IdleCharacters } from "./IdleAnimation";
import { StandbyShow, SleepShow } from "./StandbyScreens";
import { createPortal } from "react-dom";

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
  },    "new-year": {
      bg: "linear-gradient(160deg, #0a0e1a 0%, #131a2e 55%, #0f172a 100%)",
      headerBg: "linear-gradient(135deg, rgba(10,14,26,0.95) 0%, rgba(30,41,59,0.95) 100%)",
      accent: "#7dd3fc",
      accentText: "#fbbf24",
      accentGlow: "0 0 28px rgba(125,211,252,0.55), 0 0 48px rgba(251,191,36,0.2)",
      cardBg: "rgba(15,23,42,0.85)",
      cardBorder: "rgba(125,211,252,0.18)",
      textPrimary: "#f1f5f9",
      textSecondary: "#94a3b8",
      tableHeaderBg: "rgba(125,211,252,0.08)",
      tableRowHover: "rgba(125,211,252,0.06)",
      tableRowActive: "rgba(251,191,36,0.14)",
      timerBg: "rgba(30,41,59,0.9)",
      timerBorder: "border-slate-950",
      timerText: "text-white",
      tickerBg: "#0f172a",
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
  "lego-classic": {
      bg: "#FFF8E7",
      headerBg: "#E3000B",
      accent: "#FFD500",
      accentText: "#0057A8",
      accentGlow: "0 0 25px rgba(255,213,0,0.55)",
      cardBg: "#FFFFFF",
      cardBorder: "#1A1A1A",
      textPrimary: "#1A1A1A",
      textSecondary: "#5A5A5A",
      tableHeaderBg: "bg-[#5555ff]",
      tableRowHover: "hover:bg-[#ffffff]/10",
      tableRowActive: "bg-[#ffff55]/20",
      timerBg: "#0057A8",
      timerBorder: "border-white",
      timerText: "text-white",
      tickerBg: "#1A1A1A",
      tickerText: "text-white",
      glowColor: "transparent",
      fontFamily: "system-ui, 'Segoe UI', sans-serif",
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
  },
  "cyber-neon": {
    bg: "bg-[#050818]",
    headerBg: "bg-[#0a1230]/70",
    accent: "bg-cyan-500",
    accentText: "text-cyan-300",
    accentGlow: "shadow-[0_0_40px_rgba(34,211,238,0.45)]",
    cardBg: "bg-[#0b122b]/60",
    cardBorder: "border-cyan-400/20",
    textPrimary: "text-cyan-50",
    textSecondary: "text-cyan-200/60",
    tableHeaderBg: "bg-cyan-500/10",
    tableRowHover: "hover:bg-cyan-400/5",
    tableRowActive: "bg-fuchsia-500/15",
    timerBg: "bg-fuchsia-600",
    timerBorder: "border-cyan-400/40",
    timerText: "text-white",
    tickerBg: "bg-cyan-600",
    tickerText: "text-white",
    glowColor: "rgba(34,211,238,0.18)",
  },
  "royal-gold": {
    bg: "bg-[#0b0805]",
    headerBg: "bg-[#1a1206]/80",
    accent: "bg-amber-500",
    accentText: "text-amber-300",
    accentGlow: "shadow-[0_0_36px_rgba(251,191,36,0.4)]",
    cardBg: "bg-[#1a1206]/65",
    cardBorder: "border-amber-400/25",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-amber-200/55",
    tableHeaderBg: "bg-amber-500/10",
    tableRowHover: "hover:bg-amber-400/5",
    tableRowActive: "bg-amber-500/15",
    timerBg: "bg-amber-500",
    timerBorder: "border-amber-300/40",
    timerText: "text-[#1c1206]",
    tickerBg: "bg-[#3a2708]",
    tickerText: "text-amber-200",
    glowColor: "rgba(251,191,36,0.14)",
    fontFamily: "font-serif",
  },
  "kids-pop": {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    headerBg: "bg-white/50",
    accent: "bg-fuchsia-500",
    accentText: "text-fuchsia-600",
    accentGlow: "shadow-[0_10px_40px_rgba(236,72,153,0.35)]",
    cardBg: "bg-white/70",
    cardBorder: "border-white/80",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-700/70",
    tableHeaderBg: "bg-white/60",
    tableRowHover: "hover:bg-white/50",
    tableRowActive: "bg-fuchsia-200/60",
    timerBg: "bg-fuchsia-500",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-fuchsia-500",
    tickerText: "text-white",
    glowColor: "rgba(255,255,255,0.35)",
  },
  "matrix-green": {
    bg: "bg-[#020a04]",
    headerBg: "bg-black/70",
    accent: "bg-emerald-500",
    accentText: "text-emerald-300",
    accentGlow: "shadow-[0_0_36px_rgba(16,185,129,0.45)]",
    cardBg: "bg-[#04170a]/70",
    cardBorder: "border-emerald-500/25",
    textPrimary: "text-emerald-100",
    textSecondary: "text-emerald-300/55",
    tableHeaderBg: "bg-emerald-500/10",
    tableRowHover: "hover:bg-emerald-400/5",
    tableRowActive: "bg-emerald-500/20",
    timerBg: "bg-emerald-600",
    timerBorder: "border-emerald-300/40",
    timerText: "text-white",
    tickerBg: "bg-emerald-700",
    tickerText: "text-emerald-50",
    glowColor: "rgba(16,185,129,0.16)",
    fontFamily: "font-mono",
  },

  "cartoon-modern": {
    bg: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    headerBg: "bg-white/70 backdrop-blur-xl",
    accent: "bg-[#FF6B9D]",
    accentText: "text-[#FF3D7F]",
    accentGlow: "shadow-[0_8px_0_rgba(255,61,127,0.18),0_0_40px_rgba(255,107,157,0.35)]",
    cardBg: "bg-white/85",
    cardBorder: "border-black/5",
    textPrimary: "text-[#2A1B3D]",
    textSecondary: "text-[#7A6B8D]",
    tableHeaderBg: "bg-[#FF3D7F]/10",
    tableRowHover: "hover:bg-[#FF6B9D]/5",
    tableRowActive: "bg-[#FF6B9D]/15",
    timerBg: "bg-[#FF6B9D]",
    timerBorder: "border-[#FFF5E1]",
    timerText: "text-white",
    tickerBg: "bg-[#2A1B3D]",
    tickerText: "text-[#FFF5E1]",
    glowColor: "rgba(255,107,157,0.12)",
  },

  "kids-cartoon": {
    bg: "bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#FEF3C7]",
    headerBg: "bg-white/85 backdrop-blur-xl",
    accent: "bg-[#F59E0B]",
    accentText: "text-[#EA580C]",
    accentGlow: "shadow-[0_6px_0_#B45309,0_0_50px_rgba(245,158,11,0.6)]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#FB923C]/25",
    textPrimary: "text-[#451A03]",
    textSecondary: "text-[#78350F]",
    tableHeaderBg: "bg-[#FBBF24]/30",
    tableRowHover: "hover:bg-[#FBBF24]/15",
    tableRowActive: "bg-[#FBBF24]/40",
    timerBg: "bg-[#EC4899]",
    timerBorder: "border-[#FBCFE8]",
    timerText: "text-white",
    tickerBg: "bg-[#7C2D12]",
    tickerText: "text-[#FEF3C7]",
    glowColor: "rgba(251, 191, 36, 0.18)",
    fontFamily: "font-['Fredoka',_'Baloo_2',_'Comic_Sans_MS',cursive]",
  },

  "minecraft": {
    bg: "bg-gradient-to-b from-[#3F3F46] via-[#27272A] to-[#1E1B4B]",
    headerBg: "bg-[#1E1E1E]/90 backdrop-blur-sm",
    accent: "bg-[#7CB342]",
    accentText: "text-[#AEEA00]",
    accentGlow: "shadow-[0_4px_0_#558B2F,0_0_28px_rgba(124,179,66,0.55)]",
    cardBg: "bg-[#3C3C3C]/85",
    cardBorder: "border-[#8BC34A]/35",
    textPrimary: "text-[#F5F5F5]",
    textSecondary: "text-[#A3E635]",
    tableHeaderBg: "bg-[#7CB342]/20",
    tableRowHover: "hover:bg-[#7CB342]/10",
    tableRowActive: "bg-[#7CB342]/30",
    timerBg: "bg-[#558B2F]",
    timerBorder: "border-[#1A1A1A]",
    timerText: "text-white",
    tickerBg: "bg-[#1A1A1A]",
    tickerText: "text-[#AEEA00]",
    glowColor: "rgba(124, 179, 66, 0.15)",
    fontFamily: "font-['Press_Start_2P',_'VT323',monospace]",
  },

  "handoff": {
    bg: "bg-gradient-to-br from-[#0C7C3F] via-[#15803D] to-[#064E3B]",
    headerBg: "bg-[#064E3B]/85 backdrop-blur-xl",
    accent: "bg-[#FBBF24]",
    accentText: "text-[#FCD34D]",
    accentGlow: "shadow-[0_4px_0_#B45309,0_0_34px_rgba(251,191,36,0.45)]",
    cardBg: "bg-[#064E3B]/55",
    cardBorder: "border-[#FBBF24]/35",
    textPrimary: "text-white",
    textSecondary: "text-[#FEF3C7]",
    tableHeaderBg: "bg-[#FBBF24]/15",
    tableRowHover: "hover:bg-[#FBBF24]/8",
    tableRowActive: "bg-[#FBBF24]/25",
    timerBg: "bg-[#DC2626]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#064E3B]",
    tickerText: "text-[#FEF3C7]",
    glowColor: "rgba(251, 191, 36, 0.18)",
    fontFamily: "font-['Bebas_Neue',_'Anton',sans-serif]",
  },

  "russia": {
    bg: "bg-[linear-gradient(180deg,#FFFFFF_0%,#FFFFFF_33%,#0039A6_33%,#0039A6_66%,#D52B1E_66%,#D52B1E_100%)]",
    headerBg: "bg-white/95 backdrop-blur-md",
    accent: "bg-[#0039A6]",
    accentText: "text-[#D52B1E]",
    accentGlow: "shadow-[0_4px_0_#002766,0_0_34px_rgba(0,57,166,0.45)]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#0039A6]/30",
    textPrimary: "text-[#0A0A0A]",
    textSecondary: "text-[#0039A6]",
    tableHeaderBg: "bg-[#0039A6]/12",
    tableRowHover: "hover:bg-[#0039A6]/5",
    tableRowActive: "bg-[#D52B1E]/15",
    timerBg: "bg-[#D52B1E]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#0039A6]",
    tickerText: "text-white",
    glowColor: "rgba(0, 57, 166, 0.10)",
    fontFamily: "font-['PT_Sans','Roboto',sans-serif]",
  },

  "labubu": {
    bg: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]",
    headerBg: "bg-[#23120b]/90 backdrop-blur-xl",
    accent: "bg-[#34d399]",
    accentText: "text-[#6ee7b7]",
    accentGlow: "shadow-[0_6px_0_#065f46,0_0_36px_rgba(52,211,153,0.45)]",
    cardBg: "bg-[#3b2216]/85",
    cardBorder: "border-[#e6b88a]/40",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-[#f3cfa8]",
    tableHeaderBg: "bg-[#34d399]/15",
    tableRowHover: "hover:bg-[#e6b88a]/10",
    tableRowActive: "bg-gradient-to-r from-[#34d399]/25 to-[#f59e0b]/20",
    timerBg: "bg-[#059669]",
    timerBorder: "border-[#fef3c7]",
    timerText: "text-white",
    tickerBg: "bg-[#1f130d]",
    tickerText: "text-[#f3cfa8]",
    glowColor: "rgba(52, 211, 153, 0.18)",
    fontFamily: "font-['Baloo_2',_'Fredoka_One',cursive]",
  },

  "popit": {
    bg: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]",
    headerBg: "bg-[#17143b]/90 backdrop-blur-xl",
    accent: "bg-[#f43f5e]",
    accentText: "text-[#facc15]",
    accentGlow: "shadow-[0_6px_0_#881337,0_0_40px_rgba(244,63,94,0.6)]",
    cardBg: "bg-[#252159]/85",
    cardBorder: "border-[#38bdf8]/45",
    textPrimary: "text-white",
    textSecondary: "text-[#7dd3fc]",
    tableHeaderBg: "bg-[#f43f5e]/20",
    tableRowHover: "hover:bg-[#38bdf8]/15",
    tableRowActive: "bg-gradient-to-r from-[#f43f5e]/35 via-[#facc15]/25 to-[#10b981]/30",
    timerBg: "bg-[#ec4899]",
    timerBorder: "border-[#facc15]",
    timerText: "text-white",
    tickerBg: "bg-[#0f172a]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(244, 63, 94, 0.25)",
    fontFamily: "font-['Fredoka_One',_'Bubblegum_Sans',cursive]",
  },

  "leather": {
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
  "paper": {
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
  "circuit": {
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
  "mechanism": {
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

  "football": {
    bg: "linear-gradient(135deg, #0a2810 0%, #1a4d26 60%, #041408 100%)",
    headerBg: "rgba(10, 40, 16, 0.92)",
    accent: "#00e676",
    accentText: "#0a2810",
    accentGlow: "0 0 28px rgba(0, 230, 118, 0.55), 0 0 48px rgba(255, 215, 0, 0.15)",
    cardBg: "rgba(8, 32, 14, 0.8)",
    cardBorder: "rgba(0, 230, 118, 0.25)",
    textPrimary: "#ffffff",
    textSecondary: "#86efac",
    tableHeaderBg: "rgba(0, 230, 118, 0.08)",
    tableRowHover: "rgba(0, 230, 118, 0.06)",
    tableRowActive: "rgba(255, 215, 0, 0.14)",
    timerBg: "rgba(0, 60, 20, 0.7)",
    timerBorder: "border-slate-950",
    timerText: "text-white",
    tickerBg: "#0a2810",
    tickerText: "text-white",
    glowColor: "rgba(0, 230, 118, 0.15)",
  },
  "kuban": {
    bg: "bg-gradient-to-b from-[#075985] via-[#0369a1] to-[#78350f]",
    headerBg: "bg-[#0c4a6e]/90 backdrop-blur-xl",
    accent: "bg-[#f59e0b]",
    accentText: "text-[#fde047]",
    accentGlow: "shadow-[0_0_35px_rgba(245,158,11,0.6)]",
    cardBg: "bg-[#0c4a6e]/80",
    cardBorder: "border-[#fbbf24]/55",
    textPrimary: "text-white",
    textSecondary: "text-[#fef08a]",
    tableHeaderBg: "bg-[#be123c]/45",
    tableRowHover: "hover:bg-[#fbbf24]/15",
    tableRowActive: "bg-gradient-to-r from-[#f59e0b]/40 to-[#be123c]/35",
    timerBg: "bg-[#be123c]",
    timerBorder: "border-[#fde047]",
    timerText: "text-[#fef08a]",
    tickerBg: "bg-[#78350f]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(251, 191, 36, 0.25)",
  },
};

Object.assign(THEMES, {
  leather:   { id: "leather",   name: "Leather",   bg: "#1a120b", headerBg: "rgba(41,28,18,0.82)",  accent: "#c8944a", accentText: "#e6c27a" },
  circuit:   { id: "circuit",   name: "Circuit",   bg: "#020617", headerBg: "rgba(2,6,23,0.86)",   accent: "#22d3ee", accentText: "#67e8f9" },
  mechanism: { id: "mechanism", name: "Mechanism", bg: "#0b0f14", headerBg: "rgba(17,24,39,0.84)", accent: "#f59e0b", accentText: "#fbbf24" },
});



// ── Inline icons (работают без интернета: Google Material Symbols недоступен в закрытой сети) ──
function IconBowling({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="9.2" cy="8.6" r="1.05" fill="currentColor" stroke="none" />
      <circle cx="13.6" cy="9.4" r="1.05" fill="currentColor" stroke="none" />
      <circle cx="10.6" cy="12.9" r="1.05" fill="currentColor" stroke="none" />
      <path d="M12 3.5a8.5 8.5 0 0 1 6 2.5" opacity=".45" />
    </svg>
  );
}
function IconTrophy({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" />
      <path d="M7 5H4.5v2A3.5 3.5 0 0 0 8 10.5M17 5h2.5v2A3.5 3.5 0 0 1 16 10.5" />
      <path d="M12 13v4M8.5 20h7M10 20v-3h4v3" />
    </svg>
  );
}

function IconPause({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <rect x="6" y="4" width="4.5" height="16" rx="1.5" />
      <rect x="13.5" y="4" width="4.5" height="16" rx="1.5" />
    </svg>
  );
}
function IconReceipt({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3h12v18l-2-1.6-2 1.6-2-1.6-2 1.6-2-1.6L6 21V3Z" />
      <path d="M9 8h6M9 12h6M9 16h4" />
    </svg>
  );
}
function IconSpeed({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <path d="M4 17a8 8 0 1 1 16 0" />
      <path d="M12 17l4-5" />
      <circle cx="12" cy="17" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

// ── Event banner helpers ───────────────────────────────────
const BANNER_CONFIG: Record<string, { text: string; color: string; glow: string }> = {
  STRIKE:   { text: "СТРАЙК!",           color: "text-amber-300",   glow: "drop-shadow-[0_0_40px_rgba(251,191,36,0.9)]" },
  SPARE:    { text: "СПЭР!",             color: "text-sky-300",     glow: "drop-shadow-[0_0_40px_rgba(56,189,248,0.8)]" },
  DOUBLE:   { text: "ДВА ПОДРЯД!",       color: "text-amber-300",   glow: "drop-shadow-[0_0_50px_rgba(251,191,36,0.9)]" },
  TRIPLE:   { text: "ТРИ ПОДРЯД!",       color: "text-orange-300",  glow: "drop-shadow-[0_0_50px_rgba(251,146,60,0.95)]" },
  TURKEY:   { text: "ТУРКИ!",            color: "text-orange-300",  glow: "drop-shadow-[0_0_60px_rgba(251,146,60,1)]" },
  QUAD:     { text: "4 СТРАЙКА!",        color: "text-orange-200",  glow: "drop-shadow-[0_0_60px_rgba(251,146,60,1)]" },
  FIVE_PLUS:{ text: "5+ СТРАЙКОВ!",      color: "text-amber-200",   glow: "drop-shadow-[0_0_70px_rgba(251,191,36,1)]" },
  PERFECT:  { text: "ИДЕАЛЬНАЯ ИГРА!",   color: "text-yellow-200",  glow: "drop-shadow-[0_0_80px_rgba(254,240,138,1)]" },
  FOUL:     { text: "ЗАСТУП!",           color: "text-rose-400",    glow: "drop-shadow-[0_0_40px_rgba(244,63,94,0.9)]" },
  GUTTER:   { text: "МИМО!",             color: "text-slate-300",   glow: "drop-shadow-[0_0_30px_rgba(148,163,184,0.7)]" },
  SPLIT:    { text: "СПЛИТ!",            color: "text-purple-300",  glow: "drop-shadow-[0_0_40px_rgba(168,85,247,0.8)]" },
  MISS:     { text: "ПРОМАХ!",           color: "text-slate-400",   glow: "drop-shadow-[0_0_20px_rgba(100,116,139,0.5)]" },
};
const CONFETTI_TYPES = new Set(["TURKEY", "QUAD", "FIVE_PLUS", "TRIPLE", "PERFECT", "STRIKE"]);

// Озвучка под режим игры (детский / 18+)
const KIDS_ICONS: Record<string, { icon: string; color: string; ring: string }> = {
  STRIKE:    { icon: "⭐", color: "#fbbf24", ring: "rgba(251,191,36,.55)" },
  SPARE:     { icon: "🎳", color: "#38bdf8", ring: "rgba(56,189,248,.55)" },
  DOUBLE:    { icon: "🌟", color: "#fbbf24", ring: "rgba(251,191,36,.55)" },
  TRIPLE:    { icon: "🔥", color: "#fb923c", ring: "rgba(251,146,60,.6)" },
  TURKEY:    { icon: "🦃", color: "#fb923c", ring: "rgba(251,146,60,.6)" },
  QUAD:      { icon: "🏆", color: "#fde047", ring: "rgba(253,224,71,.6)" },
  FIVE_PLUS: { icon: "👑", color: "#fde047", ring: "rgba(253,224,71,.65)" },
  PERFECT:   { icon: "🎊", color: "#a7f3d0", ring: "rgba(167,243,208,.6)" },
  FOUL:      { icon: "🙈", color: "#fb7185", ring: "rgba(251,113,133,.55)" },
  GUTTER:    { icon: "😅", color: "#94a3b8", ring: "rgba(148,163,184,.45)" },
  MISS:      { icon: "😬", color: "#94a3b8", ring: "rgba(148,163,184,.45)" },
  SPLIT:     { icon: "😮", color: "#c084fc", ring: "rgba(192,132,252,.55)" },
};

const TONE_BANNER: Record<string, Record<string, string[]>> = {
  // Детский режим — ТОЛЬКО иконки (EventBanner использует KIDS_ICONS), текстов нет.
  kids: {},

  // 18+ — только при tone=adult (проверка safeTone в EventBanner).
  adult: {
    STRIKE: [
      "ОХУЕТЬ, ВСЁ В ДРЕБЕЗГИ, ЕБАНАТ!",
      "ХУЙКНУЛ ТАК ХУЙКНУЛ, РАСПИЗДЯЙ!",
      "СНЁС БОМЖЕЙ, КРАСАВА, БЛЯДЬ!",
      "ПИЗДАТО ПРИЛЕТЕЛО, ХУЙЛАПАН!",
      "ПО ЕБАЛУ КЕГЛЯМ! МОЖЕШЬ ЖЕ, ЕБЛАН!",
      "ЁБАНЫЙ ВРОТ, ВОТ ЭТО БОМБА!",
      "ЕБАШЬ ЕЩЁ, МУДОЗВОН!",
      "РАЗМОЗЖИЛ В ХЛАМ, СУКА!",
    ],
    SPARE: [
      "ДОСОСАЛ-ТАКИ, ХИТРОЖОПЫЙ!",
      "ОБРЫГАН, НО ДОБИЛ! ЗАСЧИТАНО!",
      "ВЫДРОЧИЛ ВСЁ ДО КАПЛИ, ЕБАНАТ!",
      "ЕЛЕ ПОПАС, БЛЯДЬ, НО ЕБАТЬ МОЛОДЕЦ!",
      "ПОДЧИСТИЛ ГОМНО, МУДОЗВОН!",
      "ХУЙ С ТОБОЙ, СМЕШИ ДАЛЬШЕ!",
      "С РАКОМ, НО СДЕЛАЛ, ПИЗДЮК!",
      "ВЫСКРЕБ ИЗ ЖОПЫ, ПОЕХАЛИ!",
    ],
    DOUBLE: [
      "ДВА РАЗА ПО ЕБАЛУ! НЕХУЙСТВЕННО!",
      "ВТОРОЙ ПОШЁЛ, НЕ ОБОСРИСЬ, ЕБАНАТ!",
      "ДА ТЫ СУКА ОПАСНЫЙ, ХУЙЛАПАН!",
      "ДВОЙНОЙ ВТЫК! БЛЯДЬ, ТАК ДЕРЖАТЬ!",
      "ОХУЕТЬ С ДВОЕЧКИ, МУДОЗВОН!",
      "ПОПЁРЛО, ЕБАТЬ! СМАЗЫВАЙ ЛАНЕЙ!",
      "ВТОРОЙ В СЕРДЦЕ, ДОЛБОЁБ!",
      "СУЧИЙ ПОТРОХ, ПОШЁЛ В РАЗНОС!",
    ],
    TRIPLE: [
      "ТРИПЛ, ЕБАТЬ ТЕБЯ В СРАКУ!",
      "ХЕТ-ТРИК, СУКА! ТЫ ЧЁ, СУМА СШЁЛ, ЕБАНАТ?",
      "ПТИЧКА В АНУСЕ, А ТЫ В ОГНЕ, ХУЙЛАПАН!",
      "ХУЯРИШЬ КАК НЕВЕСОМЫЙ, ДОЛБОЁБ!",
      "ТРОЙНОЙ ТРАХ! ВСЕ КЕГЛИ В СЛЁЗАХ!",
      "ТУРКИ, БЛЯДЬ! ПОДАВИТЕСЬ, СУКИ!",
      "ТРИ ПОДРЯД — ЖОПА ГОРИТ!",
      "ЕБАНЫЙ ВОЛШЕБНИК, РАСПИЗДЯЙ!",
    ],
    TURKEY: [
      "ТРИПЛ, ЕБАТЬ ТЕБЯ В СРАКУ!",
      "ХЕТ-ТРИК, СУКА! ТЫ ЧЁ, СУМА СШЁЛ, ЕБАНАТ?",
      "ПТИЧКА В АНУСЕ, А ТЫ В ОГНЕ, ХУЙЛАПАН!",
      "ХУЯРИШЬ КАК НЕВЕСОМЫЙ, ДОЛБОЁБ!",
      "ТРОЙНОЙ ТРАХ! ВСЕ КЕГЛИ В СЛЁЗАХ!",
      "ТУРКИ, БЛЯДЬ! ПОДАВИТЕСЬ, СУКИ!",
      "ТРИ ПОДРЯД — ЖОПА ГОРИТ!",
      "ЕБАНЫЙ ВОЛШЕБНИК, РАСПИЗДЯЙ!",
    ],
    QUAD: [
      "ЧЕТЫРЕ, СУКА! ТЫ ИЗ КАКОГО АДА ПРИЛЕТЕЛ?!",
      "ТЕТРИС ИЗ СТРАЙКОВ, ЕБАНЫЙ ВРОТ!",
      "ЕБАТЬ-КОПАТЬ, ТЫ ЧЁ ТВОРИШЬ, ЕБАНАТ?!",
      "4 В РЯД, ХУЙЛАПАН! ТЕБЯ ТРАХНУТ ЗА ТАКОЕ!",
      "КВАДРО-ПИЗДЕЦ! НЕ ОСТАНАВЛИВАЙСЯ!",
      "ДА ТЫ УПОРОТЫЙ ПРОФИ, ДОЛБОЁБ!",
      "КВАДРАТНЫЙ АХУЙ, БЛЯДЬ!",
    ],
    FIVE_PLUS: [
      "5+ СТРАЙКОВ! ДА ТЫ СПЕЦИАЛЬНО ВПРЫСНУЛ?!",
      "АДАНУХА! ТЫ ИХ ВСЕХ ПОИМЕЛ, РАСПИЗДЯЙ!",
      "СЕРИЙНЫЙ ЕБЛАН-УБИЙЦА КЕГЛЕЙ!",
      "ОХУЕТЬ И НЕ ВСТАТЬ, ТЫ ЧЁ ЗА МОНСТР?!",
      "ПЯТЕРКА, БЛЯДЬ! СНИМАЮ ТРУСЫ И ШЛЯПУ!",
      "АВТОМАТ КАЛАШНИКОВА, А НЕ ЧЕЛОВЕК, МУДОЗВОН!",
      "ПОЛНЫЙ РАЗДОЛБАЙ-РЕЖИМ ВКЛЮЧЁН!",
    ],
    PERFECT: [
      "300 БАЛЛОВ! ПИЗДЕЦ, ТЫ БОГ, А МЫ ЛОХИ!",
      "12 СТРАЙКОВ! ВСЁ, СУКА, ВЫЗЫВАЙТЕ ПОЛИЦИЮ!",
      "ИДЕАЛЬНЫЙ ТРАХ! АХУЕТЬ И СДОХНУТЬ!",
      "ЕБАТЬ МОЙ ЛЫСЫЙ ЧЕРЕП, 300?!",
      "ТЫ СНЁС ЭТУ ЖИЗНЬ, ЕБАНАТ!",
      "ИСТОРИЧЕСКИЙ ПИЗДЕЦ! СОСИТЕ ВСЕ!",
      "ЛЕГЕНДА ЖОПНОГО БОУЛИНГА!",
    ],
    FOUL: [
      "КУДА СВОЮ КЛЕШНЮ СУНЕШЬ, ЕБАНАТ?!",
      "ЗАСТУП, БЛЯДЬ! НОГИ ОТРЕЖУ, МУДОЗВОН!",
      "ЛИНИЯ ДЛЯ ДУРАКОВ, А ТЫ И ЕСТЬ ДУРАК!",
      "КУДА ПРЁШЬ, КРИВОНОГИЙ ПИЗДЮК?!",
      "ЗАСТУПИЛ, СУКА! НОЛЬ ОЧКОВ И СРАМ!",
      "ГЛАЗА В ЖОПЕ? ЧЕТКО ЗА ЛИНИЕЙ!",
      "ТОПЧЕШЬ ТРЕК, КАК СВИНЬЯ, ХУЙЛАПАН!",
    ],
    GUTTER: [
      "В ЖЁЛОБ, ЕБАНАТ?! ТЫ СЛЕПОЙ ИЛИ ДЕБИЛ?",
      "СМАЧНО ОБОСРАЛСЯ В КАНАВУ, ДОЛБОЁБ!",
      "ОБА ШАРА В ЖОПУ! КРАСИВО ПОШЁЛ!",
      "ПИЗДЕЦ, ДОРОЖКУ ПЕРЕПУТАЛ, ХУЙЛАПАН?!",
      "АХАХАХ, СУКА, ЧИСТО В КАНАВУ!",
      "ОТДЫХАЙ, ДНО, ТВОЙ ШАР В ЖОПЕ!",
      "ДАЖЕ НЕ КОСНУЛСЯ, КРИВОРУКИЙ!",
      "ЖЁЛОБ ТЕБЕ РОДНОЙ, РАСПИЗДЯЙ!",
    ],
    MISS: [
      "МИМО, ЕБЛАН! ТЫ КУДА СМОТРЕЛ?!",
      "ПРОМАЗАЛ, КАК ПОСЛЕДНИЙ ЛОШАРА!",
      "НИ ОДНОЙ, БЛЯДЬ! ТЫ СЕРЬЁЗНО?!",
      "РУКИ ИЗ АНУСА ДОСТАНЬ, МУДОЗВОН!",
      "ВОЗДУХ СНЁС, А КЕГЛИ СМЕЮТСЯ, ПИЗДЮК!",
      "СРАНЫЙ СТРЕЛОК, ВСЁ МИМО!",
      "ПРОЕБАЛ ВСЁ, ЧТО МОГ!",
    ],
    SPLIT: [
      "СПЛИТ, СУКА! ТЕПЕРЬ СОСИ!",
      "РАЗДРАКОНИЛ КЕГЛИ ПО УГЛАМ, ЕБАНАТ!",
      "РАЗДЕЛЕНИЕ ВЛАСТЕЙ, БЛЯДЬ! НЕ ВЫБЬЕШЬ!",
      "ЖОПА ВРАЗНОС! УДАЧИ, МУДОЗВОН!",
      "РАЗВЁЛ ИХ КАК ЛОХОВ, А СЕМЬЮ НЕ СОБЕРЁШЬ!",
      "ПОСТАВИЛ РОГА, ХУЙЛАПАН!",
      "ШОК-СПЛИТ! ВЫТАЩИШЬ — ЕБАШУ СТОЙКУ!",
    ],
  },
};;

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
  STRIKE:    ["shockwave", "rays", "lightning", "confetti", "starburst", "supernova", "prism", "aurora", "bullet", "crossbow", "sniper-scope", "shuriken", "headshot", "noscope"],
  SPARE:     ["sweep", "sparkle", "rings", "shine", "bubbles", "aurora", "prism", "coin-rain"],
  DOUBLE:    ["rays", "confetti", "hearts", "sparkle", "shockwave", "supernova", "meteor", "fireworks"],
  TRIPLE:    ["flames", "shockwave", "confetti", "lightning", "bomb", "supernova", "vortex", "meteor", "volcano"],
  TURKEY:    ["flames", "confetti", "bomb", "slashes", "tornado", "supernova", "aurora", "meteor", "volcano", "fireworks"],
  QUAD:      ["flames", "bomb", "lightning", "tornado", "matrix", "supernova", "vortex", "pixels", "meteor"],
  FIVE_PLUS: ["rays", "bomb", "confetti", "starburst", "matrix", "supernova", "prism", "pixels", "fireworks", "money-rain"],
  PERFECT:   ["rays", "confetti", "bomb", "starburst", "tornado", "supernova", "aurora", "vortex", "fireworks", "money-rain", "trophy-rise", "shooting-star"],
  FOUL:      ["shake", "glitch", "vignette", "flash-red", "crack", "freeze", "spotlight", "earthquake", "lava-pour", "boxing-glove", "fist-punch", "skull-rain", "boo-rain", "crying", "pog"],
  GUTTER:    ["slowmo", "crack", "glitch", "vignette", "flash-red", "freeze", "spotlight", "boo-rain", "crying", "fist-punch", "tsunami", "pog"],
  MISS:      ["vignette", "glitch", "slowmo", "crack", "flash-red", "freeze", "spotlight", "boo-rain", "crying", "earthquake", "pog"],
  SPLIT:     ["crack", "slashes", "glitch", "rings", "vignette", "freeze", "electric", "shuriken", "axe", "pog"],
};

// Только для tone=adult — никогда не выбираются в kids/standard
// Только "жёсткие" мемы (кровь/жестокость) — остаются под защитой 18+.
// Soft memes (headshot, noscope, pog) перенесены в обычные EFFECT_VARIANTS.
const ADULT_EFFECT_VARIANTS: Partial<Record<string, string[]>> = {
  TURKEY:  ["fatality"],
  QUAD:    ["fatality"],
  PERFECT: ["fatality"],
};

// ═══ Per-theme banner style (font/shadow/filter/letter-spacing) ═══
const THEME_BANNER_STYLE: Record<string, {
  fontFamily?: string;
  textShadow?: string;
  filter?: string;
  letterSpacing?: string;
}> = {
  minecraft: {
    fontFamily: 'ui-monospace, "Press Start 2P", "VT323", monospace',
    textShadow: '4px 4px 0 #000, 8px 8px 0 rgba(0,0,0,0.35)',
    letterSpacing: '0.06em',
  },
  "matrix-green": {
    fontFamily: 'ui-monospace, "JetBrains Mono", monospace',
    textShadow: '0 0 8px currentColor, 0 0 24px currentColor, 0 0 48px currentColor',
    letterSpacing: '0.10em',
  },
  russia: {
    fontFamily: '"PT Sans", "Roboto", sans-serif',
    textShadow: '0 4px 12px rgba(0,57,166,0.55), 0 2px 3px rgba(0,0,0,0.35)',
  },
  labubu: {
    fontFamily: '"Baloo 2", "Fredoka", cursive',
    textShadow: '0 6px 20px rgba(236,72,153,0.55), 0 2px 3px rgba(0,0,0,0.20)',
  },
  "royal-gold": {
    fontFamily: 'Georgia, "Times New Roman", serif',
    textShadow: '0 0 24px rgba(251,191,36,0.90), 0 4px 8px rgba(0,0,0,0.55)',
    letterSpacing: '0.02em',
  },
  "neon-night": {
    textShadow: '-2px 0 0 rgba(255,0,150,0.65), 2px 0 0 rgba(0,220,255,0.65), 0 0 30px currentColor',
  },
  "cyber-neon": {
    textShadow: '-3px 0 0 rgba(217,70,239,0.70), 3px 0 0 rgba(34,211,238,0.70), 0 0 40px rgba(34,211,238,0.80)',
    letterSpacing: '0.02em',
  },
  "retro-8bit": {
    fontFamily: 'ui-monospace, monospace',
    textShadow: '3px 3px 0 #000, -1px -1px 0 #f0f',
  },
  "classic-wood": {
    fontFamily: 'Georgia, "Times New Roman", serif',
    textShadow: '0 4px 8px rgba(0,0,0,0.70), 0 0 20px rgba(217,119,6,0.45)',
  },
  "kids-cartoon": {
    fontFamily: '"Fredoka", "Baloo 2", cursive',
    textShadow: '4px 4px 0 #000, 6px 6px 0 rgba(0,0,0,0.40)',
  },
  "lego-classic": {
    fontFamily: 'system-ui, "Segoe UI", sans-serif',
    textShadow: '3px 3px 0 #000, 0 4px 8px rgba(0,0,0,0.40)',
  },
  popit: {
    fontFamily: '"Fredoka One", "Bubblegum Sans", cursive',
    textShadow: '0 6px 16px rgba(139,92,246,0.55), 0 2px 3px rgba(0,0,0,0.25)',
  },
  handoff: {
    fontFamily: '"Bebas Neue", "Anton", sans-serif',
    textShadow: '0 4px 12px rgba(251,191,36,0.55), 0 2px 2px rgba(0,0,0,0.40)',
    letterSpacing: '0.05em',
  },
  circuit: {
    textShadow: '0 0 12px currentColor, 0 0 30px rgba(34,211,238,0.55), 0 2px 3px rgba(0,0,0,0.35)',
    letterSpacing: '0.05em',
  },
  mechanism: {
    fontFamily: 'ui-monospace, monospace',
    textShadow: '0 4px 12px rgba(245,158,11,0.55), 0 2px 3px rgba(0,0,0,0.35)',
    letterSpacing: '0.03em',
  },
  leather: {
    fontFamily: 'Georgia, "Times New Roman", serif',
    textShadow: '0 4px 10px rgba(0,0,0,0.60), 0 0 18px rgba(200,148,74,0.45)',
  },
  cosmic: {
    textShadow: '0 0 24px rgba(165,180,252,0.65), 0 4px 8px rgba(0,0,0,0.55)',
  },
  ocean: {
    textShadow: '0 0 24px rgba(34,211,238,0.55), 0 4px 8px rgba(0,0,0,0.45)',
  },

  football: {
    fontFamily: "'Arial Black', 'Helvetica Neue', system-ui, sans-serif",
    color: "#ffffff",
    WebkitTextStroke: "2.5px rgba(0,0,0,0.92)",
    textShadow: "0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8), 0 0 48px rgba(0,0,0,0.6)",
    letterSpacing: "0.08em",
  },
  kuban: {
    fontFamily: "'Rubik', 'Arial Black', system-ui, sans-serif",
    color: "#ffffff",
    WebkitTextStroke: "2.5px rgba(0,0,0,0.92)",
    textShadow: "0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8), 0 0 48px rgba(0,0,0,0.6)",
    letterSpacing: "0.10em",
  },
};

// ═══ Per-theme emoji for banner shower ═══
const THEME_EMOJI: Record<string, Record<string, string[]>> = {
  _default: {
    STRIKE:     ["⭐", "✨", "🌟", "💫"],
    SPARE:      ["🎳", "👏", "✨"],
    DOUBLE:     ["⭐", "⭐", "✨"],
    TRIPLE:     ["🔥", "⭐", "✨"],
    TURKEY:     ["🦃", "🔥", "⭐"],
    QUAD:       ["🔥", "🏆", "⭐"],
    FIVE_PLUS:  ["👑", "🔥", "⭐"],
    PERFECT:    ["🎊", "👑", "⭐", "🏆"],
    FOUL:       ["🙈", "😅", "❌"],
    GUTTER:     ["😬", "😅"],
    MISS:       ["😬"],
    SPLIT:      ["😮", "💥"],
    _any:       ["✨"],
  },
  minecraft: {
    STRIKE:     ["⛏️", "💎", "🧱", "🟩"],
    TURKEY:     ["⛏️", "💎", "🧱", "🔥"],
    PERFECT:    ["💎", "👑", "⛏️", "🏆"],
    FOUL:       ["💀", "🧱"],
    _any:       ["🧱", "💎"],
  },
  russia: {
    STRIKE:     ["🪆", "❄️", "⭐", "🇷🇺"],
    SPARE:      ["🪆", "❄️"],
    PERFECT:    ["🪆", "❄️", "👑", "🏆"],
    FOUL:       ["❄️", "🥶"],
    _any:       ["❄️", "🪆"],
  },
  labubu: {
    STRIKE:     ["🧸", "💖", "🌸", "✨"],
    SPARE:      ["🧸", "💖"],
    TURKEY:     ["🧸", "💖", "🌸", "⭐"],
    PERFECT:    ["🧸", "👑", "💖", "🏆"],
    FOUL:       ["🧸", "😢"],
    _any:       ["💖", "🌸"],
  },
  "matrix-green": {
    STRIKE:     ["💊", "🔋", "✅", "🟢"],
    PERFECT:    ["💊", "👑", "✅", "🏆"],
    _any:       ["🟢", "💊"],
  },
  popit: {
    STRIKE:     ["🫧", "🎈", "🌈", "✨"],
    TURKEY:     ["🫧", "🎈", "🌈", "⭐"],
    PERFECT:    ["🫧", "🌈", "👑", "🏆"],
    _any:       ["🫧", "🌈"],
  },
  "kids-cartoon": {
    STRIKE:     ["⭐", "🦄", "🌟", "🎈"],
    TURKEY:     ["⭐", "🦄", "🎈", "🦃"],
    PERFECT:    ["🦄", "👑", "⭐", "🏆"],
    FOUL:       ["🐻", "😢"],
    _any:       ["⭐", "🎈"],
  },
  "new-year": {
    STRIKE:     ["🎄", "❄️", "🎁", "⭐"],
    TURKEY:     ["🎄", "❄️", "🎁", "🦃"],
    PERFECT:    ["🎄", "🎁", "👑", "🏆"],
    _any:       ["❄️", "🎁"],
  },
  "royal-gold": {
    STRIKE:     ["👑", "💎", "✨", "⭐"],
    PERFECT:    ["👑", "💎", "🏆", "⭐"],
    _any:       ["👑", "✨"],
  },
  ocean: {
    STRIKE:     ["🌊", "🐠", "🐚", "⭐"],
    TURKEY:     ["🌊", "🐠", "🐬", "🔥"],
    _any:       ["🌊", "🐠"],
  },
  cosmic: {
    STRIKE:     ["🌌", "⭐", "🚀", "✨"],
    PERFECT:    ["🌌", "🚀", "👑", "🏆"],
    _any:       ["🌌", "⭐"],
  },
  "cyber-neon": {
    STRIKE:     ["⚡", "🔥", "💫", "🌟"],
    PERFECT:    ["⚡", "👑", "💫", "🏆"],
    _any:       ["⚡", "💫"],
  },
  leather: {
    STRIKE:     ["🥃", "✨", "⭐", "👏"],
    _any:       ["✨", "⭐"],
  },
  circuit: {
    STRIKE:     ["⚡", "🔌", "💡", "⭐"],
    TURKEY:     ["⚡", "🔌", "🔥", "⭐"],
    _any:       ["⚡", "🔌"],
  },
  mechanism: {
    STRIKE:     ["⚙️", "🔧", "🛠️", "⭐"],
    TURKEY:     ["⚙️", "🛠️", "🔥", "⭐"],
    _any:       ["⚙️", "🔧"],
  },
  "lego-classic": {
    STRIKE:     ["🧱", "⭐", "✨", "🏆"],
    TURKEY:     ["🧱", "🔥", "⭐", "🏆"],
    _any:       ["🧱", "⭐"],
  },
  handoff: {
    STRIKE:     ["⚽", "🥅", "⭐", "🏆"],
    TURKEY:     ["⚽", "🥅", "🔥", "⭐"],
    _any:       ["⚽", "⭐"],
  },
  "kids-pop": {
    STRIKE:     ["🌈", "🎈", "⭐", "🎉"],
    TURKEY:     ["🌈", "🎈", "🔥", "🎉"],
    _any:       ["🌈", "🎈"],
  },
  "cartoon-modern": {
    STRIKE:     ["🎨", "⭐", "🌈", "✨"],
    TURKEY:     ["🎨", "🔥", "⭐", "✨"],
    _any:       ["🎨", "⭐"],
  },
  "pro-league": {
    STRIKE:     ["🏆", "⭐", "👏", "✨"],
    TURKEY:     ["🏆", "🔥", "⭐", "👑"],
    _any:       ["🏆", "⭐"],
  },

  football: {
    STRIKE: ["⚽", "🥅", "🏆"], SPARE: ["🥅", "👟", "✨"],
    DOUBLE: ["⚽", "⚽", "🔥"], TRIPLE: ["⚽", "⚽", "⚽", "🔥"],
    TURKEY: ["⚽", "⚽", "⚽", "🔥", "🏆"], QUAD: ["⚽", "⚽", "⚽", "⚽", "🏆"],
    FIVE_PLUS: ["⚽", "🏆", "🔥", "👑"], PERFECT: ["⚽", "🏆", "👑", "🥇"],
    FOUL: ["🟨", "🟥", "⚠️"], GUTTER: ["❌", "🚫"], MISS: ["😤", "❌"], SPLIT: ["😰", "💥"],
    _any: ["⚽", "🥅", "🏆"],
  },
  kuban: {
    STRIKE: ["🌾", "🏆", "💛", "💚"], SPARE: ["🌾", "✨", "💚"],
    DOUBLE: ["🌾", "🌾", "💛"], TRIPLE: ["🌾", "🌾", "🌾", "🔥"],
    TURKEY: ["🌾", "🌾", "🌾", "🔥", "🏆"], QUAD: ["🌾", "🌾", "🌾", "🌾", "🏆"],
    FIVE_PLUS: ["🌾", "🏆", "👑", "🔥"], PERFECT: ["🌾", "🏆", "👑", "🥇"],
    FOUL: ["🟨", "🟥", "💔"], GUTTER: ["❌", "💔"], MISS: ["😤", "💔"], SPLIT: ["😰", "💔"],
    _any: ["🌾", "🏆", "💛"],
  },
};

// ═══ Emoji shower (floats around banner text) ═══
function EmojiShower({ emojis, count = 14 }: { emojis: string[]; count?: number }) {
  const items = React.useMemo(() => {
    return Array.from({ length: count }).map((_, i) => {
      const angle = (i * 137.5) % 360;
      const dist  = 120 + Math.random() * 220;
      return {
        emoji: emojis[i % Math.max(1, emojis.length)],
        dx:    Math.cos(angle * Math.PI / 180) * dist,
        dy:    Math.sin(angle * Math.PI / 180) * dist,
        delay: (i * 0.06) % 0.8,
        dur:   1.8 + Math.random() * 0.9,
        size:  24 + Math.random() * 34,
        rot:   -45 + Math.random() * 90,
      };
    });
  }, [emojis, count]);
  return (
    <div className="tv-emoji-shower" aria-hidden="true">
      {items.map((it, i) => (
        <span
          key={i}
          className="tv-emoji-shower__item"
          style={{
            left: "50%", top: "50%",
            fontSize: it.size,
            animationDelay: `${it.delay}s`,
            ["--dur" as any]: `${it.dur}s`,
            ["--dx"  as any]: `${it.dx}px`,
            ["--dy"  as any]: `${it.dy}px`,
            ["--rot" as any]: `${it.rot}deg`,
          }}
        >
          {it.emoji}
        </span>
      ))}
    </div>
  );
}


// Тематические эффекты: с 35% шансом заменяют обычный эффект события
const THEME_FX_OVERRIDES: Record<string, Partial<Record<string, string[]>>> = {
  minecraft: {
    STRIKE:  ["minecraft-tnt"],
    TURKEY:  ["minecraft-tnt"],
    QUAD:    ["minecraft-tnt"],
    PERFECT: ["minecraft-tnt"],
    FOUL:    ["minecraft-tnt"],
    GUTTER:  ["minecraft-tnt"],
  },
  russia: {
    STRIKE:  ["russia-matryoshka"],
    TURKEY:  ["russia-matryoshka"],
    PERFECT: ["russia-matryoshka"],
  },
  labubu: {
    STRIKE:  ["labubu-bear"],
    SPARE:   ["labubu-bear"],
    TURKEY:  ["labubu-bear"],
    PERFECT: ["labubu-bear"],
  },
  handoff: {
    STRIKE:  ["handoff-goal"],
    TURKEY:  ["handoff-goal"],
    PERFECT: ["handoff-goal"],
  },
  popit: {
    STRIKE:  ["popit-burst"],
    SPARE:   ["popit-burst"],
    TURKEY:  ["popit-burst"],
  },
};

// quality-gating: "лёгкие" работают везде, "тяжёлые" — только при quality >= 4
const HEAVY_EFFECTS = new Set([
  "earthquake", "volcano", "lava-pour", "fireworks", "meteor",
  "supernova", "tornado", "shooting-star", "fatality",
  "handoff-goal", "popit-burst", "minecraft-tnt",
  "money-rain", "skull-rain", "russia-matryoshka", "labubu-bear",
  "crying", "tsunami",
]);
const LIGHT_EFFECTS = new Set([
  "bullet", "crossbow", "sniper-scope", "shuriken", "axe",
  "coin-rain", "sweep", "sparkle", "rings", "shine", "bubbles",
  "glitch", "vignette", "flash-red", "shake", "pog", "headshot",
  "noscope", "boo-rain", "boxing-glove", "fist-punch",
  "crack", "slashes", "freeze", "spotlight", "electric",
]);

const ENTRY_VARIANTS = ["pop", "slide", "zoom", "drop", "spin-in", "flip-in", "bounce-in", "glitch-in", "gravity-fall", "wipe", "slam-in", "zoom-blur-in", "spin-flash-in"];

function FxLayer({ variant, color, quality = 3 }: { variant: string; color: string; quality?: number }) {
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
    case "bomb":
      return (
        <div className="tv-fx-explosion absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
             style={{ width: 620, height: 620, color }} />
      );
    case "rings":
      return (
        <>
          {[0, 0.25, 0.5].map((d, i) => (
            <div key={i}
              className="tv-fx-pulse-waves absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ width: 240, height: 240, border: `3px solid ${color}`, animationDelay: `${d}s` }} />
          ))}
        </>
      );
    case "starburst":
      return (
        <div className="tv-fx-starburst absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
             style={{
               width: 560, height: 560, borderRadius: "50%",
               background: `conic-gradient(from 0deg, transparent 0 9deg, ${color} 9deg 11deg, transparent 11deg 22deg)`,
             }} />
      );
    case "matrix":
      return (
        <div className="tv-fx-matrix absolute inset-x-0 top-0 pointer-events-none" style={{
          height: "45%",
          background: `repeating-linear-gradient(90deg, ${color}33 0 2px, transparent 2px 20px)`,
        }} />
      );
    case "hearts":
      return (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="tv-fx-hearts absolute"
                 style={{ left: `${(i * 7) % 100}%`, bottom: 0, color, fontSize: 30, animationDelay: `${(i % 5) * 0.15}s` }}>♥</div>
          ))}
        </div>
      );
    case "slashes":
      return (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="tv-fx-slashes absolute"
                 style={{
                   top: `${15 + i * 16}%`, left: 0, width: "100%", height: 6,
                   background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                   animationDelay: `${i * 0.06}s`,
                 }} />
          ))}
        </div>
      );
    case "tornado":
      return (
        <div className="tv-fx-tornado absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
             style={{ width: 460, height: 460, background: `conic-gradient(from 0deg, transparent, ${color}, transparent 60%)` }} />
      );
    case "rain":
      return (
        <div className="tv-fx-rain absolute inset-0 pointer-events-none"
             style={{ background: `repeating-linear-gradient(100deg, ${color}33 0 2px, transparent 2px 26px)` }} />
      );
    case "snow":
      return (
        <div className="tv-fx-snow absolute inset-0 pointer-events-none"
             style={{ background: `radial-gradient(circle, ${color} 1.5px, transparent 2px) 0 0/36px 36px` }} />
      );
    case "bubbles":
      return (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="tv-fx-bubbles absolute rounded-full"
                 style={{
                   left: `${(i * 6.3) % 100}%`, bottom: 0,
                   width: 18 + (i % 4) * 8, height: 18 + (i % 4) * 8,
                   border: `2px solid ${color}`, opacity: 0.5,
                   animationDelay: `${(i % 6) * 0.25}s`,
                 }} />
          ))}
        </div>
      );
    case "spiral":
      return (
        <div className="tv-fx-spiral absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
             style={{ width: 520, height: 520, borderRadius: "50%", background: `conic-gradient(from 0deg, ${color}, transparent, ${color})` }} />
      );
    case "shine":
      return (
        <div className="tv-fx-shine absolute inset-y-0 left-0 w-1/3 pointer-events-none"
             style={{ background: `linear-gradient(90deg, transparent, ${color}80, transparent)` }} />
      );
    case "supernova":
      return (
        <>
          <div className="tv-fx-supernova absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
               style={{ width: 700, height: 700, background: `radial-gradient(circle, #fff 0%, ${color} 14%, transparent 58%)` }} />
          {[0, 0.18, 0.36].map((d, i) => (
            <div key={i} className="tv-fx-shockwave absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
                 style={{ width: 240, height: 240, borderColor: color, borderStyle: "solid", animationDelay: `${d}s` }} />
          ))}
        </>
      );
    case "aurora":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[0, 1, 2].map((i) => (
            <div key={i} className="tv-fx-aurora absolute inset-x-0 pointer-events-none"
                 style={{ top: `${10 + i * 22}%`, height: "38%",
                          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                          animationDelay: `${i * 0.25}s`, opacity: 0.55 }} />
          ))}
        </div>
      );
    case "prism":
      return (
        <div className="tv-fx-prism absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
             style={{ width: 640, height: 640,
                      background: `conic-gradient(from 0deg, transparent, ${color}, transparent 30%, ${color}80, transparent 60%, ${color}, transparent)` }} />
      );
    case "vortex":
      return (
        <div className="tv-fx-vortex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
             style={{ width: 680, height: 680, border: `6px solid ${color}`,
                      borderRadius: "50%", boxShadow: `0 0 80px ${color}` }} />
      );
    case "meteor":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="tv-fx-meteor absolute"
                 style={{ top: `${(i * 17) % 90}%`, left: `${(i * 13) % 90}%`,
                          background: `linear-gradient(90deg, transparent, ${color})`,
                          animationDelay: `${(i % 5) * 0.09}s` }} />
          ))}
        </div>
      );
    case "pixels":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 40 }).map((_, i) => (
            <div key={i} className="tv-fx-pixel absolute"
                 style={{ left: `${(i * 11) % 100}%`, top: `${(i * 17) % 100}%`,
                          backgroundColor: color, animationDelay: `${(i % 9) * 0.05}s` }} />
          ))}
        </div>
      );
    case "freeze":
      return (
        <>
          <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(circle, transparent 35%, ${color}55 100%)` }} />
          <div className="tv-fx-snow absolute inset-0 pointer-events-none"
               style={{ background: `radial-gradient(circle, #fff 1.6px, transparent 2px) 0 0/30px 30px` }} />
        </>
      );
    case "spotlight":
      return (
        <div className="tv-fx-spotlight absolute inset-0 pointer-events-none"
             style={{ background: `conic-gradient(from 200deg at 50% 0%, transparent 0 15deg, ${color}55 15deg 22deg, transparent 22deg 30deg)` }} />
      );
    case "electric":
      return (
        <>
          <div className="tv-fx-lightning absolute inset-0 pointer-events-none" style={{ backgroundColor: color, mixBlendMode: "screen" }} />
          <div className="tv-fx-rays absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 pointer-events-none">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="absolute left-1/2 top-1/2 origin-bottom"
                   style={{ width: 2, height: 230, background: `linear-gradient(to top, ${color}, transparent)`,
                            transform: `translate(-50%, -100%) rotate(${i * 45}deg)` }} />
            ))}
          </div>
        </>
      );
    case "bullet":
      return (
        <div className="tv-fx-bullet-scene absolute inset-0 pointer-events-none">
          <div className="tv-fx-crosshair absolute left-1/2 top-1/2" style={{ borderColor: color }} />
          <div className="tv-fx-bullet-trail absolute left-1/2 top-1/2" style={{ background: `linear-gradient(90deg, transparent, ${color})` }} />
          <div className="tv-fx-bullet-flash absolute left-1/2 top-1/2" style={{ background: `radial-gradient(circle, #fff 0%, ${color} 40%, transparent 70%)` }} />
        </div>
      );
    case "crossbow":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="tv-fx-crossbow-arrow absolute" style={{ color }}>
            <svg viewBox="0 0 200 20" width="200" height="20" fill="none" stroke="currentColor" strokeWidth="3">
              <line x1="0" y1="10" x2="180" y2="10" />
              <polygon points="180,10 200,10 175,0" fill="currentColor" />
              <path d="M0,0 L0,20 M10,5 L10,15" />
            </svg>
          </div>
          <div className="tv-fx-crossbow-impact absolute left-1/2 top-1/2" style={{ backgroundColor: color }} />
        </div>
      );
    case "sniper-scope":
      return (
        <div className="tv-fx-scope absolute inset-0 pointer-events-none">
          <div className="tv-fx-scope-ring" style={{ borderColor: color }} />
          <div className="tv-fx-scope-cross-h" style={{ background: color }} />
          <div className="tv-fx-scope-cross-v" style={{ background: color }} />
        </div>
      );
    case "shuriken":
      return (
        <div className="tv-fx-shuriken absolute left-1/2 top-1/2" style={{ color }}>✦</div>
      );
    case "axe":
      return (
        <div className="tv-fx-axe absolute left-1/2 top-1/2">🪓</div>
      );
    case "earthquake":
      return (
        <>
          <div className="tv-fx-earthquake-layer absolute inset-0 pointer-events-none" />
          <div className="tv-fx-dust-left absolute left-0 top-0 bottom-0 w-32 pointer-events-none" style={{ background: `linear-gradient(90deg, ${color}99, transparent)` }} />
          <div className="tv-fx-dust-right absolute right-0 top-0 bottom-0 w-32 pointer-events-none" style={{ background: `linear-gradient(-90deg, ${color}99, transparent)` }} />
          <div className="tv-fx-dust-bottom absolute left-0 right-0 bottom-0 h-24 pointer-events-none" style={{ background: `linear-gradient(0deg, ${color}99, transparent)` }} />
        </>
      );
    case "lava-pour": {
      const useBlur = quality >= 4;
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden" style={useBlur ? { filter: "blur(4px)" } : undefined}>
          <div className="tv-fx-lava-pour absolute left-0 right-0 top-0"
               style={{ background: "linear-gradient(180deg, #ff4500 0%, #ff8c00 40%, #ffd700 100%)" }} />
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="tv-fx-lava-drop absolute"
                 style={{ left: `${(i * 8.3) % 100}%`,
                          background: `linear-gradient(180deg, ${color}, #ff4500)`,
                          animationDelay: `${(i % 6) * 0.15}s` }} />
          ))}
        </div>
      );
    }
    case "volcano":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="tv-fx-volcano-erupt absolute left-1/2 bottom-0"
               style={{ background: `radial-gradient(ellipse at bottom, ${color}, #ff4500 60%, transparent 85%)` }} />
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="tv-fx-volcano-spark absolute"
                 style={{ left: `${42 + (i * 3.7) % 16}%`, backgroundColor: color,
                          animationDelay: `${(i % 6) * 0.1}s` }} />
          ))}
        </div>
      );
    case "tsunami":
      return (
        <div className="tv-fx-tsunami absolute inset-y-0 left-0 pointer-events-none"
             style={{ background: `linear-gradient(90deg, transparent, ${color}66 20%, ${color}99 50%, ${color}66 80%, transparent)` }} />
      );
    case "fireworks":
      return (
        <>
          {[
            { x: 25, y: 30, d: 0 },
            { x: 70, y: 25, d: 0.15 },
            { x: 45, y: 55, d: 0.3 },
            { x: 80, y: 60, d: 0.45 },
            { x: 20, y: 70, d: 0.6 },
          ].map((p, i) => (
            <div key={i} className="tv-fx-firework-burst absolute pointer-events-none"
                 style={{ left: `${p.x}%`, top: `${p.y}%`, color,
                          animationDelay: `${p.d}s` }} />
          ))}
        </>
      );
    case "money-rain":
    case "coin-rain":
    case "skull-rain":
    case "crying":
    case "russia-matryoshka":
    case "labubu-bear": {
      const emojiMap: Record<string, string> = {
        "money-rain": "💵", "coin-rain": "🪙", "skull-rain": "💀",
        "crying": "😭", "russia-matryoshka": "🪆", "labubu-bear": "🧸",
      };
      const emoji = emojiMap[variant] || "✨";
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="tv-fx-fall-emoji absolute"
                 style={{ left: `${(i * 5.1) % 100}%`, fontSize: 32 + (i % 4) * 10,
                          animationDelay: `${(i % 9) * 0.12}s`,
                          animationDuration: `${1.8 + (i % 5) * 0.3}s` }}>{emoji}</div>
          ))}
        </div>
      );
    }
    case "boo-rain":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="tv-fx-rise-emoji absolute"
                 style={{ left: `${(i * 7.3) % 100}%`, fontSize: 36,
                          animationDelay: `${(i % 6) * 0.15}s` }}>
              {["👎", "👻", "🥱"][i % 3]}
            </div>
          ))}
        </div>
      );
    case "trophy-rise":
      return <div className="tv-fx-trophy-rise absolute left-1/2 bottom-0">🏆</div>;
    case "shooting-star":
      return (
        <div className="tv-fx-shooting-star absolute pointer-events-none"
             style={{ background: `linear-gradient(90deg, transparent, ${color}, #fff)` }} />
      );
    case "boxing-glove":
      return <div className="tv-fx-boxing-glove absolute left-1/2 top-1/2">🥊</div>;
    case "fist-punch":
      return (
        <div className="tv-fx-fist-punch absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="tv-fx-fist-ring" style={{ borderColor: color }} />
        </div>
      );
    case "fatality":
      return (
        <>
          <div className="tv-fx-fatality-bg absolute inset-0 pointer-events-none" />
          <div className="tv-fx-fatality-text absolute inset-0 flex items-center justify-center pointer-events-none">FATALITY</div>
        </>
      );
    case "pog":
      return (
        <div className="tv-fx-pog absolute inset-0 pointer-events-none">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="tv-fx-pog-emoji absolute"
                 style={{ left: `${(i * 8.3) % 100}%`, top: `${10 + (i * 11) % 75}%`,
                          animationDelay: `${(i % 6) * 0.1}s` }}>😲</div>
          ))}
        </div>
      );
    case "headshot":
      return (
        <>
          <div className="tv-fx-headshot-cross absolute left-1/2 top-1/2" style={{ borderColor: color }} />
          <div className="tv-fx-headshot-text absolute inset-0 flex items-center justify-center pointer-events-none">HEADSHOT</div>
        </>
      );
    case "noscope":
      return (
        <div className="tv-fx-noscope absolute inset-0 flex items-center justify-center pointer-events-none"
             style={{ color }}>360° NO SCOPE</div>
      );
    case "minecraft-tnt":
      return (
        <>
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="tv-fx-mc-block absolute"
                   style={{ left: `${(i * 13) % 90}%`, top: `${(i * 17) % 80}%`,
                            animationDelay: `${(i % 4) * 0.08}s` }} />
            ))}
          </div>
          <div className="tv-fx-explosion absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
               style={{ width: 620, height: 620, color: "#7CB342" }} />
        </>
      );
    case "handoff-goal":
      return (
        <>
          <div className="tv-fx-goal-net absolute inset-0 pointer-events-none"
               style={{ background: `radial-gradient(ellipse at center, transparent 30%, ${color}44 65%, ${color}88 100%)` }} />
          <div className="tv-fx-goal-ball absolute">⚽</div>
          <div className="tv-fx-goal-text absolute inset-0 flex items-center justify-center pointer-events-none">ГОЛ!</div>
        </>
      );
    case "popit-burst":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="tv-fx-popit-bubble absolute"
                 style={{ left: `${(i * 4.3) % 100}%`, top: `${(i * 7.1) % 100}%`,
                          borderColor: color, animationDelay: `${(i % 8) * 0.08}s` }} />
          ))}
        </div>
      );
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

function EventBanner({ type, laneKey, tone = "standard", quality = 3, themeId }: { type: string; laneKey: string; tone?: string; quality?: number; themeId?: string }) {
  const cfg = BANNER_CONFIG[type];
  if (!cfg) return null;
  // Жёсткая страховка: тексты 18+ доступны только при tone=adult
  const safeTone = tone === "adult" ? "adult" : tone === "kids" ? "kids" : "standard";
  const tonePool = safeTone === "standard" ? undefined : TONE_BANNER[safeTone]?.[type];
  const toneText = React.useMemo(
    () => (tonePool && tonePool.length ? pickRandom(tonePool) : ""),
    [laneKey, type, safeTone]
  );
  const title = safeTone === "adult" ? (toneText || cfg.text) : cfg.text;

  // v14: thematic override (35%) + adult gating + quality filter
  const variant = React.useMemo(() => {
    // 1. Тематический эффект — шанс 35%
    const themeOverride = themeId ? THEME_FX_OVERRIDES[themeId]?.[type] : null;
    if (themeOverride && themeOverride.length > 0 && Math.random() < 0.35) {
      const tv = pickRandom(themeOverride);
      if (quality < 4 && HEAVY_EFFECTS.has(tv)) return "shockwave";
      return tv;
    }
    // 2. Собираем пул
    let pool = [...(EFFECT_VARIANTS[type] || ["shockwave"])];
    if (safeTone === "adult") {
      pool.push(...(ADULT_EFFECT_VARIANTS[type] || []));
    }
    // 3. Quality-фильтр
    if (quality < 4) pool = pool.filter(v => !HEAVY_EFFECTS.has(v));
    if (!pool.length) pool = ["shockwave"];
    return pickRandom(pool);
  }, [laneKey, type, safeTone, themeId, quality]);
  const variants = EFFECT_VARIANTS[type] || ["shockwave"];
  React.useEffect(() => {
    try {
      const idx = variants.indexOf(variant);
      tvSounds.event(type, idx < 0 ? 0 : idx);
    } catch {}
  }, [laneKey, type, variant]);
  const entry = React.useMemo(
    () => pickRandom(ENTRY_VARIANTS),
    [laneKey, type]
  );
  const hexColor = getBannerHex(type);
  const showConfetti = CONFETTI_TYPES.has(type) || ["confetti", "supernova", "prism", "starburst", "aurora"].includes(variant);

  // ── vN: per-theme banner style + emoji shower ──
  const themeBanner = (themeId && THEME_BANNER_STYLE[themeId]) || {};
  const themeEmojiMap = (themeId && THEME_EMOJI[themeId]) || THEME_EMOJI._default;
  const emojiSet: string[] = themeEmojiMap[type] || themeEmojiMap._any || [];
  const showEmojiShower = quality >= 2 && emojiSet.length > 0 && safeTone !== "kids";
  const emojiCount = quality >= 4 ? 20 : (quality >= 3 ? 14 : 8);

  if (safeTone === "kids") {
    const k = KIDS_ICONS[type] || { icon: "🎳", color: "#fbbf24", ring: "rgba(251,191,36,.55)" };
    return (
      <>
        <div className="absolute inset-0 z-[85] pointer-events-none overflow-hidden">
          {quality >= 2 && <FxLayer variant={variant} color={k.color} quality={quality} />}
          {quality >= 3 && CONFETTI_TYPES.has(type) && <Confetti color={k.color} count={26} />}
        </div>
        <div className="absolute inset-0 z-[90] flex items-center justify-center pointer-events-none">
          <div className="absolute inset-0 tv-banner-veil" />
          <div className="tv-kids-banner" style={{ ["--kids-color" as any]: k.color, ["--kids-ring" as any]: k.ring }}>
            <span className="tv-kids-emoji">{k.icon}</span>
            <span className="tv-kids-star s1">✦</span>
            <span className="tv-kids-star s2">✦</span>
            <span className="tv-kids-star s3">✦</span>
            <span className="tv-kids-star s4">✦</span>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Fx layer */}
      <div className="absolute inset-0 z-[85] pointer-events-none overflow-hidden">
        {quality >= 2 && <FxLayer variant={variant} color={hexColor} quality={quality} />}
        {showConfetti && quality >= 3 && (
          <Confetti
            color={hexColor}
            count={type === "PERFECT" ? 64 : 34}
          />
        )}
        {showEmojiShower && <EmojiShower emojis={emojiSet} count={emojiCount} />}
      </div>

      {/* Banner text */}
      <div className="absolute inset-0 z-[90] flex items-center justify-center pointer-events-none">
        <div className="absolute inset-0 tv-banner-veil" />
        <div className={`relative tv-fx-enter-${entry} text-center`}>
          <h1 className={cn("tv-event-banner-text font-black italic uppercase tracking-tighter leading-none text-center", cfg.color, cfg.glow)}
            style={{
              fontSize: title.length > 26
                ? "clamp(1.35rem, min(5.6vw, 9vh), 5.4rem)"
                : title.length > 17
                  ? "clamp(1.6rem, min(7.4vw, 11vh), 7rem)"
                  : "clamp(1.9rem, min(9.4vw, 13vh), 9rem)",
              maxWidth: "92vw",
              overflowWrap: "anywhere",
              wordBreak: "break-word",
              lineHeight: 0.95,
              paddingInline: "0.1em",
              textShadow: themeBanner.textShadow || "0 8px 36px rgba(0,0,0,.65), 0 2px 2px rgba(0,0,0,.5)",
              fontFamily: themeBanner.fontFamily,
              letterSpacing: themeBanner.letterSpacing,
              filter: themeBanner.filter,
            }}>
            {title}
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
  if (typeof player.total_score === 'number' && !isNaN(player.total_score)) {
    return player.total_score;
  }
  if (!Array.isArray(player.frames) || player.frames.length === 0) return 0;
  for (let i = player.frames.length - 1; i >= 0; i--) {
    const f = player.frames[i];
    if (!f || typeof f !== 'object') continue;
    if (f.completed !== true) continue;
    if (typeof f.cumulative_score === 'number') return f.cumulative_score;
    if (typeof f.cumulativeScore === 'number') return f.cumulativeScore;
  }
  return 0;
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



// ─── Idle characters: персонажи при простое (30 тем) ───
const IDLE_CHARACTERS: Record<string, { emoji: string; anim: string; text: string; quotes: string[] }[]> = {
  "modern-dark": Array.of(
    { emoji: "🎳", anim: "patrol", text: "", quotes: Array.of("Эй, шар остывает!", "Кто выбьет страйк?", "Дорожка ждёт героя!") },
    { emoji: "🕶️", anim: "dance", text: "", quotes: Array.of("Время бить рекорды!", "Пора сделать красивый бросок!") }
  ),
  "classic-wood": Array.of(
    { emoji: "🍺", anim: "sway", text: "", quotes: Array.of("За отличный бросок!", "Сделаем паузу или страйк?", "Кегли уже заждались!") },
    { emoji: "🎳", anim: "roll", text: "", quotes: Array.of("Классика боулинга в деле!", "Твой ход, чемпион!") }
  ),
  "neon-night": Array.of(
    { emoji: "⚡", anim: "pulse", text: "", quotes: Array.of("Зажги этот трек!", "Неон требует страйка!", "Врубай ночной драйв!") },
    { emoji: "🎸", anim: "dance", text: "", quotes: Array.of("Рок-н-ролл на дорожке!", "Покажи мастер-класс!") }
  ),
  "minimal-light": Array.of(
    { emoji: "⚪", anim: "float", text: "", quotes: Array.of("Спокойствие и точность", "Идеальная траектория ждёт") },
    { emoji: "🎳", anim: "pulse", text: "", quotes: Array.of("Ваш ход на дорожке") }
  ),
  "lego-classic": Array.of(
    { emoji: "🧱", anim: "bounce", text: "", quotes: Array.of("Строим серию страйков!", "Блок за блоком к победе!") },
    { emoji: "👷", anim: "salute", text: "", quotes: Array.of("Всё по инструкции: целься в центр!", "Готов к сборке очков!") }
  ),
  "new-year": Array.of(
    { emoji: "🎅", anim: "patrol", text: "", quotes: Array.of("Хо-хо-хо! Где мой подарок-страйк?", "С Новым годом и новым броском!") },
    { emoji: "🦌", anim: "bounce", text: "", quotes: Array.of("Мчимся к 300 очкам!", "Ёлочка гори, кегли падай!") }
  ),
  "pro-league": Array.of(
    { emoji: "🏆", anim: "pulse", text: "", quotes: Array.of("Кубок ждёт победителя!", "Время показать класс профи!") },
    { emoji: "🎯", anim: "salute", text: "", quotes: Array.of("Точность решает исход матча!") }
  ),
  "cosmic": Array.of(
    { emoji: "🚀", anim: "float", text: "", quotes: Array.of("Поехали! Обратный отсчёт…", "Запуск шара на орбиту!") },
    { emoji: "👽", anim: "dance", text: "", quotes: Array.of("Мы прилетели посмотреть на страйк!", "Земляне, ваш ход!") }
  ),
  "ocean": Array.of(
    { emoji: "🐠", anim: "swim", text: "", quotes: Array.of("Буль-буль! Пора пустить волну!", "Плывём прямо к страйку!") },
    { emoji: "🐙", anim: "dance", text: "", quotes: Array.of("Все 8 щупалец за твой успех!", "Ныряй в игру!") }
  ),
  "cyber-neon": Array.of(
    { emoji: "🤖", anim: "pulse", text: "", quotes: Array.of("СИСТЕМА: ОЖИДАНИЕ БРОСКА…", "ТРАЕКТОРИЯ РАССЧИТАНА: 100% СТРАЙК") },
    { emoji: "⚡", anim: "flash", text: "", quotes: Array.of("Загружаю протокол победы!", "Активируй кибер-удар!") }
  ),
  "royal-gold": Array.of(
    { emoji: "👑", anim: "pulse", text: "", quotes: Array.of("Королевский бросок в студию!", "Ваше Величество, ваш выход!") },
    { emoji: "💎", anim: "float", text: "", quotes: Array.of("Блестящая партия ждёт продолжения!") }
  ),
  "kids-pop": Array.of(
    { emoji: "🦄", anim: "jump-spin", text: "", quotes: Array.of("Ура! Давай сбивать кегли!", "Волшебный бросок уже близко!") },
    { emoji: "🌈", anim: "dance", text: "", quotes: Array.of("Кто тут самый меткий?", "Погнали играть!") }
  ),
  "matrix-green": Array.of(
    { emoji: "💊", anim: "float", text: "", quotes: Array.of("Проснись… кегли ждут тебя", "Ложки нет, есть только шар!") },
    { emoji: "🕶️", anim: "patrol", text: "", quotes: Array.of("Ты Избранный для этого страйка!", "Следуй за белым шаром…") }
  ),
  "cartoon-modern": Array.of(
    { emoji: "🎭", anim: "wobble", text: "", quotes: Array.of("Ой-ой, кто-то задумался!", "Время устроить мультяшный разгром!") },
    { emoji: "😎", anim: "dance", text: "", quotes: Array.of("Крутой бросок на подходе!") }
  ),
  "kids-cartoon": Array.of(
    { emoji: "🐻", anim: "patrol", text: "", quotes: Array.of("Мишка ждёт супер-бросок!", "Давай собьём все-все кегли!") },
    { emoji: "🦁", anim: "roar", text: "", quotes: Array.of("Р-р-р! Покажи силу чемпиона!", "Твоя очередь катить шар!") }
  ),
  "minecraft": Array.of(
    { emoji: "⛏️", anim: "mine", text: "", quotes: Array.of("Добываем алмазный страйк!", "Крипер не ждёт — бросай шар!") },
    { emoji: "💎", anim: "bounce", text: "", quotes: Array.of("+100 к опыту за точный бросок!") }
  ),
  "handoff": Array.of(
    { emoji: "⚽", anim: "roll", text: "", quotes: Array.of("Мяч в игре! Бей по воротам!", "Ждём победный гол-страйк!") },
    { emoji: "🏃", anim: "patrol", text: "", quotes: Array.of("Выход один на один с кеглями!") }
  ),
  "russia": Array.of(
    { emoji: "🪆", anim: "wobble", text: "", quotes: Array.of("Эх, раз, да ещё раз!", "Покажем богатырский бросок!") },
    { emoji: "🐻", anim: "salute", text: "", quotes: Array.of("Вперёд к победе!", "Дорожка ждёт чемпиона!") }
  ),
  "labubu": Array.of(
    { emoji: "🧸", anim: "jump-spin", text: "", quotes: Array.of("Лабубу болеет за тебя!", "Давай выбьем плюшевый страйк!") },
    { emoji: "💖", anim: "dance", text: "", quotes: Array.of("Ты справишься, кати шар!") }
  ),
  "popit": Array.of(
    { emoji: "🫧", anim: "bounce", text: "", quotes: Array.of("Лопни все 10 кегль разом!", "Чпок! Время для нового броска!") },
    { emoji: "🎈", anim: "float", text: "", quotes: Array.of("Яркий страйк на подходе!") }
  ),
  "leather": Array.of(
    { emoji: "🥃", anim: "sway", text: "", quotes: Array.of("Не спешите, сэр, но кегли ждут", "Благородный бросок украсит вечер") },
    { emoji: "🎩", anim: "salute", text: "", quotes: Array.of("Ваш выход, джентльмены!") }
  ),
  "paper": Array.of(
    { emoji: "📜", anim: "pulse", text: "", quotes: Array.of("Запишем новый рекорд в протокол?", "Перо готово вписать страйк!") },
    { emoji: "✒️", anim: "write", text: "", quotes: Array.of("Ожидаем следующий ход…") }
  ),
  "circuit": Array.of(
    { emoji: "🔌", anim: "flash", text: "", quotes: Array.of("Сигнал на дорожку подан!", "Замыкаем цепь на страйк!") },
    { emoji: "⚡", anim: "pulse", text: "", quotes: Array.of("Напряжение растёт — пора бросать!") }
  ),
  "mechanism": Array.of(
    { emoji: "⚙️", anim: "spin", text: "", quotes: Array.of("Шестерёнки крутятся, ждём шар!", "Давление пара в норме — огонь!") },
    { emoji: "🔩", anim: "wobble", text: "", quotes: Array.of("Точный расчёт принесёт страйк!") }
  ),
  "fixies": Array.of(
    { emoji: "🔧", anim: "wobble", text: "", quotes: Array.of("Тыдыщ! Пора чинить счёт страйком!", "А кто такие Фиксики? Большой-большой секрет!") },
    { emoji: "💡", anim: "bounce", text: "", quotes: Array.of("Есть идея: выбить все 10!") }
  ),
  "military": Array.of(
    { emoji: "🎖️", anim: "salute", text: "", quotes: Array.of("Боец, цель перед тобой!", "Огонь по кеглям по готовности!") },
    { emoji: "🪖", anim: "patrol", text: "", quotes: Array.of("Ни шагу назад — только страйк!") }
  ),
  "kolobok": Array.of(
    { emoji: "🥯", anim: "roll", text: "", quotes: Array.of("Я от бабушки ушёл и к страйку пришёл!", "Качусь прямо в десятку!") },
    { emoji: "🦊", anim: "peek", text: "", quotes: Array.of("Колобок-колобок, выбей-ка страйк!") }
  ),
  "avatar": Array.of(
    { emoji: "🌿", anim: "glow", text: "", quotes: Array.of("Эйва направит твой шар…", "Я тебя вижу — время броска!") },
    { emoji: "🐉", anim: "float", text: "", quotes: Array.of("Полёт над дорожкой начинается!") }
  ),
  "football": Array.of(
    { emoji: "⚽", anim: "roll", text: "", quotes: Array.of("Судья смотрит на часы — пора бить!", "Десятка ждёт твоего пенальти!") },
    { emoji: "🥅", anim: "patrol", text: "", quotes: Array.of("Удар в девятку принесёт страйк!") }
  ),
  "kuban": Array.of(
    { emoji: "🌻", anim: "sway", text: "", quotes: Array.of("Солнце Кубани светит чемпионам!", "Казачий размах на дорожке!") },
    { emoji: "🌾", anim: "dance", text: "", quotes: Array.of("Собираем богатый урожай очков!") }
  ),
  "gta6": Array.of(
    { emoji: "🌴", anim: "sway", text: "", quotes: Array.of("Вайс-Сити не спит — кати шар!", "Пора поднять уровень розыска!") },
    { emoji: "🦩", anim: "dance", text: "", quotes: Array.of("Миссия сама себя не пройдёт!", "+Уважение за красивый страйк!") }
  ),
  "kill-bill": Array.of(
    { emoji: "⚔️", anim: "patrol", text: "", quotes: Array.of("Клинок Хаттори Ханзо ждёт удара!", "Хладнокровие и точный разрез!") },
    { emoji: "🐉", anim: "pulse", text: "", quotes: Array.of("Десять целей — один решающий бросок!") }
  ),
  "jdm": Array.of(
    { emoji: "🏎️", anim: "patrol", text: "", quotes: Array.of("Турбина прогрета! Жми на газ!", "Закладывай шар в идеальный дрифт!") },
    { emoji: "💨", anim: "float", text: "", quotes: Array.of("Ночной Токио ждёт новый рекорд!") }
  ),
  "japan": Array.of(
    { emoji: "🌸", anim: "fall", text: "", quotes: Array.of("Лепестки сакуры шепчут: «Страйк!»", "Путь самурая — точность и покой") },
    { emoji: "⛩️", anim: "pulse", text: "", quotes: Array.of("Духи Фудзи благословляют бросок!") }
  ),
  "wot": Array.of(
    { emoji: "🪖", anim: "salute", text: "", quotes: Array.of("Орудие заряжено! Ждём выстрел!", "Танки грязи не боятся — бей в центр!") },
    { emoji: "🎯", anim: "pulse", text: "", quotes: Array.of("Сведение полное — пора пробивать!") }
  ),
  "prince-of-persia": Array.of(
    { emoji: "⏳", anim: "spin", text: "", quotes: Array.of("Пески времени утекают — бросай!", "Если что — перемотаем время назад!") },
    { emoji: "🗡️", anim: "float", text: "", quotes: Array.of("Кинжал Времени указывает на страйк!") }
  ),
  "mario": Array.of(
    { emoji: "🍄", anim: "jump-spin", text: "", quotes: Array.of("Мамма миа! Пора прыгать за страйком!", "Время собрать все золотые монетки!") },
    { emoji: "⭐", anim: "dance", text: "", quotes: Array.of("Супер-звезда активирована — вперёд!") }
  ),
  "mortal-kombat": Array.of(
    { emoji: "🐉", anim: "pulse", text: "", quotes: Array.of("Иди сюда! Кегли ждут фаталити!", "Испытай свою силу в этом броске!") },
    { emoji: "🔥", anim: "dance", text: "", quotes: Array.of("Битва за страйк продолжается!") }
  ),
  "pacman": Array.of(
    { emoji: "🟡", anim: "roll", text: "", quotes: Array.of("Вака-вака! Пора съесть все кегли!", "Энерджайзер заряжен — в атаку!") },
    { emoji: "👻", anim: "patrol", text: "", quotes: Array.of("Призраки уже рядом — кати шар!") }
  )
};
function PinSVG() {
  return (
    <svg viewBox="0 0 64 160" className="w-10 h-24 md:w-12 md:h-28 drop-shadow">
      <path d="M32 6 C22 6 18 16 18 28 C18 38 22 46 22 54 C22 64 12 78 12 108 C12 136 18 154 32 154 C46 154 52 136 52 108 C52 78 42 64 42 54 C42 46 46 38 46 28 C46 16 42 6 32 6 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
      <rect x="21" y="45" width="22" height="5" rx="2" fill="#ef4444" />
      <rect x="21" y="54" width="22" height="5" rx="2" fill="#ef4444" />
    </svg>
  );
}

const IDLE_CONFIGS: Record<string, { bgClass: string; textClass: string; ballClass: string; emoji: string; deco: React.ReactNode; phase2?: string; }> = {
  "modern-dark": {
    bgClass: "bg-slate-950",
    textClass: "text-cyan-300",
    ballClass: "bg-blue-600/30 border-2 border-blue-400",
    emoji: "🎳",
    deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/30 via-slate-950 to-black" />
  },
  "classic-wood": {
    bgClass: "bg-[#2a1b0a]",
    textClass: "text-amber-200 font-serif",
    ballClass: "bg-amber-700/30 border-2 border-amber-500",
    emoji: "🎳",
    deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_40px,rgba(0,0,0,0.3)_40px,rgba(0,0,0,0.3)_42px)]" />
  },
  "neon-night": {
    bgClass: "bg-black",
    textClass: "text-fuchsia-400",
    ballClass: "bg-fuchsia-600/30 border-2 border-fuchsia-500",
    emoji: "⚡",
    deco: <div className="absolute inset-0 opacity-50 bg-[linear-gradient(rgba(255,0,150,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,0,150,0.2)_1px,transparent_1px)] bg-[size:40px_40px] [transform:perspective(500px)_rotateX(60deg)] origin-bottom" />
  },
  "cyber-neon": {
    bgClass: "bg-[#050818]",
    textClass: "text-cyan-300 font-mono",
    ballClass: "bg-cyan-600/30 border-2 border-cyan-400",
    emoji: "⚡",
    deco: <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.1)_1px,transparent_1px)] bg-[size:30px_30px]" />
  },
  "cosmic": {
    bgClass: "bg-[#020617]",
    textClass: "text-indigo-300",
    ballClass: "bg-indigo-600/30 border-2 border-indigo-400",
    emoji: "🚀",
    deco: (
      <>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/40 via-transparent to-transparent" />
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="absolute w-1 h-1 bg-white rounded-full animate-pulse" style={{ left: `${(i * 17) % 100}%`, top: `${(i * 23) % 100}%`, animationDelay: `${(i % 5) * 0.3}s` }} />
        ))}
      </>
    )
  },
  "ocean": {
    bgClass: "bg-[#083344]",
    textClass: "text-cyan-200",
    ballClass: "bg-cyan-600/30 border-2 border-cyan-400",
    emoji: "🌊",
    deco: <div className="absolute bottom-0 w-full h-1/2 bg-gradient-to-t from-cyan-600/30 to-transparent" />
  },
  "kids-pop": {
    bgClass: "bg-gradient-to-br from-pink-300 to-yellow-200",
    textClass: "text-pink-700 font-black",
    ballClass: "bg-white/50 border-2 border-pink-400",
    emoji: "🌈",
    deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 to-transparent" />,
    phase2: "ПОГНАЛИ КАТАТЬ!"
  },
  "kids-cartoon": {
    bgClass: "bg-gradient-to-b from-sky-300 to-yellow-200",
    textClass: "text-orange-700 font-black",
    ballClass: "bg-white/50 border-2 border-orange-400",
    emoji: "🦄",
    deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/30 to-transparent" />,
    phase2: "ПОГНАЛИ КАТАТЬ!"
  },
  "minecraft": {
    bgClass: "bg-[#27272A]",
    textClass: "text-[#AEEA00] font-mono uppercase tracking-widest",
    ballClass: "bg-[#558B2F]/50 border-4 border-black shadow-[4px_4px_0_#000]",
    emoji: "⛏️",
    deco: <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px]" />,
    phase2: "ИДЕМ БИТЬ РЕКОРДЫ!"
  },
  "russia": {
    bgClass: "bg-white",
    textClass: "text-[#0039A6] font-sans",
    ballClass: "bg-white/80 border-2 border-[#D52B1E]",
    emoji: "❄️",
    deco: (
      <>
        <div className="absolute top-[33%] w-full h-[33%] bg-[#0039A6] opacity-10" />
        <div className="absolute bottom-0 w-full h-[33%] bg-[#D52B1E] opacity-10" />
      </>
    )
  },
  "matrix-green": {
    bgClass: "bg-black",
    textClass: "text-green-500 font-mono",
    ballClass: "bg-green-900/50 border-2 border-green-500",
    emoji: "💊",
    deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(0,255,0,0.1)_2px,rgba(0,255,0,0.1)_4px)]" />
  },
  "pro-league": {
    bgClass: "bg-slate-100",
    textClass: "text-slate-800 font-sans",
    ballClass: "bg-white border-2 border-slate-300 shadow-md",
    emoji: "🏆",
    deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white to-slate-200" />
  },
  "minimal-light": {
    bgClass: "bg-slate-50",
    textClass: "text-slate-900 font-sans",
    ballClass: "bg-white border border-slate-200 shadow-sm",
    emoji: "⚪",
    deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white to-slate-100" />
  },
  "retro-8bit": {
    bgClass: "bg-black",
    textClass: "text-green-400 font-mono tracking-widest",
    ballClass: "bg-transparent border-4 border-green-400",
    emoji: "👾",
    deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(255,255,255,0.1)_2px,rgba(255,255,255,0.1)_4px)] pointer-events-none" />,
    phase2: "PRESS START!"
  },
  "royal-gold": {
    bgClass: "bg-[#0b0805]",
    textClass: "text-amber-300 font-serif tracking-widest",
    ballClass: "bg-amber-900/30 border-2 border-amber-500 shadow-[0_0_30px_rgba(251,191,36,0.4)]",
    emoji: "👑",
    deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900/20 via-[#0b0805] to-black" />,
    phase2: "ДОБРО ПОЖАЛОВАТЬ В КОРОЛЕВСТВО!"
  },
  "handoff": {
    bgClass: "bg-[#0C7C3F]",
    textClass: "text-yellow-300 font-sans",
    ballClass: "bg-green-800/50 border-2 border-yellow-400",
    emoji: "⚽",
    deco: <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px]" />,
    phase2: "ЗАБИВАЙ ГОЛЫ!"
  },
  "labubu": {
    bgClass: "bg-gradient-to-br from-[#FFE4E6] to-[#FBCFE8]",
    textClass: "text-pink-700 font-serif",
    ballClass: "bg-white/50 border-2 border-pink-400",
    emoji: "🧸",
    deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/30 to-transparent" />,
    phase2: "ПОГНАЛИ КАТАТЬ!"
  },
  "popit": {
    bgClass: "bg-gradient-to-br from-[#A78BFA] to-[#38BDF8]",
    textClass: "text-purple-900 font-black",
    ballClass: "bg-white/60 border-2 border-purple-400",
    emoji: "🫧",
    deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 to-transparent" />,
    phase2: "ПОГНАЛИ КАТАТЬ!"
  },
  "leather": {
    bgClass: "bg-[#1a120b]",
    textClass: "text-[#e6c27a] font-serif",
    ballClass: "bg-[#2a1b0a] border-2 border-[#c8944a]",
    emoji: "🥃",
    deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,0,0,0.2)_10px,rgba(0,0,0,0.2)_12px)]" />,
    phase2: "ВАШ ВЫХОД, СЭР!"
  },
  "circuit": {
    bgClass: "bg-[#020617]",
    textClass: "text-[#22d3ee] font-mono",
    ballClass: "bg-cyan-900/30 border border-cyan-500",
    emoji: "⚡",
    deco: <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.1)_1px,transparent_1px)] bg-[size:20px_20px]" />
  },
  "mechanism": {
    bgClass: "bg-[#0b0f14]",
    textClass: "text-[#fbbf24] font-mono",
    ballClass: "bg-amber-900/30 border-2 border-amber-500",
    emoji: "⚙️",
    deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(245,158,11,0.1)_0%,transparent_70%)]" />,
    phase2: "ЗАПУСКАЕМ МЕХАНИЗМ!"
  }
,
  football: {
    bgClass: "bg-gradient-to-br from-green-900 to-green-950",
    textClass: "text-white",
    ballClass: "bg-white/20 border-2 border-white",
    emoji: "⚽",
    deco: <div className="absolute inset-0 bg-emerald-950/40 pointer-events-none" />
  },
  kuban: {
    bgClass: "bg-gradient-to-br from-green-900 to-yellow-950",
    textClass: "text-yellow-400",
    ballClass: "bg-yellow-400/20 border-2 border-yellow-400",
    emoji: "🌾",
    deco: <div className="absolute inset-0 bg-yellow-950/40 pointer-events-none" />
  },
};

const IDLE_CTAS = {
  standard: [
    "ХВАТИТ СМОТРЕТЬ — ПОРА ИГРАТЬ!",
    "ЗАБРОНИРУЙ ДОРОЖКУ ПРЯМО СЕЙЧАС!",
    "ТВОЙ СТРАЙК ЖДЕТ ТЕБЯ!",
    "ЗАЖГИ ШОУ НА ПОЛНУЮ!",
    "КТО ТУТ ЧЕМПИОН? ВЫХОДИ НА ДОРОЖКУ!"
  ],
  kids: [
    "ПОГНАЛИ КАТАТЬ!",
    "КТО СОБЬЕТ БОЛЬШЕ ВСЕХ?!",
    "ЗОВИ РОДИТЕЛЕЙ — ИДЕМ ИГРАТЬ!",
    "ТВОЙ ШАР ЖДЕТ ТЕБЯ!",
    "ПОКАЖИ СВОЙ СУПЕР-БРОСОК!"
  ],
  adult: [
    "ЧЕ СТОИШЬ? ХУЯРЬ ШАР!",
    "ХВАТИТ ПЯЛИТЬСЯ — ИДИ ЕБАШЬ!",
    "ЗАБИВАЙ НА ВСЕ СТО И КАТАЙ!",
    "ХУЙНЯ ДЕЛО — ВЫХОДИ НА ДОРОЖКУ!",
    "ТЕБЯ ЖДЕТ ЕБАНЫЙ СТРАЙК!"
  ]
};

// ─── ClubLogo: компактный логотип клуба для шапок TV (все темы) ───
function ClubLogo({ settings, variant = "inline" }: { settings?: any; variant?: "inline" | "large" }) {
  const url = settings?.clubLogo?.url;
  if (!url) return null;
  if (variant === "large") {
    return <img src={url} alt="" className="tv-club-logo-lg" draggable={false} />;
  }
  return <img src={url} alt="" className="club-logo" draggable={false} />;
}

function IdleShow({ laneId, clubName, clubLogo, tone = "standard", activeThemeId = "modern-dark" }: { laneId?: number; clubName?: string; clubLogo?: any; tone?: string; activeThemeId?: string }) {
  const [variant, setVariant] = useState(() => Math.floor(Math.random() * 6));
  const [ctaIndex, setCtaIndex] = useState(() => Math.floor(Math.random() * 5));
  const [fxKey, setFxKey] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setVariant(Math.floor(Math.random() * 6));
      setCtaIndex(Math.floor(Math.random() * 5));
      setFxKey((k) => k + 1);
    }, 8000); // Смена слайда каждые 8 секунд
    return () => clearInterval(timer);
  }, []);

  const safeTone = tone === "adult" ? "adult" : tone === "kids" ? "kids" : "standard";
  const ctaList = IDLE_CTAS[safeTone] || IDLE_CTAS.standard;
  const ctaText = ctaList[ctaIndex % ctaList.length];

  const conf = IDLE_CONFIGS[activeThemeId] || IDLE_CONFIGS["modern-dark"];
  const displayClub = clubName || "БОУЛИНГ ЦЕНТР";
  const laneText = `ДОРОЖКА ${laneId || "?"} СВОБОДНА`;

  return (
    <div className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden ${conf.bgClass}`}>
      <div className="absolute inset-0 pointer-events-none z-0">{conf.deco}</div>
      
      {/* Эпичные фоновые эффекты */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,255,255,0.05)_15deg,transparent_30deg,rgba(255,255,255,0.05)_45deg,transparent_60deg)] animate-[spin_20s_linear_infinite]" />
      </div>

      {/* Взрывные эффекты */}
      <div key={fxKey} className="absolute inset-0 pointer-events-none overflow-hidden z-20">
        <div className="tv-idle-flash" />
        <div className="tv-idle-ring" />
        <div className="tv-idle-ring tv-idle-ring--delayed" />
      </div>

      <div className="relative z-30 w-full h-full flex flex-col items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          
          {/* ВАРИАНТ 1: ГИГАНТСКИЙ ГЕРОЙ (Брендинг) */}
          {variant === 0 && (
            <motion.div key="v0" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }} className="text-center px-6 flex flex-col items-center justify-center h-full">
              <motion.h1 animate={{ textShadow: ["0 0 20px rgba(255,255,255,0.5)", "0 0 60px rgba(255,255,255,1)", "0 0 20px rgba(255,255,255,0.5)"] }} transition={{ repeat: Infinity, duration: 2 }} className={`text-7xl md:text-9xl font-black tracking-tighter ${conf.textClass} uppercase leading-none`}>
                {displayClub}
              </motion.h1>
              <div className="w-full max-w-3xl h-2 bg-gradient-to-r from-transparent via-white to-transparent my-8 opacity-50" />
              <p className={`text-2xl md:text-4xl font-bold uppercase tracking-widest text-white drop-shadow-lg`}>{laneText}</p>
            </motion.div>
          )}

          {/* ВАРИАНТ 2: ПЕРСПЕКТИВА ДОРОЖКИ (Action) */}
          {variant === 1 && (
            <motion.div key="v1" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }} className="relative w-full h-full flex flex-col items-center justify-center perspective-[800px]">
              <div className="absolute bottom-0 w-[120%] h-[70%] bg-[linear-gradient(0deg,rgba(255,255,255,0.1)_0%,transparent_100%)] [transform:rotateX(70deg)] origin-bottom border-t-2 border-white/20" />
              <div className="absolute top-[10%] text-center z-10 w-full">
                 <div className="flex flex-col items-center gap-3"><ClubLogo settings={{ clubLogo }} variant="large" /><h1 className={`text-5xl md:text-7xl font-black uppercase ${conf.textClass} drop-shadow-[0_4px_10px_rgba(0,0,0,1)]`}>{displayClub}</h1></div>
                 <motion.p animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1 }} className="text-3xl font-black text-white mt-2 bg-black/60 inline-block px-6 py-2 rounded-xl">{ctaText}</motion.p>
              </div>
              <div className="absolute bottom-[20%] flex flex-col items-center gap-1 drop-shadow-[0_10px_20px_rgba(0,0,0,1)]">
                <div className="flex gap-4"><PinSVG /><PinSVG /><PinSVG /></div>
                <div className="flex gap-8 -mt-4"><PinSVG /><PinSVG /></div>
              </div>
              <motion.div animate={{ scale: [1, 1.2, 1], y: [0, -50, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute bottom-[10%] text-7xl z-20">
                {conf.emoji}
              </motion.div>
            </motion.div>
          )}

          {/* ВАРИАНТ 3: ГОЛОГРАФИЧЕСКОЕ ТАБЛО (Scoreboard) */}
          {variant === 2 && (
            <motion.div key="v2" initial={{ opacity: 0, rotateX: 90 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, rotateX: -90 }} className="w-[90%] max-w-4xl bg-black/60 border-4 border-cyan-500/50 backdrop-blur-md rounded-2xl p-8 shadow-[0_0_50px_rgba(34,211,238,0.3)]">
              <div className="flex justify-between items-center border-b border-cyan-500/30 pb-4 mb-6">
                <h1 className={`text-4xl font-black uppercase ${conf.textClass}`}>{displayClub}</h1>
                <span className="text-cyan-300 font-mono text-xl animate-pulse">● LIVE SCOREBOARD</span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center font-mono mb-8">
                <div className="bg-white/5 p-4 rounded-xl border border-white/10"><p className="text-slate-400 text-sm mb-1">1st PLACE</p><p className="text-4xl font-black text-amber-400">300</p></div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/10"><p className="text-slate-400 text-sm mb-1">2nd PLACE</p><p className="text-4xl font-black text-slate-300">280</p></div>
                <div className="bg-white/5 p-4 rounded-xl border border-cyan-500/50 shadow-[inset_0_0_20px_rgba(34,211,238,0.2)]"><p className="text-cyan-400 text-sm mb-1 animate-pulse">YOUR SCORE</p><p className="text-5xl font-black text-white">???</p></div>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold bg-cyan-600 text-white inline-block px-8 py-3 rounded-full animate-bounce shadow-[0_0_20px_rgba(34,211,238,0.6)]">{ctaText}</p>
              </div>
            </motion.div>
          )}

          {/* ВАРИАНТ 4: РЕТРО-АРКАДА (Insert Coin) */}
          {variant === 3 && (
            <motion.div key="v3" initial={{ opacity: 0, scale: 2 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, filter: "blur(10px)" }} className="text-center font-mono w-full px-4">
              <h2 className="text-green-400 text-xl md:text-3xl mb-4 tracking-[0.5em] animate-pulse">INSERT COIN</h2>
              <h1 className={`text-5xl md:text-8xl font-black uppercase tracking-tighter mb-8 ${conf.textClass} drop-shadow-[0_0_20px_currentColor]`}>
                {displayClub}
              </h1>
              <div className="flex flex-col items-center gap-2 mb-8">
                 <div className="w-64 h-2 bg-green-500/50 rounded-full overflow-hidden">
                    <motion.div animate={{ x: ["-100%", "100%"] }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} className="w-1/2 h-full bg-green-400 shadow-[0_0_10px_#4ade80]" />
                 </div>
                 <p className="text-green-300 text-lg">LOADING CHALLENGER...</p>
              </div>
              <h2 className="text-2xl md:text-4xl font-bold bg-yellow-400 text-black px-6 py-3 border-4 border-black shadow-[8px_8px_0_rgba(0,0,0,1)] uppercase">
                PRESS START TO PLAY
              </h2>
            </motion.div>
          )}

          {/* ВАРИАНТ 5: НЕОНОВЫЙ ПОСТЕР (Party) */}
          {variant === 4 && (
            <motion.div key="v4" initial={{ opacity: 0, rotate: -10, scale: 0.8 }} animate={{ opacity: 1, rotate: -2, scale: 1 }} exit={{ opacity: 0, rotate: 10, scale: 1.2 }} className="relative w-full max-w-5xl mx-auto px-4">
              <div className="absolute inset-0 bg-gradient-to-tr from-fuchsia-600 to-cyan-500 rounded-3xl blur-2xl opacity-40 animate-pulse" />
              <div className="relative bg-black/80 border-4 border-white/20 p-10 md:p-16 rounded-3xl backdrop-blur-xl text-center shadow-2xl">
                <h3 className="text-2xl md:text-4xl font-black text-fuchsia-400 uppercase tracking-widest mb-4">— TONIGHT —</h3>
                <h1 className={`text-6xl md:text-9xl font-black uppercase leading-none mb-6 ${conf.textClass} drop-shadow-[0_0_30px_rgba(255,255,255,0.8)]`}>
                  {displayClub}
                </h1>
                <div className="w-full h-px bg-white/20 mb-6" />
                <p className="text-3xl md:text-5xl font-bold text-cyan-300 uppercase tracking-tighter mb-8">{laneText}</p>
                <div className="inline-block bg-white text-black px-8 py-4 rounded-xl font-black text-2xl md:text-4xl uppercase -rotate-3 shadow-[5px_5px_0_#f0f]">
                  {ctaText}
                </div>
              </div>
            </motion.div>
          )}

          {/* ВАРИАНТ 6: АБСТРАКТНАЯ ГЕОМЕТРИЯ (Minimal) */}
          {variant === 5 && (
            <motion.div key="v5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative w-full h-full flex items-center justify-center overflow-hidden">
              <motion.div animate={{ rotate: 360, scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 20, ease: "linear" }} className="absolute w-[80vmin] h-[80vmin] border-[1px] border-white/10 rounded-full" />
              <motion.div animate={{ rotate: -360, scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 15, ease: "linear" }} className="absolute w-[60vmin] h-[60vmin] border-[2px] border-white/20 rounded-full border-dashed" />
              <div className="absolute text-center z-10 flex flex-col items-center">
                <h1 className={`text-5xl md:text-8xl font-black uppercase tracking-widest ${conf.textClass} drop-shadow-[0_0_20px_rgba(0,0,0,1)] mix-blend-difference`}>
                  {displayClub}
                </h1>
                <div className="w-16 h-16 bg-white rotate-45 my-8 mx-auto animate-[spin_4s_linear_infinite]" />
                <motion.p animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 2 }} className="text-3xl md:text-4xl font-bold text-white tracking-[0.3em]">
                  {ctaText}
                </motion.p>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}

function tvRankingRows(players: any[]): any[] {
  return [...(players || [])]
    .map((p) => {
      const frames = Array.isArray(p?.frames) ? p.frames : [];
      const strikes = frames.filter((f: any) => f?.is_strike).length;
      const spares = frames.filter((f: any) => f?.is_spare).length;
      return { name: p?.name || "Игрок", score: calcPlayerScore(p), strikes, spares };
    })
    .sort((a, b) => (b.score - a.score) || (b.strikes - a.strikes))
    .map((r, i) => ({ ...r, place: i + 1 }));
}

function SleepShow({ clubName, clubLogo, laneId }: { clubName?: string; clubLogo?: any; laneId?: number }) {
  const [clock, setClock] = React.useState(() => new Date());
  React.useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="tv-sleep-root">
      <div className="tv-sleep-ripple r1" />
      <div className="tv-sleep-ripple r2" />
      <div className="tv-sleep-ripple r3" />
      <div className="tv-sleep-center">
        <div className="tv-sleep-logo"><ClubLogo settings={{ clubLogo }} variant="large" /> {String(clubName || "БОУЛИНГ").toUpperCase()}</div>
        <p className="tv-sleep-title">ДОРОЖКА {laneId || "?"} СВОБОДНА</p>
        <p className="tv-sleep-sub">ЖДЁМ ИГРОКОВ • МЕСТО ДЛЯ ОБЪЯВЛЕНИЙ</p>
      </div>
      <div className="tv-sleep-clock">{clock.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</div>
      <div className="tv-sleep-hint">💤 РЕЖИМ ОЖИДАНИЯ</div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════
// v5.11.1: RakeIndicator — крупный индикатор «ГРАБЛИ РАБОТАЮТ»
// ═══════════════════════════════════════════════════════════════════
function RakeIndicator({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <>
      <div className="tv-rake-glow" aria-hidden="true" />
      <div className="tv-rake-indicator" role="status" aria-live="polite">
        <span className="rake-text" />
      </div>
    </>
  );
}


function OrderRatingOverlay({ data, onClose, themeId }: { data: any; onClose: () => void; themeId: string }) {

  const rows = Array.isArray(data?.rows) ? data.rows : [];
  const gamesCount = Number(data?.gamesCount) || 0;
  const gamesWord = gamesCount === 1 ? "партия" : (gamesCount >= 2 && gamesCount <= 4 ? "партии" : "партий");
  const orderIdShort = String(data?.orderId || "").slice(-6) || "";
  const card = (
    <div className={`tv-theme-${themeId}`}>
      <div className="tv-order-rating-overlay" onClick={onClose}>
        <div className="tv-order-rating-card" onClick={(e) => e.stopPropagation()}>
          <h2 className="tv-order-rating-title">
            🏆 Рейтинг за игру{gamesCount > 0 ? <span className="tv-order-rating-sub"> · {gamesCount} {gamesWord}{orderIdShort ? ` · #${orderIdShort}` : ''}</span> : null}
          </h2>
          <table className="tv-order-rating-table">
            <thead>
              <tr>
                <th style={{ width: "14%" }}>#</th>
                <th>Игрок</th>
                <th style={{ width: "18%" }}>Партий</th>
                <th style={{ width: "24%" }}>Сумма</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: "center", padding: "2.5rem", opacity: 0.6 }}>Пока нет завершённых партий</td></tr>
              ) : rows.map((r: any, i: number) => (
                <tr key={r.name || i} className={i === 0 ? "is-first" : ""}>
                  <td>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}</td>
                  <td>{r.name || "Игрок"}</td>
                  <td>{r.games || 0}</td>
                  <td className="tv-order-rating-score">{r.total || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="tv-order-rating-hint">Закроется автоматически · или нажмите</p>
        </div>
      </div>
    </div>
  );
  if (typeof document !== "undefined" && document.body) {
    return createPortal(card, document.body);
  }
  return card;
}

// ═══════════════════════════════════════════════════════════════════
// WELCOME_SCREEN_V1 — New game welcome overlay
// ═══════════════════════════════════════════════════════════════════
function NewGameWelcomeOverlay({
  data, themeId, durationSec, onClose,
}: { data: any; themeId: string; durationSec: number; onClose: () => void }) {
  const players: string[] = Array.isArray(data?.players)
    ? data.players.map((p: any) => typeof p === "string" ? p : (p?.name || "Игрок"))
    : [];
  const tariffName = data?.tariff?.name || "Стандарт";
  const duration = Number(data?.duration || 0);
  const tariffPrice = Number(data?.tariff?.price || 0);
  const totalCost = tariffPrice > 0 && duration > 0
    ? Math.round(tariffPrice * duration / 60)
    : 0;

  const onCloseRef = React.useRef(onClose);
  React.useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  React.useEffect(() => {
    const _sec = Math.max(5, Math.min(60, Number(durationSec) || 12));
    const t = setTimeout(() => onCloseRef.current(), _sec * 1000);
    return () => clearTimeout(t);
  }, [durationSec]);

  const overlayStyle: React.CSSProperties = {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    width: "100vw", height: "100vh", zIndex: 999999,
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "rgba(0, 0, 0, 0.92)", cursor: "pointer",
  };
  const cardStyle: React.CSSProperties = {
    position: "relative", maxWidth: "82vw", maxHeight: "88vh",
    padding: "5vh 6vw", borderRadius: "32px",
    background: "#1e293b", border: "3px solid #38bdf8",
    boxShadow: "0 0 80px rgba(56,189,248,0.6), 0 24px 64px rgba(0,0,0,0.9)",
    textAlign: "center", cursor: "default", color: "#fff", overflow: "auto",
  };
  const metaItemStyle: React.CSSProperties = { minWidth: 110 };
  const metaLabelStyle: React.CSSProperties = {
    fontSize: 10, textTransform: "uppercase", letterSpacing: "0.15em",
    color: "#94a3b8", fontWeight: 700,
  };
  const metaValueStyle: React.CSSProperties = {
    fontSize: "clamp(16px, 2vw, 32px)", fontWeight: 900, color: "#38bdf8",
    fontVariantNumeric: "tabular-nums",
  };

  const costStr = tariffPrice > 0
    ? `${totalCost.toLocaleString("ru-RU")} ₽`
    : "—";

  const card = (
    <div style={overlayStyle} onClick={() => onCloseRef.current()}>
      <div style={cardStyle} onClick={(e) => e.stopPropagation()}>
        <h1 style={{
          fontSize: "clamp(28px, 4.5vw, 72px)", fontWeight: 900,
          marginBottom: "3vh", color: "#fff",
          textShadow: "0 0 24px rgba(56,189,248,0.9), 0 3px 6px rgba(0,0,0,0.9)",
        }}>
          🎉 ДОБРО ПОЖАЛОВАТЬ! 🎉
        </h1>

        <div style={{
          display: "flex", flexWrap: "wrap", justifyContent: "center",
          gap: "2vw", marginBottom: "4vh",
        }}>
          {players.length === 0 ? (
            <div style={{ fontSize: 18, color: "#94a3b8" }}>Ждём игроков…</div>
          ) : players.map((name, i) => (
            <div key={i} style={{
              display: "flex", flexDirection: "column",
              alignItems: "center", gap: "1vh", minWidth: 100,
            }}>
              <div style={{
                width: "clamp(64px, 8vw, 120px)",
                height: "clamp(64px, 8vw, 120px)",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #38bdf8, #a855f7)",
                color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "clamp(22px, 3vw, 48px)", fontWeight: 900,
                border: "3px solid #fff",
                boxShadow: "0 0 24px rgba(56,189,248,0.8)",
              }}>
                {String(name || "?").trim().slice(0, 2).toUpperCase()}
              </div>
              <div style={{
                fontSize: "clamp(11px, 1.1vw, 18px)", fontWeight: 800,
                color: "#fff", textTransform: "uppercase",
                maxWidth: 140, overflow: "hidden",
                textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {name}
              </div>
            </div>
          ))}
        </div>

        <div style={{
          display: "flex", flexWrap: "wrap", justifyContent: "center",
          gap: "3.5vw", marginBottom: "3vh", paddingTop: "3vh",
          borderTop: "1px solid rgba(255,255,255,0.2)",
        }}>
          <div style={metaItemStyle}>
            <div style={metaLabelStyle}>Тариф</div>
            <div style={metaValueStyle}>{tariffName}</div>
          </div>
          {duration > 0 && (
            <div style={metaItemStyle}>
              <div style={metaLabelStyle}>Длительность</div>
              <div style={metaValueStyle}>{duration} мин</div>
            </div>
          )}
          <div style={metaItemStyle}>
            <div style={metaLabelStyle}>Стоимость заказа</div>
            <div style={metaValueStyle}>{costStr}</div>
          </div>
          <div style={metaItemStyle}>
            <div style={metaLabelStyle}>Игроков</div>
            <div style={metaValueStyle}>{players.length}</div>
          </div>
        </div>

        <p style={{
          fontSize: 11, color: "#94a3b8",
          textTransform: "uppercase", letterSpacing: "0.15em",
          fontWeight: 700, marginTop: "2vh",
        }}>
          Удачной игры · Закроется автоматически
        </p>
      </div>
    </div>
  );

  if (typeof document !== "undefined" && document.body) {
    return createPortal(card, document.body);
  }
  return card;
}


const POSTGAME_CONFIGS: Record<string, { bg?: string; trophy?: string; title: string; titleClass: string }> = {
  "modern-dark":   { title: "Партия завершена",         titleClass: "text-white" },
  "paper":         { bg: "bg-[#fafaf9]", trophy: "📜", title: "Игра завершена",           titleClass: "text-[#78716c] font-serif" },
  "classic-wood":  { bg: "bg-[#2a1b0a]", trophy: "🍺", title: "Забег завершён",          titleClass: "text-amber-200 font-serif" },
  "neon-night":    { bg: "bg-black", trophy: "⚡",     title: "СЕССИЯ ОКОНЧЕНА",         titleClass: "text-fuchsia-400" },
  "cyber-neon":    { bg: "bg-[#050818]", trophy: "⚡", title: "РАУНД ЗАВЕРШЁН",          titleClass: "text-cyan-300 font-mono" },
  "cosmic":        { bg: "bg-[#020617]", trophy: "🚀", title: "ПОСАДКА ЗАВЕРШЕНА",       titleClass: "text-indigo-300" },
  "ocean":         { bg: "bg-[#083344]", trophy: "🐚", title: "ЗАПЛЫВ ЗАВЕРШЁН",         titleClass: "text-cyan-200" },
  "kids-pop":      { bg: "bg-gradient-to-br from-pink-300 to-yellow-200", trophy: "🎉", title: "УРА! ИГРА ОКОНЧЕНА!", titleClass: "text-pink-700 font-black" },
  "kids-cartoon":  { bg: "bg-gradient-to-b from-sky-300 to-yellow-200", trophy: "🦄", title: "МОЛОДЦЫ!",          titleClass: "text-orange-700 font-black" },
  "minecraft":     { bg: "bg-[#27272A]", trophy: "⛏️", title: "УРОВЕНЬ ПРОЙДЕН!",        titleClass: "text-[#AEEA00] font-mono uppercase" },
  "russia":        { bg: "bg-white", trophy: "🏅",     title: "ИГРА ОКОНЧЕНА",           titleClass: "text-[#0039A6] font-sans" },
  "matrix-green":  { bg: "bg-black", trophy: "💊",     title: "СИМУЛЯЦИЯ ЗАВЕРШЕНА",     titleClass: "text-green-400 font-mono" },
  "retro-8bit":    { bg: "bg-black", trophy: "👾",     title: "GAME OVER",               titleClass: "text-green-400 font-mono tracking-widest" },
  "royal-gold":    { bg: "bg-[#0b0805]", trophy: "👑", title: "ВЕЛИЧЕСТВЕННАЯ ПОБЕДА!",  titleClass: "text-amber-300 font-serif" },
  "handoff":       { bg: "bg-[#0C7C3F]", trophy: "⚽", title: "МАТЧ ЗАВЕРШЁН",           titleClass: "text-yellow-300" },
  "labubu":        { bg: "bg-gradient-to-br from-[#FFE4E6] to-[#FBCFE8]", trophy: "🧸", title: "ПОИГРАЛИ И ХВАТИТ!", titleClass: "text-pink-700 font-serif" },
  "popit":         { bg: "bg-gradient-to-br from-[#A78BFA] to-[#38BDF8]", trophy: "🫧", title: "ИГРА ОКОНЧЕНА!",     titleClass: "text-purple-900 font-black" },
  "leather":       { bg: "bg-[#1a120b]", trophy: "🥃", title: "Забег завершён, сэр",     titleClass: "text-[#e6c27a] font-serif" },
  "circuit":       { bg: "bg-[#020617]", trophy: "⚡", title: "ПРОТОКОЛ ЗАВЕРШЁН",       titleClass: "text-[#22d3ee] font-mono" },
  "mechanism":     { bg: "bg-[#0b0f14]", trophy: "⚙️", title: "МЕХАНИЗМ ОСТАНОВЛЕН",     titleClass: "text-[#fbbf24] font-mono" },
  "pro-league":    { bg: "bg-slate-100", trophy: "🏆", title: "МАТЧ ОКОНЧЕН",            titleClass: "text-slate-800" },
  "minimal-light": { bg: "bg-slate-50", trophy: "⚪",  title: "Игра завершена",          titleClass: "text-slate-900" },
  "lego-classic":  { bg: "bg-[#FFF8E7]", trophy: "🧱", title: "ИГРА ЗАВЕРШЕНА",          titleClass: "text-[#0057A8] font-sans" },
  "new-year":      { bg: "bg-[#0a0e1a]", trophy: "🎄", title: "С НОВЫМ ГОДОМ!",          titleClass: "text-amber-200 font-serif" },
};

const CORNER_MEMES: Record<string, Record<string, { text: string; emoji: string }[]>> = {
  standard: {
    STRIKE:  [{ text: "ИЗИ", emoji: "😎" }, { text: "БУМ!", emoji: "💥" }, { text: "ВАУ", emoji: "🗿" }, { text: "БОЖЕСТВЕННО", emoji: "⚡" }],
    TURKEY:  [{ text: "НЕОСТАНОВИМЫЙ", emoji: "🔥" }, { text: "БОЖЕСТВЕННО", emoji: "👑" }],
    PERFECT: [{ text: "ЛЕГЕНДА", emoji: "🏆" }, { text: "БЕЗУПРЕЧНО", emoji: "💎" }],
    SPARE:   [{ text: "НАЙС", emoji: "👌" }, { text: "ВЫТАЩИЛ", emoji: "😮‍💨" }],
    FOUL:    [{ text: "ЛОЛ", emoji: "🐸" }, { text: "ПРОБЛЕМА СКИЛЛА", emoji: "🤡" }, { text: "F", emoji: "🪦" }],
    GUTTER:  [{ text: "НА СКАМЕЙКУ", emoji: "🪑" }, { text: "УФ", emoji: "📉" }],
    MISS:    [{ text: "УПС", emoji: "🙈" }, { text: "ПОЧТИ", emoji: "🤏" }]
  },
  kids: {
    STRIKE:  [{ text: "КЛАСС!", emoji: "⭐" }, { text: "ВАУ!", emoji: "🎉" }, { text: "СУПЕР!", emoji: "🦄" }],
    TURKEY:  [{ text: "НЕВЕРОЯТНО!", emoji: "🌈" }, { text: "ТЫ ЛУЧШИЙ!", emoji: "🏆" }],
    PERFECT: [{ text: "ЧЕМПИОН!", emoji: "👑" }],
    SPARE:   [{ text: "УМНИЦА!", emoji: "👏" }, { text: "ПОЛУЧИЛОСЬ!", emoji: "✨" }],
    FOUL:    [{ text: "ОЙ-ОЙ", emoji: "🐻" }, { text: "БЫВАЕТ", emoji: "☁️" }],
    GUTTER:  [{ text: "НИЧЕГО СТРАШНОГО", emoji: "🐣" }],
    MISS:    [{ text: "ПОЧТИ!", emoji: "🤏" }]
  },
  adult: {
    STRIKE:  [{ text: "ХУЯК!", emoji: "💀" }, { text: "ЕБАТЬ!", emoji: "🗿" }, { text: "ВОТ ЭТО ПУШКА!", emoji: "💥" }, { text: "ЕБАШЬ!", emoji: "🔥" }],
    TURKEY:  [{ text: "ОХУЕТЬ!", emoji: "👽" }, { text: "ТЫ МОНСТР!", emoji: "🧟‍♂️" }, { text: "СУКА, КРАСАВА!", emoji: "🥂" }],
    PERFECT: [{ text: "БОГ БОУЛИНГА!", emoji: "⚡" }, { text: "ПИЗДЕЦ КАКОЙ КРУТОЙ!", emoji: "🏆" }],
    SPARE:   [{ text: "ВЫТАЩИЛ!", emoji: "😮‍💨" }, { text: "ЕЛЕ-ЕЛЕ, БЛЯДЬ!", emoji: "😅" }],
    FOUL:    [{ text: "РУКИ ИЗ ЖОПЫ", emoji: "🤡" }, { text: "ДОЛБОЁБ", emoji: "🐸" }, { text: "FATALITY", emoji: "🩸" }],
    GUTTER:  [{ text: "ИДИ ДОМОЙ", emoji: "🚪" }, { text: "ТЫ ЧЁ, СЛЕПОЙ?", emoji: "🦯" }],
    MISS:    [{ text: "ХУЙНЯ", emoji: "🗑️" }, { text: "МИМО, ЕБЛАН", emoji: "🐒" }]
  }
};


// ═══════════ NEW THEMES (fixies, military, kolobok, avatar) ═══════════

Object.assign(THEMES, {
  fixies: {
    id: "fixies", name: "Фиксики",
    bg: "#fffbeb", headerBg: "rgba(254, 215, 170, 0.9)",
    accent: "#ea580c", accentText: "#c2410c",
    accentGlow: "shadow-[0_0_30px_rgba(234,88,12,0.3)]",
    cardBg: "rgba(255, 255, 255, 0.85)", cardBorder: "border-[#fdba74]",
    textPrimary: "text-[#431407]", textSecondary: "text-[#9a3412]",
    tableHeaderBg: "bg-[#ffedd5]", tableRowHover: "hover:bg-[#fff7ed]",
    tableRowActive: "bg-[#fed7aa]/60",
    timerBg: "bg-[#ea580c]", timerBorder: "border-white", timerText: "text-white",
    tickerBg: "bg-[#c2410c]", tickerText: "text-[#ffedd5]",
    glowColor: "rgba(234,88,12,0.1)", fontFamily: "font-sans",
  },
  military: {
    id: "military", name: "Милитари",
    bg: "#1c1917", headerBg: "rgba(63, 98, 18, 0.85)",
    accent: "#65a30d", accentText: "#a3e635",
    accentGlow: "shadow-[0_0_30px_rgba(101,163,13,0.4)]",
    cardBg: "rgba(41, 37, 36, 0.9)", cardBorder: "border-[#4d7c0f]",
    textPrimary: "text-[#f5f5f4]", textSecondary: "text-[#a8a29e]",
    tableHeaderBg: "bg-[#3f6212]/50", tableRowHover: "hover:bg-[#65a30d]/10",
    tableRowActive: "bg-[#65a30d]/30",
    timerBg: "bg-[#4d7c0f]", timerBorder: "border-[#1c1917]", timerText: "text-[#ecfccb]",
    tickerBg: "bg-[#1c1917]", tickerText: "text-[#a3e635]",
    glowColor: "rgba(101,163,13,0.1)", fontFamily: "font-mono uppercase tracking-widest",
  },
  kolobok: {
    id: "kolobok", name: "Колобок",
    bg: "#fef08a", headerBg: "rgba(250, 204, 21, 0.9)",
    accent: "#d97706", accentText: "#b45309",
    accentGlow: "shadow-[0_0_30px_rgba(217,119,6,0.4)]",
    cardBg: "rgba(255, 255, 255, 0.9)", cardBorder: "border-[#fcd34d]",
    textPrimary: "text-[#451a03]", textSecondary: "text-[#78350f]",
    tableHeaderBg: "bg-[#fef08a]", tableRowHover: "hover:bg-[#fef9c3]",
    tableRowActive: "bg-[#fde047]/60",
    timerBg: "bg-[#d97706]", timerBorder: "border-white", timerText: "text-white",
    tickerBg: "bg-[#b45309]", tickerText: "text-[#fef3c7]",
    glowColor: "rgba(217,119,6,0.15)", fontFamily: "font-serif font-bold",
  },
  avatar: {
    id: "avatar", name: "Аватар",
    bg: "#020617", headerBg: "rgba(8, 47, 73, 0.85)",
    accent: "#06b6d4", accentText: "#67e8f9",
    accentGlow: "shadow-[0_0_40px_rgba(6,182,212,0.5)]",
    cardBg: "rgba(15, 23, 42, 0.7)", cardBorder: "border-[#0891b2]/50",
    textPrimary: "text-[#ecfeff]", textSecondary: "text-[#22d3ee]/70",
    tableHeaderBg: "bg-[#0891b2]/20", tableRowHover: "hover:bg-[#06b6d4]/10",
    tableRowActive: "bg-[#06b6d4]/30",
    timerBg: "bg-[#0891b2]", timerBorder: "border-[#020617]", timerText: "text-white",
    tickerBg: "bg-[#155e75]", tickerText: "text-[#cffafe]",
    glowColor: "rgba(6,182,212,0.15)", fontFamily: "font-sans tracking-wide",
  },
});

Object.assign(IDLE_CONFIGS, {
  fixies: { bgClass: "bg-[#fffbeb]", textClass: "text-[#ea580c] font-sans", ballClass: "bg-[#fed7aa] border-2 border-[#ea580c]", emoji: "🔧", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/50 to-transparent" />, phase2: "ВЖИК-ВЖИК-ВЖИК!" },
  military: { bgClass: "bg-[#1c1917]", textClass: "text-[#a3e635] font-mono uppercase", ballClass: "bg-[#3f6212] border-2 border-[#65a30d]", emoji: "🎖️", deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,0,0,0.4)_10px,rgba(0,0,0,0.4)_20px)]" />, phase2: "ОГОНЬ НА ПОРАЖЕНИЕ!" },
  kolobok: { bgClass: "bg-[#fef08a]", textClass: "text-[#b45309] font-serif font-bold", ballClass: "bg-[#fde047] border-2 border-[#d97706]", emoji: "🥯", deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/30 to-transparent" />, phase2: "Я ОТ БАБУШКИ УШЁЛ!" },
  avatar: { bgClass: "bg-[#020617]", textClass: "text-[#67e8f9] font-sans", ballClass: "bg-[#0891b2] border-2 border-[#06b6d4]", emoji: "🌿", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#06b6d4]/20 to-transparent" />, phase2: "Я ТЕБЯ ВИЖУ!" },
});

Object.assign(THEME_BANNER_STYLE, {
  fixies: { fontFamily: '"Comic Sans MS", sans-serif', textShadow: "0 4px 0 #c2410c, 0 8px 12px rgba(0,0,0,0.2)" },
  military: { fontFamily: "ui-monospace, 'Courier New', monospace", textShadow: "2px 2px 0 #000, 4px 4px 0 rgba(0,0,0,0.5)", letterSpacing: "0.1em" },
  kolobok: { fontFamily: "Georgia, serif", textShadow: "0 4px 8px rgba(0,0,0,0.3), 0 0 20px rgba(253,224,71,0.6)" },
  avatar: { fontFamily: "ui-sans-serif, system-ui", textShadow: "0 0 20px rgba(6,182,212,0.8), 0 0 40px rgba(6,182,212,0.4)", letterSpacing: "0.05em" },
});

Object.assign(THEME_EMOJI, {
  fixies: { STRIKE: ["🔧", "⚙️", "🔩", "💡"], TURKEY: ["🔧", "⚙️", "🔥", "💡"], PERFECT: ["⚙️", "👑", "🏆", "🔧"], _any: ["⚙️", "🔩"] },
  military: { STRIKE: ["🔫", "💥", "🎖️", "🪖"], TURKEY: ["🔫", "🔥", "💥", "🎖️"], PERFECT: ["🎖️", "👑", "🏆", "🪖"], _any: ["🪖", "💥"] },
  kolobok: { STRIKE: ["🥯", "🦊", "🐻", "🌟"], TURKEY: ["🥯", "🐺", "🔥", "🌟"], PERFECT: ["🥯", "👑", "🏆", "🦊"], _any: ["🥯", "🌟"] },
  avatar: { STRIKE: ["🌿", "🐉", "💙", "✨"], TURKEY: ["🌿", "🐉", "🔥", "💙"], PERFECT: ["🐉", "👑", "🏆", "✨"], _any: ["🌿", "💙"] },
});

Object.assign(POSTGAME_CONFIGS, {
  fixies: { bg: "bg-[#fffbeb]", trophy: "🛠️", title: "РЕМОНТ ЗАВЕРШЁН!", titleClass: "text-[#c2410c] font-sans" },
  military: { bg: "bg-[#1c1917]", trophy: "🎖️", title: "ЗАДАЧА ВЫПОЛНЕНА", titleClass: "text-[#a3e635] font-mono" },
  kolobok: { bg: "bg-[#fef08a]", trophy: "🥯", title: "СКАЗКЕ КОНЕЦ!", titleClass: "text-[#b45309] font-serif" },
  avatar: { bg: "bg-[#020617]", trophy: "🐉", title: "ОХОТА ОКОНЧЕНА", titleClass: "text-[#67e8f9] font-sans" },

  football: { bg: "bg-[#0a2810]", trophy: "⚽", title: "МАТЧ ЗАВЕРШЁН", titleClass: "text-[#00e676] font-black uppercase" },
  kuban: { bg: "bg-[#0d3d1f]", trophy: "🌾", title: "КУБАНЬ — ВПЕРЁД!", titleClass: "text-[#ffd700] font-black uppercase" },
});


// ═══════════ COMPLETE THEMES (fix для footer jumping) ═══════════
// Полные конфиги с валидными Tailwind классами. Заменяют неполные версии
// (у которых были bg: "#hex" вместо bg: "bg-[#hex]" и отсутствовали
// cardBg/cardBorder/textPrimary/glowColor → backdrop-blur дёргался).

Object.assign(THEMES, {
  leather: {
    id: "leather", name: "Leather",
    bg: "bg-[#1a120b]", headerBg: "bg-[#291c12]/80",
    accent: "bg-[#c8944a]", accentText: "text-[#e6c27a]",
    accentGlow: "shadow-[0_0_30px_rgba(200,148,74,0.3)]",
    cardBg: "bg-[#291c12]/50", cardBorder: "border-[#c8944a]/20",
    textPrimary: "text-[#f5e6cf]", textSecondary: "text-[#b99b75]",
    tableHeaderBg: "bg-[#291c12]/70", tableRowHover: "hover:bg-[#c8944a]/5",
    tableRowActive: "bg-[#c8944a]/15",
    timerBg: "bg-[#6b4a2b]", timerBorder: "border-[#1a120b]", timerText: "text-[#f5e6cf]",
    tickerBg: "bg-[#2a1c12]", tickerText: "text-[#e6c27a]",
    glowColor: "rgba(200,148,74,0.1)", fontFamily: "font-serif",
  },
  circuit: {
    id: "circuit", name: "Circuit",
    bg: "bg-[#020617]", headerBg: "bg-[#0a1230]/85",
    accent: "bg-cyan-500", accentText: "text-cyan-300",
    accentGlow: "shadow-[0_0_40px_rgba(34,211,238,0.45)]",
    cardBg: "bg-[#0b122b]/60", cardBorder: "border-cyan-400/20",
    textPrimary: "text-cyan-50", textSecondary: "text-cyan-200/60",
    tableHeaderBg: "bg-cyan-500/10", tableRowHover: "hover:bg-cyan-400/5",
    tableRowActive: "bg-cyan-500/20",
    timerBg: "bg-fuchsia-600", timerBorder: "border-cyan-400/40", timerText: "text-white",
    tickerBg: "bg-cyan-600", tickerText: "text-white",
    glowColor: "rgba(34,211,238,0.18)", fontFamily: "font-mono",
  },
  mechanism: {
    id: "mechanism", name: "Mechanism",
    bg: "bg-[#0b0f14]", headerBg: "bg-[#1f2937]/85",
    accent: "bg-amber-500", accentText: "text-amber-300",
    accentGlow: "shadow-[0_0_30px_rgba(245,158,11,0.4)]",
    cardBg: "bg-[#1f2937]/60", cardBorder: "border-amber-400/20",
    textPrimary: "text-[#f8fafc]", textSecondary: "text-[#94a3b8]",
    tableHeaderBg: "bg-amber-500/10", tableRowHover: "hover:bg-amber-400/5",
    tableRowActive: "bg-amber-500/15",
    timerBg: "bg-amber-600", timerBorder: "border-[#0b0f14]", timerText: "text-white",
    tickerBg: "bg-amber-700", tickerText: "text-amber-50",
    glowColor: "rgba(245,158,11,0.1)", fontFamily: "font-mono",
  },
  paper: {
    id: "paper", name: "Paper",
    bg: "bg-[#fafaf9]", headerBg: "bg-white/85",
    accent: "bg-[#a8a29e]", accentText: "text-[#78716c]",
    accentGlow: "shadow-[0_0_30px_rgba(168,162,158,0.2)]",
    cardBg: "bg-white/90", cardBorder: "border-[#e7e5e4]",
    textPrimary: "text-[#292524]", textSecondary: "text-[#78716c]",
    tableHeaderBg: "bg-[#f5f5f4]", tableRowHover: "hover:bg-[#fafaf9]",
    tableRowActive: "bg-[#e7e5e4]/50",
    timerBg: "bg-[#57534e]", timerBorder: "border-white", timerText: "text-white",
    tickerBg: "bg-[#44403c]", tickerText: "text-[#fafaf9]",
    glowColor: "rgba(168,162,158,0.1)", fontFamily: "font-serif",
  },
});


Object.assign(THEMES, {
  "gta6": {
    bg: "bg-gradient-to-br from-[#190826] via-[#3b0d4c] to-[#082f49]",
    headerBg: "bg-[#240a36]/85 backdrop-blur-xl",
    accent: "bg-[#ff2a85]", accentText: "text-[#00f0ff]",
    accentGlow: "shadow-[0_0_38px_rgba(255,42,133,0.65)]",
    cardBg: "bg-[#1c092b]/75", cardBorder: "border-[#ff2a85]/40",
    textPrimary: "text-white", textSecondary: "text-[#f9a8d4]",
    tableHeaderBg: "bg-[#ff2a85]/20", tableRowHover: "hover:bg-[#00f0ff]/10",
    tableRowActive: "bg-gradient-to-r from-[#ff2a85]/30 to-[#00f0ff]/20",
    timerBg: "bg-[#ff2a85]", timerBorder: "border-[#00f0ff]", timerText: "text-white",
    tickerBg: "bg-[#240a36]", tickerText: "text-[#00f0ff]",
    glowColor: "rgba(255,42,133,0.22)", fontFamily: "font-sans",
  },
  "kill-bill": {
    bg: "bg-[#facc15]", headerBg: "bg-[#09090b]/95",
    accent: "bg-[#dc2626]", accentText: "text-[#dc2626]",
    accentGlow: "shadow-[0_6px_0_#09090b,0_0_30px_rgba(220,38,38,0.5)]",
    cardBg: "bg-[#fef08a]/95", cardBorder: "border-[#09090b]",
    textPrimary: "text-[#09090b]", textSecondary: "text-[#27272a]",
    tableHeaderBg: "bg-[#09090b] text-[#facc15]", tableRowHover: "hover:bg-black/5",
    tableRowActive: "bg-[#dc2626]/20",
    timerBg: "bg-[#dc2626]", timerBorder: "border-[#09090b]", timerText: "text-white",
    tickerBg: "bg-[#09090b]", tickerText: "text-[#facc15]",
    glowColor: "rgba(220,38,38,0.18)", fontFamily: "font-sans font-black",
  },
  "jdm": {
    bg: "bg-gradient-to-br from-[#090d16] via-[#171923] to-[#240b36]",
    headerBg: "bg-[#090d16]/90 backdrop-blur-xl",
    accent: "bg-[#ef4444]", accentText: "text-[#f87171]",
    accentGlow: "shadow-[0_0_35px_rgba(239,68,68,0.55)]",
    cardBg: "bg-[#111827]/80", cardBorder: "border-[#ef4444]/35",
    textPrimary: "text-slate-100", textSecondary: "text-slate-400",
    tableHeaderBg: "bg-[#ef4444]/15", tableRowHover: "hover:bg-[#a855f7]/10",
    tableRowActive: "bg-[#ef4444]/25",
    timerBg: "bg-[#ef4444]", timerBorder: "border-white/20", timerText: "text-white",
    tickerBg: "bg-[#090d16]", tickerText: "text-[#f87171]",
    glowColor: "rgba(239,68,68,0.18)", fontFamily: "font-mono",
  },
  "japan": {
    bg: "bg-gradient-to-b from-[#1e1024] via-[#2d1436] to-[#1a0d1f]",
    headerBg: "bg-[#1a0d1f]/85 backdrop-blur-xl",
    accent: "bg-[#f472b6]", accentText: "text-[#fbcfe8]",
    accentGlow: "shadow-[0_0_35px_rgba(244,114,182,0.5)]",
    cardBg: "bg-[#2a1333]/75", cardBorder: "border-[#f472b6]/30",
    textPrimary: "text-[#fdf2f8]", textSecondary: "text-[#f9a8d4]",
    tableHeaderBg: "bg-[#f472b6]/15", tableRowHover: "hover:bg-[#f472b6]/10",
    tableRowActive: "bg-[#f472b6]/25",
    timerBg: "bg-[#db2777]", timerBorder: "border-[#fbcfe8]/50", timerText: "text-white",
    tickerBg: "bg-[#1a0d1f]", tickerText: "text-[#fbcfe8]",
    glowColor: "rgba(244,114,182,0.18)", fontFamily: "font-serif",
  },
  "wot": {
    bg: "bg-gradient-to-b from-[#1a2216] via-[#242e1e] to-[#121710]",
    headerBg: "bg-[#141a11]/90",
    accent: "bg-[#f97316]", accentText: "text-[#fb923c]",
    accentGlow: "shadow-[0_0_30px_rgba(249,115,22,0.45)]",
    cardBg: "bg-[#1f281a]/85", cardBorder: "border-[#65a30d]/40",
    textPrimary: "text-[#ecfccb]", textSecondary: "text-[#a3e635]/80",
    tableHeaderBg: "bg-[#3f6212]/40", tableRowHover: "hover:bg-[#65a30d]/15",
    tableRowActive: "bg-[#f97316]/25",
    timerBg: "bg-[#ea580c]", timerBorder: "border-[#bef264]/40", timerText: "text-white",
    tickerBg: "bg-[#141a11]", tickerText: "text-[#fb923c]",
    glowColor: "rgba(101,163,13,0.16)", fontFamily: "font-mono uppercase",
  },
  "prince-of-persia": {
    bg: "bg-gradient-to-br from-[#231206] via-[#3d210b] to-[#132a2e]",
    headerBg: "bg-[#1f1005]/90",
    accent: "bg-[#f59e0b]", accentText: "text-[#2dd4bf]",
    accentGlow: "shadow-[0_0_35px_rgba(245,158,11,0.5)]",
    cardBg: "bg-[#2b1708]/80", cardBorder: "border-[#f59e0b]/35",
    textPrimary: "text-[#fef3c7]", textSecondary: "text-[#fcd34d]/80",
    tableHeaderBg: "bg-[#f59e0b]/15", tableRowHover: "hover:bg-[#14b8a6]/10",
    tableRowActive: "bg-[#f59e0b]/25",
    timerBg: "bg-[#0d9488]", timerBorder: "border-[#fcd34d]", timerText: "text-white",
    tickerBg: "bg-[#1f1005]", tickerText: "text-[#fcd34d]",
    glowColor: "rgba(245,158,11,0.18)", fontFamily: "font-serif",
  },
  "mario": {
    bg: "bg-gradient-to-b from-[#3b82f6] via-[#60a5fa] to-[#93c5fd]",
    headerBg: "bg-[#dc2626]/95",
    accent: "bg-[#facc15]", accentText: "text-[#dc2626]",
    accentGlow: "shadow-[0_5px_0_#1e3a8a,0_0_30px_rgba(250,204,21,0.6)]",
    cardBg: "bg-white/95", cardBorder: "border-[#1e3a8a]",
    textPrimary: "text-[#1e293b]", textSecondary: "text-[#1d4ed8]",
    tableHeaderBg: "bg-[#facc15]/40", tableRowHover: "hover:bg-[#3b82f6]/10",
    tableRowActive: "bg-[#facc15]/35",
    timerBg: "bg-[#16a34a]", timerBorder: "border-white", timerText: "text-white",
    tickerBg: "bg-[#9a3412]", tickerText: "text-[#fef08a]",
    glowColor: "rgba(250,204,21,0.22)", fontFamily: "font-sans font-black",
  },
  "mortal-kombat": {
    bg: "bg-gradient-to-b from-[#090505] via-[#1f0707] to-[#090505]",
    headerBg: "bg-[#140404]/95",
    accent: "bg-[#dc2626]", accentText: "text-[#f59e0b]",
    accentGlow: "shadow-[0_0_40px_rgba(220,38,38,0.7)]",
    cardBg: "bg-[#170606]/85", cardBorder: "border-[#dc2626]/45",
    textPrimary: "text-[#fef2f2]", textSecondary: "text-[#fca5a5]",
    tableHeaderBg: "bg-[#dc2626]/20", tableRowHover: "hover:bg-[#dc2626]/10",
    tableRowActive: "bg-[#dc2626]/30",
    timerBg: "bg-[#b91c1c]", timerBorder: "border-[#f59e0b]", timerText: "text-[#fef08a]",
    tickerBg: "bg-[#090505]", tickerText: "text-[#f59e0b]",
    glowColor: "rgba(220,38,38,0.25)", fontFamily: "font-serif uppercase",
  },
  "pacman": {
    bg: "bg-black", headerBg: "bg-[#05081c]/95",
    accent: "bg-[#facc15]", accentText: "text-[#facc15]",
    accentGlow: "shadow-[0_0_32px_rgba(250,204,21,0.55)]",
    cardBg: "bg-[#05081c]/90", cardBorder: "border-[#2563eb]",
    textPrimary: "text-white", textSecondary: "text-[#60a5fa]",
    tableHeaderBg: "bg-[#1d4ed8]/30", tableRowHover: "hover:bg-[#1d4ed8]/20",
    tableRowActive: "bg-[#facc15]/20",
    timerBg: "bg-[#2563eb]", timerBorder: "border-[#facc15]", timerText: "text-[#facc15]",
    tickerBg: "bg-[#05081c]", tickerText: "text-[#facc15]",
    glowColor: "rgba(37,99,235,0.22)", fontFamily: "font-mono uppercase",
  },
} as any);

Object.assign(IDLE_CONFIGS, {
  "gta6":             { bgClass: "bg-gradient-to-br from-[#190826] via-[#4c0519] to-[#082f49]", textClass: "text-[#00f0ff] font-black italic", ballClass: "bg-[#ff2a85]/30 border-2 border-[#00f0ff]", emoji: "🌴", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,42,133,0.4),transparent_65%)]" />, phase2: "VICE CITY BOWLING!" },
  "kill-bill":        { bgClass: "bg-[#facc15]", textClass: "text-[#09090b] font-black uppercase", ballClass: "bg-[#09090b] border-2 border-[#dc2626]", emoji: "⚔️", deco: <div className="absolute inset-y-0 left-10 w-6 bg-[#09090b]" />, phase2: "ВЫХВАТИ КАТАНУ!" },
  "jdm":              { bgClass: "bg-[#090d16]", textClass: "text-[#f87171] font-mono uppercase", ballClass: "bg-[#ef4444]/30 border-2 border-[#ef4444]", emoji: "🏎️", deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(239,68,68,0.28),transparent_70%)]" />, phase2: "TOKYO NIGHT DRIFT!" },
  "japan":            { bgClass: "bg-[#1e1024]", textClass: "text-[#fbcfe8] font-serif", ballClass: "bg-[#f472b6]/30 border-2 border-[#f472b6]", emoji: "🌸", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(244,114,182,0.25),transparent_70%)]" />, phase2: "ПУТЬ САМУРАЯ!" },
  "wot":              { bgClass: "bg-[#1a2216]", textClass: "text-[#fb923c] font-mono uppercase", ballClass: "bg-[#4d7c0f]/40 border-2 border-[#f97316]", emoji: "🪖", deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_14px,rgba(0,0,0,0.35)_14px,rgba(0,0,0,0.35)_28px)]" />, phase2: "К БОЮ ГОТОВ!" },
  "prince-of-persia": { bgClass: "bg-[#231206]", textClass: "text-[#fcd34d] font-serif", ballClass: "bg-[#d97706]/30 border-2 border-[#2dd4bf]", emoji: "⏳", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.28),transparent_70%)]" />, phase2: "ПЕСКИ ВРЕМЕНИ ЖДУТ!" },
  "mario":            { bgClass: "bg-gradient-to-b from-[#2563eb] to-[#60a5fa]", textClass: "text-[#facc15] font-black uppercase", ballClass: "bg-[#dc2626] border-4 border-white", emoji: "🍄", deco: <div className="absolute bottom-0 inset-x-0 h-16 bg-[#b45309] border-t-4 border-[#fde047]" />, phase2: "IT'S-A ME, BOWLING!" },
  "mortal-kombat":    { bgClass: "bg-[#090505]", textClass: "text-[#f59e0b] font-serif uppercase", ballClass: "bg-[#991b1b]/50 border-2 border-[#f59e0b]", emoji: "🐉", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.35),transparent_70%)]" />, phase2: "TEST YOUR MIGHT!" },
  "pacman":           { bgClass: "bg-black", textClass: "text-[#facc15] font-mono uppercase", ballClass: "bg-[#facc15]/20 border-4 border-[#2563eb]", emoji: "🟡", deco: <div className="absolute inset-6 border-4 border-[#2563eb] rounded-2xl pointer-events-none" />, phase2: "READY! PLAYER 1" },
} as any);



Object.assign(THEME_BANNER_STYLE, {
  "gta6":             { fontFamily: "system-ui, sans-serif", textShadow: "0 0 28px #ff2a85, 0 0 55px #00f0ff, 0 4px 10px #000", letterSpacing: "0.04em" },
  "kill-bill":        { fontFamily: "system-ui, sans-serif", color: "#facc15", WebkitTextStroke: "3px #09090b", textShadow: "6px 6px 0 #dc2626" },
  "jdm":              { fontFamily: "ui-monospace, monospace", textShadow: "-3px 0 0 #ef4444, 3px 0 0 #a855f7, 0 0 30px rgba(239,68,68,0.8)", letterSpacing: "0.08em" },
  "japan":            { fontFamily: "Georgia, serif", textShadow: "0 0 25px rgba(244,114,182,0.9), 0 4px 10px rgba(0,0,0,0.6)" },
  "wot":              { fontFamily: "ui-monospace, monospace", textShadow: "0 4px 0 #000, 0 0 25px rgba(249,115,22,0.8)", letterSpacing: "0.08em" },
  "prince-of-persia": { fontFamily: "Georgia, serif", textShadow: "0 0 25px rgba(245,158,11,0.9), 0 0 45px rgba(45,212,191,0.5)" },
  "mario":            { fontFamily: "system-ui, sans-serif", WebkitTextStroke: "3px #1e3a8a", textShadow: "4px 4px 0 #000" },
  "mortal-kombat":    { fontFamily: "Georgia, serif", textShadow: "0 0 30px #dc2626, 0 0 60px #f59e0b, 0 4px 8px #000", letterSpacing: "0.06em" },
  "pacman":           { fontFamily: "ui-monospace, monospace", textShadow: "4px 4px 0 #1d4ed8, 0 0 25px rgba(250,204,21,0.8)", letterSpacing: "0.08em" },
} as any);

Object.assign(THEME_EMOJI, {
  "gta6":             { STRIKE: ["🌴", "🦩", "🏎️", "💵"], TURKEY: ["🌴", "🔥", "🦩", "💵"], PERFECT: ["👑", "🌴", "🏎️", "💎"], _any: ["🌴", "✨"] },
  "kill-bill":        { STRIKE: ["⚔️", "🩸", "🐉", "⚡"], TURKEY: ["⚔️", "🩸", "🔥", "🐉"], PERFECT: ["⚔️", "👑", "🐉", "🏆"], _any: ["⚔️", "💛"] },
  "jdm":              { STRIKE: ["🏎️", "💨", "🔥", "🇯🇵"], TURKEY: ["🏎️", "🔥", "💨", "🏆"], PERFECT: ["🏎️", "👑", "🔥", "🏆"], _any: ["🏎️", "💨"] },
  "japan":            { STRIKE: ["🌸", "⛩️", "🎴", "✨"], TURKEY: ["🌸", "⛩️", "🔥", "🐉"], PERFECT: ["🌸", "👑", "⛩️", "🏆"], _any: ["🌸", "✨"] },
  "wot":              { STRIKE: ["🪖", "💥", "🎯", "🔥"], TURKEY: ["🪖", "💥", "🔥", "🏆"], PERFECT: ["🪖", "👑", "💥", "🏆"], _any: ["🪖", "💥"] },
  "prince-of-persia": { STRIKE: ["⏳", "🗡️", "🏜️", "✨"], TURKEY: ["⏳", "🗡️", "🔥", "👑"], PERFECT: ["⏳", "👑", "🗡️", "🏆"], _any: ["⏳", "✨"] },
  "mario":            { STRIKE: ["🍄", "⭐", "🪙", "🔥"], TURKEY: ["⭐", "🍄", "🔥", "🪙"], PERFECT: ["⭐", "👑", "🍄", "🏆"], _any: ["🪙", "🍄"] },
  "mortal-kombat":    { STRIKE: ["🐉", "🔥", "⚡", "💀"], TURKEY: ["🐉", "🔥", "💀", "🏆"], PERFECT: ["🐉", "👑", "🔥", "🏆"], _any: ["🐉", "🔥"] },
  "pacman":           { STRIKE: ["🟡", "🍒", "👻", "⭐"], TURKEY: ["🟡", "🍒", "🔥", "👻"], PERFECT: ["🟡", "👑", "🍒", "🏆"], _any: ["🟡", "👻"] },
} as any);

Object.assign(POSTGAME_CONFIGS, {
  "gta6":             { bg: "bg-[#190826]", trophy: "🌴", title: "MISSION PASSED! +RESPECT", titleClass: "text-[#00f0ff] font-black italic" },
  "kill-bill":        { bg: "bg-[#facc15]", trophy: "⚔️", title: "МЕСТЬ СВЕРШИЛАСЬ!", titleClass: "text-[#09090b] font-black uppercase" },
  "jdm":              { bg: "bg-[#090d16]", trophy: "🏎️", title: "ФИНИШ! НОВЫЙ РЕКОРД ТРАССЫ", titleClass: "text-[#f87171] font-mono uppercase" },
  "japan":            { bg: "bg-[#1e1024]", trophy: "⛩️", title: "ПОЧЁТ И УВАЖЕНИЕ", titleClass: "text-[#fbcfe8] font-serif" },
  "wot":              { bg: "bg-[#1a2216]", trophy: "🪖", title: "БОЙ ОКОНЧЕН! ПОБЕДА!", titleClass: "text-[#fb923c] font-mono uppercase" },
  "prince-of-persia": { bg: "bg-[#231206]", trophy: "⏳", title: "ПЕСКИ ВРЕМЕНИ ПОКОРЕНЫ", titleClass: "text-[#fcd34d] font-serif" },
  "mario":            { bg: "bg-[#2563eb]", trophy: "⭐", title: "COURSE CLEAR!", titleClass: "text-[#facc15] font-black uppercase" },
  "mortal-kombat":    { bg: "bg-[#090505]", trophy: "🐉", title: "FLAWLESS VICTORY!", titleClass: "text-[#f59e0b] font-serif uppercase" },
  "pacman":           { bg: "bg-black", trophy: "🟡", title: "HIGH SCORE! GAME OVER", titleClass: "text-[#facc15] font-mono uppercase" },
} as any);


export const TvPanel = ({ lane, settings }: { lane: Lane | undefined, settings: SystemSettings }) => {

  // ═══ TV: задержка переключения игрока до выставления кегль ═══
  const _rawPlayerIdx = typeof (lane as any)?.currentPlayerIndex === 'number' && !isNaN((lane as any).currentPlayerIndex) ? (lane as any).currentPlayerIndex : 0;
  const [displayedPlayerIdx, setDisplayedPlayerIdx] = React.useState<number>(_rawPlayerIdx);
  const _prevPlayerIdxRef = React.useRef<number>(_rawPlayerIdx);
  const _switchTimerRef = React.useRef<any>(null);

  React.useEffect(() => {
    const cur = _rawPlayerIdx;
    const prev = _prevPlayerIdxRef.current;
    if (cur === prev) return;
    // Переключаем игрока сразу: раньше здесь была задержка 5.5–8 с
    // «до выставления кегль», из-за неё пульт/ТВ выглядел зависшим.
    if (_switchTimerRef.current) clearTimeout(_switchTimerRef.current);
    _switchTimerRef.current = null;
    setDisplayedPlayerIdx(cur);
    _prevPlayerIdxRef.current = cur;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [_rawPlayerIdx]);

  React.useEffect(() => {
    const cur = _rawPlayerIdx;
    const prev = _prevPlayerIdxRef.current;
    if (cur === prev) return;
    const _ps2nd = (lane as any)?.pinsetter2nd ?? (lane as any)?.pinsetter_2nd ?? (lane as any)?.pinsetter2ND;
    if (_ps2nd === false) {
      if (_switchTimerRef.current) { clearTimeout(_switchTimerRef.current); _switchTimerRef.current = null; }
      setDisplayedPlayerIdx(cur);
      _prevPlayerIdxRef.current = cur;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [(lane as any)?.pinsetter2nd]);

  React.useEffect(() => () => {
    if (_switchTimerRef.current) clearTimeout(_switchTimerRef.current);
  }, []);


  // === TVTHEMES_V1 ===
  // Self-contained theme DOM enhancer. Reads .tv-theme-* class from rendered DOM.
  // Placed at top of component body so it runs on every lane/settings update.
  useEffect(() => {
    const wrappers = Array.from(document.querySelectorAll('[class*="tv-theme-"]')) as HTMLElement[];
    const activeRoot = wrappers.find((el) => {
      const cls = el.className || '';
      return /\btv-theme-[a-z0-9-]+\b/.test(cls) && el.getBoundingClientRect().width > 0;
    });
    if (!activeRoot) return;
    const themeMatch = (activeRoot.className || '').match(/\btv-theme-([a-z0-9-]+)\b/);
    const themeId = themeMatch ? themeMatch[1] : '';

    // --- Leather: SVG seams ---
    const allSeams = document.querySelectorAll('.tv-leather-seams');
    if (themeId !== 'leather') {
      allSeams.forEach((s) => s.remove());
    } else if (allSeams.length === 0) {
      const markup =
        '<svg xmlns="http://www.w3.org/2000/svg" class="tv-leather-seams" ' +
        'viewBox="0 0 100 100" preserveAspectRatio="none">' +
        '<path d="M2 6 H98 M2 94 H98 M6 2 V98 M94 2 V98"/>' +
        '<path d="M10 10 H90 M10 90 H90"/></svg>';
      const doc  = new DOMParser().parseFromString(markup, 'image/svg+xml');
      const node = document.importNode(doc.documentElement, true);
      activeRoot.appendChild(node);
    }

    // --- Circuit: scan-highlight current player's row ---
    document.querySelectorAll('.tv-circuit-current-row').forEach((el) => el.classList.remove('tv-circuit-current-row'));
    if (themeId === 'circuit') {
      const table = activeRoot.querySelector('table');
      const rows  = table ? table.querySelectorAll('tbody tr') : null;
      const idx   = (lane as any)?.currentPlayerIndex ?? (lane as any)?.current_player_index ?? 0;
      const row   = rows && (rows[idx] as HTMLElement | undefined);
      if (row) row.classList.add('tv-circuit-current-row');
    }

    // --- Mechanism: rotating gears near pin-deck ---
    const allGears = document.querySelectorAll('.tv-gears');
    if (themeId !== 'mechanism') {
      allGears.forEach((g) => g.remove());
    } else if (allGears.length === 0) {
      const pd = activeRoot.querySelector('.tv-pin-deck, [class*="pin-deck"], [class*="pindeck"]') as HTMLElement | null;
      if (pd) {
        if (getComputedStyle(pd).position === 'static') pd.style.position = 'relative';
        const g = document.createElement('div');
        g.className = 'tv-gears';
        g.innerHTML =
          '<span class="tv-gear tv-gear-a"></span>' +
          '<span class="tv-gear tv-gear-b"></span>' +
          '<span class="tv-gear tv-gear-c"></span>';
        pd.appendChild(g);
      }
    }
  }, [
    lane?.theme,
    lane?.currentPlayerIndex,
    (lane as any)?.current_player_index,
    (lane as any)?.tone,
    settings?.tvSettings?.quality,
  ]);
  // === /TVTHEMES_V1 ===

  // === TV_SPEED_V1 ===
  // Burst-animate the speed indicator on each new shot.
  useEffect(() => {
    const spd = (lane as any)?.spdCms ?? (lane as any)?.spd_cms ?? 0;
    const kmh = spd * 0.036;

    // find speed elements — class-based first, text-based fallback
    let els: HTMLElement[] = Array.from(document.querySelectorAll<HTMLElement>(
      '[class*="speed"],[class*="Speed"],[class*="kmh"],[class*="Kmh"]'
    ));
    if (els.length === 0) {
      const rx = /\d+(?:[.,]\d+)?\s*(?:km\/h|км\/ч|km\/ч|км\/h)/i;
      document.querySelectorAll<HTMLElement>('*').forEach((el) => {
        if (el.children.length === 0 && el.textContent && rx.test(el.textContent)) els.push(el);
      });
    }
    if (els.length === 0) return;

    // clear previous burst on any element
    document.querySelectorAll('.tv-speed-burst').forEach((el) => el.classList.remove('tv-speed-burst'));

    // force reflow + apply
    els.forEach((el) => {
      el.classList.remove('tv-speed-fast', 'tv-speed-mid', 'tv-speed-slow');
      void el.offsetWidth;
      el.classList.add('tv-speed-burst');
      if (kmh >= 28)      el.classList.add('tv-speed-fast');
      else if (kmh >= 18) el.classList.add('tv-speed-mid');
      else                el.classList.add('tv-speed-slow');
    });

    // cleanup burst + pin-deck ping
    const pd = document.querySelector<HTMLElement>('.tv-pin-deck,[class*="pin-deck"],[class*="pinDeck"]');
    if (pd) {
      pd.classList.remove('tv-pin-deck-ping');
      void pd.offsetWidth;
      pd.classList.add('tv-pin-deck-ping');
    }

    const t = window.setTimeout(() => {
      document.querySelectorAll('.tv-speed-burst').forEach((el) => el.classList.remove('tv-speed-burst'));
      document.querySelectorAll('.tv-pin-deck-ping').forEach((el) => el.classList.remove('tv-pin-deck-ping'));
    }, 1000);
    return () => window.clearTimeout(t);
  }, [
    (lane as any)?.spdCms,
    (lane as any)?.spd_cms,
    (lane as any)?.speedKmh,
    (lane as any)?.lastShot,
    (lane as any)?.last_shot,
  ]);
  // === /TV_SPEED_V1 ===


  // === TV_AMBIENT_V1 ===
  // Per-theme ambient layer: wallpaper + decoration + animation. CSS-only.
  useEffect(() => {
    const wrappers = Array.from(document.querySelectorAll('[class*="tv-theme-"]')) as HTMLElement[];
    const activeRoot = wrappers.find((el) => {
      const cls = el.className || '';
      return /\btv-theme-[a-z0-9-]+\b/.test(cls) && el.getBoundingClientRect().width > 0;
    });
    if (!activeRoot) return;
    const themeMatch = (activeRoot.className || '').match(/\btv-theme-([a-z0-9-]+)\b/);
    const themeId = themeMatch ? themeMatch[1] : '';
    if (!themeId) return;
    document.querySelectorAll('.tv-ambient').forEach((el) => el.remove());
    const ambient = document.createElement('div');
    ambient.className = `tv-ambient tv-ambient--${themeId}`;
    ambient.setAttribute('aria-hidden', 'true');
    ambient.innerHTML =
      '<div class="tv-ambient__layer tv-ambient__layer--a"></div>' +
      '<div class="tv-ambient__layer tv-ambient__layer--b"></div>' +
      '<div class="tv-ambient__layer tv-ambient__layer--c"></div>';
    activeRoot.insertBefore(ambient, activeRoot.firstChild);
  }, [lane?.theme, (lane as any)?.tone, settings?.tvSettings?.quality]);
  // === /TV_AMBIENT_V1 ===


  // v5.11.2: тестовый режим индикатора грабель
  const forceRakeFromUrl = (() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('force-rake') === '1' || params.get('force_rake') === '1';
    } catch { return false; }
  })();
  // v4: hard clear stuck overlays on lane change
  React.useEffect(() => {
    if (!lane || lane.status === "free" || lane.status === "finished") {
      setActiveBanner(null);
      lastBannerKeyRef.current = "";
    }
  }, [lane?.id, lane?.status]);



  // AUDIO_FIX_TV_V1: примитивные зависимости — нет лишних срабатываний
  const _laEntry = lane?.id != null
    ? (((settings as any)?.laneAudio || {})[lane.id] || ((settings as any)?.laneAudio || {})[String(lane.id)] || {})
    : {};
  const _laQ = Math.max(1, Math.min(4, Number(_laEntry.quality ?? (settings?.tvSettings as any)?.soundQuality ?? 3) || 3));
  const _laVol = typeof _laEntry.volume === "number" ? _laEntry.volume : 65;
  const _laMuted = typeof _laEntry.muted === "boolean" ? _laEntry.muted : undefined;

  React.useEffect(() => {
    if (typeof tvSounds.setQuality === "function") tvSounds.setQuality(_laQ);
    tvSounds.setVolume(Math.max(0, Math.min(1, _laVol / 100)));
    if (typeof _laMuted === "boolean") tvSounds.setEnabled(!_laMuted);
  }, [lane?.id, _laQ, _laVol, _laMuted]);


  const [audioBlocked, setAudioBlocked] = React.useState(false);

  // v4.3: авторазблокировка AudioContext + индикатор, если браузер ждёт жеста
  React.useEffect(() => {
    tvSounds.init();
    const syncAudioState = () => {
      const ctx = (tvSounds as any)?.ctx;
      if (!ctx || ctx.state !== "running") {
        setAudioBlocked(true);
      } else {
        setAudioBlocked(false);
      }
    };
    const unlock = async () => {
      try {
        await tvSounds.unlock();
        const ctx = (tvSounds as any)?.ctx;
        if (ctx && ctx.state === "suspended") {
          await ctx.resume();
        }
      } catch {}
      syncAudioState();
    };
    const events = ["pointerdown", "keydown", "touchstart", "click", "mousedown"];
    events.forEach(ev => window.addEventListener(ev, unlock, { passive: true }));
    unlock();
    const retryUnlock = setInterval(syncAudioState, 1500);
    return () => {
      clearInterval(retryUnlock);
      events.forEach(ev => window.removeEventListener(ev, unlock));
    };
  }, []);


// ==== v4: TV_MESSAGE polling (emoji/sticker/text/animation from admin) ====
const [tvMsg, setTvMsg] = React.useState<{ kind: string; content: string; style: string } | null>(null);
  const [tickerMsgs, setTickerMsgs] = React.useState<any[]>([]);
  const [orderRating, setOrderRating] = React.useState<{ data: any; ts: number; laneId: number } | null>(null);
  // WELCOME_SCREEN_V1
  const [welcomeData, setWelcomeData] = React.useState<any | null>(null);

  // WELCOME_FORCE_CLEAR_V1: жёсткий сброс welcomeData при любом non-busy
  React.useEffect(() => {
    if (!welcomeData) return;
    const _st = String(lane?.status || "");
    if (_st !== "busy" && _st !== "time_expired") {
      console.log("[WELCOME] force-clear (status=", _st, ")");
      setWelcomeData(null);
    }
  }, [lane?.status, welcomeData]);

  // WELCOME_ORDER_CHANGE_CLEAR_V1
  const _prevOrderIdRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    const _oid = String((lane as any)?.orderId || (lane as any)?.order_id || "");
    if (_prevOrderIdRef.current !== _oid) {
      _prevOrderIdRef.current = _oid;
      setWelcomeData(null);
    }
  }, [(lane as any)?.orderId, (lane as any)?.order_id]);
  // WELCOME_POLLING_FALLBACK_V1
  const welcomeShownRef = React.useRef<Set<number>>(new Set());
  const orderRatingSnapshotRef = React.useRef<{ rollsSig: string; bannerKey: string; playerIdx: number } | null>(null);
  // handleOrderRatingMsg — parse + set overlay, return true if handled
  const handleOrderRatingMsg = React.useCallback((m: any): boolean => {

    if (!m || m.kind !== "order_rating") return false;
    try {
      const _or = typeof m.content === "string" ? JSON.parse(m.content) : (m.content || {});
      const _lid = Number(_or.laneId ?? m.lane_id ?? lane?.id ?? 0);
      const _rollsSig = (lane?.players || []).map((p: any) =>
        `${p.name}:${Array.isArray(p.rolls) ? p.rolls.length : 0}`).join("|");
      orderRatingSnapshotRef.current = {
        rollsSig: _rollsSig,
        bannerKey: String(((lane as any)?.eventBanner?.triggered_at)
                       || ((lane as any)?.event_banner?.triggered_at) || ""),
        playerIdx: Number(lane?.currentPlayerIndex ?? 0),
      };
      setOrderRating({ data: _or, ts: Date.now(), laneId: _lid });

    } catch (e) {
      console.warn("[TV] order_rating parse failed:", e);
    }
    return true;
  }, [lane?.id, lane?.players, lane?.currentPlayerIndex]);


  // === ORDER_RATING_EFFECTS_V2 ===
  // Auto-close 8s always (regardless of game state)
  React.useEffect(() => {
    if (!orderRating) return;
    const t = setTimeout(() => setOrderRating(null), 8000);
    return () => clearTimeout(t);
  }, [orderRating]);

  // Shot-trigger close: while busy, close overlay on the next ball roll.
  React.useEffect(() => {
    if (!orderRating) return;
    if (Number(orderRating.laneId) !== Number(lane?.id)) return;
    const _isBusy = lane?.status === "busy" && (lane as any)?.gameOver !== true;
    if (!_isBusy) return;
    const snap = orderRatingSnapshotRef.current;
    if (!snap) return;
    const _rollsSig = (lane?.players || []).map((p: any) => `${p.name}:${Array.isArray(p.rolls) ? p.rolls.length : 0}`).join("|");
    const _bannerKey = String(((lane as any)?.eventBanner?.triggered_at) || ((lane as any)?.event_banner?.triggered_at) || "");
    const _playerIdx = Number(lane?.currentPlayerIndex ?? 0);
    if (_rollsSig !== snap.rollsSig || _bannerKey !== snap.bannerKey || _playerIdx !== snap.playerIdx) {
      setOrderRating(null);
      orderRatingSnapshotRef.current = null;
    }
  }, [
    orderRating,
    lane?.players,
    lane?.currentPlayerIndex,
    (lane as any)?.eventBanner,
    (lane as any)?.event_banner,
  ]);
  // === /ORDER_RATING_EFFECTS_V2 ===

  // === ORDER_RATING_SNAPSHOT_CLEANUP ===
  // Whenever overlay closes (any path), drop snapshot so next reopen is fresh
  React.useEffect(() => {
    if (!orderRating) {
      orderRatingSnapshotRef.current = null;
    }
  }, [orderRating]);
  // === /ORDER_RATING_SNAPSHOT_CLEANUP ===

  const tvSeenRef = React.useRef<Set<string>>(new Set());
  const showTvMsg = React.useCallback((m: any) => {
    if (m.kind === "order_rating") return; // [HARD GUARD] do not leak order_rating into tvMsg
    if (!m || !m.content) return;
    const id = String(m.id || `${m.ts}-${m.kind}-${m.content}`);
    if (tvSeenRef.current.has(id)) return;
    const age = Date.now() / 1000 - Number(m.ts || 0);
    if (age > 20) return;                       // stale — не показываем после реконнекта
    if (tvSeenRef.current.size > 300) tvSeenRef.current.clear();
    tvSeenRef.current.add(id);
    setTvMsg({ kind: m.kind, content: m.content, style: m.style });
    if (tvTimerRef.current) clearTimeout(tvTimerRef.current);
    tvTimerRef.current = setTimeout(() => setTvMsg(null),
      Math.max(500, Math.min(30000, Number(m.duration_ms) || 3000)));
  }, []);

  // TV_MESSAGE: обрабатывается в self-contained WS в FOUL-блоке выше
const tvLastTs = React.useRef<number>(Date.now() / 1000);
const tvTimerRef = React.useRef<any>(null);

  // Poll for ticker messages to hide the bar when empty
  React.useEffect(() => {
    const fetchTicker = async () => {
      try {
        const r = await fetch("/api/messages");
        if (r.ok) {
          const j = await r.json();
          const valid = (j.messages || []).filter((m: any) => {
            if (m.lanes === "all" || m.lanes === undefined) return true;
            if (Array.isArray(m.lanes)) return m.lanes.includes(String(lane?.id)) || m.lanes.includes(Number(lane?.id));
            return false;
          });
          setTickerMsgs(valid);
        }
      } catch {}
    };
    fetchTicker();
    const t = setInterval(fetchTicker, 3000);
    return () => clearInterval(t);
  }, [lane?.id]);
React.useEffect(() => {
  if (!lane?.id) return;
  const poll = async () => {
    try {
      const r = await fetch(`/api/system/tv/messages?lane=${lane.id}&since=${tvLastTs.current}`);
      if (!r.ok) return;
      const j = await r.json();
      for (const m of j.messages || []) {
        tvLastTs.current = Math.max(tvLastTs.current, m.ts);
        if (m.kind === "test_sound") {
          const sid = String(m.id || `${m.ts}-test_sound`);
          if (!tvSeenRef.current.has(sid) && (Date.now() / 1000 - Number(m.ts || 0)) < 15) {
            tvSeenRef.current.add(sid);
            try {
              const cfg = typeof m.content === "string" ? JSON.parse(m.content) : (m.content || {});
              tvSounds.unlock().then(() => {
                tvSounds.setEnabled(true);
                if (typeof cfg.volume === "number") tvSounds.setVolume(Math.max(0, Math.min(1, cfg.volume / 100)));
                if (typeof cfg.quality === "number" && typeof tvSounds.setQuality === "function") tvSounds.setQuality(cfg.quality);
                tvSounds.welcome(String(cfg.theme || activeThemeId || "modern-dark"));
              }).catch(() => {});
            } catch {}
          }
          continue;
        }
        if (m.kind === "order_rating") {
          if (handleOrderRatingMsg(m)) continue;
          continue; // just in case
        }
        const before = tvSeenRef.current.has(String(m.id || `${m.ts}-${m.kind}-${m.content}`));
        showTvMsg(m);
        if (!before) { try { tvSounds.tvMessage(m.style || "default"); } catch {} }
      }
    } catch {}
  };
  poll();
  const t = setInterval(poll, 800);
  return () => { clearInterval(t); if (tvTimerRef.current) clearTimeout(tvTimerRef.current); };
}, [lane?.id]);
// ==== end TV_MESSAGE polling ====

  // v5: reset tvMsg state on lane change (prevents stuck emoji messages)
  React.useEffect(() => {
    setTvMsg(null);
    if (tvTimerRef.current) { clearTimeout(tvTimerRef.current); tvTimerRef.current = null; }
    try { tvSeenRef.current.clear(); } catch {}
    tvLastTs.current = Date.now() / 1000;
  }, [lane?.id]);

  const { tvSettings } = settings;
  // BoWSys: stable theme — protect against transient lane.theme=undefined from partial updates
  const _rawThemeId = (lane as any)?.theme || tvSettings.themeId || "modern-dark";
  const themeRef = React.useRef<string>(_rawThemeId);
  const [activeThemeId, setActiveThemeId] = React.useState<string>(_rawThemeId);
  React.useEffect(() => {
    if (_rawThemeId === activeThemeId) return;
    // Debounce: if theme bounces < 150ms, ignore (prevents phantom flashes)
    const t = setTimeout(() => {
      themeRef.current = _rawThemeId;
      setActiveThemeId(_rawThemeId);
      try { console.log("[TvPanel] theme changed:", _rawThemeId); } catch {}
    }, 150);
    return () => clearTimeout(t);
  }, [_rawThemeId, activeThemeId]);
  const theme = THEMES[activeThemeId] || THEMES["modern-dark"];
  const pgCfg = POSTGAME_CONFIGS[activeThemeId] || POSTGAME_CONFIGS["modern-dark"];
  const tvQuality = Math.max(1, Math.min(5, Number((tvSettings as any)?.quality ?? 3)));
  const tvResolution = String((tvSettings as any)?.resolution || "1920x1080");
  const foulPending = (lane as any)?.foulPending as { deadline?: number; windowSec?: number; token?: string } | undefined;
  const [foulLeft, setFoulLeft] = React.useState(0);
  React.useEffect(() => {
    if (!foulPending?.deadline) { setFoulLeft(0); return; }
    const tick = () => setFoulLeft(Math.max(0, Math.ceil(foulPending.deadline! - Date.now() / 1000)));
    tick();
    const t = setInterval(tick, 200);
    return () => clearInterval(t);
  }, [foulPending?.token, foulPending?.deadline]);

  

  // WELCOME_POLLING_FALLBACK_V1: polling fallback для welcome
  // Polling /api/lanes/{id} (существующий endpoint) каждые 1.5с
  React.useEffect(() => {
    if (!lane?.id) return;
    const _enabled = (settings as any)?.tvSettings?.welcomeScreenEnabled !== false;
    if (!_enabled) return;
    const _lid = Number(lane.id);
    let cancelled = false;
    const fetchWelcome = async () => {try {
        const r = await fetch(`/api/lanes/${_lid}?_t=${Date.now()}`, { cache: "no-store" });
        const j = await r.json();
        const l = j?.lane;
        // Тихо проверяем — лог только при смене статуса
        if ((window as any).__lastWelcomeStatus !== l?.status) {
          (window as any).__lastWelcomeStatus = l?.status;
          console.log("[WELCOME-POLL] status →", l?.status);
        }
        // WELCOME_STATUS_CHECK_V1: показываем только в активной игре
        if (l?.status !== "busy" && l?.status !== "time_expired") return;
        const evt = l?.welcomeEvent || l?.welcome_event;
        if (!evt || !evt.data) return;
        const _ts = Number(evt.ts || 0);
        const _age = Date.now() / 1000 - _ts;
        if (!_ts || _age > 60 || welcomeShownRef.current.has(_ts)) return;
        if (!cancelled) {
          welcomeShownRef.current.add(_ts);
          console.log("[TV] NEW_GAME_START — polling path (ts=", _ts, "age=", Math.round(_age), "s)");
          setWelcomeData(evt.data);
        }
      } catch {}
    };
    fetchWelcome();
    const iv = setInterval(fetchWelcome, 1500);
    return () => { cancelled = true; clearInterval(iv); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lane?.id, lane?.startedAt, lane?.status, (settings as any)?.tvSettings?.welcomeScreenEnabled]);

  // BoWSys self-contained WS: FOUL + TV_MESSAGE (не зависит от window.__bowsys_ws)
  React.useEffect(() => {
    if (!lane?.id) return;
    let ws: WebSocket | null = null;
    let cancelled = false;
    let retry = 1000;
    const open = () => {
      if (cancelled) return;
      const proto = location.protocol === "https:" ? "wss:" : "ws:";
      try {
        ws = new WebSocket(`${proto}//${location.host}/ws`);
      } catch {
        setTimeout(open, retry); retry = Math.min(retry * 2, 30000); return;
      }
      ws.onopen = () => {
        retry = 1000;
        try { ws!.send(JSON.stringify({ type: "subscribe", lane_id: lane.id, role: "display" })); } catch {}
      };
      ws.onmessage = (ev) => {
        try {
          const d = JSON.parse(ev.data);
          // FOUL events (for this lane)
          if (d?.data && Number(d.data.lane_id) === Number(lane.id)) {
            if (d.type === "FOUL_WARNING") {
              const deadline = Number(d.data.deadline) || (Date.now() / 1000 + Number(d.data.window_sec || 5));
              setFoulLeft(Math.max(0, Math.ceil(deadline - Date.now() / 1000)));
            } else if (d.type === "FOUL_COUNTDOWN") {
              setFoulLeft(Math.max(0, Math.ceil(Number(d.data.remaining_sec) || 0)));
            }
          }
          // TV_MESSAGE (any lane or this lane)
          // Логируем только значимые события, не SERVER_LOG/STATS_UPDATE/REGISTRY_UPDATE
          if (!["SERVER_LOG", "STATS_UPDATE", "REGISTRY_UPDATE", "LANE_WAKE"].includes(String(d?.type))) {
            console.log("[TV] WS:", d.type, d?.data?.kind || "");
          }
          // WELCOME_SCREEN_V1: WS handler (fast path)
          // AD_TEST_V1
          if (d?.type === "TV_MESSAGE" && d?.data?.kind === "ad_test") {
            try {
              const content = typeof d.data.content === "string" ? JSON.parse(d.data.content) : d.data.content;
              if (content?.raw_url) {
                const dur = Math.max(3000, Number(d.data.duration_ms || 10000));
                window.dispatchEvent(new CustomEvent("bowsys:forceAd", {
                  detail: {
                    rawUrl: `${content.raw_url}?t=${Date.now()}`,
                    name: content.name || content.ad_id,
                    durationMs: dur,
                  },
                }));
                console.log("[TV] AD_TEST dispatched →", content.name || content.ad_id);
              }
            } catch (e) { console.warn("[TV] AD_TEST parse error", e); }
          }

          if (d?.type === "NEW_GAME_START" && d?.data) {
            const _dLane = d.data.lane_id;
            const _tLane = lane?.id;
            const _enabled = (settings as any)?.tvSettings?.welcomeScreenEnabled !== false;
            const _match = (_dLane == null) || (_tLane == null) || (Number(_dLane) === Number(_tLane));
            if (_enabled && _match) {
              console.log("[TV] NEW_GAME_START — WS path");
              setWelcomeData(d.data);
              return;
            }
          }

          if (d?.type === "TV_MESSAGE" && d?.data) {

            const m = d.data;
            if (m.lane_id == null || Number(m.lane_id) === Number(lane.id)) {
              if (tvLastTs.current < Number(m.ts || 0)) tvLastTs.current = Number(m.ts || 0);
              if (m.kind === "order_rating") {
                if (handleOrderRatingMsg(m)) return;
                return; // just in case
              }
              showTvMsg(m);
            }
          }
        } catch {}
      };
      ws.onclose = () => {
        ws = null;
        if (cancelled) return;
        setTimeout(open, retry); retry = Math.min(retry * 2, 30000);
      };
      ws.onerror = () => { try { ws?.close(); } catch {} };
    };
    open();
    return () => {
      cancelled = true;
      try { ws?.close(); } catch {}
    };
  }, [lane?.id]);

  const densityClass = tvResolution.startsWith("1280") ? "tv-res-hd"
    : tvResolution.startsWith("2560") ? "tv-res-2k"
    : tvResolution.startsWith("3840") ? "tv-res-4k" : "";
  const [activeBanner, setActiveBanner] = useState<{ type: string; key: string; tone?: string } | null>(null);
  const [cornerPopup, setCornerPopup] = useState<{ id: number; text: string; emoji: string } | null>(null);
  const cornerTimerRef = useRef<any>(null);

  const shown67Ref = useRef<Set<string>>(new Set());
  const prevOrderIdRef = useRef<string>("");

  React.useEffect(() => {
    const oid = (lane as any)?.order_id || (lane as any)?.orderId || "";
    if (oid !== prevOrderIdRef.current) {
      prevOrderIdRef.current = oid;
      shown67Ref.current.clear();
    }
  }, [(lane as any)?.order_id, (lane as any)?.orderId]);

  React.useEffect(() => {
    if (!lane?.players) return;
    if (lane.status === "free" || lane.status === "finished") {
      shown67Ref.current.clear();
      return;
    }
    for (const p of lane.players) {
      if (!p.frames) continue;
      for (let i = 0; i < p.frames.length; i++) {
        const f = p.frames[i];
        if ((f as any)?.completed && (f as any)?.cumulative_score === 67) {
          const key = `${p.name}-${i}`;
          if (!shown67Ref.current.has(key)) {
            shown67Ref.current.add(key);
            setCornerPopup({ text: "SIX SEVEN", emoji: "6️⃣7️⃣", id: Date.now() });
            if (cornerTimerRef.current) clearTimeout(cornerTimerRef.current);
            cornerTimerRef.current = setTimeout(() => setCornerPopup(null), 3000);
            return;
          }
        }
      }
    }
  }, [lane?.players, lane?.status]);

  React.useEffect(() => {
    if (!activeBanner) return;
    if (Math.random() > 0.40) return; // 40% шанс выпадения мема
    
    const safeTone = activeBanner.tone === "adult" ? "adult" : activeBanner.tone === "kids" ? "kids" : "standard";
    const pool = CORNER_MEMES[safeTone]?.[activeBanner.type] || CORNER_MEMES.standard[activeBanner.type];
    
    if (pool && pool.length > 0) {
      const meme = pool[Math.floor(Math.random() * pool.length)];
      setCornerPopup({ ...meme, id: Date.now() });
      
      if (cornerTimerRef.current) clearTimeout(cornerTimerRef.current);
      cornerTimerRef.current = setTimeout(() => setCornerPopup(null), 2500);
    }
  }, [activeBanner?.key]);

  // v14: таймер показываем только на порогах 45/30/15/5 мин (8 сек), и постоянно < 3 мин
  const [timerVisible, setTimerVisible] = useState(false);
  const prevTimeRef = React.useRef<number | null>(null);
  const timerHideRef = React.useRef<any>(null);
  // v6.0.14: post-game overlay (после "finished") — 40 сек
  const [postGameVisible, setPostGameVisible] = useState(false);
  const [postGameSecondsLeft, setPostGameSecondsLeft] = useState(90);
  const lastStatusRef = React.useRef<string>("");
  const lastBannerKeyRef = React.useRef<string>("");
  const bannerTimerRef = React.useRef<any>(null);
  const prevScoreRef = React.useRef<number>(0);
  const [scoreBump, setScoreBump] = useState(false);

  // [AUDIT] Removed unused currentTime timer (perf)

  // v6.0.14: post-game overlay — показать при переходе в "finished",
  // скрыть при продлении/новой игре или через 40 сек.
  useEffect(() => {
    const status = lane?.status || "";
    const isGameOver = status === "finished" || lane?.gameOver === true;
    // Trigger once on transition into game-over state
    if (isGameOver && lastStatusRef.current !== "gameover") {
      setPostGameVisible(true);
      setPostGameSecondsLeft(Math.max(15, Number((settings?.tvSettings as any)?.postGameDurationSec ?? 90)));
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





  // v14: показ таймера на порогах 45/30/15/5 мин
  React.useEffect(() => {
    const cur = Math.max(0, Math.floor(Number(lane?.timeLeft) || 0));
    const prev = prevTimeRef.current;
    prevTimeRef.current = cur;
    if (cur <= 3) {
      setTimerVisible(true);
      if (timerHideRef.current) clearTimeout(timerHideRef.current);
      return;
    }
    const thresholds = [45, 30, 15, 5];
    const crossed = thresholds.some(t => (prev === null ? cur === t : prev > t && cur <= t));
    if (crossed) {
      setTimerVisible(true);
      if (timerHideRef.current) clearTimeout(timerHideRef.current);
      timerHideRef.current = setTimeout(() => { setTimerVisible(false); timerHideRef.current = null; }, 8000);
      return;
    }
    // вне порогов и вне последних 3 минут — таймер скрыт
    if (!timerHideRef.current) setTimerVisible(false);
  }, [lane?.timeLeft]);

  // Event banner trigger — зависит ТОЛЬКО от ключа баннера, чтобы обновления lane
  // не сбрасывали таймер скрытия (это и было причиной «залипания»).
  const ebRaw = (lane as any)?.eventBanner || (lane as any)?.event_banner;
  const bannerKey = ebRaw && ebRaw.triggered_at ? `${ebRaw.type}-${ebRaw.triggered_at}` : "";
  useEffect(() => {
    if (!bannerKey) return;
    if (bannerKey === lastBannerKeyRef.current) return;
    const eb = ebRaw;
    lastBannerKeyRef.current = bannerKey;
    const age = Date.now() / 1000 - Number(eb.triggered_at || 0);
    if (age > 8) return;   // старый баннер из состояния — не реанимируем
    {
      {
        setActiveBanner({ type: eb.type, key: bannerKey, tone: eb?.payload?.tone || (lane as any)?.tone || "standard" });
        // ?hold=1 — диагностический режим: не скрывать баннер (удобно проверять эффекты)
        const hold = (() => { try { return new URLSearchParams(window.location.search).has("hold"); } catch { return false; } })();
        if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
        bannerTimerRef.current = setTimeout(() => { setActiveBanner(null); }, hold ? 60000 : 3000);
      }
    }
  }, [bannerKey]);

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

  const tvMode: string = (lane as any)?.tvMode || (
    lane?.status === "time_expired" ? "expired"
      : lane?.status === "busy" || lane?.status === "paused"
        ? ((Number(lane?.timeLeft) || 0) <= 0 ? "expired" : (Number(lane?.timeLeft) || 0) <= 5 ? "warning" : "play")
        : "idle"
  );
  const prevTvModeRef = React.useRef<string>(tvMode);
  const [tvFlash, setTvFlash] = React.useState<null | { text: string; kind: "extended" | "wake" }>(null);
  React.useEffect(() => {
    const prev = prevTvModeRef.current;
    prevTvModeRef.current = tvMode;
    if (prev === tvMode) return;
    if (prev === "expired" && (tvMode === "play" || tvMode === "warning")) {
      setTvFlash({ text: "▶ ПРОДЛЕНО", kind: "extended" });
    } else if (prev === "sleep" && tvMode !== "sleep") {
      setTvFlash({ text: "▶ ДОБРО ПОЖАЛОВАТЬ", kind: "wake" });
    } else {
      return;
    }
    const t = setTimeout(() => setTvFlash(null), 2200);
    return () => clearTimeout(t);
  }, [tvMode]);

  if (!lane || lane.status === "free") {
    return (
      <>
        {tvMode === "sleep" ? <SleepShow clubName={settings.clubName} laneId={lane?.id}  clubLogo={settings.clubLogo}/> : <StandbyShow laneId={lane?.id} clubName={settings.clubName} tone={(lane as any)?.tone || "standard"} activeThemeId={activeThemeId} clubLogo={settings.clubLogo} quality={tvQuality} standbyMode={(tvSettings as any)?.standbyMode || "all"} slideSec={Number((tvSettings as any)?.standbySlideSec ?? 9)} burnInProtection={(tvSettings as any)?.oledBurnInProtection !== false} />}
      <AdPlayer lane={lane} settings={settings} activeThemeId={activeThemeId} tvMode={tvMode} />
        {/* WELCOME_SCREEN_V1 */}
      {welcomeData && lane?.status === "busy" && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && (
        <NewGameWelcomeOverlay
          data={welcomeData}
          themeId={activeThemeId}
          durationSec={Number((settings as any)?.tvSettings?.welcomeScreenDurationSec ?? 12)}
          onClose={() => setWelcomeData(null)}
        />
      )}
      {orderRating && <OrderRatingOverlay data={orderRating.data} themeId={activeThemeId} onClose={() => { setOrderRating(null); orderRatingSnapshotRef.current = null; }} />}
      </>
    );
  }

  const rawTimeLeft = typeof lane.timeLeft === 'number' && !isNaN(lane.timeLeft) ? lane.timeLeft : 0;
  // v6.0.9: timeLeft is MINUTES (from Python time_left_min). Do NOT divide by 60.
  const isCritical = lane.status === "busy" && rawTimeLeft <= 3;
  const isPaused = lane.status === "paused";
  const isSettlement = lane.status === "settlement";
  const isFinished = lane.status === "finished" || (lane as any).gameOver === true;
  const isTimeExpired = lane.status === "time_expired";
  const isExpiredNow = isFinished || isTimeExpired;

  const players = Array.isArray(lane.players) ? lane.players : [];

  const expiredRows = tvRankingRows(players);
  const sortedPlayers = [...players].sort((a, b) => {
    const scoreA = calcPlayerScore(a);
    const scoreB = calcPlayerScore(b);
    return scoreB - scoreA;
  });
  const leaderName = sortedPlayers[0]?.name;
  const currentPlayerIdx = displayedPlayerIdx;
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
  const speedScale = Number((settings as any)?.gameSettings?.ballSpeedScale ?? 1) || 1;
  const speedKmh = ((typeof (lane as any).speedKmh === 'number' && !isNaN((lane as any).speedKmh))
    ? Number((lane as any).speedKmh)
    : ((rawSpdCms * 3.6) / 100)) * speedScale;
  const speedDisplay = isNaN(speedKmh) ? "24.5" : speedKmh.toFixed(1);
  const speedBarWidth = isNaN(rawSpdCms) ? 50 : Math.min(100, Math.max(10, (rawSpdCms / 1200) * 100));

  const tvScale = typeof tvSettings?.scale === 'number' && !isNaN(tvSettings.scale) ? tvSettings.scale : 100;

  return (
    <div 
      key={`tv-${activeThemeId}`}
      className={cn("tv-root h-full flex flex-col overflow-hidden selection:bg-blue-500/30 relative", `tv-mode-${tvMode}`, theme.bg, theme.textPrimary, theme.fontFamily, densityClass, `tv-theme-${activeThemeId}`, `tv-q${(settings?.tvSettings?.quality ?? 3)}`,
        activeBanner && !postGameVisible && isShatterType(activeBanner.type) && "tv-screen-shake")}
      style={{
        transform: `scale(${tvScale / 100})`,
        transformOrigin: 'top center',
        "--tv-score-font-scale": String(settings?.tvSettings?.scoreFontScale ?? 100),
      } as React.CSSProperties}
     data-quality={settings?.tvSettings?.quality ?? 3}
     data-players={players.length}>
      {tvQuality >= 3 && <div className={cn("tv-theme-fx", `tv-theme-fx--${activeThemeId}`)} />}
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
              <div className="bg-amber-500 text-white rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-amber-500/20"
                   style={{ width: "clamp(64px, 9vw, 128px)", height: "clamp(64px, 9vw, 128px)" }}>
                <IconPause className="animate-pulse" style={{ width: "55%", height: "55%" }} />
              </div>
              <h2 className="font-black uppercase italic tracking-tighter"
                  style={{ fontSize: "clamp(20px, min(5.4vw, 8vh), 60px)" }}>ИГРА ПРИОСТАНОВЛЕНА</h2>
              <p className={cn("font-bold uppercase tracking-widest", theme.textSecondary)}
                 style={{ fontSize: "clamp(10px, min(1.8vw, 2.6vh), 24px)" }}>Ожидайте возобновления</p>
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
              <div className="bg-emerald-600 text-white rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/20"
                   style={{ width: "clamp(64px, 9vw, 128px)", height: "clamp(64px, 9vw, 128px)" }}>
                <IconReceipt style={{ width: "55%", height: "55%" }} />
              </div>
              <div className="space-y-2 px-4">
                <h2 className="font-black uppercase italic tracking-tighter"
                    style={{ fontSize: "clamp(20px, min(5.2vw, 8vh), 60px)" }}>ИГРА ЗАВЕРШЕНА</h2>
                <p className={cn("font-bold uppercase tracking-widest", theme.textSecondary)}
                   style={{ fontSize: "clamp(10px, min(1.7vw, 2.4vh), 22px)" }}>Пожалуйста, пройдите на ресепшн для расчета</p>
              </div>
              <div className="bg-white/5 border border-white/10 p-8 rounded-3xl inline-block">
                <p className={cn("text-xs font-black uppercase tracking-widest mb-4", theme.textSecondary)}>Финальный счет</p>
                <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
                  {sortedPlayers.slice(0, 3).map((p, i) => (
                    <div key={i} className="text-center min-w-0">
                      <p className="font-black text-white" style={{ fontSize: "clamp(20px, 3vw, 40px)" }}>{calcPlayerScore(p)}</p>
                      <p className={cn("font-black uppercase tracking-widest truncate", theme.textSecondary)}
                         style={{ fontSize: "clamp(8px, .8vw, 12px)", maxWidth: "22vw" }}>{p.name}</p>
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
        <div className={`absolute inset-0 z-[100] tv-postgame flex flex-col items-center justify-center px-4 py-6 overflow-y-auto ${pgCfg?.bg || ""}`}>
          <div className="tv-postgame-halo" />
          <div className="flex flex-col items-center text-center relative z-10">
            <div className="tv-postgame-trophy">{pgCfg?.trophy ? <span className="text-7xl leading-none">{pgCfg.trophy}</span> : <IconTrophy className="w-1/2 h-1/2" />}</div>
            <h2 className={`${pgCfg?.titleClass || "text-white"} font-black uppercase italic tracking-tighter`} style={{ fontSize: "clamp(24px, 3.8vw, 58px)" }}>
              {(lane as any)?.mode === "game" && (lane as any)?.gameCountLeft === 0
                ? "ТУРНИР ЗАВЕРШЁН"
                : (lane as any)?.mode === "game" && (lane as any)?.gameCountLeft > 0
                  ? `ПАРТИЯ ${(lane as any).gameCountPlayed}/${(lane as any).gameCountPlayed + (lane as any).gameCountLeft}`
                  : (pgCfg?.title || "Партия завершена")}
            </h2>
            <p className="uppercase tracking-[0.35em] text-amber-300/90 font-bold" style={{ fontSize: "clamp(9px, 0.8vw, 13px)" }}>
              Дорожка {(lane as any)?.id}
            </p>
          </div>

          <div className="grid gap-3 w-full mt-5 relative z-10"
               style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", maxWidth: "min(96vw, 1500px)" }}>
            <div className="tv-result-card tv-result-card--gold">
              <h3>Итоги партии</h3>
              <table className="w-full">
                <tbody>
                  {((lane as any)?.gameResults || []).map((r: any) => (
                    <tr key={r.slot} className={r.place === 1 ? "text-amber-300" : "text-white"}>
                      <td className="py-1.5 w-9 text-center">
                        <span className={cn("tv-rank", r.place === 1 && "tv-rank--1", r.place === 2 && "tv-rank--2", r.place === 3 && "tv-rank--3")}>{r.place}</span>
                      </td>
                      <td className="py-1.5 text-lg font-black uppercase italic truncate">{r.name}</td>
                      <td className="py-1.5 text-xl font-black text-right tabular-nums">{r.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="tv-result-card tv-result-card--sky">
              <h3>Турнир · текущий заказ</h3>
              {Array.isArray((lane as any)?.tournamentRanking) && (lane as any).tournamentRanking.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-400 text-[10px] uppercase">
                      <th className="text-left py-1 w-7">#</th>
                      <th className="text-left py-1">Игрок</th>
                      <th className="text-right py-1 w-9">Игр</th>
                      <th className="text-right py-1 w-9">Поб</th>
                      <th className="text-right py-1 w-12">Всего</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(lane as any).tournamentRanking.slice(0, 5).map((t: any) => (
                      <tr key={t.name} className="border-t border-white/10">
                        <td className="py-1"><span className="tv-rank tv-rank--sm">{t.rank}</span></td>
                        <td className="py-1 font-black uppercase italic truncate">{t.name}</td>
                        <td className="py-1 text-right tabular-nums">{t.games}</td>
                        <td className="py-1 text-right tabular-nums text-amber-400 font-black">{t.wins}</td>
                        <td className="py-1 text-right tabular-nums font-black">{t.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : <p className="text-slate-500 text-sm">Пока нет данных</p>}
            </div>

            <div className="tv-result-card tv-result-card--rose">
              <h3>Рекорды клуба</h3>
              {Array.isArray((lane as any)?.clubRecords?.best) && (lane as any).clubRecords.best.length > 0 ? (
                <table className="w-full text-sm">
                  <tbody>
                    {(lane as any).clubRecords.best.slice(0, 5).map((b: any, i: number) => (
                      <tr key={i} className="border-t border-white/10">
                        <td className="py-1 w-7"><span className="tv-rank tv-rank--sm">{i + 1}</span></td>
                        <td className="py-1 font-black uppercase italic truncate">{b.name}</td>
                        <td className="py-1 text-right tabular-nums font-black text-rose-300">{b.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : <p className="text-slate-500 text-sm">Первый рекорд — сегодня</p>}
            </div>
          </div>

          {/* POSTGAME_INVITE_PLAYER_V2 */}
          {(() => {
            const firstPlayerRaw = ((lane as any)?.players || [])[0];
            const firstPlayerName = (typeof firstPlayerRaw === "string"
              ? firstPlayerRaw
              : firstPlayerRaw?.name) || "Игрок 1";
            const isTournamentFinished = (lane as any)?.mode === "game" && Number((lane as any)?.gameCountLeft) === 0;
            const isTournamentNext = (lane as any)?.mode === "game" && Number((lane as any)?.gameCountLeft) > 0;
            const nextSetText = isTournamentNext
              ? `${firstPlayerName}, катите шар — начнётся партия ${(lane as any).gameCountPlayed + 1}/${(lane as any).gameCountPlayed + (lane as any).gameCountLeft}!`
              : `${firstPlayerName}, катите шар — начнётся новая игра!`;

            return (
              <div className="mt-6 text-center relative z-10 w-full max-w-5xl mx-auto px-4">
                {isTournamentFinished ? (
                  <div className="inline-block px-8 py-4 rounded-2xl bg-amber-500/20 border-2 border-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.45)]">
                    <p className="font-black uppercase italic text-amber-300 tracking-wide"
                       style={{ fontSize: "clamp(24px, 3vw, 48px)" }}>
                      🏆 Турнир завершён! Спасибо за игру
                    </p>
                  </div>
                ) : (
                  <div className="inline-flex flex-col items-center gap-2 px-8 py-5 rounded-3xl bg-gradient-to-r from-amber-500/25 via-orange-500/30 to-amber-500/25 border-4 border-amber-400 shadow-[0_0_55px_rgba(251,191,36,0.65)] animate-pulse">
                    <p className="font-black uppercase italic text-amber-300 tracking-tight leading-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]"
                       style={{ fontSize: "clamp(24px, 3.1vw, 50px)" }}>
                      🎳 {nextSetText}
                    </p>
                    <p className="font-extrabold uppercase tracking-[0.25em] text-white/95"
                       style={{ fontSize: "clamp(13px, 1.3vw, 22px)" }}>
                      Первый бросок выполняет: <span className="text-amber-300 underline decoration-2 underline-offset-4">{firstPlayerName}</span>
                    </p>
                  </div>
                )}
                {postGameSecondsLeft > 0 && (
                  <p className="mt-2 text-xs font-bold uppercase tracking-widest text-slate-400">
                    Скрытие через {postGameSecondsLeft} сек
                  </p>
                )}
              </div>
            );
          })()}
        </div>
      )}

            {activeBanner && !postGameVisible && tvMode !== "expired" && tvMode !== "sleep" && isShatterType(activeBanner.type) && tvQuality >= 2 && <Shatter />}
      {activeBanner && !postGameVisible && tvMode !== "expired" && tvMode !== "sleep" && <EventBanner type={activeBanner.type} laneKey={activeBanner.key} tone={activeBanner.tone || (lane as any)?.tone || "standard"} quality={tvQuality} themeId={activeThemeId} />}

      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] pointer-events-none" style={{ backgroundColor: theme.glowColor }} />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] pointer-events-none" style={{ backgroundColor: theme.glowColor }} />

      {/* Header */}
      <header
        className={cn("relative z-10 flex items-center justify-between px-6 py-2 border-b border-white/5 backdrop-blur-xl", theme.headerBg)}
        style={{
          filter: (lane.status === "finished")
            ? "grayscale(1) brightness(0.6)"
            : "none",
          transition: "filter 0.5s ease-out",
        }}
      >


        <div className="flex items-center gap-8">
          <div className={cn("p-2.5 -skew-x-12", theme.accent, theme.accentGlow)}>
            <div className="skew-x-12 text-white">
              <IconBowling className="w-6 h-6" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tighter italic"><ClubLogo settings={settings} />{settings.clubName}</h1>
            <p className={cn("font-bold uppercase tracking-[0.2em] text-xs", theme.textSecondary)}>Дорожка {lane.id} • {lane.tariff?.name || "Стандарт"}{(lane as any)?.mode === "game" && ((lane as any)?.gameCountPlayed + (lane as any)?.gameCountLeft) > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded bg-amber-500/30 text-amber-200 text-[10px] font-black uppercase tracking-widest" title="Турнир">🏆 {(lane as any).gameCountPlayed}/{(lane as any).gameCountPlayed + (lane as any).gameCountLeft}</span>
              )}</p>
          </div>
        </div>

        {/* Верхний футер: предупреждение о граблях или таймер */}
        {(lane as any)?.rakeBusy && lane.status === "busy" ? (
          <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 z-30 tv-rake-chip">
            <span className="text-lg">🚫</span>
            <span className="tv-rake-chip-text">НЕ БРОСАЙ ШАР · ГРАБЛИ РАБОТАЮТ</span>
          </div>
        ) : (
        <div className={cn(
          "absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 transition-all duration-300",
          timerVisible ? "opacity-100 scale-100" : "opacity-0 scale-90 pointer-events-none"
        )}>
          <div className={cn(
            "px-5 py-1.5 rounded-full border-2 flex flex-col items-center justify-center min-w-[132px] transition-colors duration-500",
            isCritical ? "bg-rose-600 border-rose-300 tv-timer-critical animate-pulse" : theme.timerBg,
            isCritical ? "shadow-[0_0_46px_rgba(225,29,72,0.75)]" : theme.accentGlow,
            theme.timerBorder
          )}>
            <span className="text-[8px] font-black uppercase tracking-widest leading-none mb-0.5 opacity-80">
              {isCritical ? "Скоро конец" : "Осталось"}
            </span>
            <span className={cn("text-[26px] font-black tabular-nums tracking-tighter leading-none", theme.timerText)}>
              {timerStr}
            </span>
          </div>
        </div>

        )}

        {/* Ожидание подтверждения фола */}
        {foulPending && (
          <div className="tv-foul-pending-wrap">
            <div className="tv-foul-pending">
              <span className="tv-foul-pending-title">ЗАСТУП?</span>
              <span className="tv-foul-pending-timer">{foulLeft > 0 ? `${foulLeft} с` : "…"}</span>
              <span className="tv-foul-pending-sub">ждём бросок — иначе фол не засчитается</span>
            </div>
          </div>
        )}

        <div className="flex items-center gap-4">
          {(lane as any)?.tone === "adult" && (
            <div className="tv-adult-badge" title="Взрослый режим: нецензурная лексика">
              <span className="tv-adult-18">18+</span>
              <span className="tv-adult-text">НЕЦЕНЗУРНАЯ ЛЕКСИКА</span>
            </div>
          )}
          <button
            onClick={async (e) => {
              e.stopPropagation();
              await tvSounds.unlock();
              const ctx = (tvSounds as any)?.ctx;
              if (ctx && ctx.state === "suspended") {
                try { await ctx.resume(); } catch {}
              }
              if (audioBlocked) {
                setAudioBlocked(false);
                tvSounds.setEnabled(true);
                tvSounds.welcome(activeThemeId || "modern-dark");
                return;
              }
              tvSounds.setEnabled(!tvSounds.isEnabled);
              (e.currentTarget as HTMLElement).textContent = tvSounds.isEnabled ? "🔊" : "🔇";
            }}
            className={cn(
              "transition-all flex items-center gap-1.5 rounded-full",
              audioBlocked
                ? "px-3 py-1 bg-amber-500/90 text-slate-950 text-xs font-black uppercase tracking-wider animate-pulse shadow-lg"
                : "text-lg opacity-40 hover:opacity-100"
            )}
            title={audioBlocked ? "Браузер заблокировал звук — нажмите для включения" : (tvSounds.isEnabled ? "Выключить звук" : "Включить звук")}
          >
            {audioBlocked ? "🔇 Включить звук" : (tvSounds.isEnabled ? "🔊" : "🔇")}
          </button>
          <div className="text-right">
            <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", theme.textSecondary)}>Текущий счет</p>
            <p className={cn("text-3xl font-black tabular-nums", theme.accentText, scoreBump && "tv-score-bump")}>
              {totalTeamScore}
            </p>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div className="text-right">
            <BallIndicator lane={lane} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className="flex-1 tv-main p-4 xl:p-8 flex flex-col gap-4 relative z-10 overflow-hidden"
        style={{
          filter: (lane.status === "finished")
            ? "grayscale(1) brightness(0.6)"
            : "none",
          transition: "filter 0.5s ease-out",
        }}
      >
      {/* WELCOME_SCREEN_V1 (MAIN TOP) */}
      {welcomeData && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && (
        <NewGameWelcomeOverlay
          data={welcomeData}
          themeId={activeThemeId}
          durationSec={Number((settings as any)?.tvSettings?.welcomeScreenDurationSec ?? 12)}
          onClose={() => setWelcomeData(null)}
        />
      )}
      
        {/* Score Table */}
        <div className={cn("flex-1 border rounded-[2rem] overflow-hidden backdrop-blur-sm flex flex-col shadow-2xl", theme.cardBg, theme.cardBorder)}>
          <table className="w-full h-full border-collapse tv-score-table">
            <colgroup>
              <col style={{ width: "32%" }} />
              {Array.from({ length: 10 }).map((_, i) => <col key={i} style={{ width: "6%" }} />)}
              <col style={{ width: "8%" }} />
            </colgroup>
            <thead>
              <tr className={cn("text-xs font-black tracking-[0.2em] uppercase", theme.tableHeaderBg, theme.textSecondary)}>
                <th className="py-6 px-10 text-left border-b border-white/5 tv-player-head">Игрок</th>
                {Array.from({ length: 10 }).map((_, i) => (
                  <th key={i} className="border-l border-b border-white/5 text-center">{i + 1}</th>
                ))}
                <th className={cn("border-l border-b border-white/5 text-right px-6 bg-white/5", theme.accentText)}>Итого</th>
              </tr>
            </thead>
            <tbody className="text-2xl font-black tv-score-body">
              <AnimatePresence mode="popLayout">
                {players.map((player, idx) => {
                  const totalScore = calcPlayerScore(player);
                  const isCurrent = idx === currentPlayerIdx;
                  const isLeader = player.name === leaderName && totalScore > 0;

                  return (
                    <motion.tr 
                      key={player.name}
                      initial={{ opacity: 1, x: 0 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0 }}
                      className={cn(
                        "border-b border-white/5 transition-colors group",
                        isCurrent ? cn(theme.tableRowActive, "tv-row-current") : theme.tableRowHover
                      )}
                    >
                      <td className="py-4 px-6 tv-player-cell">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "size-12 rounded-xl flex items-center justify-center text-xl font-black tv-avatar",
                            isCurrent ? theme.accent : "bg-white/5",
                            isCurrent ? "text-white" : theme.textSecondary
                          )}>
                            {idx + 1}
                          </div>
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className={cn(
                              "uppercase italic tracking-tight tv-player-name",
                              isCurrent ? theme.textPrimary : theme.textSecondary
                            )}>
                              {player.name}
                            </span>
                            {isLeader && (
                              <span className="text-[9px] text-yellow-500 font-black uppercase tracking-widest flex items-center gap-1">
                                <IconTrophy className="inline-block w-3 h-3 -mt-0.5" /> Лидер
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
                        // BoWSys: корректная разметка броска (X, /, -, F, число)
                        const formatRoll = (idx: number): { text: string; foul: boolean } => {
                          const roll = frameRolls[idx];
                          const isFoul = globalStart >= 0 && foulRolls.includes(globalStart + idx);
                          if (isFoul) return { text: "F", foul: true };
                          if (roll === 0) return { text: "-", foul: false };
                          if (roll === 10) return { text: "X", foul: false };
                          if (idx > 0) {
                            const prev = frameRolls[idx - 1];
                            if (prev !== 10 && prev + roll === 10) return { text: "/", foul: false };
                          }
                          return { text: String(roll), foul: false };
                        };

                        // cum score берём из фрейма (game_rules уже посчитал cumulative_score)
                        let cumScore: number | null = null;
                        if (frame && typeof frame === "object") {
                          const f = frame as any;
                          if (f.completed) {
                            if (typeof f.cumulative_score === "number") cumScore = f.cumulative_score;
                            else if (typeof f.score === "number") cumScore = f.score;
                          }
                        }

                        return (
                          <td 
                          key={fIdx} 
                          data-active-frame={isCurrent && fIdx === ((lane.currentFrame ?? (lane as any).current_frame ?? 1) - 1) ? "true" : "false"} 
                          className="border-l border-white/5 text-center"
                        >
                            <div className="flex flex-col items-center justify-center gap-1">
                              <div className={cn("flex gap-1 text-sm font-bold tv-rolls", theme.textSecondary)}>
                                {(frameRolls || []).length > 0 ? (
                                  <>
                                    {frameRolls.map((_: number, rIdx: number) => {
                                      const r = formatRoll(rIdx);
                                      return (
                                        <span key={rIdx} className={r.foul ? "text-rose-400 font-black" : undefined}>
                                          {r.text}
                                        </span>
                                      );
                                    })}
                                  </>
                                ) : (
                                  <span className="opacity-20">—</span>
                                )}
                              </div>
                              <div className={cn(
                                "text-2xl font-black tabular-nums tv-frame-score",
                                isCurrent ? theme.textPrimary : theme.textSecondary
                              )}>
                                {cumScore !== null ? cumScore : ""}
                              </div>
                            </div>
                          </td>
                        );
                      })}

                      <td className={cn(
                        "px-10 text-right border-l border-white/5 text-6xl italic tabular-nums tv-total",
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
        {/* WELCOME_SCREEN_V1 (MAIN PRECISE) */}
      {welcomeData && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && (
        <NewGameWelcomeOverlay
          data={welcomeData}
          themeId={activeThemeId}
          durationSec={Number((settings as any)?.tvSettings?.welcomeScreenDurationSec ?? 12)}
          onClose={() => setWelcomeData(null)}
        />
      )}
      {/* WELCOME_SCREEN_V1_FINAL */}
      {welcomeData && (
        <><NewGameWelcomeOverlay
            data={welcomeData}
            themeId={activeThemeId || "modern-dark"}
            durationSec={Number((settings as any)?.tvSettings?.welcomeScreenDurationSec ?? 12)}
            onClose={() => { console.log("[WELCOME] closed by user/timer"); setWelcomeData(null); }}
          />
        </>
      )}
      <footer
          className="tv-footer tv-footer-oneline"
          style={{
            filter: (lane.status === "finished")
              ? "grayscale(1) brightness(0.6)"
              : "none",
            transition: "filter 0.5s ease-out",
          }}
        >
          {/* Pin Diagram */}
          <div className={cn("border rounded-2xl p-3 flex items-center gap-3", theme.cardBg, theme.cardBorder)}>
            {(() => {
              // Всегда показываем АКТУАЛЬНЫЙ standingPins.
              // Раньше 3 секунды после броска подставлялся lastShot.standing_after,
              // из-за чего после 2-го броска/новой установки кегль пирамида «залипала».
              const standing = Array.isArray(lane.standingPins)
                ? lane.standingPins
                : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
              const isStanding = (p: number) => standing.includes(p);
              const remainingCount = (standing || []).length;
              return (
                <>
                  <div className="relative w-16 h-16 flex flex-col items-center justify-center gap-1">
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
                    {/* "Кегли (FBox32)" убран v5.6.2 */}
                    <div key={remainingCount} className="animate-[tvPinPop_0.3s_ease-out]">
                      <p className="text-3xl font-black">{remainingCount} СТОИТ</p>
                      <p className={cn("text-sm font-bold uppercase tracking-widest", theme.accentText)}>
                        {remainingCount === 0 ? "Страйк / Спэр!" : `Сбито: ${10 - remainingCount}`}
                      </p>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>

          {/* Speed Widget */}
          <div className={cn("border rounded-2xl p-3 flex items-center gap-3", theme.cardBg, theme.cardBorder)}>
            <div className={cn("size-11 rounded-xl flex items-center justify-center", theme.accent, "bg-opacity-10", theme.accentText)}>
              <IconSpeed className="w-6 h-6" />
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
          <div className={cn("col-span-2 border rounded-2xl p-3 flex items-center justify-between", theme.cardBg, theme.cardBorder)}>
            <div className="flex items-center gap-6">
              <div className={cn("size-11 rounded-full border-2 overflow-hidden", theme.accent.replace("bg-", "border-") + "/30")}>
                <span className={cn("text-2xl font-black uppercase", theme.textPrimary)}>
                  {String(currentPlayer?.name ?? "?").trim().slice(0, 2)}
                </span>
              </div>
              <div>
                <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", theme.textSecondary)}>Сейчас играет</p>
                <p className="text-3xl font-black italic uppercase tracking-tight">{currentPlayer?.name != null ? String(currentPlayer.name) : "—"}</p>
              </div>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div className="text-right">
              <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", theme.textSecondary)}>Следующий</p>
              <p className={cn("text-xl font-bold", theme.textSecondary)}>{nextPlayer?.name || "—"}</p>
            </div>
          </div>
        </footer>
      
        {/* Idle characters overlay */}
        <IdleCharacters lane={lane} activeThemeId={activeThemeId} settings={settings} />

        <AdPlayer lane={lane} settings={settings} activeThemeId={activeThemeId} tvMode={tvMode} />
</main>

      {((lane as any)?.equipment_busy || (lane as any)?.equipmentBusy || lane?.rake_busy || lane?.rakeBusy || Boolean(forceRakeFromUrl) || Boolean(lane?._force_rake_indicator)) ? <RakeIndicator active={true} /> : null}


      

      {tickerMsgs.length > 0 && (tvSettings as any)?.showTicker !== false && <TickerBar laneId={lane?.id} theme={theme} />}

{/* WELCOME_SCREEN_V1 (MAIN) */}
      {welcomeData && lane?.status === "busy" && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && (
        <NewGameWelcomeOverlay
          data={welcomeData}
          themeId={activeThemeId}
          durationSec={Number((settings as any)?.tvSettings?.welcomeScreenDurationSec ?? 12)}
          onClose={() => setWelcomeData(null)}
        />
      )}
      {orderRating && <OrderRatingOverlay data={orderRating.data} themeId={activeThemeId} onClose={() => { setOrderRating(null); orderRatingSnapshotRef.current = null; }} />}
      {cornerPopup && (
        <motion.div
          key={cornerPopup.id}
          initial={{ x: 250, y: 250, scale: 0, opacity: 0 }}
          animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          exit={{ x: 250, y: 250, scale: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="absolute bottom-24 right-10 z-[180] flex items-center gap-4 bg-black/85 backdrop-blur-md px-6 py-4 rounded-3xl border-2 border-white/20 shadow-[0_0_40px_rgba(0,0,0,0.8)] pointer-events-none"
        >
          <span className="text-6xl tv-corner-emoji animate-[tvMemeBounce_0.6s_ease-out]">{cornerPopup.emoji}</span>
          <span className="text-4xl font-black text-white italic tracking-tighter uppercase drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
            {cornerPopup.text}
          </span>
        </motion.div>
      )}

      {/* ==== v4: TV_MESSAGE overlay ==== */}
{tvMsg && tvMsg.kind !== "order_rating" && tvMode !== "expired" && tvMode !== "sleep" && (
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
    {tvMsg.kind === "equipment_busy" ? (
      <div className="mx-auto max-w-[84vw] px-10 py-8 rounded-3xl bg-slate-950/95 border-4 border-amber-400 shadow-[0_0_80px_rgba(245,158,11,0.85)] text-center space-y-3 animate-[popIn_0.25s_ease-out]">
        <div className="text-5xl md:text-6xl leading-none">⚠️ 🎳 🚫</div>
        <div className="font-black uppercase tracking-tight text-amber-300 leading-tight"
             style={{ fontSize: "clamp(26px, 3.6vw, 54px)" }}>
          РАБОТАЕТ ОБОРУДОВАНИЕ
        </div>
        <div className="font-extrabold uppercase tracking-wider text-white leading-snug"
             style={{ fontSize: "clamp(18px, 2.2vw, 34px)" }}>
          Подготовка дорожки — не бросать шар!
        </div>
      </div>
    ) : (
      <div className={`${
        tvMsg.style === "celebration" ? "tv-msg-celebration" :
        tvMsg.style === "warning"     ? "tv-msg-warning" :
        tvMsg.style === "fun"         ? "tv-msg-fun" :
                                        "tv-msg-default"
      } animate-[popIn_0.3s_ease-out]`}>
        {tvMsg.kind === "text" ? (
          <div className={`tv-msg-text max-w-[90vw] text-center break-words leading-tight px-6 ${pickContentAnim(tvMsg.style || "default")}`}
               style={{ fontSize: tvMsg.content.length > 22 ? "clamp(24px, min(5.5vw, 8vh), 72px)" : "clamp(28px, min(12vw, 17vh), 160px)" }}>{tvMsg.content}</div>
        ) : tvMsg.kind === "animation" ? (
          <div style={{ fontSize: "clamp(72px, min(26vw, 38vh), 340px)", lineHeight: 1 }}>✨</div>
        ) : (
          <div className="tv-emoji-badge">
            <span className={pickContentAnim(tvMsg.style || "default")}
                  style={{ fontSize: "clamp(56px, min(15vw, 24vh), 250px)", lineHeight: 1 }}>{tvMsg.content}</span>
          </div>
        )}
      </div>
    )}
  </div>
)}

      {/* warning: последние минуты */}
      {tvMode === "warning" && !postGameVisible && (
        <div className="tv-warn-overlay pointer-events-none">
          <div className={cn("tv-warn-pill", Number(rawTimeLeft) <= 1 && "is-critical")}>
            <span>⏳</span>
            <span>{Number(rawTimeLeft) <= 1 ? "ПОСЛЕДНЯЯ МИНУТА" : `ОСТАЛОСЬ ${Math.max(0, Math.floor(Number(rawTimeLeft)))} МИН`}</span>
          </div>
        </div>
      )}

      {/* expired: время истекло */}
      {tvMode === "expired" && !postGameVisible && (
        <div className="tv-expired-overlay">
          <h2 className="tv-expired-title">ВРЕМЯ ИСТЕКЛО</h2>
          <p className="tv-expired-sub">Игра приостановлена, счёт сохранён</p>
          <div className="tv-expired-card">
            <h3>ИТОГИ ИГРЫ</h3>
            {expiredRows.length === 0 ? (
              <p className="tv-expired-empty">Игра не была начата</p>
            ) : (
              <table>
                <thead>
                  <tr><th>#</th><th>Игрок</th><th>Счёт</th><th>Страйки</th><th>Спэры</th></tr>
                </thead>
                <tbody>
                  {expiredRows.slice(0, 8).map((r: any) => (
                    <tr key={r.name + r.place} className={r.place === 1 ? "is-first" : undefined}>
                      <td>{r.place === 1 ? "🥇" : r.place}</td>
                      <td>{r.name}</td>
                      <td>{r.score}</td>
                      <td>{r.strikes}</td>
                      <td>{r.spares}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <p className="tv-expired-hint">💳 Для продолжения обратитесь к администратору · продление от 15 минут</p>
          <div className="tv-expired-timer">00:00</div>
        </div>
      )}

      {/* переходы: продление / пробуждение */}
      {tvFlash && (
        <div className={cn("tv-mode-flash", tvFlash.kind === "extended" ? "is-extended" : "is-wake")}>
          {tvFlash.text}
        </div>
      )}

</div>
  );
};


// ─── IdleCharacters: персонажи при простое (createPortal, exit-FX) ───
function IdleCharacters({ lane, activeThemeId, settings }: { lane?: any; activeThemeId?: string; settings?: any }) {
  const [now, setNow] = React.useState(() => Date.now() / 1000);
  const [dismissing, setDismissing] = React.useState(false);
  const [mountKey, setMountKey] = React.useState(0);
  const [hasModal, setHasModal] = React.useState(false);
  const prevShouldShow = React.useRef(false);
  const lastActivityRef = React.useRef(Date.now() / 1000);

  const activitySig = React.useMemo(() => {
    const pSig = Array.isArray(lane && lane.players)
      ? lane.players.map((p: any) => (p && p.name) + ":" + (p && p.totalScore) + ":" + (p && Array.isArray(p.rolls) ? p.rolls.length : 0)).join("|")
      : "";
    return lane + "|" + (lane && lane.id) + "|" + (lane && lane.status) + "|" + (lane && lane.currentPlayerIndex) + "|" + (lane && lane.currentFrame) + "|" + pSig + "|" + ((lane && (lane as any).last_event_time) || (lane && (lane as any).lastEventTime) || "");
  }, [
    lane && lane.id, lane && lane.status, lane && lane.currentPlayerIndex, lane && lane.currentFrame,
    lane && lane.players,
    lane && (lane as any).last_event_time, lane && (lane as any).lastEventTime,
  ]);

  React.useEffect(() => { lastActivityRef.current = Date.now() / 1000; }, [activitySig]);

  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now() / 1000), 1000);
    return () => clearInterval(t);
  }, []);

  React.useEffect(() => {
    if (typeof document === "undefined") return;
    const check = () => {
      const found = document.querySelector(".tv-welcome-card, .tv-ad-player, .tv-postgame, [data-tv-modal='true']");
      setHasModal(!!found);
    };
    const t = setInterval(check, 400);
    return () => clearInterval(t);
  }, []);

  const enabled = !(settings && settings.tvSettings && settings.tvSettings.idleCharactersEnabled === false);
  const delaySec = Math.max(5, Number((settings && settings.tvSettings && settings.tvSettings.idleCharactersDelaySec) || 30));
  const intensity = (settings && settings.tvSettings && settings.tvSettings.idleCharactersIntensity) || "normal";
  const idleSec = Math.max(0, Math.floor(now - lastActivityRef.current));
  const themeKey = activeThemeId || "modern-dark";
  const chars: any[] = (IDLE_CHARACTERS[themeKey] || IDLE_CHARACTERS["modern-dark"] || []);
  const statusOk = !!lane && (lane.status === "free" || lane.status === "busy" || lane.status === "time_expired");
  const noActiveShot = lane && !lane._shot_processing && !lane._shot_now_processing && !lane.gameOver;
  const shouldShow = enabled && idleSec >= delaySec && chars.length > 0 && statusOk && noActiveShot && !hasModal;

  React.useEffect(() => {
    if (prevShouldShow.current && !shouldShow) {
      setDismissing(true);
      const t = setTimeout(() => {
        setDismissing(false);
        setMountKey((k) => k + 1);
      }, 600);
      return () => clearTimeout(t);
    }
    prevShouldShow.current = shouldShow;
  }, [shouldShow]);

  if (!shouldShow && !dismissing) return null;

  const intensityCls =
    intensity === "subtle" ? "tv-idle-characters--subtle"
    : intensity === "active" ? "tv-idle-characters--active"
    : "";

  const quoteStep = Math.floor(idleSec / 5);
  const curIdx = (lane && typeof lane.currentPlayerIndex === "number") ? lane.currentPlayerIndex : 0;
  const curPlayer = (lane && lane.status === "busy" && Array.isArray(lane.players)) ? lane.players[curIdx] : null;
  const curPlayerName = curPlayer && curPlayer.name ? curPlayer.name : "";

  const card = (
    <div
      key={mountKey}
      className={`tv-idle-characters ${intensityCls} ${dismissing ? "tv-idle-characters--dismissing" : "tv-idle-characters--appearing"}`}
      aria-hidden="true"
    >
      {dismissing && Array.from({ length: 8 }).map((_, i) => {
        const angle = (i * Math.PI) / 4;
        return (
          <span
            key={`p-${i}`}
            className="tv-idle-char-particle"
            style={{
              left: `${50 + Math.cos(angle) * 30}%`,
              top: `${50 + Math.sin(angle) * 30}%`,
              animationDelay: `${i * 0.04}s`,
            }}
          >
            ✨
          </span>
        );
      })}

      {chars.map((c, i) => {
        const list = Array.isArray(c.quotes) ? c.quotes : (c.text ? [c.text] : []);
        const rawQuote = list.length > 0 ? list[(quoteStep + i) % list.length] : "";
        const quote = i === 0 && curPlayerName && quoteStep % 2 === 1
          ? `${curPlayerName}, твой выход!`
          : rawQuote;
        return (
          <div
            key={i}
            className={`tv-idle-char tv-idle-char--anim-${c.anim}`}
            style={{ animationDelay: `${i * 0.35}s` }}
          >
            {quote && <div className="tv-idle-char-bubble">{quote}</div>}
            <span className="tv-idle-char-emoji">{c.emoji}</span>
          </div>
        );
      })}

      <div className="tv-idle-char-status">
        {dismissing
          ? "🎳 Отличный бросок!"
          : `Пауза ${idleSec} с · ${(lane && lane.status === "free") ? "дорожка свободна" : "ждём бросок"}`}
      </div>
    </div>
  );

  if (typeof document !== "undefined" && document.body) {
    return createPortal(card, document.body);
  }
  return card;
}
