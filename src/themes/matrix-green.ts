import type { ThemeConfig } from "./types";

export const theme: ThemeConfig = {
  id: "matrix-green",
  name: "Матрица · Код Нео ULTRA+",
  preview: "linear-gradient(135deg,#010a04 0%,#052e16 55%,#10b981 100%)",
  bg: "bg-[#010804]",
  headerBg: "bg-[#021208] border-b border-emerald-500/40",
  cardBg: "bg-[#03170b] border border-emerald-500/35",
  cardBorder: "border-emerald-500/45",
  textPrimary: "text-emerald-50",
  textSecondary: "text-emerald-400/80",
  accent: "text-emerald-400",
  accentBg: "bg-emerald-500",
  tableHeaderBg: "bg-[#042411] text-emerald-300 border-b border-emerald-500/40",
  tableRowEven: "bg-[#020f07]",
  tableRowOdd: "bg-[#041a0d]",
  tableRowActive: "bg-emerald-950 border-l-4 border-emerald-400 tv-mx-active-row",
  pinBg: "bg-[#03190c] border border-emerald-400/55",
  pinHit: "bg-emerald-950 border border-emerald-800/45 text-emerald-700/50",
  ballActive: "bg-emerald-400",
  ballInactive: "bg-emerald-950 border border-emerald-800/50",
  fontFamily: "font-mono",
  fxClass: "tv-theme-fx--matrix-green",
  customCss: `
    .tv-theme-matrix-green{background:#010804}
    .tv-theme-fx--matrix-green{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}

    /* GPU 1: чистый высококонтрастный терминал */
    [data-quality="1"] .tv-theme-fx--matrix-green{display:none}

    /* GPU 2: статичная неоновая рамка терминала */
    [data-quality="2"] .tv-theme-fx--matrix-green{border:2px solid rgba(16,185,129,.45)}

    /* GPU 3: яркий изумрудный контур терминала */
    [data-quality="3"] .tv-theme-fx--matrix-green{border:2px solid rgba(52,211,153,.65)}

    /* GPU 4: левый каскад кода Матрицы (только узкая полоска 24px, без 1080p овердрава) */
    [data-quality="4"] .tv-theme-fx--matrix-green{border:3px solid rgba(52,211,153,.75)}
    [data-quality="4"] .tv-theme-fx--matrix-green::before,
    [data-quality="5"] .tv-theme-fx--matrix-green::before,
    [data-quality="6"] .tv-theme-fx--matrix-green::before{
      content:"";position:absolute;top:0;bottom:0;left:0;width:24px;
      will-change:opacity;transform:translateZ(0);
      background:
        repeating-linear-gradient(180deg,transparent 0px,rgba(16,185,129,.26) 18px,#34d399 38px,#ecfdf5 42px,transparent 46px,transparent 110px) 5px 0 / 4px 100% repeat-y,
        repeating-linear-gradient(180deg,transparent 0px,rgba(5,150,105,.22) 28px,#10b981 52px,#a7f3d0 56px,transparent 60px,transparent 140px) 15px 0 / 3px 100% repeat-y;
      animation:mxCodeFlickerA 2.4s ease-in-out infinite;
    }

    /* GPU 5: правый каскад кода + яркий неоновый контур терминала */
    [data-quality="5"] .tv-theme-fx--matrix-green, [data-quality="6"] .tv-theme-fx--matrix-green {border:3px solid rgba(110,231,183,.90)}
    [data-quality="5"] .tv-theme-fx--matrix-green::after,
    [data-quality="6"] .tv-theme-fx--matrix-green::after{
      content:"";position:absolute;top:0;bottom:0;right:0;width:24px;
      will-change:opacity;transform:translateZ(0);
      background:
        repeating-linear-gradient(180deg,transparent 0px,rgba(52,211,153,.28) 22px,#6ee7b7 44px,#ffffff 48px,transparent 52px,transparent 120px) 5px 0 / 4px 100% repeat-y,
        repeating-linear-gradient(180deg,transparent 0px,rgba(16,185,129,.24) 14px,#34d399 34px,#d1fae5 38px,transparent 42px,transparent 95px) 15px 0 / 3px 100% repeat-y;
      animation:mxCodeFlickerB 1.8s ease-in-out infinite;
    }

    /* GPU 6: ULTRA+ максимальный контраст Избранного */
    [data-quality="6"] .tv-theme-fx--matrix-green{border:4px solid #6ee7b7}
    [data-quality="6"] .tv-theme-fx--matrix-green::before{animation-duration:1.5s}
    [data-quality="6"] .tv-theme-fx--matrix-green::after{animation-duration:1.2s}

    @keyframes mxCodeFlickerA{0%,100%{opacity:.32}50%{opacity:1}}
    @keyframes mxCodeFlickerB{0%,100%{opacity:1}50%{opacity:.28}}
  `,
};
export default theme;
