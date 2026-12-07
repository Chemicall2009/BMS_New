import React, { useId } from "react";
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

// ─── Объёмный SVG-шар для боулинга (без кегли внутри) ───
export function RollingBowlingBall({
  color = "#38bdf8",
  size = 64,
  spin = true,
}: {
  color?: string;
  size?: number;
  spin?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      animate={spin ? { rotate: 360 } : undefined}
      transition={spin ? { duration: 1.1, repeat: Infinity, ease: "linear" } : undefined}
      className="drop-shadow-[0_10px_20px_rgba(0,0,0,0.65)] shrink-0"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`rball-${uid}`} cx="32%" cy="28%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="28%" stopColor={color} />
          <stop offset="100%" stopColor="#090d16" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="46" fill={`url(#rball-${uid})`} stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
      <circle cx="40" cy="24" r="5" fill="#050811" opacity="0.8" />
      <circle cx="58" cy="23" r="5" fill="#050811" opacity="0.8" />
      <circle cx="49" cy="37" r="5.5" fill="#050811" opacity="0.85" />
    </motion.svg>
  );
}

// ─── Стоящие SVG-кегли в конце дорожки ───
function StandingPinsTarget({ accent }: { accent: Accent }) {
  const pinD = "M25 3 C18 3 16 10 17 18 C18 25 19 29 19 36 C18 43 15 51 11 62 C7 76 7 94 11 110 C13 120 17 125 19 127 C22 128 28 128 31 127 C33 125 37 120 39 110 C43 94 43 76 39 62 C35 51 32 43 31 36 C31 29 32 25 33 18 C34 10 32 3 25 3 Z";
  return (
    <div className="flex items-end gap-1.5 shrink-0" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <svg key={i} viewBox="0 0 50 132" className="w-[clamp(22px,2.8vw,38px)] h-auto drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)]" style={{ transform: i === 1 ? "translateY(-4px)" : undefined }}>
          <path d={pinD} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="17" y="30" width="16" height="4.5" rx="1" fill={accent.color} />
          <rect x="17" y="38" width="16" height="4.5" rx="1" fill={accent.second} />
        </svg>
      ))}
    </div>
  );
}

// ─── Фирменные персонажи клуба: Кегляш и Шаррик (уникальные ID градиентов) ───
export function MascotPinKeglyash({ dancing = false, size = 100 }: { dancing?: boolean; size?: number }) {
  return (
    <motion.svg
      style={{ width: `clamp(${Math.round(size * 0.65)}px, ${Math.round(size / 14)}vw, ${size}px)`, height: "auto" }}
      viewBox="0 0 120 180"
      animate={dancing ? { rotate: [-7, 7, -7], y: [0, -10, 0] } : { y: [0, -5, 0] }}
      transition={{ duration: dancing ? 0.9 : 2.4, repeat: Infinity, ease: "easeInOut" }}
      className="drop-shadow-[0_14px_24px_rgba(0,0,0,0.5)] shrink-0"
      aria-hidden="true"
    >
      <path d="M60 10 C44 10 40 24 42 38 C44 50 47 58 46 70 C45 84 36 98 30 118 C22 142 24 166 36 172 C46 176 74 176 84 172 C96 166 98 142 90 118 C84 98 75 84 74 70 C73 58 76 50 78 38 C80 24 76 10 60 10 Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2.5" />
      <path d="M43 56 Q60 61 77 56 L77 64 Q60 69 43 64 Z" fill="#ef4444" />
      <path d="M43 69 Q60 74 77 69 L77 76 Q60 81 43 76 Z" fill="#3b82f6" />
      <circle cx="51" cy="36" r="5.5" fill="#0f172a" />
      <circle cx="69" cy="36" r="5.5" fill="#0f172a" />
      <circle cx="52.5" cy="34.5" r="2" fill="#ffffff" />
      <circle cx="70.5" cy="34.5" r="2" fill="#ffffff" />
      <path d="M51 45 Q60 53 69 45" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
      <path d="M36 95 Q16 82 14 68" fill="none" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
      <path d="M84 95 Q104 82 106 68" fill="none" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
    </motion.svg>
  );
}

