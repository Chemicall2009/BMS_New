import React from "react";
import { motion } from "framer-motion";

export type Accent = { color: string; rgb: string; second: string; gradient: string };

export type PromoShowId =
  | "moment"
  | "kids"
  | "fire-strike"
  | "cosmic"
  | "food"
  | "revenge"
  | "electric"
  | "pin-party"
  | "golden"
  | "rainbow";

// ─── Фирменные персонажи клуба: Кегляш и Шаррик ───
export function MascotPinKeglyash({ dancing = false, size = 120 }: { dancing?: boolean; size?: number }) {
  return (
    <motion.svg
      width={size}
      height={size * 1.5}
      viewBox="0 0 120 180"
      animate={dancing ? { rotate: [-8, 8, -8], y: [0, -12, 0] } : { y: [0, -6, 0] }}
      transition={{ duration: dancing ? 0.9 : 2.4, repeat: Infinity, ease: "easeInOut" }}
      className="drop-shadow-[0_14px_24px_rgba(0,0,0,0.5)] shrink-0"
    >
      <path d="M60 10 C44 10 40 24 42 38 C44 50 47 58 46 70 C45 84 36 98 30 118 C22 142 24 166 36 172 C46 176 74 176 84 172 C96 166 98 142 90 118 C84 98 75 84 74 70 C73 58 76 50 78 38 C80 24 76 10 60 10 Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2.5" />
      <path d="M43 56 Q60 61 77 56 L77 64 Q60 69 43 64 Z" fill="#ef4444" />
      <path d="M43 69 Q60 74 77 69 L77 76 Q60 81 43 76 Z" fill="#3b82f6" />
      {/* Глаза и улыбка */}
      <circle cx="51" cy="36" r="5.5" fill="#0f172a" />
      <circle cx="69" cy="36" r="5.5" fill="#0f172a" />
      <circle cx="52.5" cy="34.5" r="2" fill="#ffffff" />
      <circle cx="70.5" cy="34.5" r="2" fill="#ffffff" />
      <path d="M51 45 Q60 53 69 45" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
      {/* Ручки */}
      <path d="M36 95 Q16 82 14 68" fill="none" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
      <path d="M84 95 Q104 82 106 68" fill="none" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
    </motion.svg>
  );
}

export function MascotBallSharrik({ color = "#38bdf8", size = 120 }: { color?: string; size?: number }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      animate={{ y: [0, -10, 0], rotate: [-4, 4, -4] }}
      transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
      className="drop-shadow-[0_14px_24px_rgba(0,0,0,0.5)] shrink-0"
    >
      <defs>
        <radialGradient id="sharrikGrad" cx="32%" cy="28%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor={color} />
          <stop offset="100%" stopColor="#0f172a" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="52" fill="url(#sharrikGrad)" stroke="#ffffff" strokeWidth="2.5" />
      {/* Отверстия как корона */}
      <circle cx="50" cy="24" r="4" fill="#0f172a" opacity="0.65" />
      <circle cx="70" cy="24" r="4" fill="#0f172a" opacity="0.65" />
      <circle cx="60" cy="17" r="4.5" fill="#0f172a" opacity="0.65" />
      {/* Весёлые глаза */}
      <circle cx="46" cy="58" r="7" fill="#ffffff" />
      <circle cx="74" cy="58" r="7" fill="#ffffff" />
      <circle cx="47" cy="58" r="4" fill="#0f172a" />
      <circle cx="75" cy="58" r="4" fill="#0f172a" />
      <path d="M44 74 Q60 90 76 74" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
    </motion.svg>
  );
}

