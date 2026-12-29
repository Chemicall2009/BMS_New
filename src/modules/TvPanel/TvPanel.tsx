import { PLUGIN_THEMES } from "../../themes";
import React, { useState, useEffect, useRef } from "react";
import { AdPlayer } from "./AdPlayer";
import { motion, AnimatePresence } from "framer-motion";
import { Lane, SystemSettings } from "../../types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { tvSounds } from "./tvSounds";
import { EventBanner, THEME_BANNER_STYLE, THEME_EMOJI, THEME_ACCENT_META, KIDS_THEME_MASCOTS } from "./EventBanners";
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
    headerBg: "bg-white/70 ",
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
    headerBg: "bg-white/85 ",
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
    headerBg: "bg-[#1E1E1E]/90 ",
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
    headerBg: "bg-[#064E3B]/85 ",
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
    headerBg: "bg-[#23120b]/90 ",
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
    headerBg: "bg-[#17143b]/90 ",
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
    headerBg: "bg-[#0c4a6e]/90 ",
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
  "zohan": Array.of(
    { emoji: "✂️", anim: "dance", text: "", quotes: Array.of("Сделаем кеглям шёлково-гладко!", "Диско, диско, гуд, гуд! Кати шар!", "Не шути с Зоханом — выбивай страйк!") },
    { emoji: "🥤", anim: "bounce", text: "", quotes: Array.of("Глоток Физзи-Бубблех — и все 10 лягут!", "Хумус придаёт шару супер-скорость!") }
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
    phase2: "НАЖМИ СТАРТ!"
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
                <span className="text-cyan-300 font-mono text-xl animate-pulse">● ТАБЛО В ЭФИРЕ</span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center font-mono mb-8">
                <div className="bg-white/5 p-4 rounded-xl border border-white/10"><p className="text-slate-400 text-sm mb-1">1-Е МЕСТО</p><p className="text-4xl font-black text-amber-400">300</p></div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/10"><p className="text-slate-400 text-sm mb-1">2-Е МЕСТО</p><p className="text-4xl font-black text-slate-300">280</p></div>
                <div className="bg-white/5 p-4 rounded-xl border border-cyan-500/50 shadow-[inset_0_0_20px_rgba(34,211,238,0.2)]"><p className="text-cyan-400 text-sm mb-1 animate-pulse">ТВОЙ СЧЁТ</p><p className="text-5xl font-black text-white">???</p></div>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold bg-cyan-600 text-white inline-block px-8 py-3 rounded-full animate-bounce shadow-[0_0_20px_rgba(34,211,238,0.6)]">{ctaText}</p>
              </div>
            </motion.div>
          )}

          {/* ВАРИАНТ 4: РЕТРО-АРКАДА (Insert Coin) */}
          {variant === 3 && (
            <motion.div key="v3" initial={{ opacity: 0, scale: 2 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, filter: "blur(10px)" }} className="text-center font-mono w-full px-4">
              <h2 className="text-green-400 text-xl md:text-3xl mb-4 tracking-[0.5em] animate-pulse">ВСТАВЬ МОНЕТУ</h2>
              <h1 className={`text-5xl md:text-8xl font-black uppercase tracking-tighter mb-8 ${conf.textClass} drop-shadow-[0_0_20px_currentColor]`}>
                {displayClub}
              </h1>
              <div className="flex flex-col items-center gap-2 mb-8">
                 <div className="w-64 h-2 bg-green-500/50 rounded-full overflow-hidden">
                    <motion.div animate={{ x: ["-100%", "100%"] }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} className="w-1/2 h-full bg-green-400 shadow-[0_0_10px_#4ade80]" />
                 </div>
                 <p className="text-green-300 text-lg">ЗАГРУЗКА ИГРОКА...</p>
              </div>
              <h2 className="text-2xl md:text-4xl font-bold bg-yellow-400 text-black px-6 py-3 border-4 border-black shadow-[8px_8px_0_rgba(0,0,0,1)] uppercase">
                НАЖМИ СТАРТ ДЛЯ ИГРЫ
              </h2>
            </motion.div>
          )}

          {/* ВАРИАНТ 5: НЕОНОВЫЙ ПОСТЕР (Party) */}
          {variant === 4 && (
            <motion.div key="v4" initial={{ opacity: 0, rotate: -10, scale: 0.8 }} animate={{ opacity: 1, rotate: -2, scale: 1 }} exit={{ opacity: 0, rotate: 10, scale: 1.2 }} className="relative w-full max-w-5xl mx-auto px-4">
              <div className="absolute inset-0 bg-gradient-to-tr from-fuchsia-600 to-cyan-500 rounded-3xl blur-2xl opacity-40 animate-pulse" />
              <div className="relative bg-black/80 border-4 border-white/20 p-10 md:p-16 rounded-3xl  text-center shadow-2xl">
                <h3 className="text-2xl md:text-4xl font-black text-fuchsia-400 uppercase tracking-widest mb-4">— СЕГОДНЯ В КЛУБЕ —</h3>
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
function RakeIndicator({ active, themeId }: { active: boolean; themeId?: string }) {
  const [expired, setExpired] = React.useState(false);
  React.useEffect(() => {
    if (!active) {
      setExpired(false);
      return;
    }
    setExpired(false);
    // Страховочный таймер 15 сек: если контроллер не прислал сброс или сменилась тема, метла не залипнет
    const t = setTimeout(() => setExpired(true), 15000);
    return () => clearTimeout(t);
  }, [active, themeId]);

  if (!active || expired) return null;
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
      <div className="tv-order-rating-overlay" style={{ zIndex: 1000000 }} onClick={onClose}>
        <div className="tv-order-rating-card" onClick={(e) => e.stopPropagation()}>
          <h2 className="tv-order-rating-title">
            🏆 Рейтинг за игру{gamesCount > 0 ? <span className="tv-order-rating-sub"> · {gamesCount} {gamesWord}{orderIdShort ? ` · #${orderIdShort}` : ''}</span> : null}
          </h2>
          <table className="tv-order-rating-table">
            <thead>
              <tr style={{ height: "36px", maxHeight: "36px" }}>
                <th style={{ width: "14%" }}>#</th>
                <th>Игрок</th>
                <th style={{ width: "18%" }}>Партий</th>
                <th style={{ width: "24%" }}>Сумма</th>
              </tr>
            </thead>
            <tbody className="h-full">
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
  data, themeId, durationSec, onClose, tone = "standard", showAvatars = true,
}: { data: any; themeId: string; durationSec: number; onClose: () => void; tone?: string; showAvatars?: boolean }) {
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
    try {
      tvSounds.unlock().then(() => {
        tvSounds.setTheme(themeId);
        tvSounds.welcome(themeId);
      }).catch(() => {
        try { tvSounds.welcome(themeId); } catch {}
      });
    } catch {}
    const _sec = Math.max(5, Math.min(60, Number(durationSec) || 12));
    const t = setTimeout(() => onCloseRef.current(), _sec * 1000);
    return () => clearTimeout(t);
  }, [durationSec, themeId]);

  const safeTone = tone === "adult" ? "adult" : tone === "kids" ? "kids" : "standard";
  const tCfg = THEMES[themeId] || THEMES["modern-dark"];

  const plWelcome = (PLUGIN_THEMES[themeId] as any)?.welcome;
  const baseAccentMeta = THEME_ACCENT_META[themeId] || {
    border: "#38bdf8",
    glow: "rgba(56,189,248,0.65)",
    anim: "float" as const,
    badge: "",
  };
  const accentMeta = {
    ...baseAccentMeta,
    border: plWelcome?.borderColor || baseAccentMeta.border,
    glow: plWelcome?.glowColor || baseAccentMeta.glow,
    badge: plWelcome?.badge || baseAccentMeta.badge,
  };
  const bannerStyle = THEME_BANNER_STYLE[themeId] || {};
  const emojiPool: string[] =
    (safeTone === "kids" && KIDS_THEME_MASCOTS[themeId]) ||
    (Array.isArray(plWelcome?.emojis) && plWelcome.emojis.length ? plWelcome.emojis : null) ||
    THEME_EMOJI[themeId]?.STRIKE ||
    THEME_EMOJI[themeId]?._any ||
    ["🎳", "✨", "🔥", "🏆"];

  const emLeft = emojiPool.at(0) || "🎳";
  const emRight = emojiPool.at(1) || emojiPool.at(-1) || "✨";
  const emTop1 = emojiPool.at(2) || emLeft;
  const emTop2 = emojiPool.at(3) || emRight;

  const welcomeTitle =
    safeTone === "kids"
      ? "УРА! НАЧИНАЕМ СУПЕР-ИГРУ!"
      : safeTone === "adult"
        ? "ПОГНАЛИ ЕБАШИТЬ КЕГЛИ!"
        : (plWelcome?.title || "ДОБРО ПОЖАЛОВАТЬ В ИГРУ!");

  const subHint =
    safeTone === "kids"
      ? "Кати шар и сбивай все кегли · Удачи!"
      : safeTone === "adult"
        ? "🔞 Режим 18+ активирован · Покажи кто тут батя!"
        : (plWelcome?.subtitle || "Удачной игры · Экран закроется автоматически");

  const costStr = tariffPrice > 0
    ? `${totalCost.toLocaleString("ru-RU")} ₽`
    : "—";

  const card = (
    <div
      className={cn("fixed inset-0 z-[999999] flex items-center justify-center p-6 cursor-pointer ", `tv-theme-${themeId}`)}
      style={{ background: "rgba(2, 6, 23, 0.88)" }}
      onClick={() => onCloseRef.current()}
    >
      <div
        className="pointer-events-none absolute w-[68vw] h-[68vw] max-w-[900px] max-h-[900px] rounded-full blur-[140px] opacity-45"
        style={{ background: accentMeta.glow }}
      />

      <div
        className={cn(
          "tv-welcome-card relative w-full max-w-[84vw] max-h-[90vh] px-10 py-9 rounded-[34px] border-[3px] text-center cursor-default overflow-hidden shadow-2xl tv-kids-stage",
          tCfg.bg,
          tCfg.textPrimary,
          tCfg.fontFamily
        )}
        style={{
          borderColor: accentMeta.border,
          boxShadow: `0 0 70px ${accentMeta.glow}, 0 24px 64px rgba(0,0,0,0.92)`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute inset-0 bg-slate-950/72 backdrop-blur-md pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="flex items-center justify-center gap-4 mb-3">
            <span className="tv-kids-side-left text-4xl md:text-5xl">{emLeft}</span>
            {accentMeta.badge && (
              <span
                className="px-4 py-1 rounded-full text-xs md:text-sm font-black uppercase tracking-[0.2em] border text-white shadow-lg"
                style={{
                  borderColor: accentMeta.border,
                  background: "rgba(15, 23, 42, 0.85)",
                  boxShadow: `0 0 20px ${accentMeta.glow}`,
                }}
              >
                {accentMeta.badge}
              </span>
            )}
            <span className="tv-kids-side-right text-4xl md:text-5xl">{emRight}</span>
          </div>

          <h1
            className="font-black uppercase tracking-tight leading-tight mb-6 text-white"
            style={{
              fontSize: "clamp(26px, 4.2vw, 68px)",
              fontFamily: bannerStyle.fontFamily,
              color: bannerStyle.color || "#ffffff",
              textShadow: bannerStyle.textShadow || `0 0 26px ${accentMeta.glow}, 0 4px 10px rgba(0,0,0,0.95)`,
              letterSpacing: bannerStyle.letterSpacing || "0.02em",
              wordSpacing: "0.12em",
            }}
          >
            {emTop1} {welcomeTitle} {emTop2}
          </h1>

          <div className="flex flex-wrap justify-center gap-6 md:gap-8 mb-7">
            {players.length === 0 ? (
              <div className="text-lg text-slate-300 font-bold">Ждём игроков…</div>
            ) : players.map((name, i) => {
              const rawP = Array.isArray(data?.players) ? data.players[i] : null;
              const pAv = showAvatars ? getThemePlayerAvatar(themeId, i, typeof rawP === "object" ? rawP : undefined) : { avatar: "", emoji: "" };
              const pEmoji = pAv.emoji || emojiPool[i % emojiPool.length] || "🎳";
              return (
                <div key={i} className="flex flex-col items-center gap-2 min-w-[110px]">
                  <div
                    className="relative flex items-center justify-center rounded-full font-black text-white border-[3px] overflow-hidden"
                    style={{
                      width: "clamp(68px, 7.6vw, 116px)",
                      height: "clamp(68px, 7.6vw, 116px)",
                      fontSize: "clamp(22px, 2.8vw, 44px)",
                      borderColor: accentMeta.border,
                      background: `radial-gradient(circle at 30% 30%, ${accentMeta.border}, #0f172a 85%)`,
                      boxShadow: `0 0 28px ${accentMeta.glow}`,
                    }}
                  >
                    {pAv.avatar ? (
                      <img src={pAv.avatar} alt={name} className="w-full h-full object-cover" />
                    ) : (
                      <>
                        {String(name || "?").trim().slice(0, 2).toUpperCase()}
                        <span className="absolute -bottom-1 -right-1 text-2xl md:text-3xl drop-shadow">
                          {pEmoji}
                        </span>
                      </>
                    )}
                  </div>
                  <div
                    className="font-black uppercase tracking-wide text-white truncate max-w-[160px]"
                    style={{ fontSize: "clamp(12px, 1.15vw, 19px)" }}
                  >
                    {name}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="w-full max-w-4xl flex flex-wrap justify-center gap-8 md:gap-12 pt-5 border-t"
            style={{ borderColor: "rgba(255,255,255,0.18)" }}
          >
            <div className="min-w-[110px]">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold">Тариф</div>
              <div className="font-black" style={{ fontSize: "clamp(16px, 2vw, 30px)", color: accentMeta.border }}>{tariffName}</div>
            </div>
            {duration > 0 && (
              <div className="min-w-[110px]">
                <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold">Длительность</div>
                <div className="font-black tabular-nums" style={{ fontSize: "clamp(16px, 2vw, 30px)", color: accentMeta.border }}>{duration} мин</div>
              </div>
            )}
            <div className="min-w-[110px]">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold">Стоимость</div>
              <div className="font-black tabular-nums" style={{ fontSize: "clamp(16px, 2vw, 30px)", color: accentMeta.border }}>{costStr}</div>
            </div>
            <div className="min-w-[110px]">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold">Игроков</div>
              <div className="font-black tabular-nums" style={{ fontSize: "clamp(16px, 2vw, 30px)", color: accentMeta.border }}>{players.length}</div>
            </div>
          </div>

          <p className="mt-5 text-xs uppercase tracking-[0.18em] font-bold text-slate-300/90">
            {subHint}
          </p>
        </div>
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
  "retro-8bit":    { bg: "bg-black", trophy: "👾",     title: "ИГРА ОКОНЧЕНА",               titleClass: "text-green-400 font-mono tracking-widest" },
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
  "cartoon-modern":{ bg: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]", trophy: "🎨", title: "ОТЛИЧНАЯ ПАРТИЯ!", titleClass: "text-[#FF3D7F] font-black" },
  "football":      { bg: "bg-[#0a2810]", trophy: "⚽", title: "МАТЧ ЗАВЕРШЁН!",          titleClass: "text-[#00e676] font-black uppercase" },
  "kuban":         { bg: "bg-[#0d3d1f]", trophy: "🌾", title: "КУБАНЬ — ВПЕРЁД!",        titleClass: "text-[#ffd700] font-black uppercase" },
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
    STRIKE:  [
      { text: "ХУЯК!", emoji: "💀" },
      { text: "ЕБАТЬ!", emoji: "🗿" },
      { text: "ВОТ ЭТО ПУШКА!", emoji: "💥" },
      { text: "ЕБАШЬ!", emoji: "🔥" },
      { text: "В ДРЕБЕЗГИ!", emoji: "💣" },
      { text: "ЧИСТЫЙ РАЗЪЁБ!", emoji: "⚡" },
      { text: "КРАСАВА, БЛЯДЬ!", emoji: "🥂" },
    ],
    TURKEY:  [
      { text: "ОХУЕТЬ!", emoji: "👽" },
      { text: "ТЫ МОНСТР!", emoji: "🧟‍♂️" },
      { text: "СУКА, КРАСАВА!", emoji: "🥂" },
      { text: "ТРЁШКА В ХЛАМ!", emoji: "🔥" },
      { text: "ОСТАНОВИТЕ ПСИХА!", emoji: "🚨" },
    ],
    PERFECT: [
      { text: "БОГ БОУЛИНГА!", emoji: "⚡" },
      { text: "ПИЗДЕЦ КАКОЙ КРУТОЙ!", emoji: "🏆" },
      { text: "АБСОЛЮТНЫЙ БАТЯ!", emoji: "👑" },
    ],
    SPARE:   [
      { text: "ВЫТАЩИЛ!", emoji: "😮‍💨" },
      { text: "ЕЛЕ-ЕЛЕ, БЛЯДЬ!", emoji: "😅" },
      { text: "ДОЖАЛ К ХУЯМ!", emoji: "🎯" },
      { text: "НЕ ОБОСРАЛСЯ!", emoji: "💪" },
    ],
    GUTTER:  [
      { text: "В КАНАВУ, ЕБЛАН!", emoji: "🚽" },
      { text: "РУКИ ИЗ ЖОПЫ!", emoji: "🤡" },
      { text: "ОБОСРАЛСЯ!", emoji: "💩" },
      { text: "СЛИВ ЗАСЧИТАН!", emoji: "📉" },
      { text: "ИДИ ДОМОЙ", emoji: "🚪" },
      { text: "ТЫ ЧЁ, СЛЕПОЙ?", emoji: "🦯" },
    ],
    MISS:    [
      { text: "МИМО КАССЫ!", emoji: "🙈" },
      { text: "КРИВОРУКИЙ!", emoji: "🪓" },
      { text: "ПОЗОР ДНЯ!", emoji: "🤦‍♂️" },
      { text: "ХУЙНЯ", emoji: "🗑️" },
      { text: "МИМО, ЕБЛАН", emoji: "🐒" },
    ],
    FOUL:    [
      { text: "ЗАСТУП, ЕБЛАН!", emoji: "🚨" },
      { text: "НОГИ ИЗ ЖОПЫ!", emoji: "🦶" },
      { text: "РУКИ ИЗ ЖОПЫ", emoji: "🤡" },
      { text: "ДОЛБОЁБ", emoji: "🐸" },
      { text: "FATALITY", emoji: "🩸" },
    ]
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
    headerBg: "bg-[#240a36]/85 ",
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
    headerBg: "bg-[#090d16]/90 ",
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
    headerBg: "bg-[#1a0d1f]/85 ",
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
    headerBg: "bg-[#b91c1c]/95",
    accent: "bg-[#facc15]", accentText: "text-[#facc15]",
    accentGlow: "shadow-[0_5px_0_#1e3a8a,0_0_30px_rgba(250,204,21,0.6)]",
    cardBg: "bg-white/95", cardBorder: "border-[#1e3a8a]",
    textPrimary: "text-[#1e293b]", textSecondary: "text-[#1d4ed8]",
    tableHeaderBg: "bg-[#facc15]/40", tableRowHover: "hover:bg-[#3b82f6]/10",
    tableRowActive: "bg-[#facc15]/35",
    timerBg: "bg-[#16a34a]", timerBorder: "border-white", timerText: "text-white",
    tickerBg: "bg-[#9a3412]", tickerText: "text-[#fef08a]",
    glowColor: "rgba(250,204,21,0.22)", fontFamily: "font-sans font-black",
  },
  "zohan": {
    bg: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]",
    headerBg: "bg-[#082f49]/90 ",
    accent: "bg-[#ec4899]", accentText: "text-[#fde047]",
    accentGlow: "shadow-[0_0_38px_rgba(236,72,153,0.65)]",
    cardBg: "bg-[#0c4a6e]/80", cardBorder: "border-[#f472b6]/45",
    textPrimary: "text-white", textSecondary: "text-[#bae6fd]",
    tableHeaderBg: "bg-[#ec4899]/25", tableRowHover: "hover:bg-[#fde047]/10",
    tableRowActive: "bg-gradient-to-r from-[#ec4899]/35 via-[#06b6d4]/25 to-[#facc15]/25",
    timerBg: "bg-[#ec4899]", timerBorder: "border-[#fde047]", timerText: "text-white",
    tickerBg: "bg-[#831843]", tickerText: "text-[#fde047]",
    glowColor: "rgba(236,72,153,0.28)", fontFamily: "font-sans",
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
  "gta6":             { bgClass: "bg-gradient-to-br from-[#190826] via-[#4c0519] to-[#082f49]", textClass: "text-[#00f0ff] font-black italic", ballClass: "bg-[#ff2a85]/30 border-2 border-[#00f0ff]", emoji: "🌴", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,42,133,0.4),transparent_65%)]" />, phase2: "БОУЛИНГ ВАЙС-СИТИ!" },
  "kill-bill":        { bgClass: "bg-[#facc15]", textClass: "text-[#09090b] font-black uppercase", ballClass: "bg-[#09090b] border-2 border-[#dc2626]", emoji: "⚔️", deco: <div className="absolute inset-y-0 left-10 w-6 bg-[#09090b]" />, phase2: "ВЫХВАТИ КАТАНУ!" },
  "jdm":              { bgClass: "bg-[#090d16]", textClass: "text-[#f87171] font-mono uppercase", ballClass: "bg-[#ef4444]/30 border-2 border-[#ef4444]", emoji: "🏎️", deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(239,68,68,0.28),transparent_70%)]" />, phase2: "НОЧНОЙ ДРИФТ ТОКИО!" },
  "japan":            { bgClass: "bg-[#1e1024]", textClass: "text-[#fbcfe8] font-serif", ballClass: "bg-[#f472b6]/30 border-2 border-[#f472b6]", emoji: "🌸", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(244,114,182,0.25),transparent_70%)]" />, phase2: "ПУТЬ САМУРАЯ!" },
  "wot":              { bgClass: "bg-[#1a2216]", textClass: "text-[#fb923c] font-mono uppercase", ballClass: "bg-[#4d7c0f]/40 border-2 border-[#f97316]", emoji: "🪖", deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_14px,rgba(0,0,0,0.35)_14px,rgba(0,0,0,0.35)_28px)]" />, phase2: "К БОЮ ГОТОВ!" },
  "prince-of-persia": { bgClass: "bg-[#231206]", textClass: "text-[#fcd34d] font-serif", ballClass: "bg-[#d97706]/30 border-2 border-[#2dd4bf]", emoji: "⏳", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.28),transparent_70%)]" />, phase2: "ПЕСКИ ВРЕМЕНИ ЖДУТ!" },
  "mario":            { bgClass: "bg-gradient-to-b from-[#2563eb] to-[#60a5fa]", textClass: "text-[#facc15] font-black uppercase", ballClass: "bg-[#dc2626] border-4 border-white", emoji: "🍄", deco: <div className="absolute bottom-0 inset-x-0 h-16 bg-[#b45309] border-t-4 border-[#fde047]" />, phase2: "МАММА МИА, ПОГНАЛИ В БОУЛИНГ!" },
  "mortal-kombat":    { bgClass: "bg-[#090505]", textClass: "text-[#f59e0b] font-serif uppercase", ballClass: "bg-[#991b1b]/50 border-2 border-[#f59e0b]", emoji: "🐉", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.35),transparent_70%)]" />, phase2: "ИСПЫТАЙ СВОЮ СИЛУ!" },
  "zohan":            { bgClass: "bg-gradient-to-br from-[#0284c7] via-[#06b6d4] to-[#be185d]", textClass: "text-[#fde047] font-black italic", ballClass: "bg-[#ec4899]/40 border-2 border-[#fde047]", emoji: "✂️", deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,rgba(255,255,255,0.08)_0px,rgba(255,255,255,0.08)_18px,transparent_18px,transparent_36px)]" />, phase2: "ШЁЛКОВО-ГЛАДКО! ДИСКО!" },
  "pacman":           { bgClass: "bg-black", textClass: "text-[#facc15] font-mono uppercase", ballClass: "bg-[#facc15]/20 border-4 border-[#2563eb]", emoji: "🟡", deco: <div className="absolute inset-6 border-4 border-[#2563eb] rounded-2xl pointer-events-none" />, phase2: "ПРИГОТОВЬСЯ! ИГРОК 1" },
} as any);