export function MascotBallSharrik({ color = "#38bdf8", size = 100 }: { color?: string; size?: number }) {
  const uid = useId().replace(/:/g, "");
  return (
    <motion.svg
      style={{ width: `clamp(${Math.round(size * 0.65)}px, ${Math.round(size / 14)}vw, ${size}px)`, height: "auto" }}
      viewBox="0 0 120 120"
      animate={{ y: [0, -8, 0], rotate: [-4, 4, -4] }}
      transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
      className="drop-shadow-[0_14px_24px_rgba(0,0,0,0.5)] shrink-0"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`sharrikGrad-${uid}`} cx="32%" cy="28%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor={color} />
          <stop offset="100%" stopColor="#0f172a" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="52" fill={`url(#sharrikGrad-${uid})`} stroke="#ffffff" strokeWidth="2.5" />
      <circle cx="50" cy="24" r="4" fill="#0f172a" opacity="0.65" />
      <circle cx="70" cy="24" r="4" fill="#0f172a" opacity="0.65" />
      <circle cx="60" cy="17" r="4.5" fill="#0f172a" opacity="0.65" />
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

  if (showId === "moment") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full border text-xs md:text-base font-black uppercase tracking-[0.28em] mb-3"
          style={{ borderColor: `rgba(${accent.rgb},0.5)`, background: `rgba(${accent.rgb},0.14)`, color: accent.color }}>
          ⚡ {laneTag} СВОБОДНА · СТАРТ ИГРЫ
        </span>
        <h2 className={`text-[clamp(30px,min(6vw,8.5vh),88px)] font-black uppercase leading-[0.96] bg-gradient-to-r ${accent.gradient} text-transparent bg-clip-text`}>
          ТВОЙ МОМЕНТ НАЧИНАЕТСЯ!
        </h2>
        <div className="relative w-full max-w-3xl h-[clamp(86px,13vh,120px)] my-4 flex items-center justify-end px-8 rounded-3xl border border-white/15 bg-slate-900/75 overflow-hidden">
          <div className="absolute inset-x-0 bottom-0 h-2 opacity-50" style={{ background: `linear-gradient(90deg, transparent, ${accent.color}, ${accent.second})` }} />
          <motion.div
            className="absolute left-[5%] z-10"
            animate={anim ? { left: ["5%", "72%", "5%"] } : undefined}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <RollingBowlingBall color={accent.color} size={62} spin={anim} />
          </motion.div>
          <StandingPinsTarget accent={accent} />
        </div>
        <p className="text-sm md:text-2xl font-bold opacity-85">
          Возьми шар, выбери дорожку и сделай первый бросок в <span style={{ color: accent.color }}>{clubName}</span>!
        </p>
      </div>
    );
  }

  if (showId === "kids") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs md:text-base font-black uppercase tracking-[0.24em] mb-3">
          🎈 ДЕТСКИЕ БОРТИКИ И ЛЁГКИЕ ШАРЫ
        </span>
        <div className="flex items-center justify-center gap-4 md:gap-10 my-2">
          <MascotBallSharrik color="#38bdf8" size={105} />
          <div className="text-center">
            <h2 className="text-[clamp(28px,min(5.2vw,7.5vh),76px)] font-black uppercase leading-[0.98] text-amber-300 drop-shadow-[0_6px_20px_rgba(0,0,0,0.6)]">
              МАЛЕНЬКИЙ ИГРОК —<br />
              <span className="text-cyan-300">БОЛЬШОЙ ЧЕМПИОН!</span>
            </h2>
            <p className="mt-3 text-sm md:text-xl font-bold text-white/90">
              Шаррик и Кегляш приглашают на {laneTag.toLowerCase()}!
            </p>
          </div>
          <MascotPinKeglyash dancing={anim} size={92} />
        </div>
      </div>
    );
  }

  if (showId === "fire-strike") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <div className="flex items-center gap-3 text-3xl md:text-5xl mb-2">
          <motion.span animate={anim ? { scale: [1, 1.25, 1] } : undefined} transition={{ duration: 1.2, repeat: Infinity }}>🔥</motion.span>
          <span className="text-xs md:text-base font-black uppercase tracking-[0.3em] text-orange-300 px-4 py-1.5 rounded-full border border-orange-400/50 bg-orange-500/15">
            МАКСИМАЛЬНЫЙ ДРАЙВ
          </span>
          <motion.span animate={anim ? { scale: [1, 1.25, 1] } : undefined} transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }}>🔥</motion.span>
        </div>
        <h2 className="text-[clamp(34px,min(7vw,9.5vh),104px)] font-black uppercase italic leading-none bg-gradient-to-r from-yellow-200 via-orange-400 to-rose-500 text-transparent bg-clip-text">
          ВЫБЕЙ СВОЙ СТРАЙК!
        </h2>
        <div className="flex items-center justify-center gap-4 my-4 text-3xl md:text-5xl">
          {["💥", "🔥", "⚡", "🏆"].map((ic, i) => (
            <motion.span
              key={i}
              animate={anim ? { y: [0, -12, 0], rotate: [0, i % 2 ? 12 : -12, 0] } : undefined}
              transition={{ duration: 1.6, delay: i * 0.15, repeat: Infinity }}
            >
              {ic}
            </motion.span>
          ))}
        </div>
        <p className="text-sm md:text-2xl font-black uppercase tracking-wider text-amber-200">
          Собери серию страйков и впиши своё имя в Зал Славы!
        </p>
      </div>
    );
  }

  if (showId === "cosmic") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full border border-indigo-400/50 bg-indigo-500/15 text-indigo-200 text-xs md:text-base font-black uppercase tracking-[0.3em] mb-3">
          🚀 НЕВЕСОМОСТЬ И СКОРОСТЬ СВЕТА
        </span>
        <h2 className="text-[clamp(32px,min(6.5vw,9vh),96px)] font-black uppercase leading-none bg-gradient-to-r from-cyan-300 via-indigo-300 to-fuchsia-400 text-transparent bg-clip-text">
          КОСМИЧЕСКИЙ БРОСОК
        </h2>
        <div className="flex items-center justify-center gap-6 my-4">
          <motion.span animate={anim ? { rotate: 360 } : undefined} transition={{ duration: 14, repeat: Infinity, ease: "linear" }} className="text-5xl md:text-6xl">🪐</motion.span>
          <motion.span animate={anim ? { y: [-8, 8, -8] } : undefined} transition={{ duration: 2.2, repeat: Infinity }} className="text-6xl md:text-7xl">🚀</motion.span>
          <motion.span animate={anim ? { scale: [1, 1.2, 1] } : undefined} transition={{ duration: 1.8, repeat: Infinity }} className="text-5xl md:text-6xl">✨</motion.span>
        </div>
        <p className="text-sm md:text-2xl font-bold text-indigo-100">
          Выведи свой счёт на орбиту — {laneTag} готова к запуску!
        </p>
      </div>
    );
  }

  if (showId === "food") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full bg-rose-500 text-white text-xs md:text-base font-black uppercase tracking-[0.26em] mb-3">
          🍕 БАР И КУХНЯ К ВАШЕЙ ДОРОЖКЕ
        </span>
        <h2 className="text-[clamp(30px,min(6vw,8.5vh),88px)] font-black uppercase leading-none bg-gradient-to-r from-rose-300 via-amber-300 to-lime-300 text-transparent bg-clip-text">
          ЗАКАЗЫВАЙ ВКУСНЯШКИ!
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full mt-4">
          {[
            { icon: "🍕", title: "Горячая пицца", desc: "Прямо из печи к вашему столику" },
            { icon: "🍟", title: "Картошка фри", desc: "И сочные наггетсы для всей компании" },
            { icon: "🥤", title: "Освежающие напитки", desc: "Лимонады, коктейли и холодное пенное" },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-white/15 bg-slate-900/75 p-4 text-center">
              <div className="text-3xl md:text-5xl mb-2">{item.icon}</div>
              <div className="font-black uppercase text-base md:text-lg">{item.title}</div>
              <div className="text-sm md:text-base text-white/70">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (showId === "revenge") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <motion.div
          animate={anim ? { scale: [1, 1.12, 1], rotate: [-3, 3, -3] } : undefined}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="text-5xl md:text-7xl mb-2"
        >
          🏆
        </motion.div>
        <h2 className="text-[clamp(30px,min(6vw,8.5vh),88px)] font-black uppercase leading-none bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-500 text-transparent bg-clip-text">
          РЕВАНШ? ПРОДЛИ ИГРУ!
        </h2>
        <p className="mt-4 text-sm md:text-2xl font-bold text-amber-100 max-w-3xl">
          Не останавливайся на достигнутом! Продли время на {laneTag.toLowerCase()} у администратора и докажи, кто здесь главный чемпион!
        </p>
      </div>
    );
  }

  if (showId === "electric") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full border border-cyan-400/50 bg-cyan-500/15 text-cyan-200 text-xs md:text-base font-black uppercase tracking-[0.3em] mb-3">
          ⚡ ВЫСОКОЕ НАПРЯЖЕНИЕ НА ДОРОЖКЕ
        </span>
        <h2 className="text-[clamp(34px,min(7vw,9.5vh),104px)] font-black uppercase italic leading-none bg-gradient-to-r from-cyan-200 via-sky-400 to-fuchsia-400 text-transparent bg-clip-text">
          ЭЛЕКТРИЧЕСКИЙ ШТОРМ
        </h2>
        <div className="flex items-center justify-center gap-5 my-4">
          <motion.span animate={anim ? { opacity: [0.4, 1, 0.3, 1] } : undefined} transition={{ duration: 0.9, repeat: Infinity }} className="text-4xl md:text-6xl">⚡</motion.span>
          <RollingBowlingBall color="#22d3ee" size={62} spin={anim} />
          <motion.span animate={anim ? { opacity: [1, 0.3, 1, 0.4] } : undefined} transition={{ duration: 0.9, repeat: Infinity }} className="text-4xl md:text-6xl">⚡</motion.span>
        </div>
        <p className="text-sm md:text-2xl font-bold text-cyan-100">
          Заряди шар энергией молнии и разнеси все 10 кеглей!
        </p>
      </div>
    );
  }

  if (showId === "pin-party") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full border border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-200 text-xs md:text-base font-black uppercase tracking-[0.3em] mb-3">
          🪩 ТАНЦПОЛ НА КЕГЕЛЬНОЙ ПЛОЩАДКЕ
        </span>
        <h2 className="text-[clamp(34px,min(7vw,9.5vh),104px)] font-black uppercase leading-none bg-gradient-to-r from-fuchsia-300 via-amber-300 to-cyan-300 text-transparent bg-clip-text">
          ВЕЧЕРИНКА КЕГЛЕЙ
        </h2>
        <div className="flex items-center justify-center gap-6 my-3">
          <MascotPinKeglyash dancing={anim} size={82} />
          <motion.span
            animate={anim ? { rotate: 360 } : undefined}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="text-5xl md:text-7xl"
          >
            🪩
          </motion.span>
          <MascotBallSharrik color="#ec4899" size={90} />
        </div>
        <p className="text-sm md:text-2xl font-bold text-fuchsia-100">
          Кегли уже танцуют — присоединяйся к вечеринке на {laneTag.toLowerCase()}!
        </p>
      </div>
    );
  }

  if (showId === "golden") {
    return (
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
        <span className="px-5 py-1.5 rounded-full border border-amber-400/60 bg-amber-500/15 text-amber-200 text-xs md:text-base font-black uppercase tracking-[0.3em] mb-3">
          👑 ВЫЗОВ ЧЕМПИОНОВ
        </span>
        <h2 className="text-[clamp(32px,min(6.5vw,9vh),96px)] font-black uppercase leading-none bg-gradient-to-r from-yellow-200 via-amber-400 to-yellow-500 text-transparent bg-clip-text">
          ЗОЛОТОЙ ВЫЗОВ
        </h2>
        <div className="flex items-center justify-center gap-4 my-4 text-3xl md:text-5xl">
          {["🪙", "🏆", "👑", "🪙"].map((ic, i) => (
            <motion.span
              key={i}
              animate={anim ? { y: [0, -10, 0], scale: [1, 1.15, 1] } : undefined}
              transition={{ duration: 1.5, delay: i * 0.12, repeat: Infinity }}
            >
              {ic}
            </motion.span>
          ))}
        </div>
        <p className="text-sm md:text-2xl font-black uppercase tracking-wider text-amber-200">
          Выбей 3 страйка подряд и забери золотой статус вечера!
        </p>
      </div>
    );
  }

  // 10. РАДУЖНАЯ ГОНКА
  return (
    <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center justify-center px-4">
      <span className="px-5 py-1.5 rounded-full border border-white/25 bg-white/10 text-white text-xs md:text-base font-black uppercase tracking-[0.3em] mb-3">
        🌈 ВЕСЁЛАЯ ГОНКА ЗА ОЧКАМИ
      </span>
      <h2 className="text-[clamp(32px,min(6.5vw,9vh),96px)] font-black uppercase leading-none bg-gradient-to-r from-rose-400 via-amber-300 to-cyan-400 text-transparent bg-clip-text">
        РАДУЖНАЯ ГОНКА
      </h2>
      <div className="relative w-full max-w-3xl h-[clamp(80px,12vh,112px)] my-4 flex items-center justify-end px-8 rounded-3xl border border-white/15 bg-slate-900/75 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-2 bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-400 opacity-70" />
        <motion.div
          className="absolute left-[5%] z-10"
          animate={anim ? { left: ["5%", "76%", "5%"] } : undefined}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <RollingBowlingBall color="#f472b6" size={58} spin={anim} />
        </motion.div>
        <span className="text-4xl md:text-5xl">🏁</span>
      </div>
      <p className="text-sm md:text-2xl font-bold text-white/90">
        Обгони друзей по очкам и финишируй первым!
      </p>
    </div>
  );
}