export function PromoShowStage({
  showId,
  accent,
  laneTag,
  clubName,
  level = 3,
}: {
  showId: PromoShowId;
  accent: Accent;
  laneTag: string;
  clubName: string;
  level?: number;
}) {
  const anim = level >= 2;

  // 1. ТВОЙ МОМЕНТ НАЧИНАЕТСЯ!
  if (showId === "moment") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full border text-xs md:text-base font-black uppercase tracking-[0.28em] mb-3"
          style={{ borderColor: `rgba(${accent.rgb},0.5)`, background: `rgba(${accent.rgb},0.14)`, color: accent.color }}>
          ⚡ {laneTag} СВОБОДНА · СТАРТ ИГРЫ
        </span>
        <h2 className={`text-[clamp(34px,6.5vw,92px)] font-black uppercase leading-[0.96] bg-gradient-to-r ${accent.gradient} text-transparent bg-clip-text`}>
          ТВОЙ МОМЕНТ НАЧИНАЕТСЯ!
        </h2>
        <div className="relative w-full max-w-2xl h-28 my-5 flex items-center justify-between px-8 rounded-3xl border border-white/15 bg-slate-900/70 overflow-hidden">
          <motion.div
            animate={anim ? { x: [0, 260, 0], rotate: [0, 720, 0] } : undefined}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
            className="text-5xl md:text-6xl z-10"
          >
            🎳
          </motion.div>
          <div className="flex gap-1.5 text-3xl md:text-4xl">
            <span>📍</span><span>📍</span><span>📍</span>
          </div>
        </div>
        <p className="text-base md:text-2xl font-bold opacity-85">
          Возьми шар, выбери линию и сделай первый бросок в <span style={{ color: accent.color }}>{clubName}</span>!
        </p>
      </div>
    );
  }

  // 2. МАЛЕНЬКИЙ ИГРОК — БОЛЬШОЙ ЧЕМПИОН! (Шаррик и Кегляш)
  if (showId === "kids") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs md:text-base font-black uppercase tracking-[0.24em] mb-3">
          🎈 ДЕТСКИЕ БОРТИКИ И ЛЁГКИЕ ШАРЫ
        </span>
        <div className="flex items-center justify-center gap-4 md:gap-10 my-2">
          <MascotBallSharrik color="#38bdf8" size={110} />
          <div className="text-center">
            <h2 className="text-[clamp(30px,5.6vw,78px)] font-black uppercase leading-[0.98] text-amber-300 drop-shadow-[0_6px_20px_rgba(0,0,0,0.6)]">
              МАЛЕНЬКИЙ ИГРОК —<br />
              <span className="text-cyan-300">БОЛЬШОЙ ЧЕМПИОН!</span>
            </h2>
            <p className="mt-3 text-sm md:text-xl font-bold text-white/90">
              Шаррик и Кегляш приглашают на {laneTag.toLowerCase()}!
            </p>
          </div>
          <MascotPinKeglyash dancing={anim} size={95} />
        </div>
      </div>
    );
  }

  // 3. ПОЙМАЙ СВОЙ STRIKE! — огненный взрыв кеглей
  if (showId === "fire-strike") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <div className="flex items-center gap-3 text-4xl md:text-6xl mb-2">
          <motion.span animate={anim ? { scale: [1, 1.25, 1] } : undefined} transition={{ duration: 1.2, repeat: Infinity }}>🔥</motion.span>
          <span className="text-xs md:text-base font-black uppercase tracking-[0.3em] text-orange-300 px-4 py-1.5 rounded-full border border-orange-400/50 bg-orange-500/15">
            МАКСИМАЛЬНЫЙ ДРАЙВ
          </span>
          <motion.span animate={anim ? { scale: [1, 1.25, 1] } : undefined} transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }}>🔥</motion.span>
        </div>
        <h2 className="text-[clamp(38px,7.5vw,108px)] font-black uppercase italic leading-none bg-gradient-to-r from-yellow-200 via-orange-400 to-rose-500 text-transparent bg-clip-text">
          ПОЙМАЙ СВОЙ STRIKE!
        </h2>
        <div className="flex items-center justify-center gap-4 my-5 text-4xl md:text-5xl">
          {["🎳", "💥", "🔥", "⚡", "🏆"].map((ic, i) => (
            <motion.span
              key={i}
              animate={anim ? { y: [0, -14, 0], rotate: [0, i % 2 ? 12 : -12, 0] } : undefined}
              transition={{ duration: 1.6, delay: i * 0.15, repeat: Infinity }}
            >
              {ic}
            </motion.span>
          ))}
        </div>
        <p className="text-base md:text-2xl font-black uppercase tracking-wider text-amber-200">
          Собери серию страйков и впиши своё имя в Зал Славы!
        </p>
      </div>
    );
  }

  // 4. КОСМИЧЕСКИЙ БРОСОК
  if (showId === "cosmic") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full border border-indigo-400/50 bg-indigo-500/15 text-indigo-200 text-xs md:text-base font-black uppercase tracking-[0.3em] mb-3">
          🚀 НЕВЕСОМОСТЬ И СКОРОСТЬ СВЕТА
        </span>
        <h2 className="text-[clamp(36px,7vw,98px)] font-black uppercase leading-none bg-gradient-to-r from-cyan-300 via-indigo-300 to-fuchsia-400 text-transparent bg-clip-text">
          КОСМИЧЕСКИЙ БРОСОК
        </h2>
        <div className="flex items-center justify-center gap-6 my-5">
          <motion.span animate={anim ? { rotate: 360 } : undefined} transition={{ duration: 14, repeat: Infinity, ease: "linear" }} className="text-5xl md:text-6xl">🪐</motion.span>
          <motion.span animate={anim ? { y: [-8, 8, -8] } : undefined} transition={{ duration: 2.2, repeat: Infinity }} className="text-6xl md:text-7xl">🚀</motion.span>
          <motion.span animate={anim ? { scale: [1, 1.2, 1] } : undefined} transition={{ duration: 1.8, repeat: Infinity }} className="text-5xl md:text-6xl">✨</motion.span>
        </div>
        <p className="text-base md:text-2xl font-bold text-indigo-100">
          Выведи свой счёт на орбиту — {laneTag} готова к запуску!
        </p>
      </div>
    );
  }

  // 5. ЗАКАЗЫВАЙ ВКУСНЯШКИ! — продажа еды и напитков
  if (showId === "food") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full bg-rose-500 text-white text-xs md:text-base font-black uppercase tracking-[0.26em] mb-3">
          🍕 БАР И КУХНЯ К ВАШЕЙ ДОРОЖКЕ
        </span>
        <h2 className="text-[clamp(34px,6.5vw,92px)] font-black uppercase leading-none bg-gradient-to-r from-rose-300 via-amber-300 to-lime-300 text-transparent bg-clip-text">
          ЗАКАЗЫВАЙ ВКУСНЯШКИ!
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full mt-5">
          {[
            { icon: "🍕", title: "Горячая пицца", desc: "Прямо из печи к вашему столику" },
            { icon: "🍔", title: "Сочные бургеры", desc: "И хрустящие закуски для компании" },
            { icon: "🥤", title: "Освежающие напитки", desc: "Лимонады, коктейли и холодное пенное" },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-white/15 bg-slate-900/75 p-5 text-center">
              <div className="text-4xl md:text-5xl mb-2">{item.icon}</div>
              <div className="font-black uppercase text-base md:text-lg">{item.title}</div>
              <div className="text-sm md:text-base text-white/70">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 6. РЕВАНШ? ПРОДЛИ ИГРУ!
  if (showId === "revenge") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <motion.div
          animate={anim ? { scale: [1, 1.12, 1], rotate: [-3, 3, -3] } : undefined}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="text-6xl md:text-7xl mb-2"
        >
          🏆
        </motion.div>
        <h2 className="text-[clamp(34px,6.5vw,92px)] font-black uppercase leading-none bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-500 text-transparent bg-clip-text">
          РЕВАНШ? ПРОДЛИ ИГРУ!
        </h2>
        <p className="mt-4 text-base md:text-2xl font-bold text-amber-100 max-w-3xl">
          Не останавливайся на достигнутом! Продли время на {laneTag.toLowerCase()} у администратора и докажи, кто здесь главный чемпион!
        </p>
      </div>
    );
  }

  // 7. ELECTRIC STORM
  if (showId === "electric") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full border border-cyan-400/50 bg-cyan-500/15 text-cyan-200 text-xs md:text-base font-black uppercase tracking-[0.3em] mb-3">
          ⚡ ВЫСОКОЕ НАПРЯЖЕНИЕ НА ДОРОЖКЕ
        </span>
        <h2 className="text-[clamp(38px,7.5vw,108px)] font-black uppercase italic leading-none bg-gradient-to-r from-cyan-200 via-sky-400 to-fuchsia-400 text-transparent bg-clip-text">
          ELECTRIC STORM
        </h2>
        <div className="flex items-center justify-center gap-5 my-5 text-5xl md:text-6xl">
          <motion.span animate={anim ? { opacity: [0.4, 1, 0.3, 1] } : undefined} transition={{ duration: 0.9, repeat: Infinity }}>⚡</motion.span>
          <span>🎳</span>
          <motion.span animate={anim ? { opacity: [1, 0.3, 1, 0.4] } : undefined} transition={{ duration: 0.9, repeat: Infinity }}>⚡</motion.span>
        </div>
        <p className="text-base md:text-2xl font-bold text-cyan-100">
          Заряди шар энергией молнии и разнеси все 10 кеглей!
        </p>
      </div>
    );
  }

  // 8. PIN PARTY
  if (showId === "pin-party") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full border border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-200 text-xs md:text-base font-black uppercase tracking-[0.3em] mb-3">
          🪩 ТАНЦПОЛ НА КЕГЕЛЬНОЙ ПЛОЩАДКЕ
        </span>
        <h2 className="text-[clamp(38px,7.5vw,108px)] font-black uppercase leading-none bg-gradient-to-r from-fuchsia-300 via-amber-300 to-cyan-300 text-transparent bg-clip-text">
          PIN PARTY
        </h2>
        <div className="flex items-center justify-center gap-6 my-4">
          <MascotPinKeglyash dancing={anim} size={85} />
          <motion.span
            animate={anim ? { rotate: 360 } : undefined}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="text-6xl md:text-7xl"
          >
            🪩
          </motion.span>
          <MascotBallSharrik color="#ec4899" size={95} />
        </div>
        <p className="text-base md:text-2xl font-bold text-fuchsia-100">
          Кегли уже танцуют — присоединяйся к вечеринке на {laneTag.toLowerCase()}!
        </p>
      </div>
    );
  }

  // 9. GOLDEN CHALLENGE
  if (showId === "golden") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full border border-amber-400/60 bg-amber-500/15 text-amber-200 text-xs md:text-base font-black uppercase tracking-[0.3em] mb-3">
          👑 ВЫЗОВ ЧЕМПИОНОВ
        </span>
        <h2 className="text-[clamp(36px,7vw,98px)] font-black uppercase leading-none bg-gradient-to-r from-yellow-200 via-amber-400 to-yellow-500 text-transparent bg-clip-text">
          GOLDEN CHALLENGE
        </h2>
        <div className="flex items-center justify-center gap-4 my-5 text-4xl md:text-5xl">
          {["🪙", "🏆", "🎳", "👑", "🪙"].map((ic, i) => (
            <motion.span
              key={i}
              animate={anim ? { y: [0, -12, 0], scale: [1, 1.15, 1] } : undefined}
              transition={{ duration: 1.5, delay: i * 0.12, repeat: Infinity }}
            >
              {ic}
            </motion.span>
          ))}
        </div>
        <p className="text-base md:text-2xl font-black uppercase tracking-wider text-amber-200">
          Выбей 3 страйка подряд и забери золотой статус вечера!
        </p>
      </div>
    );
  }

  // 10. RAINBOW RACE
  return (
    <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
      <span className="px-5 py-1.5 rounded-full border border-white/25 bg-white/10 text-white text-xs md:text-base font-black uppercase tracking-[0.3em] mb-3">
        🌈 ВЕСЁЛАЯ ГОНКА ЗА ОЧКАМИ
      </span>
      <h2 className="text-[clamp(36px,7vw,98px)] font-black uppercase leading-none bg-gradient-to-r from-rose-400 via-amber-300 to-cyan-400 text-transparent bg-clip-text">
        RAINBOW RACE
      </h2>
      <div className="relative w-full max-w-2xl h-24 my-5 flex items-center justify-between px-8 rounded-3xl border border-white/15 bg-slate-900/70 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-2 bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-400 opacity-70" />
        <motion.span
          animate={anim ? { x: [0, 260, 0], rotate: [0, 720, 0] } : undefined}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          className="text-5xl md:text-6xl z-10"
        >
          🎳
        </motion.span>
        <span className="text-4xl md:text-5xl">🏁</span>
      </div>
      <p className="text-base md:text-2xl font-bold text-white/90">
        Обгони друзей по очкам и финишируй первым!
      </p>
    </div>
  );
}
