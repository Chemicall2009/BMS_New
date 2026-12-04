import type { ThemeConfig } from "./types";

export const theme: ThemeConfig = {
  id: "matrix-green",
  name: "Матрица · Код Нео ULTRA+",
  preview: "linear-gradient(135deg,#010a04 0%,#052e16 55%,#10b981 100%)",
  bg: "bg-[#010804]",
  headerBg: "bg-[#021208]/95 border-b border-emerald-500/40",
  cardBg: "bg-[#03170b]/95 border border-emerald-500/35",
  cardBorder: "border-emerald-500/45",
  textPrimary: "text-emerald-50",
  textSecondary: "text-emerald-400/80",
  accent: "text-emerald-400",
  accentBg: "bg-emerald-500",
  tableHeaderBg: "bg-[#042411]/95 text-emerald-300 border-b border-emerald-500/40",
  tableRowEven: "bg-[#020f07]/85",
  tableRowOdd: "bg-[#041a0d]/85",
  tableRowActive: "bg-emerald-950/90 border-l-4 border-emerald-400 tv-mx-active-row",
  pinBg: "bg-[#03190c] border border-emerald-400/55",
  pinHit: "bg-emerald-950/60 border border-emerald-800/45 text-emerald-700/50",
  ballActive: "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.85)]",
  ballInactive: "bg-emerald-950 border border-emerald-800/50",
  fontFamily: "font-mono",
  fxClass: "tv-theme-fx--matrix-green",
  customCss: `
    .tv-theme-matrix-green{background:#010804}
    .tv-theme-fx--matrix-green{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0;contain:strict}

    /* GPU 1: чистый высококонтрастный терминал (50 FPS) */
    [data-quality="1"] .tv-theme-fx--matrix-green{display:none}

    /* GPU 2: статичная неоновая рамка + цифровая сетка терминала (28-50 FPS) */
    [data-quality="2"] .tv-theme-fx--matrix-green{
      border:2px solid rgba(16,185,129,.45);
      background-image:linear-gradient(90deg,rgba(16,185,129,.10) 1px,transparent 1px),linear-gradient(0deg,rgba(16,185,129,.08) 1px,transparent 1px);
      background-size:64px 64px;
    }

    /* GPU 3: цифровая матрица + лёгкое изумрудное дыхание активного игрока (плавно, без лагов) */
    [data-quality="3"] .tv-theme-fx--matrix-green{
      border:2px solid rgba(52,211,153,.55);
      background-image:
        linear-gradient(90deg,rgba(16,185,129,.11) 1px,transparent 1px),
        linear-gradient(0deg,rgba(16,185,129,.09) 1px,transparent 1px);
      background-size:56px 56px;
    }

    /* GPU 4: боковые потоки кода Матрицы (статичные градиентные колонны + плавное GPU opacity-мерцание без лагов на Mali-G31!) */
    [data-quality="4"] .tv-theme-fx--matrix-green{
      border:3px solid rgba(52,211,153,.65);
      background-image:
        linear-gradient(90deg,rgba(16,185,129,.11) 1px,transparent 1px),
        linear-gradient(0deg,rgba(16,185,129,.09) 1px,transparent 1px);
      background-size:56px 56px;
    }
    [data-quality="4"] .tv-theme-fx--matrix-green::before,
    [data-quality="5"] .tv-theme-fx--matrix-green::before,
    [data-quality="6"] .tv-theme-fx--matrix-green::before{
      content:"";position:absolute;top:0;bottom:0;left:0;width:28px;
      will-change:opacity;backface-visibility:hidden;
      background:
        repeating-linear-gradient(180deg,transparent 0px,rgba(16,185,129,.22) 18px,#34d399 38px,#ecfdf5 42px,transparent 46px,transparent 110px) 6px 0 / 4px 100% repeat-y,
        repeating-linear-gradient(180deg,transparent 0px,rgba(5,150,105,.18) 28px,#10b981 52px,#a7f3d0 56px,transparent 60px,transparent 140px) 18px 0 / 3px 100% repeat-y;
      animation:mxCodeFlickerA 2.4s ease-in-out infinite;
    }

    /* GPU 5: правый каскад кода + яркий неоновый контур терминала (без лагов на Mali-G31!) */
    [data-quality="5"] .tv-theme-fx--matrix-green{
      border:3px solid rgba(110,231,183,.85);
      background-image:
        linear-gradient(90deg,rgba(16,185,129,.14) 1px,transparent 1px),
        linear-gradient(0deg,rgba(16,185,129,.11) 1px,transparent 1px);
      background-size:48px 48px;
    }
    [data-quality="5"] .tv-theme-fx--matrix-green::after,
    [data-quality="6"] .tv-theme-fx--matrix-green::after{
      content:"";position:absolute;top:0;bottom:0;right:0;width:28px;
      will-change:opacity;backface-visibility:hidden;
      background:
        repeating-linear-gradient(180deg,transparent 0px,rgba(52,211,153,.24) 22px,#6ee7b7 44px,#ffffff 48px,transparent 52px,transparent 120px) 6px 0 / 4px 100% repeat-y,
        repeating-linear-gradient(180deg,transparent 0px,rgba(16,185,129,.20) 14px,#34d399 34px,#d1fae5 38px,transparent 42px,transparent 95px) 18px 0 / 3px 100% repeat-y;
      animation:mxCodeFlickerB 1.8s ease-in-out infinite;
    }

    /* GPU 6: ULTRA+ максимальный контраст и яркость Избранного */
    [data-quality="6"] .tv-theme-fx--matrix-green{
      border:4px solid #6ee7b7;
      background-image:
        linear-gradient(90deg,rgba(52,211,153,.16) 1px,transparent 1px),
        linear-gradient(0deg,rgba(52,211,153,.13) 1px,transparent 1px);
      background-size:44px 44px;
    }
    [data-quality="6"] .tv-theme-fx--matrix-green::before{animation-duration:1.5s}
    [data-quality="6"] .tv-theme-fx--matrix-green::after{animation-duration:1.2s}

    /* Подсветка активного игрока (только GPU opacity, нулевая нагрузка на CPU/GPU) */
    [data-quality="3"] .tv-mx-active-row,
    [data-quality="4"] .tv-mx-active-row,
    [data-quality="5"] .tv-mx-active-row,
    [data-quality="6"] .tv-mx-active-row{position:relative}
    [data-quality="3"] .tv-mx-active-row::after,
    [data-quality="4"] .tv-mx-active-row::after,
    [data-quality="5"] .tv-mx-active-row::after,
    [data-quality="6"] .tv-mx-active-row::after{
      content:"";position:absolute;inset:0;pointer-events:none;
      border:1px solid rgba(110,231,183,.75);
      background:rgba(16,185,129,.15);
      will-change:opacity;animation:mxPulse 2.0s ease-in-out infinite;
    }

    @keyframes mxCodeFlickerA{0%,100%{opacity:.32}50%{opacity:1}}
    @keyframes mxCodeFlickerB{0%,100%{opacity:1}50%{opacity:.28}}
    @keyframes mxPulse{0%,100%{opacity:.35}50%{opacity:1}}
  `,
};
export default theme;