Object.assign(THEME_BANNER_STYLE, {
  "gta6":             { fontFamily: "system-ui, sans-serif", textShadow: "0 0 28px #ff2a85, 0 0 55px #00f0ff, 0 4px 10px #000", letterSpacing: "0.04em" },
  "kill-bill":        { fontFamily: "system-ui, sans-serif", color: "#facc15", textShadow: "6px 6px 0 #dc2626" },
  "jdm":              { fontFamily: "ui-monospace, monospace", textShadow: "-3px 0 0 #ef4444, 3px 0 0 #a855f7, 0 0 30px rgba(239,68,68,0.8)", letterSpacing: "0.08em" },
  "japan":            { fontFamily: "Georgia, serif", textShadow: "0 0 25px rgba(244,114,182,0.9), 0 4px 10px rgba(0,0,0,0.6)" },
  "wot":              { fontFamily: "ui-monospace, monospace", textShadow: "0 4px 0 #000, 0 0 25px rgba(249,115,22,0.8)", letterSpacing: "0.08em" },
  "prince-of-persia": { fontFamily: "Georgia, serif", textShadow: "0 0 25px rgba(245,158,11,0.9), 0 0 45px rgba(45,212,191,0.5)" },
  "mario":            { fontFamily: "system-ui, sans-serif", textShadow: "4px 4px 0 #000" },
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
  "gta6":             { bg: "bg-[#190826]", trophy: "🌴", title: "МИССИЯ ВЫПОЛНЕНА! +УВАЖЕНИЕ", titleClass: "text-[#00f0ff] font-black italic" },
  "kill-bill":        { bg: "bg-[#facc15]", trophy: "⚔️", title: "МЕСТЬ СВЕРШИЛАСЬ!", titleClass: "text-[#09090b] font-black uppercase" },
  "jdm":              { bg: "bg-[#090d16]", trophy: "🏎️", title: "ФИНИШ! НОВЫЙ РЕКОРД ТРАССЫ", titleClass: "text-[#f87171] font-mono uppercase" },
  "japan":            { bg: "bg-[#1e1024]", trophy: "⛩️", title: "ПОЧЁТ И УВАЖЕНИЕ", titleClass: "text-[#fbcfe8] font-serif" },
  "wot":              { bg: "bg-[#1a2216]", trophy: "🪖", title: "БОЙ ОКОНЧЕН! ПОБЕДА!", titleClass: "text-[#fb923c] font-mono uppercase" },
  "prince-of-persia": { bg: "bg-[#231206]", trophy: "⏳", title: "ПЕСКИ ВРЕМЕНИ ПОКОРЕНЫ", titleClass: "text-[#fcd34d] font-serif" },
  "mario":            { bg: "bg-[#2563eb]", trophy: "⭐", title: "УРОВЕНЬ ПРОЙДЕН!", titleClass: "text-[#facc15] font-black uppercase" },
  "mortal-kombat":    { bg: "bg-[#090505]", trophy: "🐉", title: "ЧИСТАЯ ПОБЕДА!", titleClass: "text-[#f59e0b] font-serif uppercase" },
  "zohan":            { bg: "bg-gradient-to-br from-[#082f49] to-[#831843]", trophy: "✂️", title: "ШЁЛКОВЫЙ ФИНИШ! ДИСКО-ДИСКО!", titleClass: "text-[#fde047] font-black italic" },
  "pacman":           { bg: "bg-black", trophy: "🟡", title: "НОВЫЙ РЕКОРД! ИГРА ОКОНЧЕНА", titleClass: "text-[#facc15] font-mono uppercase" },
} as any);


// TV_7THEMES_CONTRAST_V2: исправленные палитры для 7 проблемных тем
Object.assign(THEMES, {
  "new-year": {
    id: "new-year", name: "Новый год",
    bg: "bg-gradient-to-br from-[#060b19] via-[#0d1f3d] to-[#081226]",
    headerBg: "bg-[#09152b]/90 ",
    accent: "bg-[#38bdf8]", accentText: "text-[#fbbf24]",
    accentGlow: "shadow-[0_0_32px_rgba(56,189,248,0.6),0_0_52px_rgba(251,191,36,0.25)]",
    cardBg: "bg-[#0f2142]/80", cardBorder: "border-[#7dd3fc]/30",
    textPrimary: "text-[#f8fafc]", textSecondary: "text-[#bae6fd]",
    tableHeaderBg: "bg-[#38bdf8]/15", tableRowHover: "hover:bg-[#38bdf8]/10",
    tableRowActive: "bg-gradient-to-r from-[#38bdf8]/25 to-[#fbbf24]/20",
    timerBg: "bg-[#0284c7]", timerBorder: "border-[#fde047]", timerText: "text-white",
    tickerBg: "bg-[#09152b]", tickerText: "text-[#fde047]",
    glowColor: "rgba(56,189,248,0.22)", fontFamily: "font-serif",
  },
  "pro-league": {
    id: "pro-league", name: "Pro League",
    bg: "bg-gradient-to-br from-[#eef2f6] via-[#f8fafc] to-[#e2e8f0]",
    headerBg: "bg-[#0f172a]/95 text-white",
    accent: "bg-[#e11d48]", accentText: "text-[#e11d48]",
    accentGlow: "shadow-[0_0_24px_rgba(225,29,72,0.45)]",
    cardBg: "bg-white/95", cardBorder: "border-[#cbd5e1]",
    textPrimary: "text-[#0f172a]", textSecondary: "text-[#475569]",
    tableHeaderBg: "bg-[#e2e8f0]/80", tableRowHover: "hover:bg-[#f1f5f9]",
    tableRowActive: "bg-[#e11d48]/12",
    timerBg: "bg-[#e11d48]", timerBorder: "border-white", timerText: "text-white",
    tickerBg: "bg-[#0f172a]", tickerText: "text-white",
    glowColor: "rgba(225,29,72,0.12)", fontFamily: "font-sans",
  },
  "fixies": {
    id: "fixies", name: "Фиксики",
    bg: "bg-gradient-to-br from-[#fffbeb] via-[#fef3c7] to-[#fed7aa]",
    headerBg: "bg-[#ea580c]/95 text-white",
    accent: "bg-[#ea580c]", accentText: "text-[#c2410c]",
    accentGlow: "shadow-[0_0_28px_rgba(234,88,12,0.45)]",
    cardBg: "bg-white/95", cardBorder: "border-[#fb923c] border-2",
    textPrimary: "text-[#431407]", textSecondary: "text-[#9a3412]",
    tableHeaderBg: "bg-[#ffedd5]", tableRowHover: "hover:bg-[#fff7ed]",
    tableRowActive: "bg-[#fdba74]/55",
    timerBg: "bg-[#0284c7]", timerBorder: "border-white", timerText: "text-white",
    tickerBg: "bg-[#9a3412]", tickerText: "text-[#fef3c7]",
    glowColor: "rgba(234,88,12,0.18)", fontFamily: "font-sans font-bold",
  },
  "military": {
    id: "military", name: "Милитари",
    bg: "bg-gradient-to-br from-[#141811] via-[#1f2618] to-[#11150e]",
    headerBg: "bg-[#283618]/95 text-[#ecfccb]",
    accent: "bg-[#84cc16]", accentText: "text-[#a3e635]",
    accentGlow: "shadow-[0_0_32px_rgba(132,204,22,0.5)]",
    cardBg: "bg-[#22291b]/90", cardBorder: "border-[#65a30d]/60",
    textPrimary: "text-[#f7fee7]", textSecondary: "text-[#bef264]",
    tableHeaderBg: "bg-[#3f6212]/60", tableRowHover: "hover:bg-[#84cc16]/15",
    tableRowActive: "bg-[#65a30d]/35",
    timerBg: "bg-[#4d7c0f]", timerBorder: "border-[#bef264]", timerText: "text-[#f7fee7]",
    tickerBg: "bg-[#141811]", tickerText: "text-[#a3e635]",
    glowColor: "rgba(132,204,22,0.2)", fontFamily: "font-mono uppercase tracking-wider",
  },
  "kolobok": {
    id: "kolobok", name: "Колобок",
    bg: "bg-gradient-to-br from-[#fef9c3] via-[#fde047] to-[#f59e0b]",
    headerBg: "bg-[#b45309]/95 text-[#fef3c7]",
    accent: "bg-[#d97706]", accentText: "text-[#92400e]",
    accentGlow: "shadow-[0_0_28px_rgba(217,119,6,0.45)]",
    cardBg: "bg-[#fffbeb]/95", cardBorder: "border-[#f59e0b] border-2",
    textPrimary: "text-[#451a03]", textSecondary: "text-[#78350f]",
    tableHeaderBg: "bg-[#fef08a]", tableRowHover: "hover:bg-[#fef9c3]",
    tableRowActive: "bg-[#fde047]/70",
    timerBg: "bg-[#b45309]", timerBorder: "border-[#fef08a]", timerText: "text-white",
    tickerBg: "bg-[#78350f]", tickerText: "text-[#fef3c7]",
    glowColor: "rgba(217,119,6,0.22)", fontFamily: "font-serif font-bold",
  },
});


