import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IDLE_THEMES, IDLE_CTAS, LogoInline } from "./IdleAnimation";

function PinTriangle3D({ animateStrike }: { animateStrike: boolean }) {
  // Классическая расстановка 10 кегль: 1 / 2 / 3 / 4
  const rows: number[][] = [
    [0],
    [1, 2],
    [3, 4, 5],
    [6, 7, 8, 9],
  ];
  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      {rows.map((row, rIdx) => (
        <div key={rIdx} className="flex items-center justify-center gap-4">
          {row.map((pinIdx) => {
            const dir = (pinIdx % 2 === 0 ? -1 : 1) * (18 + (pinIdx % 4) * 10);
            const lift = -18 - (pinIdx % 3) * 10;
            return (
              <motion.div
                key={pinIdx}
                animate={
                  animateStrike
                    ? {
                        rotate: [0, 0, dir * 1.8, 0],
                        x: [0, 0, dir, 0],
                        y: [0, 0, lift, 0],
                        opacity: [1, 1, 0.75, 1],
                      }
                    : undefined
                }
                transition={{ repeat: Infinity, duration: 4.5, times: [0, 0.48, 0.72, 1], ease: "easeOut" }}
                className="w-3.5 h-9 md:w-4 md:h-11 rounded-t-full rounded-b-md bg-gradient-to-b from-white via-slate-100 to-slate-300 border border-slate-400/60 shadow-[0_6px_14px_rgba(0,0,0,0.85)] relative"
              >
                <span className="absolute top-2.5 inset-x-0 h-1 bg-rose-500" />
                <span className="absolute top-4 inset-x-0 h-0.5 bg-rose-500" />
              </motion.div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function StandbyShow({
  laneId,
  clubName,
  clubLogo,
  tone = "standard",
  activeThemeId = "modern-dark",
  quality = 3,
}: {
  laneId?: number;
  clubName?: string;
  clubLogo?: any;
  tone?: string;
  activeThemeId?: string;
  quality?: number;
}) {
  const SCENE_COUNT = 10;
  const [scene, setScene] = useState(() => (Number(laneId || 1) - 1 + 10) % SCENE_COUNT);
  const [ctaIndex, setCtaIndex] = useState(0);
  const [clock, setClock] = useState(() => new Date());
  const [burnOffset, setBurnOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setScene((s) => (s + 1) % SCENE_COUNT);
      setCtaIndex((c) => (c + 1) % 5);
    }, 9000);
    const clockTimer = setInterval(() => {
      setClock(new Date());
      setBurnOffset({
        x: Math.round((Math.random() - 0.5) * 28),
        y: Math.round((Math.random() - 0.5) * 18),
      });
    }, 20000);
    return () => {
      clearInterval(slideTimer);
      clearInterval(clockTimer);
    };
  }, []);

  const safeTone = tone === "adult" ? "adult" : tone === "kids" ? "kids" : "standard";
  const ctaList = IDLE_CTAS[safeTone] || IDLE_CTAS.standard;
  const ctaText = ctaList[ctaIndex % ctaList.length];
  const conf = IDLE_THEMES[activeThemeId] || IDLE_THEMES["modern-dark"];
  const displayClub = clubName || "БОУЛИНГ ЦЕНТР";
  const laneText = `ДОРОЖКА ${laneId || "?"} СВОБОДНА`;
  const subSlogan = conf.phase2 || "ТВОЙ СТРАЙК ЖДЁТ ТЕБЯ!";
  const timeStr = clock.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

  const isAnim = quality >= 2;
  const isHighQ = quality >= 4;
  const isEcoScene = scene === 0 || scene === 6 || scene === 9;

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none transition-colors duration-700 ${
        isEcoScene ? "bg-[#03050a]" : conf.bgClass
      }`}
    >
      {!isEcoScene && conf.deco}

      <div
        className="relative z-20 w-full h-full flex flex-col items-center justify-center transition-transform duration-1000 ease-out"
        style={{ transform: `translate3d(${burnOffset.x}px, ${burnOffset.y}px, 0)` }}
      >
        <AnimatePresence mode="wait">
          {/* 1 · ЭКО-ЧАСЫ / ANTI-BURN-IN */}
          {scene === 0 && (
            <motion.div
              key="s0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.03 }}
              className="flex flex-col items-center text-center px-6"
            >
              <div className="inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs md:text-sm font-black uppercase tracking-[0.3em] mb-6">
                <span className="size-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span>ЭНЕРГОСБЕРЕГАЮЩИЙ РЕЖИМ · {laneText}</span>
              </div>
              <div className="text-7xl md:text-[11rem] font-black font-mono tabular-nums tracking-tight text-white/90 leading-none drop-shadow-[0_0_40px_rgba(56,189,248,0.25)]">
                {timeStr}
              </div>
              <div className="mt-6 flex items-center gap-3 text-2xl md:text-4xl font-black uppercase tracking-wider text-slate-300">
                <span>{conf.emoji}</span>
                <span>{displayClub}</span>
              </div>
              <p className="mt-3 text-sm md:text-lg font-bold uppercase tracking-[0.25em] text-slate-500">
                {ctaText}
              </p>
            </motion.div>
          )}

          {/* 2 · ВЕЧЕРНИЙ ПОСТЕР */}
          {scene === 1 && (
            <motion.div
              key="s1"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="w-full max-w-5xl mx-auto px-6"
            >
              <div className="relative bg-black/75 border-2 border-white/25 p-8 md:p-14 rounded-3xl text-center shadow-[0_25px_80px_rgba(0,0,0,0.85)]">
                <div className="text-xs md:text-xl font-black text-amber-300 uppercase tracking-[0.4em] mb-3">
                  — СЕГОДНЯ В КЛУБЕ —
                </div>
                <LogoInline settings={{ clubLogo }} />
                <h1 className={`text-5xl md:text-8xl font-black uppercase leading-none mb-5 ${conf.textClass} drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]`}>
                  {displayClub}
                </h1>
                <div className="w-full max-w-2xl mx-auto h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mb-6" />
                <p className="text-2xl md:text-4xl font-black text-white uppercase tracking-tight mb-7">
                  {laneText}
                </p>
                <div className="inline-block bg-white text-slate-950 px-9 py-4 rounded-2xl font-black text-xl md:text-3xl uppercase shadow-[0_6px_0_rgba(251,191,36,0.9)]">
                  {ctaText}
                </div>
              </div>
            </motion.div>
          )}

          {/* 3 · 3D-ДОРОЖКА И БРОСОК */}
          {scene === 2 && (
            <motion.div
              key="s2"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              className="relative w-full h-full flex flex-col items-center justify-center px-4"
            >
              <div className="absolute bottom-0 w-[115%] h-[58%] bg-[linear-gradient(0deg,rgba(255,255,255,0.14)_0%,transparent_100%)] border-t-2 border-white/25" />
              <div className="relative z-10 text-center mb-6">
                <h1 className={`text-5xl md:text-7xl font-black uppercase ${conf.textClass} drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]`}>
                  {displayClub}
                </h1>
                <p className="mt-2 inline-block px-6 py-2 rounded-2xl bg-black/60 border border-white/15 text-xl md:text-3xl font-black text-white">
                  {laneText} · {subSlogan}
                </p>
              </div>
              <div className="relative z-10 flex flex-col items-center">
                <PinTriangle3D animateStrike={isAnim} />
                <motion.div
                  animate={isAnim ? { y: [85, -35, 85], scale: [1.35, 0.55, 1.35], rotate: [0, 360, 720] } : undefined}
                  transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
                  className="text-7xl mt-2 select-none"
                >
                  {conf.emoji}
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* 4 · ЗАЛ СЛАВЫ */}
          {scene === 3 && (
            <motion.div
              key="s3"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              className="w-[92%] max-w-4xl bg-black/70 border-2 border-white/25 rounded-3xl p-8 md:p-10 shadow-2xl"
            >
              <h2 className={`text-3xl md:text-4xl font-black uppercase ${conf.textClass}`}>{displayClub}</h2>
              <p className="text-white/70 font-bold mt-1">● {laneText}</p>
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-white/10 p-4 rounded-2xl">
                  <div className="text-xs text-white/60 font-bold uppercase">🥇 Идеал</div>
                  <div className="text-4xl text-white font-black mt-1">300</div>
                </div>
                <div className="bg-white/10 p-4 rounded-2xl">
                  <div className="text-xs text-white/60 font-bold uppercase">🔥 Серия</div>
                  <div className="text-4xl text-white font-black mt-1">12×</div>
                </div>
              </div>
              <div className={`mt-6 p-5 rounded-2xl border-2 border-white/40 ${conf.ballClass}`}>
                <div className="text-xs font-bold uppercase opacity-80">🎯 Твой счёт</div>
                <div className="text-5xl font-black mt-1">???</div>
              </div>
              <p className="text-center text-2xl font-black mt-6 text-white">{ctaText}</p>
            </motion.div>
          )}

          {/* 5 · РАДАР ГОТОВНОСТИ */}
          {scene === 4 && (
            <motion.div
              key="s4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative w-full h-full flex items-center justify-center"
            >
              <motion.div
                animate={isAnim ? { rotate: 360 } : undefined}
                transition={{ repeat: Infinity, duration: 26, ease: "linear" }}
                className="absolute w-[74vmin] h-[74vmin] rounded-full border border-white/20"
              />
              <motion.div
                animate={isAnim ? { rotate: -360 } : undefined}
                transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
                className="absolute w-[54vmin] h-[54vmin] rounded-full border-2 border-dashed border-white/25"
              />
              <div className="relative z-10 text-center">
                <div className="text-8xl mb-4">{conf.emoji}</div>
                <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-sm font-black uppercase tracking-widest mb-4">
                  ДОРОЖКА #{laneId || "?"} ГОТОВА К СТАРТУ
                </div>
                <h1 className={`text-5xl md:text-8xl font-black uppercase tracking-tight ${conf.textClass} drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]`}>
                  {displayClub}
                </h1>
                <p className="mt-4 text-2xl font-bold text-white/80">{ctaText}</p>
              </div>
            </motion.div>
          )}

          {/* 6 · БЫСТРЫЙ СТАРТ (3 ШАГА) */}
          {scene === 5 && (
            <motion.div
              key="s5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-[92%] max-w-5xl px-4 text-center"
            >
              <p className="text-sm font-black uppercase tracking-widest opacity-70 mb-2">
                {displayClub} · {laneText}
              </p>
              <h2 className={`text-4xl md:text-6xl font-black uppercase mb-8 ${conf.textClass} drop-shadow`}>
                КАК НАЧАТЬ ИГРУ ЗА 1 МИНУТУ
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { step: "01", icon: "🎟️", title: "Оформите дорожку", desc: "Выберите удобный тариф по времени или по партиям у администратора." },
                  { step: "02", icon: "🎳", title: "Подберите шар", desc: "Выберите шар комфортного веса (от 6 до 16 фунтов) на стойке зала." },
                  { step: "03", icon: "🏆", title: "Выбейте страйк!", desc: "Дождитесь зелёного сигнала датчиков и катите шар к победе!" },
                ].map((item) => (
                  <div key={item.step} className="bg-white/10 border border-white/20 p-5 rounded-2xl text-left">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-3xl">{item.icon}</span>
                      <span className="text-xs font-black text-amber-300">#{item.step}</span>
                    </div>
                    <div className="text-lg font-black text-white mb-1">{item.title}</div>
                    <div className="text-xs text-white/70 leading-relaxed">{item.desc}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 7 · БЕГУЩИЕ ЛЕНТЫ (ЭКО) */}
          {scene === 6 && (
            <motion.div
              key="s6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full flex flex-col items-center justify-center overflow-hidden px-4"
            >
              <motion.div
                animate={isAnim ? { x: ["-100%", "100%"] } : undefined}
                transition={{ repeat: Infinity, duration: 14, ease: "linear" }}
                className="w-full whitespace-nowrap text-sm md:text-xl font-black uppercase text-slate-500 mb-6"
              >
                ★ {displayClub} ★ {laneText} ★ {subSlogan} ★ {displayClub} ★
              </motion.div>
              <div className="text-7xl mb-6">{conf.emoji}</div>
              <h1 className={`text-5xl md:text-7xl font-black uppercase tracking-tighter ${conf.textClass}`}>
                {displayClub}
              </h1>
              <p className="mt-3 text-xl md:text-2xl font-black uppercase tracking-widest text-slate-300">
                {ctaText}
              </p>
              <motion.div
                animate={isAnim ? { x: ["100%", "-100%"] } : undefined}
                transition={{ repeat: Infinity, duration: 14, ease: "linear" }}
                className="w-full whitespace-nowrap text-xs md:text-lg font-black uppercase text-slate-500 mt-6"
              >
                🎳 {ctaText} 🎳 {laneText} 🎳 {timeStr} 🎳
              </motion.div>
            </motion.div>
          )}

          {/* 8 · АРКАДНЫЙ ВЫЗОВ */}
          {scene === 7 && (
            <motion.div
              key="s7"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-center w-full px-6"
            >
              <div className="text-7xl mb-3">{conf.emoji} <span className="text-4xl">· {subSlogan} ·</span></div>
              <h1 className={`text-5xl md:text-8xl font-black uppercase tracking-tight mb-6 ${conf.textClass} drop-shadow-[0_6px_20px_rgba(0,0,0,0.85)]`}>
                {displayClub}
              </h1>
              <div className="w-full max-w-md mx-auto h-2 bg-white/20 rounded-full overflow-hidden mb-3">
                <motion.div
                  animate={isAnim ? { x: ["-100%", "200%"] } : undefined}
                  transition={{ repeat: Infinity, duration: 1.8, ease: "linear" }}
                  className="w-1/2 h-full bg-amber-400 rounded-full"
                />
              </div>
              <p className="text-xl md:text-2xl font-bold text-white/80">ОЖИДАЕМ ИГРОКА 1… {laneText}</p>
            </motion.div>
          )}

          {/* 9 · ГИГАНТСКИЙ БРЕНДИНГ */}
          {scene === 8 && (
            <motion.div
              key="s8"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="relative w-full h-full flex flex-col items-center justify-center text-center px-6"
            >
              {isHighQ && (
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[120%] h-[2px] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
                  <div className="absolute left-1/2 top-1/3 -translate-x-1/2 w-[90%] h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                  <div className="absolute left-1/2 bottom-1/4 -translate-x-1/2 w-[100%] h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </div>
              )}
              <div className="text-8xl mb-4">{conf.emoji}</div>
              <h1 className={`text-6xl md:text-9xl font-black tracking-tighter ${conf.textClass} uppercase leading-none drop-shadow-[0_6px_26px_rgba(0,0,0,0.75)]`}>
                {displayClub}
              </h1>
              <p className="mt-6 text-2xl md:text-3xl font-black text-white/80">
                {laneText} · {ctaText}
              </p>
            </motion.div>
          )}

          {/* 10 · ГЛУБОКИЙ ЭКО-СОН */}
          {scene === 9 && (
            <motion.div
              key="s9"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center text-center px-6"
            >
              <div className="text-6xl mb-4 opacity-70">{conf.emoji}</div>
              <div className="text-6xl md:text-9xl font-black font-mono tabular-nums text-white/60 leading-none">
                {timeStr}
              </div>
              <h1 className="mt-8 text-3xl md:text-5xl font-black uppercase tracking-widest text-slate-400">
                {displayClub}
              </h1>
              <p className="mt-2 text-sm md:text-base font-bold uppercase tracking-[0.3em] text-slate-500">
                {laneText} · 💤 ЭКО-РЕЖИМ ОЖИДАНИЯ
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Нижняя полоса-индикатор */}
      <div className="absolute bottom-4 left-0 right-0 z-30 flex items-center justify-center gap-3 px-4">
        <span className="text-[10px] md:text-xs font-black uppercase tracking-widest text-white/40">
          {laneText}
        </span>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: SCENE_COUNT }).map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all ${
                idx === scene ? "w-5 bg-white/80" : "w-1.5 bg-white/25"
              }`}
            />
          ))}
        </div>
        <span className="text-[10px] md:text-xs font-black tabular-nums text-white/40">{timeStr}</span>
      </div>
    </div>
  );
}

