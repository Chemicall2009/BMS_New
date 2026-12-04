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
    .tv-theme-matrix-green{background:radial-gradient(ellipse at 50% 0%,#06371c 0%,#010904 65%,#000402 100%)}
    .tv-theme-fx--matrix-green{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1}

    /* GPU 1: чистая статика без анимаций (50 FPS) */
    [data-quality="1"] .tv-theme-fx--matrix-green{display:none}

    /* GPU 2: лёгкая цифровая сетка + плавный пульс активного игрока (33-50 FPS) */
    [data-quality="2"] .tv-theme-fx--matrix-green{background-image:linear-gradient(90deg,rgba(16,185,129,.08) 1px,transparent 1px),linear-gradient(0deg,rgba(16,185,129,.06) 1px,transparent 1px);background-size:64px 64px;opacity:.55}

    /* GPU 3..6: компактный GPU-дождь кода без overscan 165% (оптимизировано под Mali-G31 >=28-50 FPS) */
    [data-quality="3"] .tv-theme-fx--matrix-green,
    [data-quality="4"] .tv-theme-fx--matrix-green,
    [data-quality="5"] .tv-theme-fx--matrix-green,
    [data-quality="6"] .tv-theme-fx--matrix-green{background-image:linear-gradient(90deg,rgba(16,185,129,.07) 1px,transparent 1px),linear-gradient(0deg,rgba(16,185,129,.05) 1px,transparent 1px);background-size:56px 56px}

    [data-quality="3"] .tv-theme-fx--matrix-green::before,
    [data-quality="4"] .tv-theme-fx--matrix-green::before,
    [data-quality="5"] .tv-theme-fx--matrix-green::before,
    [data-quality="6"] .tv-theme-fx--matrix-green::before{
      content:"";position:absolute;inset:0;will-change:transform;backface-visibility:hidden;
      background-image:
        repeating-linear-gradient(180deg,transparent 0px,rgba(16,185,129,.12) 20px,rgba(52,211,153,.72) 44px,#ecfdf5 48px,transparent 52px,transparent 160px),
        repeating-linear-gradient(180deg,transparent 0px,rgba(5,150,105,.10) 26px,rgba(16,185,129,.62) 56px,#a7f3d0 60px,transparent 64px,transparent 160px);
      background-size:3px 160px,2px 160px;
      background-position:12% 0,68% 0;
      background-repeat:repeat-y;
      animation:mxRainTileA 2.2s linear infinite;
    }

    /* GPU 4..6: второй эшелон капель кода с другим шагом */
    [data-quality="4"] .tv-theme-fx--matrix-green::after,
    [data-quality="5"] .tv-theme-fx--matrix-green::after,
    [data-quality="6"] .tv-theme-fx--matrix-green::after{
      content:"";position:absolute;inset:0;will-change:transform;backface-visibility:hidden;
      background-image:
        repeating-linear-gradient(180deg,transparent 0px,rgba(16,185,129,.10) 16px,rgba(110,231,183,.68) 38px,#ffffff 41px,transparent 45px,transparent 160px),
        repeating-linear-gradient(180deg,transparent 0px,rgba(5,150,105,.12) 30px,rgba(52,211,153,.58) 62px,#d1fae5 66px,transparent 70px,transparent 160px);
      background-size:3px 160px,2px 160px;
      background-position:38% 0,88% 0;
      background-repeat:repeat-y;
      animation:mxRainTileB 1.65s linear infinite;
    }

    /* GPU 5..6: ускоренный поток + энергетическое свечение рамки */
    [data-quality="5"] .tv-theme-fx--matrix-green::before{animation-duration:1.5s}
    [data-quality="5"] .tv-theme-fx--matrix-green::after{animation-duration:1.15s}
    [data-quality="6"] .tv-theme-fx--matrix-green::before{animation-duration:1.15s}
    [data-quality="6"] .tv-theme-fx--matrix-green::after{animation-duration:0.9s}

    [data-quality="5"] .tv-theme-matrix-green,
    [data-quality="6"] .tv-theme-matrix-green{box-shadow:inset 0 0 48px rgba(16,185,129,.22)}

    [data-quality="3"] .tv-mx-active-row,
    [data-quality="4"] .tv-mx-active-row,
    [data-quality="5"] .tv-mx-active-row,
    [data-quality="6"] .tv-mx-active-row{position:relative}
    [data-quality="3"] .tv-mx-active-row::after,
    [data-quality="4"] .tv-mx-active-row::after,
    [data-quality="5"] .tv-mx-active-row::after,
    [data-quality="6"] .tv-mx-active-row::after{
      content:"";position:absolute;inset:0;pointer-events:none;
      border:1px solid rgba(110,231,183,.7);
      background:linear-gradient(90deg,rgba(16,185,129,.2),rgba(52,211,153,.06),rgba(16,185,129,.2));
      will-change:opacity;animation:mxPulse 2.2s ease-in-out infinite;
    }

    @keyframes mxRainTileA{0%{transform:translate3d(0,-160px,0)}100%{transform:translate3d(0,0,0)}}
    @keyframes mxRainTileB{0%{transform:translate3d(0,-160px,0)}100%{transform:translate3d(0,0,0)}}
    @keyframes mxPulse{0%,100%{opacity:.4}50%{opacity:1}}
  `,
};
export default theme;