// ─── Авторегистрация всех модульных тем из src/themes/ ───
for (const [id, pl] of Object.entries(PLUGIN_THEMES)) {
  THEMES[id] = { ...pl.board };
  if (pl.idle) {
    IDLE_CONFIGS[id] = {
      bgClass: pl.idle.bgClass,
      textClass: pl.idle.textClass,
      ballClass: pl.idle.ballClass,
      emoji: pl.idle.emoji || pl.emoji,
      deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 to-transparent" />,
      phase2: pl.idle.phase2,
    };
  }
  if (pl.postGame) {
    POSTGAME_CONFIGS[id] = { ...pl.postGame };
  }
  if (pl.mascots) {
    IDLE_CHARACTERS[id] = pl.mascots.map(m => ({
      name: (m as any).name || "",
      role: (m as any).role || "",
      avatar: (m as any).avatar || "",
      emoji: m.emoji,
      anim: m.anim,
      text: m.text || "",
      quotes: m.quotes,
    }));
  }
}


const DEFAULT_SVG_AVATARS = [
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%2338bdf8%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M38%2042%20C42%2024%2078%2024%2082%2042%20Z%22%20fill%3D%22%231e293b%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpolygon%20points%3D%2244%2C28%2052%2C18%2060%2C26%2068%2C18%2076%2C28%22%20fill%3D%22%23facc15%22%2F%3E%3C%2Fsvg%3E",
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e1b4b%22%20stroke%3D%22%23f43f5e%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23f43f5e%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2048%20C38%2022%2082%2022%2084%2048%20Z%22%20fill%3D%22%237c2d12%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2242%22%20y%3D%2246%22%20width%3D%2236%22%20height%3D%227%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%2F%3E%3C%2Fsvg%3E",
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23022c22%22%20stroke%3D%22%2310b981%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%2310b981%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fDBA74%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M38%2042%20C42%2024%2078%2024%2082%2042%20Z%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E",
  "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%2327272a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23f59e0b%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2044%20C40%2022%2080%2022%2084%2044%20Z%22%20fill%3D%22%23ca8a04%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E",
];