export function SleepShow({
  clubName,
  clubLogo,
  laneId,
  activeThemeId = "modern-dark",
}: {
  clubName?: string;
  clubLogo?: any;
  laneId?: number;
  activeThemeId?: string;
}) {
  const [clock, setClock] = useState(() => new Date());
  const [shift, setShift] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date());
      setShift({
        x: Math.round((Math.random() - 0.5) * 36),
        y: Math.round((Math.random() - 0.5) * 24),
      });
    }, 20000);
    return () => clearInterval(t);
  }, []);

  const conf = IDLE_THEMES[activeThemeId] || IDLE_THEMES["modern-dark"];

  return (
    <div className={`relative w-full h-full flex flex-col items-center justify-center text-center p-8 overflow-hidden ${conf.bgClass}`}>
      {conf.deco}
      <div
        className="relative z-10 flex flex-col items-center gap-3 transition-transform duration-1000 ease-out"
        style={{ transform: `translate3d(${shift.x}px, ${shift.y}px, 0)` }}
      >
        <div className={`text-6xl ${conf.textClass}`}>{conf.emoji}</div>
        <LogoInline settings={{ clubLogo }} />
        <h1 className={`text-4xl md:text-6xl font-black uppercase ${conf.textClass}`}>
          {String(clubName || "БОУЛИНГ").toUpperCase()}
        </h1>
        <p className="text-xl font-bold opacity-80">● ДОРОЖКА {laneId || "?"} СВОБОДНА</p>
        <p className="text-lg opacity-70">{conf.phase2 || "ЖДЁМ ИГРОКОВ • ПРИЯТНОЙ ИГРЫ"}</p>
        <p className="text-3xl font-mono tabular-nums mt-3 text-white/80">
          {clock.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
        </p>
        <p className="text-sm uppercase tracking-widest opacity-60">💤 ЭНЕРГОСБЕРЕГАЮЩИЙ РЕЖИМ</p>
      </div>
    </div>
  );
}
