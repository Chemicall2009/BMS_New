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

    /* GPU 3: яркий изумрудный контур + цифровые узлы */
    [data-quality="3"] .tv-theme-fx--matrix-green{
      border:2px solid rgba(52,211,153,.65);
      background-image:
        radial-gradient(2px 6px at 14% 22%,#34d399 75%,transparent),
        radial-gradient(2px 8px at 48% 64%,#10b981 75%,transparent),
        radial-gradient(2px 6px at 84% 34%,#6ee7b7 75%,transparent);
      background-size:260px 280px,320px 340px,280px 300px;
      animation:mxCodeFlickerA 2.8s ease-in-out infinite;
    }

    /* GPU 4: каскады кода Матрицы по всему экрану (GPU radial-gradient, 36-40 FPS на Mali-G31) */
    [data-quality="4"] .tv-theme-fx--matrix-green,
    [data-quality="5"] .tv-theme-fx--matrix-green,
    [data-quality="6"] .tv-theme-fx--matrix-green{
      border:3px solid rgba(52,211,153,.78);
      background-image:
        radial-gradient(2.5px 9px at 10% 18%,#ecfdf5 45%,#34d399 80%,transparent),
        radial-gradient(2px 11px at 34% 58%,#a7f3d0 45%,#10b981 80%,transparent),
        radial-gradient(2.5px 9px at 66% 28%,#ecfdf5 45%,#34d399 80%,transparent),
        radial-gradient(2px 10px at 88% 74%,#6ee7b7 45%,#059669 80%,transparent);
      background-size:240px 260px,300px 320px,260px 280px,310px 330px;
      animation:mxCodeFlickerA 2.2s ease-in-out infinite;
    }

    /* GPU 5-6: второй встречный поток цифровых глифов ULTRA+ */
    [data-quality="5"] .tv-theme-fx--matrix-green::before,
    [data-quality="6"] .tv-theme-fx--matrix-green::before{
      content:"";position:absolute;inset:0;
      background-image:
        radial-gradient(3px 10px at 22% 44%,#ffffff 40%,#6ee7b7 78%,transparent),
        radial-gradient(2.5px 12px at 56% 16%,#d1fae5 40%,#34d399 78%,transparent),
        radial-gradient(3px 10px at 78% 62%,#ffffff 40%,#10b981 78%,transparent);
      background-size:340px 360px,400px 420px,320px 340px;
      animation:mxCodeFlickerB 1.7s ease-in-out infinite;
    }

    [data-quality="6"] .tv-theme-fx--matrix-green{border:4px solid #6ee7b7}

    @keyframes mxCodeFlickerA{0%,100%{opacity:.45}50%{opacity:1}}
    @keyframes mxCodeFlickerB{0%,100%{opacity:1}50%{opacity:.42}}
  `,
};
export default theme;