function getThemePlayerAvatar(themeId: string, idx: number, player?: any): { avatar?: string; emoji?: string } {
  if (player && typeof player.avatar === "string" && player.avatar.trim()) {
    return { avatar: player.avatar.trim(), emoji: player.emoji };
  }
  const pl: any = (PLUGIN_THEMES as any)?.[themeId];
  const mascots: any[] = Array.isArray(pl?.mascots) ? pl.mascots : [];
  if (mascots.length > 0) {
    const m = mascots[Math.abs(idx) % mascots.length];
    if (m && typeof m.avatar === "string" && m.avatar.trim()) {
      return { avatar: m.avatar.trim(), emoji: m.emoji };
    }
    if (m && m.emoji) {
      return { emoji: m.emoji };
    }
  }
  const kidsPool = (KIDS_THEME_MASCOTS as any)?.[themeId];
  if (Array.isArray(kidsPool) && kidsPool.length > 0) {
    return { emoji: kidsPool[Math.abs(idx) % kidsPool.length] };
  }
  return { avatar: DEFAULT_SVG_AVATARS[Math.abs(idx) % DEFAULT_SVG_AVATARS.length] };
}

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
    if (!lane || lane.status === "free" || lane.status === "finished" || (lane as any)?.tvMode === "sleep") {
      setActiveBanner(null);
      setCornerPopup(null);
      setKidsBossVictory(null);
      lastBannerKeyRef.current = "";
      if (bannerTimerRef.current) { clearTimeout(bannerTimerRef.current); bannerTimerRef.current = null; }
      if (cornerTimerRef.current) { clearTimeout(cornerTimerRef.current); cornerTimerRef.current = null; }
    }
  }, [lane?.id, lane?.status, (lane as any)?.tvMode]);



  // AUDIO_FIX_TV_V1: примитивные зависимости — нет лишних срабатываний
  const _laEntry = lane?.id != null
    ? (((settings as any)?.laneAudio || {})[lane.id] || ((settings as any)?.laneAudio || {})[String(lane.id)] || {})
    : {};
  const _laQ = Math.max(1, Math.min(4, Number(_laEntry.quality ?? (settings?.tvSettings as any)?.soundQuality ?? 3) || 3));
  const _laVol = typeof _laEntry.volume === "number" ? _laEntry.volume : 65;
  const _laMuted = typeof _laEntry.muted === "boolean" ? _laEntry.muted : undefined;

  React.useEffect(() => {
    tvSounds.init();
    if (typeof tvSounds.setQuality === "function") tvSounds.setQuality(_laQ);
    tvSounds.setVolume(Math.max(0, Math.min(1, _laVol / 100)));
    // По умолчанию звук включён, выключается только если явно задано muted === true
    tvSounds.setEnabled(_laMuted !== true);
  }, [lane?.id, _laQ, _laVol, _laMuted]);


    React.useEffect(() => {
    fetch("/api/themes/custom")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.themes)) {
          for (const t of d.themes) {
            if (t && t.id) (PLUGIN_THEMES as any)[t.id] = t;
          }
        }
      })
      .catch(() => {});
  }, []);

  const [audioBlocked, setAudioBlocked] = React.useState(false);

  // v4.4: разблокировка AudioContext по жесту пользователя без ошибок autoplay при загрузке
  React.useEffect(() => {
    const syncAudioState = () => {
      const ctx = (tvSounds as any)?.ctx;
      setAudioBlocked(!ctx || ctx.state !== "running");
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
    syncAudioState();
    const events = ["pointerdown", "keydown", "touchstart", "click", "mousedown"];
    events.forEach(ev => window.addEventListener(ev, unlock, { passive: true }));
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

  // Автоочистка кэша WebView и браузера во время простоя (когда дорожка свободна > 10 мин)
  const lastIdleCacheCleanRef = React.useRef<number>(0);
  // Плавный локальный опрос дорожки в автономном режиме Edge Failover (?edge=1) без перезагрузки WebView
  React.useEffect(() => {
    const isEdge = typeof window !== "undefined" && (
      window.location.search.includes("edge=1") ||
      window.location.hostname === "127.0.0.1"
    );
    if (!isEdge) return;
    const lid = Number((lane as any)?.id || 1);
    let alive = true;
    const iv = window.setInterval(async () => {
      if (!alive) return;
      try {
        const r = await fetch(`/api/lanes/${lid}`);
        if (!r.ok) return;
        const j = await r.json();
        const nextLane = j?.lane || (j?.status ? j : null);
        if (nextLane && typeof setLane === "function") {
          setLane((prev: any) => ({ ...(prev || {}), ...nextLane }));
        }
      } catch {}
    }, 900);
    return () => { alive = false; window.clearInterval(iv); };
  }, [(lane as any)?.id]);

  const _laneStatusForCache = String((lane as any)?.status || "free");
  React.useEffect(() => {
    const isIdle = _laneStatusForCache === "free" || _laneStatusForCache === "finished" || _laneStatusForCache === "time_expired";
    if (!isIdle) return;
    const t = window.setTimeout(() => {
      const now = Date.now();
      if (now - lastIdleCacheCleanRef.current < 30 * 60 * 1000) return;
      lastIdleCacheCleanRef.current = now;
      try {
        (window as any).KioskBridge?.clearWebCache?.();
        if ("caches" in window) {
          caches.keys().then((names) => names.forEach((n) => caches.delete(n))).catch(() => {});
        }
        console.log("[TvPanel] Idle cache cleanup executed");
      } catch {}
    }, 10 * 60 * 1000);
    return () => window.clearTimeout(t);
  }, [_laneStatusForCache]);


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
      console.log("[TV] order_rating opened:", { laneId: _lid, rows: (_or.rows || []).length, gamesCount: _or.gamesCount });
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
    if (Date.now() - orderRating.ts < 1200) return;
    if (orderRating.laneId && Number(orderRating.laneId) !== Number(lane?.id)) return;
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
          const nowSec = Date.now() / 1000;
          const valid = (j.messages || []).filter((m: any) => {
            if (m.expires_at && Number(m.expires_at) <= nowSec) return false;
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
  const urlParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const urlQuality = urlParams ? Number(urlParams.get("quality") || 0) : 0;
  const urlTheme = urlParams ? (urlParams.get("theme") || "").trim() : "";
  const _rawThemeId = urlTheme || (lane as any)?.theme || tvSettings.themeId || "modern-dark";
  const themeRef = React.useRef<string>(_rawThemeId);
  const [activeThemeId, setActiveThemeId] = React.useState<string>(_rawThemeId);
  React.useEffect(() => {
    if (_rawThemeId === activeThemeId) return;
    // Debounce: if theme bounces < 150ms, ignore (prevents phantom flashes)
    const t = setTimeout(() => {
      themeRef.current = _rawThemeId;
      setActiveThemeId(_rawThemeId);
      try { tvSounds.setTheme(_rawThemeId); } catch {}
      // При смене темы сбрасываем возможный залипший оверлей оборудования/граблей
      setTvMsg((prev) => (prev && prev.kind === "equipment_busy" ? null : prev));
      try { console.log("[TvPanel] theme changed:", _rawThemeId); } catch {}
    }, 150);
    return () => clearTimeout(t);
  }, [_rawThemeId, activeThemeId]);
  const theme = THEMES[activeThemeId] || THEMES["modern-dark"];
  React.useEffect(() => {
    try {
      tvSounds.init();
      tvSounds.setTheme(activeThemeId);
    } catch {}
  }, [activeThemeId]);
  const _isRakeNow = Boolean((lane as any)?.equipment_busy || (lane as any)?.equipmentBusy || lane?.rake_busy || lane?.rakeBusy);
  React.useEffect(() => {
    if (!_isRakeNow) {
      setTvMsg((prev) => (prev && prev.kind === "equipment_busy" ? null : prev));
    }
  }, [_isRakeNow]);
  const pgCfg = POSTGAME_CONFIGS[activeThemeId] || POSTGAME_CONFIGS["modern-dark"];
  const rawTvQuality = (urlQuality >= 1 && urlQuality <= 6)
    ? urlQuality
    : Math.max(1, Math.min(6, Number((tvSettings as any)?.quality ?? 3)));
  const [autoQualityCap, setAutoQualityCap] = React.useState<number>(6);
  const tvQuality = Math.max(1, Math.min(6, Math.min(rawTvQuality, autoQualityCap)));

  React.useEffect(() => {
    setAutoQualityCap(6);
  }, [rawTvQuality, activeThemeId]);

  React.useEffect(() => {
    try {
      console.log("TV_LEVEL_ACTIVE q=" + tvQuality + " theme=" + activeThemeId);
    } catch {}
  }, [tvQuality, activeThemeId]);

  React.useEffect(() => {
    if (tvQuality <= 1) return;
    let frames = 0;
    let lastTs = performance.now();
    let lowStreak = 0;
    let rafId = 0;
    const tick = (now: number) => {
      frames++;
      if (now - lastTs >= 3000) {
        const fps = (frames * 1000) / (now - lastTs);
        try { (window as any).__BOWSYS_TV_FPS__ = Math.round(fps); document.documentElement.dataset.tvFps = String(Math.round(fps)); if (document.hidden) return;
      console.log('TV_RAF_FPS=' + Math.round(fps) + ' q=' + tvQuality + ' theme=' + activeThemeId + ' rawQ=' + rawTvQuality); } catch {}
        frames = 0;
        lastTs = now;
        if (fps < 10) {
          lowStreak++;
          if (lowStreak >= 2) {
            lowStreak = 0;
            setAutoQualityCap((prev) => Math.max(1, Math.min(prev, tvQuality) - 1));
          }
        } else {
          lowStreak = 0;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [tvQuality, activeThemeId]);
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
        if (!_ts || _age > 60 || welcomeShownRef.current.has(_ts) || welcomeShownRef.current.has(Math.floor(_ts))) return;
        if (!cancelled) {
          welcomeShownRef.current.add(_ts);
          console.log("[TV] NEW_GAME_START — polling path (ts=", _ts, "age=", Math.round(_age), "s)");
          setWelcomeData(evt.data);
          try { const wt = String(l?.theme || evt.data?.theme || activeThemeId || "modern-dark"); tvSounds.setTheme(wt); tvSounds.welcome(wt); } catch {}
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
      if (d?.type === "TEST_SOUND") {
        const p = d.data || d;
        const targetLane = Number(p.lane_id ?? p.laneId ?? d.lane_id ?? 0);
        if (targetLane && lane?.id && targetLane !== Number(lane.id)) return;
        const sndType = String(p.sound || p.event || p.kind || p.type || "STRIKE").toUpperCase();
        const thId = String(p.theme || p.theme_id || p.themeId || activeThemeId || "modern-dark");
        const qVal = Number(p.quality ?? p.soundQuality ?? 0);
        console.log("[TV] TEST_SOUND play →", { sndType, thId, qVal, raw: p });
        try {
          if (qVal >= 1 && qVal <= 4) tvSounds.setQuality(qVal);
          tvSounds.setTheme(thId);
          tvSounds.unlock();
          if (sndType === "WELCOME" || sndType === "NEW_GAME_START") {
            tvSounds.welcome(thId);
          } else if (sndType === "GAME_OVER") {
            tvSounds.gameOver(thId);
          } else {
            const vIdx = Number(p.variant ?? 0);
            tvSounds.event(sndType, vIdx, thId);
          }
        } catch (e) { console.warn("[TV] TEST_SOUND error", e); }
        return;
      }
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
              const _wsTs = Number(d.data.ts || d.ts || 0);
              if (_wsTs > 0) welcomeShownRef.current.add(_wsTs);
              welcomeShownRef.current.add(Math.floor(Date.now() / 1000));
              console.log("[TV] NEW_GAME_START — WS path (deduped)");
              setWelcomeData(d.data);
              try { const wt = String(d.data?.theme || (lane as any)?.theme || activeThemeId || "modern-dark"); tvSounds.setTheme(wt); tvSounds.welcome(wt); } catch {}
              return;
            }
          }

          if (d?.type === "TV_MESSAGE" && d?.data) {
            const m = d.data;
            if (m.kind === "order_rating") {
              if (tvLastTs.current < Number(m.ts || 0)) tvLastTs.current = Number(m.ts || 0);
              let targetLane = m.lane_id;
              if (targetLane == null) {
                try {
                  const parsed = typeof m.content === "string" ? JSON.parse(m.content) : m.content;
                  targetLane = parsed?.laneId ?? parsed?.lane_id;
                } catch {}
              }
              if (targetLane == null || Number(targetLane) === Number(lane.id)) {
                handleOrderRatingMsg(m);
              }
              return;
            }
            if (m.lane_id == null || Number(m.lane_id) === Number(lane.id)) {
              if (tvLastTs.current < Number(m.ts || 0)) tvLastTs.current = Number(m.ts || 0);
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
  const [activeBanner, setActiveBanner] = useState<{ type: string; key: string; tone?: string; playerName?: string } | null>(null);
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
            setCornerPopup({ text: "ШЕСТЬ-СЕМЬ", emoji: "6️⃣7️⃣", id: Date.now() });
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
    const isAdult = activeBanner.tone === "adult";
    if (Math.random() > (isAdult ? 0.75 : 0.45)) return;
    const safeTone = isAdult ? "adult" : activeBanner.tone === "kids" ? "kids" : "standard";
    const pool = CORNER_MEMES[safeTone]?.[activeBanner.type] || CORNER_MEMES.standard[activeBanner.type];
    if (pool && pool.length > 0) {
      const meme = pool[Math.floor(Math.random() * pool.length)];
      setCornerPopup({ ...meme, id: Date.now() });
      if (cornerTimerRef.current) clearTimeout(cornerTimerRef.current);
      cornerTimerRef.current = setTimeout(() => setCornerPopup(null), isAdult ? 4500 : 2800);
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
      setPostGameVisible(true); try { tvSounds.gameOver(activeThemeId); } catch {}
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
        const resolvedTone = eb?.payload?.tone || (lane as any)?.tone || "standard";
        const plList = Array.isArray(lane?.players) ? lane.players : [];
        const _lsObj = (lane as any)?.lastShot || (lane as any)?.last_shot || {};
        let throwerName = String(
          eb?.payload?.player_name || eb?.payload?.playerName || eb?.player_name || _lsObj?.player_name || _lsObj?.playerName || ""
        ).trim();
        if (!throwerName && plList.length > 0) {
          const payloadIdx = eb?.payload?.player_index ?? eb?.payload?.playerIndex;
          if (typeof payloadIdx === "number" && plList[payloadIdx]) {
            throwerName = String(plList[payloadIdx]?.name || "").trim();
          } else {
            const curI = typeof (lane as any)?.currentPlayerIndex === "number" ? (lane as any).currentPlayerIndex : 0;
            const ballNow = Number((lane as any)?.ballInFrame ?? (lane as any)?.ball_in_frame ?? 1);
            const throwerIdx = (ballNow === 1 && plList.length > 1) ? (curI - 1 + plList.length) % plList.length : curI;
            throwerName = String(plList[throwerIdx]?.name || plList[curI]?.name || "").trim();
          }
        }
        // Защита от дублирования приветствия/прощания между серверным eventBanner и отслеживанием состава игроков
        if (eb.type === "PLAYER_JOINED" || eb.type === "PLAYER_LEFT") {
          const sig = `${eb.type}:${throwerName.toLowerCase()}`;
          const nowTs = Date.now();
          if (lastRosterEventRef.current.sig === sig && nowTs - lastRosterEventRef.current.ts < 6000) {
            return;
          }
          lastRosterEventRef.current = { sig, ts: nowTs };
          if (eb.type === "PLAYER_JOINED") {
            try { (tvSounds as any).welcome?.(activeThemeId); } catch {}
          }
        }
        const _bBall = Number(eb?.ball ?? eb?.payload?.ball ?? _lsObj?.ball ?? 0);
        const _bKnocked = Number(eb?.knocked ?? eb?.payload?.knocked ?? _lsObj?.knocked ?? -1);
        const _bPrev = Number(eb?.prev_count ?? eb?.payload?.prev_count ?? _lsObj?.prev_count ?? 10);
        const _bRem = Number(eb?.remaining ?? eb?.payload?.remaining ?? _lsObj?.remaining ?? -1);
        setActiveBanner({
          type: eb.type,
          key: bannerKey,
          tone: resolvedTone,
          playerName: throwerName,
          ball: _bBall,
          knocked: _bKnocked,
          prevCount: _bPrev,
          remaining: _bRem,
        } as any);
        
        const hold = (() => { try { return new URLSearchParams(window.location.search).has("hold"); } catch { return false; } })();
        const cfgBannerMs = Math.round(Number((settings?.tvSettings as any)?.bannerDurationSec || 3.6) * 1000);
        const durationMs = hold ? 60000 : (resolvedTone === "adult" ? Math.max(5000, cfgBannerMs) : cfgBannerMs);
        if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
        bannerTimerRef.current = setTimeout(() => { setActiveBanner(null); }, durationMs);
      }
    }
  }, [bannerKey]);
  // Приветствие/прощание при изменении состава игроков на активной дорожке (с защитой от дублей)
  const lastRosterEventRef = React.useRef<{ sig: string; ts: number }>({ sig: "", ts: 0 });
  const prevRosterRef = React.useRef<{ laneId: any; orderId: string; names: string[] }>({ laneId: null, orderId: "", names: [] });
  React.useEffect(() => {
    const lid = (lane as any)?.id ?? null;
    const oid = String((lane as any)?.order_id || (lane as any)?.orderId || "");
    const status = String((lane as any)?.status || "");
    const curNames = Array.isArray((lane as any)?.players)
      ? (lane as any).players.map((pl: any) => String(pl?.name || "").trim()).filter(Boolean)
      : [];
    if (status !== "busy") { prevRosterRef.current = { laneId: lid, orderId: oid, names: curNames }; return; }
    const prev = prevRosterRef.current;
    if (prev.laneId !== lid || prev.orderId !== oid || prev.names.length === 0) {
      prevRosterRef.current = { laneId: lid, orderId: oid, names: curNames }; return;
    }
    const added = curNames.filter((n: string) => !prev.names.includes(n));
    const removed = prev.names.filter((n: string) => !curNames.includes(n));
    prevRosterRef.current = { laneId: lid, orderId: oid, names: curNames };
    if (added.length === 0 && removed.length === 0) return;
    const resolvedTone = (lane as any)?.tone || "standard";
    const durationMs = resolvedTone === "adult" ? 5000 : 3600;
    const nowTs = Date.now();
    if (added.length > 0) {
      const nm = added[added.length - 1];
      const sig = `PLAYER_JOINED:${nm.toLowerCase()}`;
      if (lastRosterEventRef.current.sig === sig && nowTs - lastRosterEventRef.current.ts < 6000) return;
      lastRosterEventRef.current = { sig, ts: nowTs };
      setActiveBanner({ type: "PLAYER_JOINED", key: `join-${nm}-${nowTs}`, tone: resolvedTone, playerName: nm } as any);
      try { (tvSounds as any).welcome?.(activeThemeId); } catch {}
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = setTimeout(() => setActiveBanner(null), durationMs);
    } else if (removed.length > 0) {
      const nm = removed[removed.length - 1];
      const sig = `PLAYER_LEFT:${nm.toLowerCase()}`;
      if (lastRosterEventRef.current.sig === sig && nowTs - lastRosterEventRef.current.ts < 6000) return;
      lastRosterEventRef.current = { sig, ts: nowTs };
      setActiveBanner({ type: "PLAYER_LEFT", key: `leave-${nm}-${nowTs}`, tone: resolvedTone, playerName: nm } as any);
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = setTimeout(() => setActiveBanner(null), durationMs);
    }
  }, [(lane as any)?.id, (lane as any)?.status, (lane as any)?.players, (lane as any)?.order_id, (lane as any)?.orderId, activeThemeId]);



  const [kidsBossVictory, setKidsBossVictory] = React.useState<{
    emoji: string;
    title: string;
    subtitle: string;
    mascots: string[];
  } | null>(null);
  const kidsBossWonOrderRef = React.useRef<string>("");

  const kidsCoopState = React.useMemo(() => {
    const _plList = Array.isArray((lane as any)?.players) ? (lane as any).players : [];
    if (String((lane as any)?.tone || "") !== "kids" || _plList.length === 0) return null;
    const BOSS_MAP: Record<string, { emoji: string; name: string; action: string; winTitle: string; winSub: string }> = {
      kolobok: { emoji: "🦊", name: "Хитрая Лиса", action: "Перехитрим Лису", winTitle: "ХИТРАЯ ЛИСА ПЕРЕХИТРЕНА!", winSub: "Колобок и команда победили сказочное испытание!" },
      fixies: { emoji: "🤖", name: "Мега-Робот", action: "Зарядим батарейку", winTitle: "МЕГА-РОБОТ ЗАРЯЖЕН НА 100%!", winSub: "Тыдыщ! Вся команда сработала как настоящие Фиксики!" },
      "lego-classic": { emoji: "🦖", name: "Лего-Динозавр", action: "Соберём башню", winTitle: "СУПЕР-БАШНЯ ПОСТРОЕНА!", winSub: "Лего-Динозавр аплодирует Главным Строителям!" },
      cosmic: { emoji: "👽", name: "Космический Гость", action: "Запустим ракету", winTitle: "РАКЕТА ВЫШЛА НА ОРБИТУ!", winSub: "Космический гость в восторге от меткости экипажа!" },
      ocean: { emoji: "🐙", name: "Весёлый Осьминог", action: "Поднимем волну", winTitle: "МЕГА-ВОЛНА ПОКОРЕНА!", winSub: "Весёлый Осьминог хлопает всеми восемью щупальцами!" },
      minecraft: { emoji: "🐲", name: "Дракон Края", action: "Добудем алмазы", winTitle: "ДРАКОН КРАЯ ПОКОРЁН!", winSub: "Команда добыла целый сундук алмазов!" },
      "kids-pop": { emoji: "🦄", name: "Радужный Единорог", action: "Зажжём радугу", winTitle: "РАДУГА ЗАЖГЛАСЬ НА ВСЁ НЕБО!", winSub: "Волшебный Единорог дарит команде звёздный салют!" },
      "kids-pop-ultra-v2": { emoji: "🦄", name: "Волшебный Единорог", action: "Зажжём звёзды", winTitle: "ЗВЁЗДНЫЙ САЛЮТ ОТКРЫТ!", winSub: "Вся команда зажгла самую яркую звезду!" },
      "kids-cartoon": { emoji: "🐉", name: "Сонный Дракончик", action: "Разбудим Дракончика", winTitle: "ДРАКОНЧИК ПРОСНУЛСЯ И ТАНЦУЕТ!", winSub: "Такие громкие броски разбудили даже Дракончика!" },
      "cartoon-modern": { emoji: "🎨", name: "Клякса-Художник", action: "Раскрасим мир", winTitle: "ШЕДЕВР НАРИСОВАН!", winSub: "Вся дорожка сияет самыми яркими красками!" },
      popit: { emoji: "🫧", name: "Гигантский Поп-Ит", action: "Лопнем все пупырки", winTitle: "ВСЕ ПУПЫРКИ ЛОПНУЛИ!", winSub: "Супер-щелчок! Команда прошла Поп-Ит на 100%!" },
      labubu: { emoji: "🧸", name: "Сонный Лабубу", action: "Развеселим Лабубу", winTitle: "ЛАБУБУ ПРЫГАЕТ ОТ СЧАСТЬЯ!", winSub: "Команда развеселила плюшевого друга!" },
      russia: { emoji: "🐻", name: "Богатырский Мишка", action: "Покажем силушку", winTitle: "БОГАТЫРСКАЯ ПОБЕДА!", winSub: "Мишка жмёт лапу самым метким богатырям!" },
      "new-year": { emoji: "⛄", name: "Снежный Великан", action: "Зажжём ёлочку", winTitle: "ПРАЗДНИЧНАЯ ЁЛОЧКА ГОРИТ!", winSub: "Снежный Великан запускает новогодний фейерверк!" },
      futurama: { emoji: "🤖", name: "Робот Бендер", action: "Доставим посылку 3000", winTitle: "ПОСЫЛКА 3000 ГОДА ДОСТАВЛЕНА!", winSub: "Бендер и экипаж Экспресса празднуют победу!" },
      simpsons: { emoji: "🍩", name: "Мега-Пончик Гомера", action: "Соберём коробку пончиков", winTitle: "ВУ-ХУ! КОРОБКА ПОНЧИКОВ СОБРАНА!", winSub: "Гомер и вся команда Спрингфилда празднуют сладкую победу!" },
      marvel: { emoji: "🦾", name: "Дуговой Реактор", action: "Зарядим Реактор Старка", winTitle: "РЕАКТОР СТАРКА ЗАРЯЖЕН НА 100%!", winSub: "Мстители и ваша команда спасли галактику точными бросками!" },
      watermelon: { emoji: "🍉", name: "Гигантский Арбуз", action: "Разрежем Мега-Арбуз", winTitle: "УРА! МЕГА-АРБУЗ РАЗРЕЗАН!", winSub: "Мистер Арбуз угощает всю команду сладким летним фрешем!" },
      "tri-kota": { emoji: "🎂", name: "Праздничный Торт", action: "Испечём торт с Папой Котом", winTitle: "МИУ-МИУ-МИУ! ТОРТ ГОТОВ!", winSub: "Карамелька, Коржик и Компот поздравляют команду с вкусной победой!" },
      spongebob: { emoji: "🪼", name: "Король Медуз", action: "Поймаем Короля Медуз", winTitle: "Я ГОТОВ! КОРОЛЬ МЕДУЗ ПОЙМАН!", winSub: "Губка Боб и Патрик угощают всю команду свежими Крабсбургерами!" },
    };
    const boss = BOSS_MAP[activeThemeId] || {
      emoji: "🐉",
      name: "Сказочный Дракончик",
      action: "Победим вместе",
      winTitle: "КОМАНДНАЯ ЦЕЛЬ ДОСТИГНУТА!",
      winSub: "Вся команда вместе победила сказочное испытание!",
    };
    let totalKnockedPins = 0;
    for (const pl of _plList) {
      const frs = Array.isArray(pl.frames) ? pl.frames : [];
      for (const fr of frs) {
        const rls: number[] = Array.isArray(fr)
          ? fr.filter((v: any) => typeof v === "number")
          : (fr && Array.isArray((fr as any).rolls) ? (fr as any).rolls.filter((v: any) => typeof v === "number") : []);
        totalKnockedPins += rls.reduce((a, b) => a + b, 0);
      }
    }
    const goalPins = Math.max(40, _plList.length * 40);
    const pct = Math.min(100, Math.round((totalKnockedPins / goalPins) * 100));
    const won = totalKnockedPins >= goalPins;
    const curF = Math.max(1, Math.min(10, Number((lane as any)?.currentFrame ?? (lane as any)?.current_frame ?? 1)));
    const mascots = PLUGIN_THEMES[activeThemeId]?.banners?.emojis?._any || ["🦄", "🚀", "🐻", "🦁", "⭐", "🎉"];
    return { boss, totalKnockedPins, goalPins, pct, won, curF, mascots };
  }, [(lane as any)?.tone, (lane as any)?.players, activeThemeId, (lane as any)?.currentFrame, (lane as any)?.current_frame]);

  React.useEffect(() => {
    if (!kidsCoopState?.won) return;
    const orderSig = `${(lane as any)?.id || 0}:${String((lane as any)?.order_id || (lane as any)?.orderId || "")}`;
    if (kidsBossWonOrderRef.current === orderSig) return;
    kidsBossWonOrderRef.current = orderSig;
    setKidsBossVictory({
      emoji: kidsCoopState.boss.emoji,
      title: kidsCoopState.boss.winTitle,
      subtitle: kidsCoopState.boss.winSub,
      mascots: kidsCoopState.mascots,
    });
    try { (tvSounds as any).welcome?.(activeThemeId); } catch {}
    const t = setTimeout(() => setKidsBossVictory(null), 6500);
    return () => clearTimeout(t);
  }, [kidsCoopState?.won, activeThemeId, (lane as any)?.id, (lane as any)?.order_id, (lane as any)?.orderId]);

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
  const [expiredDismissed, setExpiredDismissed] = React.useState(false);
  const [expiredSecondsLeft, setExpiredSecondsLeft] = React.useState(45);
  React.useEffect(() => {
    if (tvMode !== "expired") {
      setExpiredDismissed(false);
      setExpiredSecondsLeft(45);
      return;
    }
    setExpiredDismissed(false);
    setExpiredSecondsLeft(45);
    const endAt = Date.now() + 45000;
    const hideTimer = setTimeout(() => setExpiredDismissed(true), 45000);
    const tickTimer = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setExpiredSecondsLeft(left);
    }, 1000);
    return () => {
      clearTimeout(hideTimer);
      clearInterval(tickTimer);
    };
  }, [tvMode, lane?.id]);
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

  // Хуки дуэли «Дорожка на дорожку» и «Зоны вылета» (строго ДО раннего return заставки)
  const _laneModeTop = String((lane as any)?.mode || "");
  const _isVsTop = Boolean(
    (lane as any)?.vsLane ||
    (lane as any)?.vs_lane ||
    (lane as any)?.battleId ||
    (lane as any)?.battle_id ||
    (lane as any)?.matchId ||
    (lane as any)?.match_id ||
    (lane as any)?.laneBattle ||
    ["vs", "battle", "lane_vs_lane"].includes(_laneModeTop)
  );
  const [vsOpponentInfo, setVsOpponentInfo] = React.useState<{ id: number; name: string; score: number } | null>(null);
  React.useEffect(() => {
    if (!_isVsTop) { setVsOpponentInfo(null); return; }
    const vsList: number[] = Array.isArray((lane as any)?.vsLanes) ? (lane as any).vsLanes : [];
    const oppId = vsList.find((x) => Number(x) !== Number(lane?.id));
    if (!oppId) return;
    let cancelled = false;
    const pollOpp = async () => {
      try {
        const r = await fetch(`/api/lanes/${oppId}?_t=${Date.now()}`, { cache: "no-store" });
        if (!r.ok) return;
        const j = await r.json();
        const ol = j?.lane;
        if (!ol || cancelled) return;
        const oPlayers = Array.isArray(ol.players) ? ol.players : [];
        const oSum = oPlayers.reduce((s: number, pl: any) => s + calcPlayerScore(pl), 0);
        const oScore = (ol.vsScoring === "avg" && oPlayers.length > 0) ? Math.round(oSum / oPlayers.length) : oSum;
        setVsOpponentInfo({
          id: Number(oppId),
          name: String(ol.teamName || `Дор. ${oppId}`),
          score: oScore,
        });
      } catch {}
    };
    pollOpp();
    const iv = setInterval(pollOpp, 2500);
    return () => { cancelled = true; clearInterval(iv); };
  }, [_isVsTop, lane?.id, (lane as any)?.vsLanes]);

  const dangerPlayerName = React.useMemo(() => {
    if (_laneModeTop !== "elimination") return "";
    const pList = Array.isArray(lane?.players) ? lane.players : [];
    const alive = pList.filter((pl: any) => !pl?.eliminated);
    if (alive.length <= 1) return "";
    // Оцениваем аутсайдера только среди игроков, завершивших текущий или последний завершённый фрейм
    const curF = Math.max(1, Number((lane as any)?.currentFrame ?? 1));
    const checkFrameIdx = alive.every((pl: any) => (pl.frames || [])[curF - 1]?.completed)
      ? curF - 1
      : curF - 2;
    if (checkFrameIdx < 0) return "";
    const sc = alive
      .map((pl: any) => {
        const fObj = (pl.frames || [])[checkFrameIdx];
        if (!fObj || !fObj.completed) return null;
        const fPts = typeof fObj.frame_score === "number"
          ? fObj.frame_score
          : (fObj.rolls || []).reduce((a: number, b: number) => a + b, 0);
        return { name: pl.name, fPts, tot: calcPlayerScore(pl) };
      })
      .filter(Boolean) as { name: string; fPts: number; tot: number }[];
    if (sc.length < 2) return "";
    sc.sort((a, b) => (a.fPts - b.fPts) || (a.tot - b.tot));
    return sc[0]?.name || "";
  }, [_laneModeTop, lane?.players, (lane as any)?.currentFrame]);

  const isDemoBoard = Boolean(urlParams && urlParams.get("demo") === "1");
  if ((!lane || lane.status === "free") && !isDemoBoard) {
    return (
      <div className="fixed inset-0 w-screen h-screen overflow-hidden flex flex-col">
        <div className="flex-1 w-full h-full min-h-0 overflow-hidden relative">
          {tvMode === "sleep"
            ? <SleepShow clubName={settings.clubName} laneId={lane?.id} clubLogo={settings.clubLogo} activeThemeId={activeThemeId} quality={Number((settings.tvSettings as any)?.quality ?? 3)} />
            : <StandbyShow laneId={lane?.id} clubName={settings.clubName} tone={(lane as any)?.tone || "standard"} activeThemeId={activeThemeId} clubLogo={settings.clubLogo} quality={tvQuality} standbyMode={(settings.tvSettings as any)?.standbyMode || "all"} slideSec={Number((settings.tvSettings as any)?.standbySlideSec ?? 9)} burnInProtection={(settings.tvSettings as any)?.oledBurnInProtection !== false} currency={settings.currency === "USD" ? "$" : settings.currency === "EUR" ? "€" : "₽"} />}
        </div>
        <AdPlayer lane={lane} settings={settings} activeThemeId={activeThemeId} tvMode={tvMode} />
        {orderRating && (
          <OrderRatingOverlay
            data={orderRating.data}
            themeId={activeThemeId}
            onClose={() => { setOrderRating(null); orderRatingSnapshotRef.current = null; }}
          />
        )}
      </div>
    );
  }

  const demoPlayers = Array.of(
    { id: "d1", name: "НЕО", totalScore: 184, frames: Array.of({ rolls: Array.of(10), completed: true, cumulative_score: 30, is_strike: true }, { rolls: Array.of(10), completed: true, cumulative_score: 60, is_strike: true }, { rolls: Array.of(9, 1), completed: true, cumulative_score: 80, is_spare: true }) },
    { id: "d2", name: "ТРИНИТИ", totalScore: 162, frames: Array.of({ rolls: Array.of(9, 1), completed: true, cumulative_score: 20, is_spare: true }, { rolls: Array.of(10), completed: true, cumulative_score: 48, is_strike: true }, { rolls: Array.of(8, 1), completed: true, cumulative_score: 57 }) },
    { id: "d3", name: "МОРФЕУС", totalScore: 149, frames: Array.of({ rolls: Array.of(8, 2), completed: true, cumulative_score: 19, is_spare: true }, { rolls: Array.of(7, 2), completed: true, cumulative_score: 28 }, { rolls: Array.of(10), completed: true, cumulative_score: 48, is_strike: true }) },
    { id: "d4", name: "АГЕНТ СМИТ", totalScore: 135, frames: Array.of({ rolls: Array.of(7, 1), completed: true, cumulative_score: 8 }, { rolls: Array.of(9, 1), completed: true, cumulative_score: 27, is_spare: true }, { rolls: Array.of(8, 1), completed: true, cumulative_score: 36 }) }
  );
  const activeLane: any = (isDemoBoard && (!lane || lane.status === "free"))
    ? { ...(lane || {}), id: lane?.id ?? 3, status: "busy", timeLeft: 45, standingPins: Array.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10), spd_cms: 780, currentFrame: 4, ballInFrame: 1, tariff: { name: "Стандарт" }, players: demoPlayers }
    : (lane || { id: 3, status: "busy", timeLeft: 45, standingPins: Array.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10), spd_cms: 780, currentFrame: 1, ballInFrame: 1, players: Array.of() });

  const rawTimeLeft = typeof activeLane.timeLeft === 'number' && !isNaN(activeLane.timeLeft) ? activeLane.timeLeft : 0;
  const isCritical = activeLane.status === "busy" && rawTimeLeft <= 3;
  const isPaused = activeLane.status === "paused";
  const isSettlement = activeLane.status === "settlement";
  const isFinished = activeLane.status === "finished" || activeLane.gameOver === true;
  const isTimeExpired = activeLane.status === "time_expired" || Boolean((activeLane as any).timeExpired);
  const isExpiredNow = isFinished || isTimeExpired;

  const players = Array.isArray(activeLane.players) ? activeLane.players : Array.of();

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

  const isLaneVsLane = Boolean(
    (activeLane as any)?.battleId || (activeLane as any)?.battle_id ||
    (activeLane as any)?.vsLane || (activeLane as any)?.vs_lane ||
    ["vs","battle","lane_vs_lane"].includes(String((activeLane as any)?.mode || ""))
  );
  const isEliminationMode = String((activeLane as any)?.mode || "") === "elimination";
  const isKidsMode = String((activeLane as any)?.tone || "") === "kids";
  const eliminationRule = String((activeLane as any)?.eliminationRule || (activeLane as any)?.elimination_rule || "knockout");
  const rawTeamSum = players.reduce((sum, p) => sum + calcPlayerScore(p), 0);
  const totalTeamScore = (isLaneVsLane && (activeLane as any)?.vsScoring === "avg" && players.length > 0)
    ? Math.round(rawTeamSum / players.length) : rawTeamSum;

  const rawSpdCms = typeof activeLane.spd_cms === 'number' && !isNaN(activeLane.spd_cms) ? activeLane.spd_cms : 700;
  const speedScale = Number((settings as any)?.gameSettings?.ballSpeedScale ?? 1) || 1;
  const speedKmh = ((typeof (activeLane as any).speedKmh === 'number' && !isNaN((activeLane as any).speedKmh))
    ? Number((activeLane as any).speedKmh)
    : ((rawSpdCms * 3.6) / 100)) * speedScale;
  const speedDisplay = isNaN(speedKmh) ? "24.5" : speedKmh.toFixed(1);
  const speedBarWidth = isNaN(rawSpdCms) ? 50 : Math.min(100, Math.max(10, (rawSpdCms / 1200) * 100));

  const _lsFoot = (activeLane as any)?.lastShot || (activeLane as any)?.last_shot || {};
  const _lsBall = Number(_lsFoot?.ball || 0);
  const _lsKnocked = typeof _lsFoot?.knocked === "number" ? _lsFoot.knocked : -1;
  const _lsPrev = Number(_lsFoot?.prev_count || 10);
  const _lsRem = typeof _lsFoot?.remaining === "number"
    ? _lsFoot.remaining
    : (Array.isArray(activeLane.standingPins) ? activeLane.standingPins.length : 10);

  const tvScale = typeof tvSettings?.scale === 'number' && !isNaN(tvSettings.scale) ? tvSettings.scale : 100;

  return (
    <div 
      key={`tv-${activeThemeId}`}
      className={cn("tv-root h-full flex flex-col overflow-hidden selection:bg-blue-500/30 relative", `tv-mode-${tvMode}`, theme.bg, theme.textPrimary, theme.fontFamily, densityClass, `tv-theme-${activeThemeId}`, `tv-q${tvQuality}`,
        activeBanner && !postGameVisible && isShatterType(activeBanner.type) && "tv-screen-shake")}
      style={{
        ...(tvScale !== 100 ? { transform: `scale(${tvScale / 100})`, transformOrigin: 'top center' } : {}),
        "--tv-score-font-scale": String(settings?.tvSettings?.scoreFontScale ?? 100),
      } as React.CSSProperties}
     data-quality={tvQuality}
     data-players={players.length}>
      {(theme as any).customCss && <style dangerouslySetInnerHTML={{ __html: (theme as any).customCss }} />}
      {(theme as any).fxClass
        ? <div className={cn("tv-theme-fx", (theme as any).fxClass)} aria-hidden="true" />
        : (tvQuality >= 3 && <div className={cn("tv-theme-fx", `tv-theme-fx--${activeThemeId}`)} aria-hidden="true" />)}
      {Boolean((activeLane as any)?.edgeFailover) && (
        <div className="fixed top-3 right-3 z-[120] px-3 py-1 rounded-full bg-amber-500/90 text-slate-950 font-black text-[11px] uppercase tracking-wider shadow-lg flex items-center gap-1.5 backdrop-blur-xs">
          <span className="inline-block size-2 rounded-full bg-slate-950 animate-ping" />
          <span>Автономный режим дорожки (Edge)</span>
        </div>
      )}
      {!postGameVisible && activeLane.status !== "busy" && (activeLane.status === "time_expired" || activeLane.status === "finished" || Boolean((activeLane as any).timeExpiredMessage || (activeLane as any).time_expired_message)) && (
        <div className="fixed inset-x-0 bottom-6 z-[250] flex justify-center px-4 pointer-events-none">
          <div className="px-8 py-5 rounded-2xl bg-slate-950/95 border-2 border-amber-400 text-center shadow-[0_0_50px_rgba(251,191,36,0.65)] backdrop-blur-md max-w-4xl w-full">
            <div className="text-amber-300 font-black text-2xl md:text-3xl uppercase tracking-wider">
              ⏳ Время игры окончено
            </div>
            <div className="text-white font-bold text-base md:text-xl mt-1.5">
              Для продления игры обратитесь к администратору
            </div>
          </div>
        </div>
      )}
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
            className="absolute inset-0 z-[100] bg-slate-900/80  flex items-center justify-center"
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
            {(pgCfg as any)?.winnerBadge && (
              <span className="mb-2 px-4 py-1 rounded-full bg-black/50 border border-white/25 text-xs font-black uppercase tracking-[0.22em] text-cyan-300 shadow-lg">
                {(pgCfg as any).winnerBadge}
              </span>
            )}
            <div className="tv-postgame-trophy">{pgCfg?.trophy ? <span className="text-7xl leading-none">{pgCfg.trophy}</span> : <IconTrophy className="w-1/2 h-1/2" />}</div>
            <h2 className={`${pgCfg?.titleClass || "text-white"} font-black uppercase italic tracking-tight leading-tight px-4 max-w-[92vw] break-words`} style={{ fontSize: "clamp(22px, 3.4vw, 52px)" }}>
              {(activeLane as any)?.mode === "game" && (activeLane as any)?.gameCountLeft === 0
                ? "ТУРНИР ЗАВЕРШЁН"
                : (activeLane as any)?.mode === "game" && (activeLane as any)?.gameCountLeft > 0
                  ? `ПАРТИЯ ${(activeLane as any).gameCountPlayed}/${(activeLane as any).gameCountPlayed + (activeLane as any).gameCountLeft}`
                  : (pgCfg?.title || "Партия завершена")}
            </h2>
            {(pgCfg as any)?.subtitle && (
              <p className="mt-1 text-sm md:text-base font-extrabold uppercase tracking-[0.18em] text-fuchsia-200/90">
                {(pgCfg as any).subtitle}
              </p>
            )}
            <p className="uppercase tracking-[0.35em] text-amber-300/90 font-bold" style={{ fontSize: "clamp(9px, 0.8vw, 13px)" }}>
              Дорожка {(activeLane as any)?.id}
            </p>
          </div>

          {isLaneVsLane && vsOpponentInfo && (
            <div className="w-full max-w-3xl mt-4 px-6 py-4 rounded-3xl bg-slate-900/90 border-2 border-cyan-400/70 shadow-[0_0_40px_rgba(34,211,238,0.3)] relative z-10 text-center">
              <div className="text-xs font-black uppercase tracking-[0.25em] text-cyan-300 mb-2">⚔️ Итоги дуэли дорожек</div>
              <div className="flex items-center justify-center gap-6 text-2xl md:text-3xl font-black">
                <span className={totalTeamScore >= vsOpponentInfo.score ? "text-emerald-300" : "text-white"}>
                  {String((activeLane as any)?.teamName || `Дор. ${activeLane?.id}`)}: {totalTeamScore}
                </span>
                <span className="text-sm text-white/50">VS</span>
                <span className={vsOpponentInfo.score > totalTeamScore ? "text-emerald-300" : "text-white/85"}>
                  {vsOpponentInfo.name}: {vsOpponentInfo.score}
                </span>
              </div>
              <div className="mt-1.5 text-sm font-black uppercase tracking-wider text-amber-300">
                {totalTeamScore > vsOpponentInfo.score
                  ? `🏆 Победа дорожки ${activeLane?.id}!`
                  : totalTeamScore < vsOpponentInfo.score
                  ? `🏆 Победа дорожки ${vsOpponentInfo.id}!`
                  : "🤝 Боевая ничья!"}
              </div>
            </div>
          )}

          <div className="grid gap-3 w-full mt-5 relative z-10"
               style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", maxWidth: "min(96vw, 1500px)" }}>
            <div className="tv-result-card tv-result-card--gold">
              <h3>Итоги партии</h3>
              <table className="w-full">
                <tbody>
                  {((activeLane as any)?.gameResults || []).map((r: any) => (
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
              {Array.isArray((activeLane as any)?.tournamentRanking) && (activeLane as any).tournamentRanking.length > 0 ? (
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
                    {(activeLane as any).tournamentRanking.slice(0, 5).map((t: any) => (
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
              {Array.isArray((activeLane as any)?.clubRecords?.best) && (activeLane as any).clubRecords.best.length > 0 ? (
                <table className="w-full text-sm">
                  <tbody>
                    {(activeLane as any).clubRecords.best.slice(0, 5).map((b: any, i: number) => (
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
            const firstPlayerRaw = ((activeLane as any)?.players || [])[0];
            const firstPlayerName = (typeof firstPlayerRaw === "string"
              ? firstPlayerRaw
              : firstPlayerRaw?.name) || "Игрок 1";
            const isSessionTimeEnded = isTimeExpired || ((activeLane as any)?.mode === "time" && rawTimeLeft <= 0);
            const isTournamentFinished = (activeLane as any)?.mode === "game" && Number((activeLane as any)?.gameCountLeft) === 0;
            const isTournamentNext = (activeLane as any)?.mode === "game" && Number((activeLane as any)?.gameCountLeft) > 0;
            const nextSetText = isTournamentNext
              ? `${firstPlayerName}, катите шар — начнётся партия ${(activeLane as any).gameCountPlayed + 1}/${(activeLane as any).gameCountPlayed + (activeLane as any).gameCountLeft}!`
              : `${firstPlayerName}, катите шар — начнётся новая игра!`;

            return (
              <div className="mt-6 text-center relative z-10 w-full max-w-5xl mx-auto px-4">
                {isSessionTimeEnded ? (
                  <div className="inline-flex flex-col items-center gap-2 px-8 py-5 rounded-3xl bg-slate-950/90 border-4 border-amber-400 shadow-[0_0_55px_rgba(251,191,36,0.65)]">
                    <p className="font-black uppercase italic text-amber-300 tracking-tight leading-tight"
                       style={{ fontSize: "clamp(24px, 3.1vw, 50px)" }}>
                      ⏳ Время игры окончено
                    </p>
                    <p className="font-extrabold uppercase tracking-[0.18em] text-white"
                       style={{ fontSize: "clamp(14px, 1.5vw, 24px)" }}>
                      Для продления игры обратитесь к администратору
                    </p>
                  </div>
                ) : isTournamentFinished ? (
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

      {/* ═══ ПЛАВАЮЩАЯ ПОДСКАЗКА СТАРТА НОВОЙ ПАРТИИ ПОСЛЕ ТАЙМАУТА ОКНА ИТОГОВ ═══ */}
      <style>{`
        @keyframes bowsysFloatNextGame {
          0%   { transform: translate3d(-18vw, 18vh, 0) scale(0.98); }
          25%  { transform: translate3d(16vw, 6vh, 0) scale(1.02); }
          50%  { transform: translate3d(18vw, -16vh, 0) scale(0.99); }
          75%  { transform: translate3d(-16vw, -6vh, 0) scale(1.02); }
          100% { transform: translate3d(-18vw, 18vh, 0) scale(0.98); }
        }
        .bowsys-float-next-game {
          animation: bowsysFloatNextGame 16s ease-in-out infinite;
          will-change: transform;
        }
      `}</style>
      {(() => {
        const isTournamentEnd = (activeLane as any)?.mode === "game" && Number((activeLane as any)?.gameCountLeft) === 0;
        const firstPlayer = players.find((p: any) => p && !p.eliminated) || players[0];
        const firstPlayerName = String(firstPlayer?.name || "1-Й ИГРОК").trim();
        if (!isFinished || postGameVisible || isTournamentEnd || players.length === 0) return null;

        const plTheme = (PLUGIN_THEMES as any)?.[activeThemeId] || {};
        const badgeEmoji = plTheme.idle?.emoji || "🎳";
        const borderCol = plTheme.welcome?.borderColor || "#facc15";
        const glowCol = theme.glowColor || "rgba(250,204,21,0.55)";

        return (
          <div className="fixed inset-0 z-40 pointer-events-none flex items-center justify-center overflow-hidden">
            <div
              className={cn(
                "bowsys-float-next-game px-7 py-5 rounded-3xl border-4 shadow-2xl backdrop-blur-md text-center max-w-2xl mx-4",
                theme.cardBg,
                theme.textPrimary
              )}
              style={{
                borderColor: borderCol,
                boxShadow: `0 0 36px ${glowCol}, 0 18px 40px rgba(0,0,0,0.65)`,
              }}
            >
              <div className="flex items-center justify-center gap-3 mb-1.5">
                <span className="text-3xl sm:text-4xl animate-bounce">{badgeEmoji}</span>
                <span
                  className={cn(
                    "text-xs sm:text-sm font-black uppercase tracking-widest px-3 py-1 rounded-full text-white",
                    theme.accent
                  )}
                >
                  ПАРТИЯ ЗАВЕРШЕНА · СЛЕДУЮЩАЯ ИГРА
                </span>
                <span className="text-3xl sm:text-4xl animate-bounce">🎳</span>
              </div>
              {(isTimeExpired || ((activeLane as any)?.mode === "time" && rawTimeLeft <= 0)) ? (
                <>
                  <div className="text-xl sm:text-3xl font-black tracking-wide leading-snug drop-shadow text-amber-300">
                    ⏳ ВРЕМЯ ИГРЫ ОКОНЧЕНО
                  </div>
                  <div className="mt-1.5 text-lg sm:text-2xl font-extrabold opacity-95">
                    ДЛЯ ПРОДЛЕНИЯ ОБРАТИТЕСЬ К АДМИНИСТРАТОРУ
                  </div>
                </>
              ) : (
                <>
                  <div className="text-xl sm:text-3xl font-black tracking-wide leading-snug drop-shadow">
                    ДЛЯ НАЧАЛА НОВОЙ ПАРТИИ
                  </div>
                  <div className={cn("mt-1 text-2xl sm:text-4xl font-black uppercase tracking-wider", theme.accentText)}>
                    {firstPlayerName}
                  </div>
                  <div className="mt-1 text-lg sm:text-2xl font-extrabold opacity-95">
                    ДОЛЖЕН КАТИТЬ ШАР!
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })()}

      {typeof document !== "undefined" && document.body && activeBanner && !postGameVisible && !welcomeData && !orderRating && !isPaused && !isSettlement && tvMode !== "expired" && tvMode !== "sleep" && createPortal(
        <>
          {isShatterType(activeBanner.type) && tvQuality >= 2 && <Shatter />}
          <EventBanner type={activeBanner.type} laneKey={activeBanner.key} tone={activeBanner.tone || (activeLane as any)?.tone || "standard"} quality={tvQuality} themeId={activeThemeId} playerName={activeBanner.playerName} />
          {(activeBanner as any)?.knocked >= 0 && (activeBanner as any)?.ball >= 2 && (
            <div className="mt-2 px-4 py-1.5 rounded-full bg-slate-800/90 border border-slate-600 text-white text-xs font-bold flex items-center gap-2 shadow-lg backdrop-blur-md">
              <span className="text-blue-400">{(activeBanner as any).ball === 3 ? "3-й бонусный бросок" : "2-й бросок"}</span>
              <span className="text-slate-300">
                {(activeBanner as any).remaining === 0 
                  ? `Добил все ${(activeBanner as any).prevCount} кеглей!` 
                  : `Сбито ${(activeBanner as any).knocked} из ${(activeBanner as any).prevCount} (осталось ${(activeBanner as any).remaining})`}
              </span>
            </div>
          )}
        </>,
        document.body
      )}

      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full opacity-35 pointer-events-none" style={{ backgroundColor: theme.glowColor }} />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full opacity-35 pointer-events-none" style={{ backgroundColor: theme.glowColor }} />

      {/* Header */}
      <header
        className={cn("relative z-10 flex items-center justify-between px-6 py-2 border-b border-white/5 ", theme.headerBg)}
        style={{
          filter: (activeLane.status === "finished")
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
            <h1 className={cn("text-2xl font-black uppercase tracking-tighter italic", ["kill-bill","pro-league","fixies","military","kolobok","avatar","new-year"].includes(activeThemeId) && "text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)")}><ClubLogo settings={settings} />{settings.clubName}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <p className={cn("font-bold uppercase tracking-[0.2em] text-xs", theme.textSecondary)}>Дорожка {activeLane.id} • {activeLane.tariff?.name || "Стандарт"}{(settings as any)?.clubTagline ? ` • ${(settings as any).clubTagline}` : ""}</p>
              {(settings?.tvSettings as any)?.showThemeBadge !== false && (() => {
                const _pl = PLUGIN_THEMES[activeThemeId];
                const _baseNames: Record<string, { emoji: string; name: string }> = {
                  "modern-dark": { emoji: "🎳", name: "Тёмная" },
                  "classic-wood": { emoji: "🍺", name: "Классика" },
                  "neon-night": { emoji: "⚡", name: "Неон" },
                  "minimal-light": { emoji: "⚪", name: "Светлая" },
                };
                const _meta = _pl ? { emoji: _pl.emoji, name: _pl.name } : (_baseNames[activeThemeId] || { emoji: "🎨", name: activeThemeId });
                return (
                  <span
                    className={cn("inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/20 bg-black/35 backdrop-blur-md whitespace-nowrap shrink-0", theme.accentText)}
                    title="Активная тема оформления"
                  >
                    <span>{_meta.emoji}</span>
                    <span>{_meta.name}</span>
                  </span>
                );
              })()}
              {(activeLane as any)?.mode === "game" && ((activeLane as any)?.gameCountPlayed + (activeLane as any)?.gameCountLeft) > 0 && (
                <span className="px-2 py-0.5 rounded bg-amber-500/30 text-amber-200 text-[10px] font-black uppercase tracking-widest" title="Турнир">🏆 {(activeLane as any).gameCountPlayed}/{(activeLane as any).gameCountPlayed + (activeLane as any).gameCountLeft}</span>
              )}
              {isEliminationMode && (
                <span className="px-2.5 py-0.5 rounded-full bg-rose-600/80 border border-rose-300/60 text-white text-[10px] font-black uppercase tracking-widest shadow">
                  {eliminationRule === "lives" ? "❤️ На вылет · 3 жизни" : "💀 На вылет"} · В игре: {players.filter((p: any) => !p?.eliminated).length}/{players.length}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Верхний футер: предупреждение о граблях или таймер */}
        {(activeLane as any)?.rakeBusy && activeLane.status === "busy" ? (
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
          {(activeLane as any)?.tone === "kids" && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow-md border-2 border-white">
              <span>🎈</span>
              <span>ДЕТСКИЙ РЕЖИМ</span>
            </div>
          )}
          {(activeLane as any)?.tone === "adult" && (
            <div className="tv-adult-badge inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/95 text-rose-100 border-2 border-rose-500 shadow-[0_0_16px_rgba(244,63,94,0.65)]" title="Взрослый режим: нецензурная лексика">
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
              const _btn = (e.currentTarget ?? e.target) as HTMLElement | null; if (_btn) _btn.textContent = tvSounds.isEnabled ? "🔊" : "🔇";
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
          {isLaneVsLane && (
            <>
            {vsOpponentInfo && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/45 border border-white/20">
                <span className="text-[11px] font-black text-white tabular-nums">⚔️ {String((activeLane as any)?.teamName || `Дор. ${activeLane?.id}`)}: {totalTeamScore}</span>
                <span className="text-[9px] font-black text-white/50">VS</span>
                <span className="text-[11px] font-black text-white/85 tabular-nums">{vsOpponentInfo.name}: {vsOpponentInfo.score}</span>
                <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-black tabular-nums", totalTeamScore >= vsOpponentInfo.score ? "bg-emerald-500/25 text-emerald-300" : "bg-rose-500/25 text-rose-300")}>
                  {totalTeamScore >= vsOpponentInfo.score ? `+${totalTeamScore - vsOpponentInfo.score}` : `${totalTeamScore - vsOpponentInfo.score}`}
                </span>
              </div>
            )}
              <div className="text-right">
              <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", theme.textSecondary)}>Текущий счет</p>
              <p className={cn("text-3xl font-black tabular-nums", theme.accentText, scoreBump && "tv-score-bump")}>
                {totalTeamScore}
              </p>
            </div>
            <div className="w-px h-8 bg-white/10" />
            </>
          )}
          <div className="text-right">
            <BallIndicator lane={activeLane} themeId={activeThemeId} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className="flex-1 tv-main p-4 xl:p-8 flex flex-col gap-4 relative z-10 overflow-hidden"
        style={{
          filter: (activeLane.status === "finished")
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
          tone={(activeLane as any)?.tone || "standard"}
          durationSec={Number((settings as any)?.tvSettings?.welcomeScreenDurationSec ?? 12)}
          showAvatars={(settings as any)?.tvSettings?.showPlayerAvatars !== false}
          onClose={() => setWelcomeData(null)}
        />
      )}
      {/* Тематическая победная анимация при достижении командной цели */}
      {kidsBossVictory && (
        <div className="fixed inset-0 z-[170] pointer-events-none flex items-center justify-center px-6 select-none">
          <div className="relative w-full max-w-[min(88vw,1060px)] rounded-[2.5rem] px-10 py-8 bg-slate-950/92 backdrop-blur-xl border-4 border-amber-300 shadow-[0_0_90px_rgba(251,191,36,0.85),0_25px_70px_rgba(0,0,0,0.95)] text-center overflow-hidden animate-[popIn_0.35s_ease-out]">
            <div
              className="absolute inset-0 opacity-30 pointer-events-none"
              style={{
                background: "radial-gradient(circle at 50% 45%, #facc15, #ec4899 45%, transparent 75%)",
              }}
            />
            <div className="relative z-10">
              <div className="flex justify-center gap-4 mb-3 text-4xl md:text-5xl">
                {kidsBossVictory.mascots.slice(0, 5).map((m, i) => (
                  <span key={i} className="animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}>
                    {m}
                  </span>
                ))}
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-400 text-slate-950 text-xs md:text-sm font-black uppercase tracking-[0.2em] mb-3 shadow">
                <span>🏆</span>
                <span>КОМАНДНАЯ ПОБЕДА!</span>
              </div>
              <div className="flex items-center justify-center gap-4 mb-2">
                <span className="text-5xl md:text-6xl animate-bounce">{kidsBossVictory.emoji}</span>
                <h2
                  className="font-black uppercase text-amber-200 leading-tight"
                  style={{
                    fontSize: "clamp(1.7rem, 3.6vw, 3.8rem)",
                    textShadow: "0 0 30px rgba(251,191,36,0.9), 0 4px 12px rgba(0,0,0,0.95)",
                  }}
                >
                  {kidsBossVictory.title}
                </h2>
                <span className="text-5xl md:text-6xl animate-bounce">🎉</span>
              </div>
              <p className="text-base md:text-xl font-bold text-white/95">
                {kidsBossVictory.subtitle}
              </p>
            </div>
          </div>
        </div>
      )}
      
        {/* Score Table */}
        <div className={cn(
          "border rounded-[2rem] overflow-hidden  flex flex-col shadow-2xl",
          players.length <= 2 ? "my-auto w-full" : "flex-1",
          theme.cardBg,
          theme.cardBorder
        )}>
          {kidsCoopState && (settings?.tvSettings as any)?.kidsCoopGoalEnabled !== false && (
            <div className="px-6 py-1.5 bg-slate-950/75 border-b border-white/10 flex items-center gap-3 text-xs font-black">
              <span className="text-base leading-none shrink-0">{kidsCoopState.won ? "🏆" : kidsCoopState.boss.emoji}</span>
              <span className="text-amber-300 uppercase tracking-wider shrink-0 truncate max-w-[34vw]">
                {kidsCoopState.won ? `${kidsCoopState.boss.name} побеждён!` : `Цель: ${kidsCoopState.boss.action}`}
              </span>
              <div className="flex-1 h-2.5 rounded-full bg-white/15 overflow-hidden p-0.5 border border-white/20">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${kidsCoopState.pct}%`,
                    background: kidsCoopState.won
                      ? "linear-gradient(90deg, #34d399, #facc15, #f472b6)"
                      : "linear-gradient(90deg, #38bdf8, #a855f7, #f59e0b)",
                  }}
                />
              </div>
              <span className="text-white/90 tabular-nums shrink-0">
                {kidsCoopState.totalKnockedPins}/{kidsCoopState.goalPins} ({kidsCoopState.pct}%)
              </span>
              <span className="text-white/60 shrink-0 hidden sm:inline">
                {kidsCoopState.mascots[0] || "🦄"} Фрейм {kidsCoopState.curF}/10
              </span>
            </div>
          )}
          <table className={cn("w-full border-collapse tv-score-table", players.length > 2 && "h-full")}>
            <colgroup>
              <col style={{ width: "24%" }} />
              {Array.from({ length: 9 }).map((_, i) => <col key={i} style={{ width: "6.5%" }} />)}
              <col style={{ width: "8%" }} />
              <col style={{ width: "9.5%" }} />
            </colgroup>
            <thead>
              <tr className={cn("text-xs font-black tracking-[0.2em] uppercase", theme.tableHeaderBg, theme.textSecondary)}>
                <th className="py-0.5 px-10 text-left border-b border-white/5 tv-player-head">Игрок</th>
                {Array.from({ length: 10 }).map((_, i) => (
                  <th key={i} className="border-l border-b border-white/5 text-center">{i + 1}</th>
                ))}
                <th className={cn("border-l border-b border-white/5 text-right px-3 bg-white/5", theme.accentText)}>Итого</th>
              </tr>
            </thead>
            <tbody className="text-2xl font-black tv-score-body h-full">
              <AnimatePresence mode="popLayout">
                {players.map((player, idx) => {
                  const totalScore = calcPlayerScore(player);
                  const isCurrent = idx === currentPlayerIdx;
                  const isLeader = player.name === leaderName && totalScore > 0;

                  const kidsMascotPool = KIDS_THEME_MASCOTS[activeThemeId] || ["🦄", "🚀", "🐻", "🦁", "🐶", "🦊"];
                  const kidsAvatarEmoji = kidsMascotPool[idx % kidsMascotPool.length];
                  const kidsStickers: string[] = [];
                  if (isKidsMode) {
                    const pFrames = Array.isArray(player.frames) ? player.frames : [];
                    let strikes = 0;
                    let spares = 0;
                    let maxStreak = 0;
                    let curStreak = 0;
                    let completedCnt = 0;
                    let cleanFrames = 0;
                    for (const fr of pFrames) {
                      const rolls: number[] = Array.isArray(fr)
                        ? fr.filter((v: any) => typeof v === "number")
                        : (fr && Array.isArray((fr as any).rolls) ? (fr as any).rolls.filter((v: any) => typeof v === "number") : []);
                      const isDone = Boolean(fr && typeof fr === "object" && (fr as any).completed);
                      if (isDone) completedCnt++;
                      if (rolls[0] === 10) {
                        strikes++;
                        curStreak++;
                        if (curStreak > maxStreak) maxStreak = curStreak;
                      } else {
                        curStreak = 0;
                        if (rolls.length >= 2 && (rolls[0] + rolls[1] === 10)) spares++;
                      }
                      if (isDone && !rolls.includes(0)) cleanFrames++;
                    }
                    if (maxStreak >= 2) kidsStickers.push("🔥 Серия!");
                    else if (strikes >= 1) kidsStickers.push("⚡ Страйк!");
                    if (spares >= 1) kidsStickers.push("🎯 Снайпер");
                    if (completedCnt >= 3 && cleanFrames === completedCnt) kidsStickers.push("🌟 Без промахов");
                  }

                  return (
                    <motion.tr 
                      key={player.name}
                      initial={{ opacity: 1, x: 0 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0 }}
                      className={cn(
                        "border-b border-white/5 transition-colors group",
                        players.length <= 2 && "h-28 xl:h-32",
                        (player as any)?.eliminated ? "opacity-45 grayscale bg-black/25" : (isCurrent ? cn(theme.tableRowActive, "tv-row-current") : theme.tableRowHover)
                      )}
                    >
                      <td className="py-4 px-6 tv-player-cell">
                        <div className="flex items-center gap-4">
                          {(() => {
                            const themeAv = (settings?.tvSettings as any)?.showPlayerAvatars !== false ? getThemePlayerAvatar(activeThemeId, idx, player) : { avatar: "", emoji: "" };
                            const hasSvgAvatar = Boolean(themeAv.avatar);
                            return (
                              <div className={cn(
                                "size-12 rounded-xl flex items-center justify-center font-black tv-avatar transition-transform overflow-hidden shrink-0",
                                (isKidsMode || hasSvgAvatar) ? "text-3xl rounded-2xl border-2" : "text-xl",
                                isCurrent
                                  ? (isKidsMode ? "bg-amber-400 border-white text-slate-950 scale-110 shadow-lg animate-bounce" : cn(theme.accent, "border-white/80 text-white scale-105 shadow-lg"))
                                  : ((isKidsMode || hasSvgAvatar) ? "bg-white/15 border-white/30" : cn("bg-white/5", theme.textSecondary))
                              )}>
                                {hasSvgAvatar ? (
                                  <img src={themeAv.avatar} alt={String(player.name || "")} className="w-full h-full object-cover" />
                                ) : isKidsMode ? (
                                  kidsAvatarEmoji
                                ) : themeAv.emoji ? (
                                  <span className="text-2xl leading-none">{themeAv.emoji}</span>
                                ) : (
                                  idx + 1
                                )}
                              </div>
                            );
                          })()}
                          <div className="flex flex-col min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              {(() => {
                                const rawNm = String(player.name || "");
                                const isBirthdayKid = (settings?.tvSettings as any)?.birthdayCrownEnabled !== false && /🎂|\(др\)|именинник/i.test(rawNm);
                                const cleanNm = rawNm.replace(/\s*🎂|\s*\(др\)|\s*именинник/gi, "").trim() || rawNm;
                                return (
                                  <>
                                    <span className={cn(
                                      "uppercase italic tracking-tight tv-player-name",
                                      isBirthdayKid ? "text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.75)]" : (isCurrent ? theme.textPrimary : theme.textSecondary)
                                    )}>
                                      {isBirthdayKid ? `👑 ${cleanNm}` : cleanNm}
                                    </span>
                                    {isBirthdayKid && (
                                      <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-sm border border-white animate-pulse">
                                        {isCurrent ? "🎂 Бросает!" : "🎂 Именинник"}
                                      </span>
                                    )}
                                  </>
                                );
                              })()}
                              {isKidsMode && kidsStickers.map((st) => (
                                <span
                                  key={st}
                                  className="px-2 py-0.5 rounded-full bg-amber-300/95 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-sm border border-white"
                                >
                                  {st}
                                </span>
                              ))}
                            </div>
                            {isLeader && (
                              <span className="text-[9px] text-yellow-500 font-black uppercase tracking-widest flex items-center gap-1">
                                <IconTrophy className="inline-block w-3 h-3 -mt-0.5" /> Лидер
                              </span>
                            )}
                            {isEliminationMode && eliminationRule === "lives" && !(player as any)?.eliminated && (
                              <span className="text-[11px] leading-none shrink-0">
                                {"❤️".repeat(Math.max(0, Math.min(3, Number((player as any)?.lives ?? 3))))}{"🖤".repeat(Math.max(0, 3 - Math.min(3, Number((player as any)?.lives ?? 3))))}
                              </span>
                            )}
                            {(player as any)?.eliminated && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-600/85 text-white text-[9px] font-black uppercase shrink-0">
                                💀 Выбыл{(player as any)?.place ? ` · #${(player as any).place}` : ""}
                              </span>
                            )}
                            {isEliminationMode && !(player as any)?.eliminated && dangerPlayerName === player.name && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/85 text-slate-950 text-[9px] font-black uppercase shrink-0 animate-pulse">
                                ⚠️ Зона вылета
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
                        const formatRoll = (idx: number): { text: string; foul: boolean; kind?: "strike" | "spare" | "soft" } => {
                          const roll = frameRolls[idx];
                          const isFoul = globalStart >= 0 && foulRolls.includes(globalStart + idx);
                          if (isFoul) return isKidsMode ? { text: "🐾", foul: false, kind: "soft" } : { text: "F", foul: true };
                          if (roll === 0) return isKidsMode ? { text: "☁️", foul: false, kind: "soft" } : { text: "-", foul: false };
                          if (idx === 1 && Number(frameRolls[0] ?? 0) !== 10 && Number(frameRolls[0] ?? 0) + roll === 10) {
                            return isKidsMode ? { text: "✨/", foul: false, kind: "spare" } : { text: "/", foul: false };
                          }
                          if (idx === 2 && Number(frameRolls[0] ?? 0) === 10 && Number(frameRolls[1] ?? 0) !== 10 && Number(frameRolls[1] ?? 0) + roll === 10) {
                            return isKidsMode ? { text: "✨/", foul: false, kind: "spare" } : { text: "/", foul: false };
                          }
                          if (roll === 10) return isKidsMode ? { text: "⭐X", foul: false, kind: "strike" } : { text: "X", foul: false };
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
                          data-active-frame={isCurrent && fIdx === ((activeLane.currentFrame ?? (activeLane as any).current_frame ?? 1) - 1) ? "true" : "false"} 
                          className="border-l border-white/5 text-center"
                        >
                            <div className="flex flex-col items-center justify-center gap-1">
                              <div className={cn(cn("flex gap-1 font-bold leading-none tv-rolls", players.length > 4 ? "text-[23px]" : "text-sm"), theme.textSecondary)}>
                                {(frameRolls || []).length > 0 ? (
                                  <>
                                    {frameRolls.map((_: number, rIdx: number) => {
                                      const r = formatRoll(rIdx);
                                      return (
                                        <span
                                          key={rIdx}
                                          className={cn(
                                            r.foul && "text-rose-400 font-black",
                                            r.kind === "strike" && "text-amber-300 font-black drop-shadow",
                                            r.kind === "spare" && "text-cyan-300 font-black"
                                          )}
                                        >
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
                                cn("font-black tabular-nums leading-none tv-frame-score", players.length > 4 ? "text-[40px]" : "text-2xl"),
                                isCurrent ? theme.textPrimary : theme.textSecondary
                              )}>
                                {cumScore !== null ? cumScore : ""}
                              </div>
                            </div>
                          </td>
                        );
                      })}

                      <td className={cn(
                        "px-3 pr-4 text-right border-l border-white/5 text-5xl xl:text-6xl italic tabular-nums tv-total",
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
          className="tv-footer tv-footer-oneline"
          style={{
            filter: (activeLane.status === "finished")
              ? "grayscale(1) brightness(0.6)"
              : "none",
            transition: "filter 0.5s ease-out",
          }}
        >
          {/* Pin Diagram */}
          {(settings?.tvSettings as any)?.showPinDeck !== false && (
          <div className={cn("border rounded-2xl p-3 flex items-center gap-3", theme.cardBg, theme.cardBorder)}>
            {(() => {
              const lsObj = (activeLane as any)?.lastShot || (activeLane as any)?.last_shot || {};
              const lsAtSec = Number(lsObj?.at || 0);
              const lsAgeMs = lsAtSec > 0 ? (Date.now() - lsAtSec * 1000) : 999999;
              const lsBall = Number(lsObj?.ball || 0);
              const lsStanding = Array.isArray(lsObj?.standing_after)
                ? lsObj.standing_after
                : (Array.isArray(lsObj?.pins_after) ? lsObj.pins_after : null);
              const holdShotResult = lsStanding !== null && lsAgeMs >= 0 && lsAgeMs < 6500 && (lsBall >= 2 || lsStanding.length === 0);
              const standing = holdShotResult
                ? lsStanding
                : (Array.isArray(activeLane.standingPins) ? activeLane.standingPins : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
              const plPinDeck = (PLUGIN_THEMES[activeThemeId] as any)?.pinDeck || {};
              const _fx = plPinDeck.fallEffect || "fade";
              const fallenClass = _fx === "glitch" ? "tv-pin-fall-anim opacity-40 scale-75 -skew-x-12 brightness-125"
                : _fx === "sparks" ? "tv-pin-fall-anim opacity-35 scale-75 rotate-12"
                : _fx === "shatter" ? "tv-pin-fall-anim opacity-25 scale-50 -rotate-12"
                : "tv-pin-fall-anim opacity-30 scale-75";
              const isStanding = (p: number) => standing.includes(p);
              const remainingCount = (standing || []).length;

              return (
                <>
                  <div className="relative w-32 h-24 flex flex-col items-center justify-center py-1 select-none shrink-0">
                    {/* Более низкий фронтально-перспективный ракурс пиндека */}
                    <div
                      className="absolute inset-x-0.5 bottom-1 h-12 rounded-xl border pointer-events-none transition-all duration-300"
                      style={{ transform: "perspective(180px) rotateX(28deg)", transformOrigin: "bottom center", borderColor: plPinDeck.deckBorder || "rgba(255,255,255,0.15)", background: (remainingCount === 0 && plPinDeck.deckGlow) ? plPinDeck.deckGlow : "linear-gradient(to bottom, rgba(255,255,255,0.03), rgba(255,255,255,0.14))" }}
                    />
                    {/* 4 плотных ряда от дальнего (7-10) к переднему (1) — без обрезки сверху и снизу */}
                    {[
                      { pins: Array.of(7, 8, 9, 10), scale: 0.68, gap: "gap-2.5", mb: "-mb-4", z: "z-10" },
                      { pins: Array.of(4, 5, 6),     scale: 0.78, gap: "gap-3",   mb: "-mb-4", z: "z-20" },
                      { pins: Array.of(2, 3),        scale: 0.88, gap: "gap-3.5", mb: "-mb-4", z: "z-30" },
                      { pins: Array.of(1),           scale: 0.96, gap: "gap-0",   mb: "mb-0",  z: "z-40" },
                    ].map((row, rIdx) => (
                      <div
                        key={rIdx}
                        className={cn("relative flex items-center justify-center", row.gap, row.mb, row.z)}
                        style={{ transform: `scale(${row.scale})` }}
                      >
                        {row.pins.map((p) => {
                          const up = isStanding(p);
                          return (
                            <div
                              key={p}
                              data-pin-state={up ? "stand" : "fallen"}
                              title={`Кегля ${p}: ${up ? "стоит" : "сбита"}`}
                              className={cn(
                                "relative flex flex-col items-center transition-all duration-300",
                                up ? "tv-pin-stand-anim opacity-100" : fallenClass
                              )}
                            >
                              {/* Крупный силуэт кегли с низким углом обзора */}
                              <svg viewBox="0 0 24 38" className="w-5 h-8 drop-shadow-[0_4px_5px_rgba(0,0,0,0.75)]">
                                <ellipse cx="12" cy="35" rx="7" ry="2.3" fill="rgba(0,0,0,0.45)" />
                                <path
                                  d="M12 2 C9.2 2 8.2 5 8.5 8.5 C8.8 11 9.5 13 9.2 15.5 C8.6 19 6.2 23 6.2 28.5 C6.2 32.5 8.5 34.5 12 34.5 C15.5 34.5 17.8 32.5 17.8 28.5 C17.8 23 15.4 19 14.8 15.5 C14.5 13 15.2 11 15.5 8.5 C15.8 5 14.8 2 12 2 Z"
                                  fill={up ? (plPinDeck.standFill || "#f8fafc") : (plPinDeck.fallenFill || "#64748b")}
                                  stroke={up ? (plPinDeck.standStroke || "#cbd5e1") : (plPinDeck.fallenStroke || "#475569")}
                                  strokeWidth="1.2"
                                />
                                {/* Красные полоски на горлышке */}
                                <rect x="9.1" y="11.2" width="5.8" height="1.3" rx="0.6" fill={up ? (plPinDeck.stripeColor || "#ef4444") : (plPinDeck.fallenStroke || "#94a3b8")} />
                                <rect x="9.0" y="13.4" width="6.0" height="1.3" rx="0.6" fill={up ? (plPinDeck.stripeColor || "#ef4444") : (plPinDeck.fallenStroke || "#94a3b8")} />
                                {/* Номер кегли */}
                                <text
                                  x="12"
                                  y="27.5"
                                  textAnchor="middle"
                                  fontSize="7.5"
                                  fontWeight="900"
                                  fill={up ? (plPinDeck.numberColor || "#0f172a") : (plPinDeck.fallenNumberColor || "#e2e8f0")}
                                >
                                  {p}
                                </text>
                              </svg>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                  <div className="min-w-0 flex flex-col justify-center">
                    <div key={remainingCount} className="animate-[tvPinPop_0.3s_ease-out] space-y-0.5">
                      <p className="text-xl xl:text-2xl font-black leading-tight whitespace-nowrap">{remainingCount} СТОИТ</p>
                      <p className={cn("text-xs font-bold uppercase tracking-wider leading-tight whitespace-nowrap", theme.accentText)}>
                        {holdShotResult && lsBall >= 2
                          ? (remainingCount === 0
                              ? `СПЭР! Добил все ${Number(lsObj?.prev_count || 10)}`
                              : `2-й бросок: сбито ${Number(lsObj?.knocked ?? 0)} из ${Number(lsObj?.prev_count || 10)}`)
                          : (remainingCount === 0 ? (plPinDeck.strikeText || "Страйк / Спэр!") : `Сбито: ${10 - remainingCount}`)}
                      </p>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
          )}

          {_lsBall >= 2 && _lsKnocked >= 0 && (
            <div className={cn("border rounded-2xl px-3.5 py-2 flex flex-col justify-center", theme.cardBg, theme.cardBorder)}>
              <div className="text-[10px] font-black uppercase tracking-wider opacity-70">
                {_lsBall === 3 ? "Бонусный бросок" : "2-й бросок"}
              </div>
              <div className={cn("text-sm font-black leading-tight mt-0.5", theme.accentText)}>
                {_lsRem === 0
                  ? `Добил все ${_lsPrev} (${_lsKnocked})`
                  : `Сбито ${_lsKnocked} из ${_lsPrev} · ост. ${_lsRem}`}
              </div>
            </div>
          )}
          {/* Speed Widget */}
          {(settings?.tvSettings as any)?.showSpeed !== false && (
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
          )}

          {/* Next Player Widget */}
          <div className={cn("col-span-2 border rounded-2xl p-3 flex items-center justify-between gap-4 min-w-0", theme.cardBg, theme.cardBorder)}>
            <div className="flex items-center gap-4 min-w-0 flex-1">
              {(() => {
                const curAv = (settings?.tvSettings as any)?.showPlayerAvatars !== false ? getThemePlayerAvatar(activeThemeId, currentPlayerIdx, currentPlayer) : { avatar: "", emoji: "" };
                return (
                  <div className={cn("size-12 shrink-0 rounded-full border-2 flex items-center justify-center overflow-hidden bg-black/25", theme.accent.replace("bg-", "border-") + "/60")}>
                    {curAv.avatar ? (
                      <img src={curAv.avatar} alt={String(currentPlayer?.name || "")} className="w-full h-full object-cover" />
                    ) : curAv.emoji ? (
                      <span className="text-2xl leading-none">{curAv.emoji}</span>
                    ) : (
                      <span className={cn("text-xl font-black uppercase leading-none", theme.textPrimary)}>
                        {String(currentPlayer?.name ?? "?").trim().slice(0, 2)}
                      </span>
                    )}
                  </div>
                );
              })()}
              <div className="min-w-0 flex-1">
                <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", theme.textSecondary)}>Сейчас играет</p>
                <p className="text-2xl xl:text-3xl font-black italic uppercase tracking-tight truncate" title={currentPlayer?.name != null ? String(currentPlayer.name) : ""}>
                  {currentPlayer?.name != null ? String(currentPlayer.name) : "—"}
                </p>
              </div>
            </div>
            <div className="w-px h-12 shrink-0 bg-white/10" />
            <div className="text-right min-w-0 max-w-[38%]">
              <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", theme.textSecondary)}>Следующий</p>
              <p className={cn("text-lg xl:text-xl font-bold truncate", theme.textSecondary)} title={nextPlayer?.name || ""}>
                {nextPlayer?.name || "—"}
              </p>
            </div>
          </div>
        </footer>
      
        {/* Idle characters overlay */}
        <IdleCharacters lane={activeLane} activeThemeId={activeThemeId} settings={settings} />

        <AdPlayer lane={activeLane} settings={settings} activeThemeId={activeThemeId} tvMode={tvMode} />
</main>

      {((activeLane as any)?.equipment_busy || (activeLane as any)?.equipmentBusy || lane?.rake_busy || lane?.rakeBusy || Boolean(forceRakeFromUrl) || Boolean(activeLane?._force_rake_indicator)) ? <RakeIndicator active={true} themeId={activeThemeId} /> : null}


      

      {tickerMsgs.length > 0 && (tvSettings as any)?.showTicker !== false && <TickerBar laneId={activeLane?.id} theme={theme} />}


      {orderRating && <OrderRatingOverlay data={orderRating.data} themeId={activeThemeId} onClose={() => { setOrderRating(null); orderRatingSnapshotRef.current = null; }} />}
      {typeof document !== "undefined" && document.body && cornerPopup && !postGameVisible && !welcomeData && !orderRating && !isPaused && !isSettlement && tvMode !== "expired" && tvMode !== "sleep" && createPortal(
        <motion.div
          key={cornerPopup.id}
          initial={{ x: 180, y: -40, scale: 0.7, opacity: 0 }}
          animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          exit={{ x: 180, y: -40, scale: 0.7, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="fixed top-20 right-6 z-[155] flex items-center gap-3 bg-slate-950/90 backdrop-blur-md px-4 py-2.5 rounded-2xl border-2 border-white/25 shadow-[0_8px_30px_rgba(0,0,0,0.85)] pointer-events-none"
        >
          <span className="text-4xl tv-corner-emoji animate-[tvMemeBounce_0.6s_ease-out]">{cornerPopup.emoji}</span>
          <span className="text-2xl font-black text-white italic tracking-tight uppercase drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
            {cornerPopup.text}
          </span>
        </motion.div>,
        document.body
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

      {/* expired: время истекло (крупная таблица итогов + автоскрытие через 45 сек) */}
      {tvMode === "expired" && !postGameVisible && !expiredDismissed && (
        <div
          className="tv-expired-overlay fixed inset-0 z-[110] flex flex-col items-center justify-center px-4 py-4 md:px-8 md:py-6 bg-slate-950/94 backdrop-blur-md text-white select-none cursor-pointer"
          onClick={() => setExpiredDismissed(true)}
        >
          <div
            className="w-full max-w-[94vw] xl:max-w-7xl rounded-[2rem] bg-slate-900 border-2 border-amber-400/80 shadow-[0_24px_80px_rgba(0,0,0,0.95)] px-6 py-5 md:px-10 md:py-7 flex flex-col items-center text-center cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-center gap-4 mb-2">
              <span
                className="inline-flex items-center gap-2.5 px-4 py-1 rounded-full bg-rose-600/30 border border-rose-400/70 text-rose-100 font-black uppercase tracking-[0.18em]"
                style={{ fontSize: "clamp(15px, 1.35vw, 22px)" }}
              >
                ⏳ 00:00 • ДОРОЖКА {activeLane?.id}
              </span>
              <span
                className="font-bold text-slate-200 tracking-wide"
                style={{ fontSize: "clamp(16px, 1.5vw, 24px)" }}
              >
                Игра приостановлена, счёт сохранён
              </span>
            </div>

            <h2
              className="tv-expired-title font-black uppercase italic tracking-tight text-amber-300 leading-none drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]"
              style={{ fontSize: "clamp(34px, 4.4vw, 68px)" }}
            >
              ВРЕМЯ ИГРЫ ОКОНЧЕНО — ДЛЯ ПРОДЛЕНИЯ ОБРАТИТЕСЬ К АДМИНИСТРАТОРУ
            </h2>

            <div className="tv-expired-card w-full mt-4 rounded-2xl bg-slate-950 border-2 border-white/15 p-4 md:p-6 shadow-inner">
              <h3
                className="font-black uppercase tracking-[0.2em] text-cyan-300 mb-3"
                style={{ fontSize: "clamp(20px, 2vw, 32px)" }}
              >
                🏆 ИТОГИ ИГРЫ
              </h3>

              {expiredRows.length === 0 ? (
                <p
                  className="tv-expired-empty py-8 font-black text-slate-200"
                  style={{ fontSize: "clamp(24px, 2.6vw, 40px)" }}
                >
                  Игра не была начата
                </p>
              ) : (
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr
                      className="bg-white/10 border-b-2 border-amber-400/40 text-amber-200 uppercase font-black tracking-wider"
                      style={{ fontSize: "clamp(17px, 1.65vw, 26px)" }}
                    >
                      <th className="py-0.5.5 px-4 w-[10%] text-center">#</th>
                      <th className="py-0.5.5 px-4 w-[42%]">Игрок</th>
                      <th className="py-0.5.5 px-5 w-[18%] text-right">Счёт</th>
                      <th className="py-0.5.5 px-4 w-[15%] text-center">Страйки</th>
                      <th className="py-0.5.5 px-4 w-[15%] text-center">Спэры</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expiredRows.slice(0, 8).map((r: any, idx: number) => (
                      <tr
                        key={r.name + r.place}
                        className={cn(
                          "border-b border-white/12 font-black transition-colors",
                          r.place === 1
                            ? "is-first bg-amber-400/20 text-white"
                            : idx % 2 === 1
                              ? "bg-white/[0.04] text-slate-100"
                              : "text-white"
                        )}
                        style={{
                          fontSize:
                            expiredRows.length > 5
                              ? "clamp(22px, 2.3vw, 36px)"
                              : "clamp(26px, 2.8vw, 44px)",
                        }}
                      >
                        <td className="py-3.5 px-4 text-center leading-tight">
                          {r.place === 1 ? "🥇" : r.place === 2 ? "🥈" : r.place === 3 ? "🥉" : r.place}
                        </td>
                        <td className="py-3.5 px-4 uppercase italic tracking-tight truncate max-w-[38vw] leading-tight">
                          {r.name}
                        </td>
                        <td
                          className="py-3.5 px-5 text-right tabular-nums font-black text-amber-300 leading-tight"
                          style={{
                            fontSize:
                              expiredRows.length > 5
                                ? "clamp(26px, 2.7vw, 42px)"
                                : "clamp(30px, 3.3vw, 52px)",
                          }}
                        >
                          {r.score}
                        </td>
                        <td className="py-3.5 px-4 text-center tabular-nums text-emerald-300 leading-tight">
                          {r.strikes}
                        </td>
                        <td className="py-3.5 px-4 text-center tabular-nums text-cyan-300 leading-tight">
                          {r.spares}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <p
              className="tv-expired-hint mt-4 font-extrabold text-amber-200 leading-snug"
              style={{ fontSize: "clamp(18px, 1.9vw, 30px)" }}
            >
              💳 Для продолжения обратитесь к администратору · продление от 15 минут
            </p>

            <div
              className="mt-3 flex items-center justify-center gap-4 text-slate-300 font-bold uppercase tracking-widest"
              style={{ fontSize: "clamp(13px, 1.15vw, 18px)" }}
            >
              <span>Окно закроется через {expiredSecondsLeft} сек</span>
              <span>•</span>
              <button
                type="button"
                onClick={() => setExpiredDismissed(true)}
                className="px-4 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/25 transition-colors"
              >
                Скрыть сейчас
              </button>
            </div>
          </div>
        </div>
      )}

      {/* переходы: продление / пробуждение */}
      {tvFlash && (
        <div className={cn("tv-mode-flash", tvFlash.kind === "extended" ? "is-extended" : "is-wake")}>
          {tvFlash.text}
        </div>
      )}


      {audioBlocked && (
        <button
          type="button"
          onClick={async () => { try { await tvSounds.unlock(); const c = (tvSounds as any)?.ctx; if (c && c.state === "suspended") await c.resume(); setAudioBlocked(false); tvSounds.welcome(activeThemeId || "modern-dark"); } catch {} }}
          className="fixed bottom-4 right-4 z-[9999] flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-500 text-slate-950 font-black text-sm shadow-2xl border-2 border-white animate-bounce cursor-pointer"
        >
          <span>🔇</span>
          <span>Нажмите на экран для включения звука</span>
        </button>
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
        const baseQuote = i === 0 && curPlayerName && quoteStep % 2 === 1
          ? `${curPlayerName}, твой выход!`
          : rawQuote;
        const quote = baseQuote
          .replace(/\{NAME\}/gi, curPlayerName || "чемпион")
          .replace(/\{PLAYER\}/gi, curPlayerName || "чемпион");
        return (
          <div
            key={i}
            className={`tv-idle-char tv-idle-char--anim-${c.anim}`}
            style={{ animationDelay: `${i * 0.35}s` }}
          >
            {quote && <div className="tv-idle-char-bubble">{quote}</div>}
            {c.avatar ? <img src={c.avatar} alt={c.name || ""} className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover border-2 border-white/80 shadow-xl" /> : <span className="tv-idle-char-emoji">{c.emoji}</span>}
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
