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
    .tv-theme-fx--matrix-green{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2;contain:strict}

    /* GPU 1: чистый высококонтрастный терминал без оверлеев (50 FPS) */
    [data-quality="1"] .tv-theme-fx--matrix-green{display:none}

    /* GPU 2: статичная неоновая рамка + цифровая сетка терминала (50 FPS) */
    [data-quality="2"] .tv-theme-fx--matrix-green{
      border:2px solid rgba(16,185,129,.35);
      background-image:linear-gradient(90deg,rgba(16,185,129,.09) 1px,transparent 1px),linear-gradient(0deg,rgba(16,185,129,.07) 1px,transparent 1px);
      background-size:64px 64px;
    }

    /* GPU 3..6: Узкие GPU-композитные лучи кода (всего ~6000 px текстур вместо 2 млн px 1080p — 40-50 FPS на Mali-G31!) */
    [data-quality="3"] .tv-theme-fx--matrix-green,
    [data-quality="4"] .tv-theme-fx--matrix-green,
    [data-quality="5"] .tv-theme-fx--matrix-green,
    [data-quality="6"] .tv-theme-fx--matrix-green{
      border:2px solid rgba(52,211,153,.45);
      background-image:linear-gradient(90deg,rgba(16,185,129,.08) 1px,transparent 1px),linear-gradient(0deg,rgba(16,185,129,.06) 1px,transparent 1px);
      background-size:56px 56px;
    }

    /* GPU 3: 1 узкий каскад изумрудного кода слева + пульсирующий сканер */
    [data-quality="3"] .tv-theme-fx--matrix-green::before,
    [data-quality="4"] .tv-theme-fx--matrix-green::before,
    [data-quality="5"] .tv-theme-fx--matrix-green::before,
    [data-quality="6"] .tv-theme-fx--matrix-green::before{
      content:"";position:absolute;top:0;left:6%;width:18px;height:220px;
      will-change:transform;backface-visibility:hidden;
      background:linear-gradient(180deg,transparent 0%,rgba(16,185,129,.25) 45%,#34d399 88%,#ecfdf5 96%,transparent 100%);
      box-shadow:340px -60px 0 rgba(16,185,129,.55),760px 40px 0 rgba(52,211,153,.65),1240px -30px 0 rgba(16,185,129,.5),1640px 20px 0 rgba(110,231,183,.7);
      animation:mxDropA 2.4s linear infinite;
    }

    /* GPU 4..6: второй встречный каскад кодовых импульсов + яркая неоновая окантовка */
    [data-quality="4"] .tv-theme-fx--matrix-green::after,
    [data-quality="5"] .tv-theme-fx--matrix-green::after,
    [data-quality="6"] .tv-theme-fx--matrix-green::after{
      content:"";position:absolute;top:0;left:18%;width:14px;height:180px;
      will-change:transform;backface-visibility:hidden;
      background:linear-gradient(180deg,transparent 0%,rgba(52,211,153,.3) 40%,#6ee7b7 90%,#ffffff 97%,transparent 100%);
      box-shadow:360px 50px 0 rgba(52,211,153,.6),780px -40px 0 rgba(16,185,129,.65),1220px 30px 0 rgba(110,231,183,.75);
      animation:mxDropB 1.75s linear infinite;
    }

    /* GPU 5: ускоренный поток + яркая изумрудная рамка */
    [data-quality="5"] .tv-theme-fx--matrix-green{border:3px solid rgba(52,211,153,.75)}
    [data-quality="5"] .tv-theme-fx--matrix-green::before{animation-duration:1.55s;width:22px}
    [data-quality="5"] .tv-theme-fx--matrix-green::after{animation-duration:1.2s;width:18px}

    /* GPU 6: ULTRA+ гиперпоток кода + золотисто-изумрудный контур Избранного */
    [data-quality="6"] .tv-theme-fx--matrix-green{border:4px solid #6ee7b7}
    [data-quality="6"] .tv-theme-fx--matrix-green::before{animation-duration:1.1s;width:26px;height:260px}
    [data-quality="6"] .tv-theme-fx--matrix-green::after{animation-duration:0.85s;width:22px;height:220px}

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
      background:rgba(16,185,129,.14);
      will-change:opacity;animation:mxPulse 2.0s ease-in-out infinite;
    }

    @keyframes mxDropA{0%{transform:translate3d(0,-260px,0)}100%{transform:translate3d(0,1120px,0)}}
    @keyframes mxDropB{0%{transform:translate3d(0,-220px,0)}100%{transform:translate3d(0,1120px,0)}}
    @keyframes mxPulse{0%,100%{opacity:.35}50%{opacity:1}}
  `,
};
export default theme;
