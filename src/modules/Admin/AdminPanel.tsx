import { hasPerm } from "../../utils/authClient";
import { PLUGIN_THEMES, PLUGIN_THEME_LIST } from "../../themes";
import { useRef } from "react";
import React, { useState } from "react";
import { AdsPasteModal } from "./AdsPasteModal";
import { tvSounds } from "../TvPanel/tvSounds";
import { StaffManagementModule } from "./StaffManagementModule";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { Lane, Tariff, SystemSettings, Stats } from "../../types";
import { SystemPanel } from "./SystemPanel";
import { TVMessages } from "./TVMessages";
import { LaneEmojiButton } from "./LaneEmojiButton";
import { ClubRecordsCard } from "./ClubRecordsCard";
import { ScoreEditModal } from "./ScoreEditModal";


// BoWSys: выбор режима (tone) на карточке дорожки
const LANE_TONES: { value: string; label: string; color: string }[] = [
  { value: "standard", label: "Стандарт", color: "text-slate-600" },
  { value: "kids",     label: "Детский",  color: "text-pink-600" },
  { value: "adult",    label: "18+",      color: "text-rose-600" },
];

function LaneToneSelector({ laneId, currentTone }: {
  laneId: number;
  currentTone?: string;
}) {
  const tone = currentTone || "standard";
  const [busy, setBusy] = React.useState(false);

  const apply = async (newTone: string, password?: string) => {
    setBusy(true);
    try {
      const r = await fetch(`/api/lanes/${laneId}/tone`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tone: newTone, password }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j?.detail || `HTTP ${r.status}`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleChange = async (newTone: string) => {
    if (newTone === tone) return;
    if (newTone === "adult") {
      const pwd = window.prompt("Пароль для режима 18+:", "");
      if (pwd === null) return;
      try { await apply(newTone, pwd); }
      catch (e: any) { alert("Ошибка: " + (e?.message || "неверный пароль")); }
    } else {
      try { await apply(newTone); }
      catch (e: any) { alert("Ошибка: " + (e?.message || "сеть")); }
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
        Режим
      </span>
      <select
        value={tone}
        onChange={(e) => handleChange(e.target.value)}
        disabled={busy}
        className="flex-1 min-w-0 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold outline-none focus:border-blue-500 cursor-pointer disabled:opacity-50"
      >
        <option value="standard">Стандарт</option>
        <option value="kids">Детский</option>
        <option value="adult">18+</option>
      </select>
    </div>
  );
}
function LaneSpecialModeSelector({ lane, allLanes }: { lane: any; allLanes: any }) {
  const mode = String(lane?.mode || "time");
  const curVal = mode === "lane_vs_lane" ? "lane_vs_lane" : mode === "elimination" ? "elimination" : "normal";
  const vsLanes: number[] = Array.isArray(lane?.vsLanes) ? lane.vsLanes : [];
  const oppDefault = vsLanes.find((x) => Number(x) !== Number(lane?.id));
  const [targetLane, setTargetLane] = React.useState<string>(oppDefault ? String(oppDefault) : "");
  const [vsScoring, setVsScoring] = React.useState<string>(lane?.vsScoring === "avg" ? "avg" : "sum");
  const [elimRule, setElimRule] = React.useState<string>(lane?.eliminationRule === "lives" ? "lives" : "knockout");
  const [myTeam, setMyTeam] = React.useState<string>(String(lane?.teamName || `Дорожка ${lane?.id}`));
  const [oppTeam, setOppTeam] = React.useState<string>("");
  const [busy, setBusy] = React.useState(false);

  const otherLanes = React.useMemo(() => {
    const arr = Array.isArray(allLanes) ? allLanes : Object.values(allLanes || {});
    return arr.filter((l: any) => l && Number(l.id) !== Number(lane?.id));
  }, [allLanes, lane?.id]);

  React.useEffect(() => {
    const opp = (Array.isArray(lane?.vsLanes) ? lane.vsLanes : []).find((x: any) => Number(x) !== Number(lane?.id));
    if (opp) {
      setTargetLane(String(opp));
      const oppObj = otherLanes.find((o: any) => Number(o.id) === Number(opp));
      setOppTeam(String(oppObj?.teamName || `Дорожка ${opp}`));
    }
    if (lane?.teamName) setMyTeam(String(lane.teamName));
    if (lane?.vsScoring) setVsScoring(lane.vsScoring === "avg" ? "avg" : "sum");
    if (lane?.eliminationRule) setElimRule(lane.eliminationRule === "lives" ? "lives" : "knockout");
  }, [lane?.mode, lane?.vsLanes, lane?.vsScoring, lane?.eliminationRule, lane?.teamName, lane?.id, otherLanes]);

  const apply = async (nm: string, tgt?: string, sc?: string, rl?: string, tMy?: string, tOpp?: string) => {
    setBusy(true);
    try {
      const tId = Number(tgt ?? targetLane);
      if (nm === "lane_vs_lane" && !tId) { alert("Выберите дорожку-соперника!"); return; }
      const body: any = {
        mode: nm === "normal" ? "time" : nm,
        target_lane_id: tId || undefined,
        vs_scoring: sc ?? vsScoring,
        elimination_rule: rl ?? elimRule,
      };
      if (nm === "lane_vs_lane" && tId) {
        body[`team_${lane.id}`] = (tMy ?? myTeam).trim() || `Дорожка ${lane.id}`;
        body[`team_${tId}`] = (tOpp ?? oppTeam).trim() || `Дорожка ${tId}`;
      }
      const r = await fetch(`/api/lanes/${lane.id}/special-mode`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) { const j = await r.json().catch(() => ({})); alert(j?.detail || `Ошибка (${r.status})`); }
    } finally { setBusy(false); }
  };

  const duelSummary = React.useMemo(() => {
    if (curVal !== "lane_vs_lane" || !targetLane) return null;
    const oppObj = otherLanes.find((o: any) => Number(o.id) === Number(targetLane));
    if (!oppObj) return null;
    const calcTeam = (ln: any) => {
      const pls = Array.isArray(ln?.players) ? ln.players : [];
      const sum = pls.reduce((acc: number, p: any) => acc + Number(p?.totalScore ?? p?.total_score ?? 0), 0);
      return (ln?.vsScoring === "avg" && pls.length > 0) ? Math.round(sum / pls.length) : sum;
    };
    return {
      myScore: calcTeam(lane),
      oppScore: calcTeam(oppObj),
      oppName: oppObj.teamName || `Дор. ${oppObj.id}`,
    };
  }, [curVal, targetLane, otherLanes, lane]);

  return (
    <div className="space-y-1.5 pt-1 border-t border-slate-100">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0">Формат</span>
        <select value={curVal} disabled={busy}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "lane_vs_lane") {
              const auto = targetLane || (otherLanes[0]?.id ? String(otherLanes[0].id) : "");
              if (auto) {
                const defaultOppName = `Дорожка ${auto}`;
                setTargetLane(auto);
                setOppTeam(defaultOppName);
                apply("lane_vs_lane", auto, vsScoring, elimRule, myTeam, defaultOppName);
              } else alert("Нет других дорожек для дуэли");
            } else apply(v, targetLane, vsScoring, elimRule);
          }}
          className="flex-1 min-w-0 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold outline-none focus:border-blue-500 cursor-pointer disabled:opacity-50">
          <option value="normal">🎳 Обычный</option>
          <option value="lane_vs_lane">⚔️ Дорожка на дорожку</option>
          <option value="elimination">💀 Игра на вылет</option>
        </select>
      </div>
      {curVal === "lane_vs_lane" && (
        <div className="grid grid-cols-2 gap-1.5 bg-indigo-50/80 p-1.5 rounded-lg border border-indigo-200">
          <select value={targetLane} disabled={busy}
            onChange={(e) => {
              const nid = e.target.value;
              const nOppName = `Дорожка ${nid}`;
              setTargetLane(nid);
              setOppTeam(nOppName);
              apply("lane_vs_lane", nid, vsScoring, elimRule, myTeam, nOppName);
            }}
            className="px-1.5 py-1 bg-white border border-indigo-200 rounded text-[10px] font-black text-indigo-900 outline-none">
            <option value="">Соперник...</option>
            {otherLanes.map((ol: any) => (
              <option key={ol.id} value={ol.id}>vs Дор. {ol.id} ({ol.status === "busy" ? "играет" : "своб."})</option>
            ))}
          </select>
          <select value={vsScoring} disabled={busy}
            onChange={(e) => { setVsScoring(e.target.value); apply("lane_vs_lane", targetLane, e.target.value, elimRule); }}
            className="px-1.5 py-1 bg-white border border-indigo-200 rounded text-[10px] font-black text-indigo-900 outline-none">
            <option value="sum">Сумма очков</option>
            <option value="avg">Средний балл</option>
          </select>
          <input
            type="text"
            value={myTeam}
            onChange={(e) => setMyTeam(e.target.value)}
            onBlur={() => apply("lane_vs_lane", targetLane, vsScoring, elimRule, myTeam, oppTeam)}
            onKeyDown={(e) => { if (e.key === "Enter") apply("lane_vs_lane", targetLane, vsScoring, elimRule, myTeam, oppTeam); }}
            placeholder={`Команда ${lane.id}`}
            className="px-2 py-1 bg-white border border-indigo-200 rounded text-[10px] font-bold text-slate-800 outline-none"
            title="Название команды этой дорожки (Enter для сохранения)"
          />
          <input
            type="text"
            value={oppTeam}
            onChange={(e) => setOppTeam(e.target.value)}
            onBlur={() => apply("lane_vs_lane", targetLane, vsScoring, elimRule, myTeam, oppTeam)}
            onKeyDown={(e) => { if (e.key === "Enter") apply("lane_vs_lane", targetLane, vsScoring, elimRule, myTeam, oppTeam); }}
            placeholder={`Команда ${targetLane}`}
            className="px-2 py-1 bg-white border border-indigo-200 rounded text-[10px] font-bold text-slate-800 outline-none"
            title="Название команды соперника (Enter для сохранения)"
          />
          {duelSummary && (
            <div className="col-span-2 flex items-center justify-center gap-2 px-2 py-1 rounded bg-white/80 border border-indigo-200 text-[10px] font-black">
              <span className="text-indigo-900">⚔️ {myTeam || `Дор. ${lane.id}`}: {duelSummary.myScore}</span>
              <span className="text-slate-400">VS</span>
              <span className="text-rose-800">{duelSummary.oppName}: {duelSummary.oppScore}</span>
            </div>
          )}
        </div>
      )}
      {curVal === "elimination" && (
        <div className="bg-rose-50/80 p-1.5 rounded-lg border border-rose-200 space-y-1.5">
          <select value={elimRule} disabled={busy}
            onChange={(e) => { setElimRule(e.target.value); apply("elimination", targetLane, vsScoring, e.target.value); }}
            className="w-full px-2 py-1 bg-white border border-rose-200 rounded text-[10px] font-black text-rose-900 outline-none">
            <option value="knockout">💀 Вылет после каждого фрейма</option>
            <option value="lives">❤️ Режим 3 жизни (вылет при 0)</option>
          </select>
          {Array.isArray(lane?.players) && lane.players.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {lane.players.map((pl: any, idx: number) => (
                <span
                  key={idx}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-black ${
                    pl.eliminated ? "bg-slate-200 text-slate-500 line-through" : "bg-white border border-rose-200 text-rose-900"
                  }`}
                >
                  {pl.name}
                  {pl.eliminated
                    ? ` 💀#${pl.place || ""}`
                    : elimRule === "lives"
                    ? ` ${"❤️".repeat(Math.max(0, Math.min(3, Number(pl.lives ?? 3))))}`
                    : ""}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

async function setLaneTone(laneId: number, tone: string) {
  try {
    await fetch(`/api/lanes/${laneId}/tone`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tone }),
    });
  } catch (e) {
    console.error("setLaneTone failed", e);
  }
}



// BoWSys: выбор темы на карточке дорожки
const LANE_THEMES = [
  "modern-dark", "classic-wood", "neon-night", "minimal-light", "lego-classic",
  "new-year", "pro-league", "cosmic", "ocean", "cyber-neon", "tokyo-drift-2088",
  "royal-gold", "kids-pop", "matrix-green", "cartoon-modern", "kids-cartoon",
  "minecraft", "handoff", "russia", "labubu", "popit", "leather",
  "paper", "circuit", "mechanism",
  "fixies", "military", "kolobok", "avatar",
  "football", "kuban",
  "gta6", "kill-bill", "jdm", "japan", "wot",
  "prince-of-persia", "mario", "mortal-kombat", "pacman", "zohan", ...Object.keys(PLUGIN_THEMES), "grazovik"
] as const;

// ─── Превью для миниатюрок тем (CSS-градиенты + эмодзи) ───
const THEME_PREVIEWS: Record<string, { bg: string; emoji: string }> = {
  "modern-dark":    { bg: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", emoji: "🎳" },
  "classic-wood":   { bg: "linear-gradient(135deg, #2a1b0a 0%, #5a3a1a 100%)", emoji: "🍺" },
  "neon-night":     { bg: "linear-gradient(135deg, #000 0%, #6b21a8 100%)", emoji: "⚡" },
  "minimal-light":  { bg: "linear-gradient(135deg, #f8fafc 0%, #cbd5e1 100%)", emoji: "⚪" },
  "lego-classic":   { bg: "linear-gradient(135deg, #fef08a 0%, #dc2626 100%)", emoji: "🧱" },
  "new-year":       { bg: "linear-gradient(135deg, #0a0e1a 0%, #7dd3fc 100%)", emoji: "🎅" },
  "pro-league":     { bg: "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)", emoji: "🏆" },
  "cosmic":         { bg: "linear-gradient(135deg, #020617 0%, #4c1d95 100%)", emoji: "🚀" },
  "ocean":          { bg: "linear-gradient(135deg, #083344 0%, #22d3ee 100%)", emoji: "🌊" },
  "cyber-neon":     { bg: "linear-gradient(135deg, #050818 0%, #22d3ee 100%)", emoji: "🤖" },
  "diamond-bloom":  { bg: "linear-gradient(135deg, #1e1b4b 0%, #ec4899 55%, #f472b6 100%)", emoji: "💎" },
  "royal-gold":     { bg: "linear-gradient(135deg, #0b0805 0%, #fbbf24 100%)", emoji: "👑" },
  "kids-pop-ultra-v2": { bg: "linear-gradient(135deg, #f472b6 0%, #fde047 55%, #38bdf8 100%)", emoji: "🦄" },
  "kids-pop":       { bg: "linear-gradient(135deg, #f9a8d4 0%, #fde047 100%)", emoji: "🦄" },
  "matrix-green":   { bg: "linear-gradient(135deg, #000 0%, #16a34a 100%)", emoji: "💊" },
  "cartoon-modern": { bg: "linear-gradient(135deg, #fb923c 0%, #f43f5e 100%)", emoji: "🎭" },
  "kids-cartoon":   { bg: "linear-gradient(135deg, #7dd3fc 0%, #fde047 100%)", emoji: "🐻" },
  "minecraft":      { bg: "linear-gradient(135deg, #4d7c0f 0%, #713f12 100%)", emoji: "⛏️" },
  "handoff":        { bg: "linear-gradient(135deg, #0c7c3f 0%, #fbbf24 100%)", emoji: "⚽" },
  "russia":         { bg: "linear-gradient(135deg, #fff 0%, #0039a6 50%, #d52b1e 100%)", emoji: "🪆" },
  "labubu":         { bg: "linear-gradient(135deg, #4a2c18 0%, #d9a066 60%, #34d399 100%)", emoji: "🧸" },
  "popit":          { bg: "linear-gradient(135deg, #1e1b4b 0%, #ec4899 50%, #facc15 100%)", emoji: "🫧" },
  "leather":        { bg: "linear-gradient(135deg, #3d2b1f 0%, #1a120b 100%)", emoji: "🥃" },
  "paper":          { bg: "linear-gradient(135deg, #fafaf9 0%, #a8a29e 100%)", emoji: "📜" },
  "circuit":        { bg: "linear-gradient(135deg, #020617 0%, #16a34a 100%)", emoji: "🔌" },
  "mechanism":      { bg: "linear-gradient(135deg, #0b0f14 0%, #a16207 100%)", emoji: "⚙️" },
  "fixies":         { bg: "linear-gradient(135deg, #fffbeb 0%, #f97316 100%)", emoji: "🔧" },
  "military":       { bg: "linear-gradient(135deg, #1c1917 0%, #4d7c0f 100%)", emoji: "🎖️" },
  "kolobok":        { bg: "linear-gradient(135deg, #fef08a 0%, #d97706 100%)", emoji: "🥯" },
  "avatar":         { bg: "linear-gradient(135deg, #0c4a6e 0%, #22d3ee 100%)", emoji: "🌿" },
  "football":       { bg: "linear-gradient(135deg, #052e16 0%, #16a34a 65%, #ffffff 100%)", emoji: "⚽" },
  "kuban":            { bg: "linear-gradient(135deg, #0369a1 0%, #f59e0b 65%, #be123c 100%)", emoji: "🌻" },
  "gta6":             { bg: "linear-gradient(135deg, #190826 0%, #ff2a85 55%, #00f0ff 100%)", emoji: "🌴" },
  "kill-bill":        { bg: "linear-gradient(135deg, #facc15 0%, #eab308 75%, #09090b 100%)", emoji: "⚔️" },
  "jdm":              { bg: "linear-gradient(135deg, #090d16 0%, #ef4444 60%, #a855f7 100%)", emoji: "🏎️" },
  "japan":            { bg: "linear-gradient(135deg, #2d1436 0%, #f472b6 65%, #fbcfe8 100%)", emoji: "🌸" },
  "wot":              { bg: "linear-gradient(135deg, #141a11 0%, #4d7c0f 60%, #f97316 100%)", emoji: "🪖" },
  "prince-of-persia": { bg: "linear-gradient(135deg, #042f2e 0%, #0d9488 60%, #f59e0b 100%)", emoji: "⏳" },
  "mario":            { bg: "linear-gradient(135deg, #2563eb 0%, #dc2626 55%, #facc15 100%)", emoji: "🍄" },
  "mortal-kombat":    { bg: "linear-gradient(135deg, #090505 0%, #991b1b 60%, #f59e0b 100%)", emoji: "🐉" },
  "zohan":            { bg: "linear-gradient(135deg, #0284c7 0%, #ec4899 55%, #facc15 100%)", emoji: "✂️" },
  "pacman":           { bg: "linear-gradient(135deg, #000000 0%, #2563eb 55%, #facc15 100%)", emoji: "🟡" },
};



const ALL_AVAILABLE_THEMES: string[] = Array.from(
  new Set([...LANE_THEMES, ...PLUGIN_THEME_LIST.map((t) => t.id)])
);
for (const pl of PLUGIN_THEME_LIST) {
  THEME_PREVIEWS[pl.id] = { bg: pl.previewBg, emoji: pl.emoji };
}
// ─── Theme Genre Classification ───
type ThemeCategoryKey = "all"|"games"|"cyber"|"movies"|"kids"|"sport"|"classic";
const THEME_CATEGORIES: {id:ThemeCategoryKey;label:string;icon:string}[] = [
  {id:"all",label:"Все темы",icon:"apps"},
  {id:"games",label:"🎮 Игры и Экшн",icon:"sports_esports"},
  {id:"cyber",label:"🤖 Киберпанк и Неон",icon:"memory"},
  {id:"movies",label:"🎬 Кино и Культура",icon:"movie"},
  {id:"kids",label:"🧸 Детские и Мульт",icon:"child_care"},
  {id:"sport",label:"🏆 Спорт и Регионы",icon:"emoji_events"},
  {id:"classic",label:"👑 Классика и Премиум",icon:"diamond"},
];
const THEME_GENRE_META: Record<string,{cat:Exclude<ThemeCategoryKey,"all">;genre:string;style:string}> = {
  "gta6":{cat:"games",genre:"Открытый мир",style:"Вайс-Сити"},"mortal-kombat":{cat:"games",genre:"Файтинг",style:"Тёмный турнир"},
  "minecraft":{cat:"games",genre:"Воксели",style:"Пиксельный мир"},"mario":{cat:"games",genre:"Платформер",style:"Аркада 80-х"},
  "pacman":{cat:"games",genre:"Ретро-аркада",style:"Неон-лабиринт"},"prince-of-persia":{cat:"games",genre:"Приключения",style:"Пески времени"},
  "wot":{cat:"games",genre:"Танковый экшн",style:"Броня и огонь"},"retro-8bit":{cat:"games",genre:"8-Bit Ретро",style:"Пиксель-арт"},
  "cyber-neon":{cat:"cyber",genre:"Киберпанк",style:"Голограмма"},"cyber-samurai":{cat:"cyber",genre:"Кибер-самурай",style:"Неон-катана"},
  "matrix-green":{cat:"cyber",genre:"Кибер-терминал",style:"Цифровой код"},"neon-night":{cat:"cyber",genre:"Ночной неон",style:"Клубный свет"},
  "circuit":{cat:"cyber",genre:"Микросхема",style:"Печатная плата"},"mechanism":{cat:"cyber",genre:"Стимпанк",style:"Шестерни"},
  "avatar":{cat:"movies",genre:"Фантастика",style:"Биолюминесценция"},"kill-bill":{cat:"movies",genre:"Кино-экшн",style:"Жёлтый самурай"},
  "zohan":{cat:"movies",genre:"Комедия/Диско",style:"Пляжный драйв"},"jdm":{cat:"movies",genre:"Автоспорт",style:"Ночной Токио"},
  "japan":{cat:"movies",genre:"Япония",style:"Дзен и лепестки"},
  "fixies":{cat:"kids",genre:"Мультсериал",style:"Яркий мастер"},"kolobok":{cat:"kids",genre:"Русская сказка",style:"Тёплый мульт"},
  "kids-cartoon":{cat:"kids",genre:"Детский мульт",style:"Солнечный день"},"kids-pop":{cat:"kids",genre:"Поп-арт",style:"Конфетти"},
  "cartoon-modern":{cat:"kids",genre:"Современный мульт",style:"Комикс-драйв"},"lego-classic":{cat:"kids",genre:"Конструктор",style:"Яркие блоки"},
  "labubu":{cat:"kids",genre:"Арт-той",style:"Плюшевый лес"},"popit":{cat:"kids",genre:"Антистресс",style:"Радужные пузыри"},
  "pro-league":{cat:"sport",genre:"Про-лига",style:"Турнирный ТВ"},"football":{cat:"sport",genre:"Футбол",style:"Зелёный газон"},
  "kuban":{cat:"sport",genre:"Кубань",style:"Южное солнце"},"russia":{cat:"sport",genre:"Россия",style:"Триколор"},
  "military":{cat:"sport",genre:"Милитари",style:"Камуфляж"},"handoff":{cat:"sport",genre:"Спорт-арена",style:"Чемпионат"},
  "modern-dark":{cat:"classic",genre:"Тёмный",style:"Базовый клубный"},"classic-wood":{cat:"classic",genre:"Классика",style:"Дерево и лак"},
  "minimal-light":{cat:"classic",genre:"Минимализм",style:"Чистый белый"},"royal-gold":{cat:"classic",genre:"VIP",style:"Королевское золото"},
  "leather":{cat:"classic",genre:"Лаунж",style:"Премиум-клуб"},"paper":{cat:"classic",genre:"Ретро-бумага",style:"Крафт"},
  "cosmic":{cat:"classic",genre:"Космос",style:"Звёздное небо"},"ocean":{cat:"classic",genre:"Океан",style:"Бирюзовый"},
  "new-year":{cat:"classic",genre:"Праздничный",style:"Новый год"},
};
function getThemeMeta(id:string){const pl=PLUGIN_THEMES[id];if(THEME_GENRE_META[id])return THEME_GENRE_META[id];const validCats=new Set(["games","cyber","movies","kids","sport","classic"]);const rawCat=String(pl?.category||"classic");const cat=(validCats.has(rawCat)?rawCat:"classic") as ThemeCategoryKey;return{cat,genre:(pl as any)?.genre||"Авторский стиль",style:(pl as any)?.styleLabel||"ULTRA+"};}

function formatThemeLabel(id: string): string {
  const pl = PLUGIN_THEMES[id];
  if (pl) return `${pl.emoji} ${pl.name}`;
  return id.replace(/-/g, " ");
}

function LaneThemeSelector({ laneId, currentTheme, onChange }: {
  laneId: number;
  currentTheme?: string;
  onChange: (t: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
        Тема
      </span>
      <select
        value={currentTheme || ""}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 min-w-0 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold outline-none focus:border-blue-500 cursor-pointer"
      >
        <option value="">Глобальная</option>
        {THEME_CATEGORIES.filter(c=>c.id!=="all").map(cat=>{
          const items=ALL_AVAILABLE_THEMES.filter(t=>getThemeMeta(t).cat===cat.id);
          if(!items.length)return null;
          return(<optgroup key={cat.id} label={cat.label}>{items.map(t=>(<option key={t} value={t}>{formatThemeLabel(t)} · {getThemeMeta(t).genre}</option>))}</optgroup>);
        })}
      </select>
    </div>
  );
}

async function setLaneTheme(laneId: number, theme: string) {
  try {
    await fetch(`/api/display/lane/${laneId}/theme`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme }),
    });
  } catch (e) {
    console.error("setLaneTheme failed", e);
  }
}


function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MaterialIcon = ({ name, className, onClick }: { name: string; className?: string; onClick?: () => void }) => (
  <span className={cn("material-symbols-outlined", className)} onClick={onClick}>{name}</span>
);

function getPlayerTotalScore(p: any): number {
  if (!p) return 0;
  if (typeof p.totalScore === "number" && !isNaN(p.totalScore)) return p.totalScore;
  if (typeof p.total_score === "number" && !isNaN(p.total_score)) return p.total_score;
  if (!Array.isArray(p.frames) || p.frames.length === 0) return 0;
  for (let i = p.frames.length - 1; i >= 0; i--) {
    const f = p.frames[i];
    if (!f || typeof f !== "object") continue;
    if (f.completed !== true) continue;
    if (typeof f.cumulative_score === "number") return f.cumulative_score;
    if (typeof f.cumulativeScore === "number") return f.cumulativeScore;
  }
  return 0;
}


// ── Форматирование денег (без «сырых» float) ──────────────────────────
const CURRENCY_SYMBOL: Record<string, string> = { RUB: "₽", USD: "$", EUR: "€" };
function fmtMoney(value: any, currency: string = "RUB"): string {
  const n = Number(value);
  const safe = Number.isFinite(n) ? Math.round(n) : 0;
  return `${safe.toLocaleString("ru-RU")} ${CURRENCY_SYMBOL[currency] || currency}`;
}

export type AdminSection = "lanes" | "dashboard" | "stats" | "staff" | "prices" | "settings" | "messages" | "system" | "tv-messages";

export const AdminPanel = ({ 
  lanes, 
  onStartGame, 
  onSimulateThrow,
  onAddTime,
  onStopGame,
  onPauseGame,
  onResumeGame,
  onSetPaid,
  onUpdateGameSettings,
  onAddPlayer,
  onRemovePlayer,
  onEditScore,
  onReopenGame,
  onOpenShift,
  onCloseShift,
  tariffs,
  onUpdateTariffs,
  settings,
  onUpdateSettings,
  stats,
  onTransferGame,
  onLinkLanes,
  onRenamePlayer,
  subTab,
  onSubTabChange,
}: { 
  lanes: Record<number, Lane>, 
  onStartGame: (laneId: number, players: string[], duration: number, tariffId: string, paymentType: "prepaid" | "postpaid", tone?: string, games?: number) => void,
  onSimulateThrow: (laneId: number) => void,
  onAddTime: (laneId: number, minutes: number) => void,
  onStopGame: (laneId: number) => void,
  onPauseGame: (laneId: number) => void,
  onResumeGame: (laneId: number) => void,
  onSetPaid: (laneId: number, isPaid: boolean) => void,
  onUpdateGameSettings: (laneId: number, duration?: number, tariffId?: string) => void,
  onAddPlayer: (laneId: number, playerName: string) => void,
  onRemovePlayer: (laneId: number, playerIndex: number) => void,
  onEditScore: (laneId: number, playerIndex: number, frameIndex: number, rollIndex: number, value: number) => void,
  onReopenGame: (laneId: number) => void,
  onOpenShift: () => void,
  onCloseShift: () => void,
  tariffs: Tariff[],
  onUpdateTariffs: (tariffs: Tariff[]) => void,
  settings: SystemSettings,
  onUpdateSettings: (settings: SystemSettings) => void,
  stats: Stats,
  onTransferGame?: (laneId: number, targetLaneId: number) => void,
  onLinkLanes?: (laneId: number, targetLaneId: number) => void,
  onRenamePlayer?: (laneId: number, playerIndex: number, newName: string) => void,
  subTab?: AdminSection,
  onSubTabChange?: (s: AdminSection) => void
}) => {
  const [adminSubTab, setAdminSubTab] = useState<AdminSection>(subTab ?? "lanes");
  const [adsModalOpen, setAdsModalOpen] = useState(false);
  const [adsModalTab, setAdsModalTab] = useState<"builder" | "list">("builder");

  // RELEASE_V520_ADMIN_V1: открытие конструктора из боковой панели
  React.useEffect(() => {
    const fn = () => { setAdsModalTab("builder"); setAdsModalOpen(true); };
    window.addEventListener("bowsys:openAdsBuilder", fn);
    return () => window.removeEventListener("bowsys:openAdsBuilder", fn);
  }, []);
  const [settingsSubTab, setSettingsSubTab] = useState<"club" | "tv" | "integrations">("club");
  const [themeCatFilter, setThemeCatFilter] = useState("all");
  const [themeSortBy, setThemeSortBy] = useState<"genre"|"alpha"|"ultra">("genre");
  const [themeSearch, setThemeSearch] = useState("");

  // Debounce для слайдера scoreFontScale
  const [localScoreScale, setLocalScoreScale] = React.useState<number>(() => {
    try { return Number((settings as any)?.tvSettings?.scoreFontScale ?? 100) || 100; } catch { return 100; }
  });
  const _scoreScaleTimer = React.useRef<any>(null);
  React.useEffect(() => {
    try { setLocalScoreScale(Number((settings as any)?.tvSettings?.scoreFontScale ?? 100) || 100); } catch {}
  }, [(settings as any)?.tvSettings?.scoreFontScale]);
  React.useEffect(() => {
    if (subTab && subTab !== adminSubTab) setAdminSubTab(subTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subTab]);

  const [scoreModal, setScoreModal] = useState<{ lane: number; player: number; name: string; rolls: number[] } | null>(null);
  const [showEquipmentFaults, setShowEquipmentFaults] = useState(false);
  const [expandedFboxTools, setExpandedFboxTools] = useState<Record<number, boolean>>({});
  const [expandedLaneAudio, setExpandedLaneAudio] = useState<Record<number, boolean>>({});
  // AUDIO_FIX_ADMIN_V1: оптимистичный локальный state
  const [localLaneAudio, setLocalLaneAudio] = useState<Record<string, any>>({});
  const laneAudioTimerRef = useRef<Record<string, any>>({});
  const [tone, setTone] = useState<"standard" | "kids" | "adult">("standard");
  const [adultGate, setAdultGate] = useState(false);
  const [adultGateLane, setAdultGateLane] = useState<number | null>(null);
  const [adultPwd, setAdultPwd] = useState("");
  const [adultErr, setAdultErr] = useState("");
  const [adultBusy, setAdultBusy] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [msgText, setMsgText] = useState("");
  const [msgSeverity, setMsgSeverity] = useState<"info" | "warning" | "critical">("info");
  const [msgLanes, setMsgLanes] = useState<string | string[]>("all");
  const [msgTtl, setMsgTtl] = useState<number>(60);
  const [laneCheckboxes, setLaneCheckboxes] = useState<Record<string, boolean>>({ "1": true, "2": true, "3": true, "4": true });
  const [rankEditing, setRankEditing] = useState(false);
  const [rankDraft, setRankDraft] = useState<any[]>([]);
  const [detailLaneId, setDetailLaneId] = useState<number | null>(() => {
    const v = new URLSearchParams(window.location.search).get("game");
    return v && !isNaN(Number(v)) ? Number(v) : null;
  });
  const [nowTick, setNowTick] = useState<number>(Date.now());
  React.useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 10000);
    return () => clearInterval(t);
  }, []);
  React.useEffect(() => {
    if (detailLaneId === null) return;
    const l: any = (lanes as any)[detailLaneId] || Object.values(lanes || {}).find((x: any) => x.id === detailLaneId);
    setRankDraft(JSON.parse(JSON.stringify(l?.tournamentRanking || [])));
    setRankEditing(false);
  }, [detailLaneId]);

  const confirmAdultGate = async () => {
    if (!adultGateLane) return;
    setAdultBusy(true); setAdultErr("");
    try {
      const r = await fetch(`/api/lanes/${adultGateLane}/tone`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tone: "adult", password: adultPwd }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.detail || "Неверный пароль");
      setTone("adult");
      setAdultGate(false);
      setAdultPwd("");
    } catch (e: any) {
      setAdultErr(e?.message || "Неверный пароль");
    } finally {
      setAdultBusy(false);
    }
  };

  const resetAdultLane = () => {
    if (adultGateLane) setLaneTone(adultGateLane, "standard").catch(() => {});
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch("/api/messages");
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (e) {}
  };

  React.useEffect(() => {
    if (adminSubTab === "messages") {
      fetchMessages();
    }
  }, [adminSubTab]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    let lanesTarget: string | string[] = "all";
    if (msgLanes !== "all") {
      lanesTarget = Object.keys(laneCheckboxes).filter(k => laneCheckboxes[k]);
      if (lanesTarget.length === Object.keys(laneCheckboxes).length) {
        lanesTarget = "all";
      }
    }

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: msgText,
          lanes: lanesTarget,
          severity: msgSeverity,
          ttl_minutes: msgTtl
        })
      });
      if (res.ok) {
        setMsgText("");
        fetchMessages();
      }
    } catch (err) {}
  };

  const handleDeleteMessage = async (id: number) => {
    try {
      const res = await fetch(`/api/messages/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchMessages();
      }
    } catch (err) {}
  };
  const [showStartModal, setShowStartModal] = useState<number | null>(null);
  const [newPlayers, setNewPlayers] = useState<string[]>(["Игрок 1"]);
  const [duration, setDuration] = useState<number>(60);
  const [selectedTariff, setSelectedTariff] = useState<string>(tariffs[0]?.id || "");
  const [paymentType, setPaymentType] = useState<"prepaid" | "postpaid">("prepaid");
  const [tournamentGames, setTournamentGames] = useState<number>(0);
  const [startSpecialMode, setStartSpecialMode] = useState<"normal" | "lane_vs_lane" | "elimination">("normal");
  const [startVsTarget, setStartVsTarget] = useState("");
  const [startVsScoring, setStartVsScoring] = useState<"sum" | "avg">("sum");
  const [startElimRule, setStartElimRule] = useState<"knockout" | "lives">("knockout");
  const [filter, setFilter] = useState<"all" | "active" | "available">("all");
  const [editingLaneId, setEditingLaneId] = useState<number | null>(null);
  const [addPlayerName, setAddPlayerName] = useState("");
  const [editingPlayerIndex, setEditingPlayerIndex] = useState<number | null>(null);
  const [editingPlayerName, setEditingPlayerName] = useState("");
  const [showTransferModal, setShowTransferModal] = useState<number | null>(null);
  const [showLinkModal, setShowLinkModal] = useState<number | null>(null);
  const [editingTariff, setEditingTariff] = useState<Tariff | null>(null);
  const [showTariffModal, setShowTariffModal] = useState<boolean>(false);
  const [tariffName, setTariffName] = useState<string>("");
  const [tariffPrice, setTariffPrice] = useState<number>(800);

  const selectedLane = editingLaneId ? (lanes[editingLaneId] || lanes[String(editingLaneId)] || Object.values(lanes || {}).find((l: any) => l.id === editingLaneId)) : null;

  const filteredLanes = Object.values(lanes).filter(lane => {
    if (filter === "active") return lane.status === "busy";
    if (filter === "available") return lane.status === "free";
    return true;
  });
  const laneValues = Object.values(lanes || {});
  const equipmentFaults = React.useMemo(() => {
    const out: { key: string; title: string; detail: string; lane?: number }[] = [];
    Object.values(lanes || {}).forEach((l: any) => {
      if (l?.sensorFault) {
        out.push({
          key: `sensor-${l.id}`,
          title: `Дорожка ${l.id}: датчик ${l.sensorFault.sensor} не отвечает`,
          detail: "Работа по защитному таймеру. Проверьте датчик и проводку.",
          lane: l.id,
        });
      }
    });
    const bcms = (stats as any)?.equipment?.bcms || [];
    bcms.forEach((d: any) => {
      if (d.status === "offline") {
        out.push({
          key: `fbox-${d.id}`,
          title: d.laneId ? `FBox дорожки ${d.laneId} не в сети` : "FBox не привязан и не в сети",
          detail: `Последняя связь: ${new Date(d.lastHeartbeat).toLocaleString("ru-RU")}`,
          lane: d.laneId,
        });
      }
    });
    return out;
  }, [lanes, stats]);

  const fmtClock = (ts?: number) => ts ? new Date(ts * 1000).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) : "—";
  const fmtDurMin = (min?: number) => {
    const m = Math.max(0, Math.round(Number(min) || 0));
    return `${Math.floor(m / 60)}ч ${String(m % 60).padStart(2, "0")}м`;
  };
  const lanePlayedMin = (lane: any): number => {
    if (!lane) return 0;
    if (lane.startedAt) return Math.max(0, Math.floor((nowTick / 1000 - Number(lane.startedAt)) / 60));
    const dur = Number(lane.duration) || 0, left = Number(lane.timeLeft) || 0;
    return dur > 0 ? Math.max(0, dur - left) : 0;
  };
  const laneFreeAt = (lane: any): number | null => {
    if (!lane || !lane.startedAt) return null;
    const dur = Number(lane.duration) || 0;
    return dur > 0 ? Number(lane.startedAt) + dur * 60 : null;
  };

  const laneCounts = {
    all: laneValues.length,
    active: laneValues.filter((l: any) => l.status === "busy").length,
    available: laneValues.filter((l: any) => l.status === "free").length,
  };

  // Dashboard View
  const renderDashboardView = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Выручка смены</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-bold text-slate-900">{fmtMoney(stats.currentShift?.revenue, settings.currency)}</p>
            <span className={cn(
              "text-xs font-medium flex items-center gap-1",
              (Number(stats.currentShift?.revenue) || 0) >= (Number(stats.currentShift?.previousShiftRevenue) || 0) ? "text-emerald-600" : "text-rose-600"
            )}>
              <MaterialIcon name={(Number(stats.currentShift?.revenue) || 0) >= (Number(stats.currentShift?.previousShiftRevenue) || 0) ? "trending_up" : "trending_down"} className="text-sm" /> 
              {(Number(stats.currentShift?.previousShiftRevenue) || 0) > 0 
                ? `${Math.abs((((Number(stats.currentShift?.revenue) || 0) - (Number(stats.currentShift?.previousShiftRevenue) || 0)) / (Number(stats.currentShift?.previousShiftRevenue) || 1)) * 100).toFixed(0)}%`
                : "0%"}
            </span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Игр сегодня</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-bold text-slate-900">{Number(stats.gamesToday) || 0}</p>

          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Активные дорожки</p>
          <p className="text-2xl font-bold text-blue-600">{Number(stats.activeLanes) || 0} / {Object.keys(lanes).length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Загрузка зала</p>
          <div className="flex flex-col gap-2">
            <p className="text-2xl font-bold text-slate-900">{Number(stats.centerLoad) || 0}%</p>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full" style={{ width: `${Math.min(100, Math.max(0, Number(stats.centerLoad) || 0))}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-base font-bold mb-6">Выручка по часам</h3>
          <div className="h-64" style={{ minHeight: 256 }}>
            <ResponsiveContainer width="100%" height={256} minWidth={200} minHeight={200}>
              <AreaChart data={stats.hourlyRevenue}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#64748b'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold">Последние события</h3>
              <MaterialIcon name="history" className="text-slate-400" />
            </div>
            <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
              {stats.activityLogs.map(log => (
                <div key={log.id} className="flex gap-3 items-start">
                  <div className={cn(
                    "size-2 rounded-full mt-1.5 shrink-0",
                    log.type === "game_start" && "bg-blue-500",
                    log.type === "game_stop" && "bg-slate-500",
                    log.type === "payment" && "bg-emerald-500",
                    log.type === "error" && "bg-rose-500",
                    log.type === "shift_open" && "bg-amber-500",
                    log.type === "shift_close" && "bg-indigo-500"
                  )} />
                  <div>
                    <p className="text-xs font-medium text-slate-900 leading-tight">{log.message}</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold">MQTT Статус</h3>
              <div className={cn(
                "size-2 rounded-full animate-pulse",
                stats.mqttStatus === "connected" ? "bg-emerald-500" : "bg-rose-500"
              )} />
            </div>
            <div className="flex items-center gap-4">
              <div className={cn(
                "size-12 rounded-xl flex items-center justify-center",
                stats.mqttStatus === "connected" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
              )}>
                <MaterialIcon name="sensors" className="text-2xl" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {stats.mqttStatus === "connected" ? "Подключено" : "Отключено"}
                </p>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Heartbeat: 1.2s</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Messages View
  const renderMessagesView = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-6 space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-black uppercase text-slate-900">Управление объявлениями (Бегущая строка / TV)</h3>
        <p className="text-xs text-slate-500 font-medium">Отправка экстренных или информационных сообщений на ТВ-табло дорожек</p>
      </div>

      <form onSubmit={handleSendMessage} className="space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-200">
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Текст сообщения</label>
            <span className={cn("text-xs font-mono", msgText.length > 200 ? "text-rose-600 font-bold" : "text-slate-400")}>{msgText.length} / 200</span>
          </div>
          <textarea
            value={msgText}
            onChange={(e) => setMsgText(e.target.value.slice(0, 200))}
            placeholder="Введите текст объявления для бегущей строки на табло..."
            rows={3}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-blue-500 shadow-sm"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Важность</label>
            <select 
              value={msgSeverity} 
              onChange={(e: any) => setMsgSeverity(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
            >
              <option value="info">Инфо (Синий)</option>
              <option value="warning">Предупреждение (Желтый)</option>
              <option value="critical">Критическое (Красный)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Время показа (TTL)</label>
            <select 
              value={msgTtl} 
              onChange={(e) => setMsgTtl(parseInt(e.target.value))}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
            >
              <option value={15}>15 минут</option>
              <option value={60}>1 час</option>
              <option value={240}>4 часа</option>
              <option value={0}>До удаления</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Целевые дорожки</label>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setMsgLanes(msgLanes === "all" ? ["1"] : "all")}
                className={cn("px-3 py-1.5 rounded-lg text-xs font-bold", msgLanes === "all" ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-600")}
              >
                Все · {laneCounts.all}
              </button>
              <span className="text-xs text-slate-500">{msgLanes === "all" ? "Все дорожки" : "Выборочно"}</span>
            </div>
          </div>
        </div>

        {msgLanes !== "all" && (
          <div className="flex items-center gap-3 pt-2">
            {[1, 2, 3, 4].map(l => (
              <label key={l} className="flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={laneCheckboxes[String(l)] || false}
                  onChange={(e) => setLaneCheckboxes({ ...laneCheckboxes, [String(l)]: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Дорожка {l}
              </label>
            ))}
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-blue-600/20 transition-all active:scale-95 flex items-center gap-2"
          >
            <MaterialIcon name="send" className="text-sm" /> Отправить объявление
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Активные объявления ({(messages || []).length})</h4>
        {messages.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs font-medium bg-slate-50 rounded-xl border border-dashed border-slate-200">
            Нет активных объявлений
          </div>
        ) : (
          <div className="space-y-2">
            {messages.map(m => (
              <div key={m.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-start gap-3">
                  <span className={cn(
                    "px-2 py-0.5 rounded text-[10px] font-black uppercase",
                    m.severity === "critical" ? "bg-rose-100 text-rose-700" : m.severity === "warning" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                  )}>
                    {m.severity}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{m.text}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Дорожки: {Array.isArray(m.lanes) ? m.lanes.join(", ") : "Все"} • Создано: {new Date(m.created_at * 1000).toLocaleTimeString()}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteMessage(m.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="Удалить объявление"
                >
                  <MaterialIcon name="delete" className="text-base" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      <ClubRecordsCard />
    </div>
  );

  // Prices View
  const renderPricesView = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-6 space-y-6">
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-black uppercase text-slate-900">Управление тарифами</h3>
          <p className="text-xs text-slate-500 font-medium">Редактирование названий и стоимости игровых тарифов</p>
        </div>
        <button 
          onClick={() => {
            setEditingTariff(null);
            setTariffName("");
            setTariffPrice(800);
            setShowTariffModal(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all active:scale-95"
        >
          <MaterialIcon name="add" className="text-sm" /> Добавить тариф
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
              <th className="px-6 py-3.5">ID</th>
              <th className="px-6 py-3.5">Наименование</th>
              <th className="px-6 py-3.5">Цена / Час</th>
              <th className="px-6 py-3.5 text-right">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tariffs.map(tariff => (
              <tr key={tariff.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-6 py-4 font-mono text-xs text-slate-400">#{tariff.id}</td>
                <td className="px-6 py-4 font-bold text-slate-800 text-sm">{tariff.name}</td>
                <td className="px-6 py-4 font-mono font-bold text-blue-600 text-sm">{tariff.price} {settings.currency}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button 
                      onClick={() => {
                        setEditingTariff(tariff);
                        setTariffName(tariff.name);
                        setTariffPrice(tariff.price);
                        setShowTariffModal(true);
                      }}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Редактировать тариф"
                    >
                      <MaterialIcon name="edit" className="text-base" />
                    </button>
                    <button 
                      onClick={() => {
                        const updated = tariffs.filter(t => t.id !== tariff.id);
                        onUpdateTariffs(updated);
                      }}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Удалить тариф"
                    >
                      <MaterialIcon name="delete" className="text-base" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal for Edit / Create Tariff */}
      {showTariffModal && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden p-6 space-y-5">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <MaterialIcon name="payments" className="text-xl" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 uppercase">
                    {editingTariff ? "Редактирование тарифа" : "Новый тариф"}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">Стоимость и параметры тарифа</p>
                </div>
              </div>
              <button 
                onClick={() => setShowTariffModal(false)}
                className="size-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center"
              >
                <MaterialIcon name="close" className="text-lg" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Наименование тарифа</label>
                <input 
                  type="text" 
                  value={tariffName}
                  onChange={(e) => setTariffName(e.target.value)}
                  placeholder="Например, Вечерний VIP"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Цена за час ({settings.currency})</label>
                <input 
                  type="number" 
                  value={tariffPrice}
                  onChange={(e) => setTariffPrice(Number(e.target.value) || 0)}
                  placeholder="800"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button 
                onClick={() => setShowTariffModal(false)}
                className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Отмена
              </button>
              <button 
                onClick={() => {
                  if (!tariffName.trim()) return;
                  if (editingTariff) {
                    const updated = tariffs.map(t => t.id === editingTariff.id ? { ...t, name: tariffName, price: tariffPrice } : t);
                    onUpdateTariffs(updated);
                  } else {
                    const newId = String(Date.now());
                    const updated = [...tariffs, { id: newId, name: tariffName, price: tariffPrice }];
                    onUpdateTariffs(updated);
                  }
                  setShowTariffModal(false);
                }}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-blue-600/20 transition-all active:scale-95"
              >
                Сохранить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Settings View (ADMIN_SETTINGS_TABS_V1: 3 визуальные вкладки)
  const renderSettingsView = () => {
    const notifySaved = (label: string) => {
      window.dispatchEvent(new CustomEvent("bowsys:toast", {
        detail: { text: `✓ ${label} сохранены`, kind: "success" }
      }));
    };

    return (
      <div className="max-w-5xl space-y-6">
        {/* Навигация по разделам */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black uppercase italic tracking-tight text-slate-900">
              Конфигурация клуба и системы
            </h3>
            <p className="text-xs text-slate-500">
              Выберите раздел настроек — изменения применяются в реальном времени
            </p>
          </div>
          <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl gap-1">
            {[
              { id: "club", icon: "storefront", label: "Клуб и Биллинг" },
              { id: "tv", icon: "tv", label: "ТВ-панели и Темы" },
              { id: "integrations", icon: "hub", label: "База данных и MQTT" },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSettingsSubTab(tab.id as any)}
                className={cn(
                  "px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
                  settingsSubTab === tab.id ? "bg-white text-blue-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
                )}
              >
                <MaterialIcon name={tab.icon} className="text-base" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: CLUB & BILLING */}
        {settingsSubTab === "club" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Брендинг */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="size-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <MaterialIcon name="badge" className="text-xl" />
                </div>
                <div>
                  <h4 className="text-sm font-black uppercase tracking-wider text-slate-800">Брендинг клуба</h4>
                  <p className="text-[11px] text-slate-400">Название и логотип на экранах дорожек</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Название клуба</label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  value={settings.clubName ?? ""}
                  onChange={(e) => onUpdateSettings({ ...settings, clubName: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Логотип клуба</label>
                <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  {(settings as any).clubLogo?.url ? (
                    <img src={(settings as any).clubLogo.url} alt="Логотип" className="size-16 rounded-xl object-contain bg-white border border-slate-200 p-1.5 shrink-0" />
                  ) : (
                    <div className="size-16 rounded-xl bg-white border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-2xl shrink-0">🎳</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      className="hidden"
                      ref={(el) => { if (el) (window as any).__clubLogoInput = el; }}
                      onChange={async (e) => {
                        const f = e.target.files?.[0]; if (!f) return;
                        const fd = new FormData(); fd.append("file", f);
                        try {
                          const r = await fetch("/api/settings/club-logo", { method: "POST", body: fd });
                          const j = await r.json();
                          if (!r.ok) { alert(j?.detail || "Ошибка загрузки"); return; }
                          onUpdateSettings({ ...settings, clubLogo: j.clubLogo } as any);
                          notifySaved("Логотип клуба");
                        } catch (err: any) { alert("Ошибка: " + (err?.message || err)); }
                        finally { e.target.value = ""; }
                      }}
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => (window as any).__clubLogoInput?.click()}
                        className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
                      >
                        {(settings as any).clubLogo?.url ? "Заменить файл" : "Загрузить логотип"}
                      </button>
                      {(settings as any).clubLogo?.url && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confirm("Удалить логотип?")) return;
                            try {
                              await fetch("/api/settings/club-logo", { method: "DELETE" });
                              onUpdateSettings({ ...settings, clubLogo: null } as any);
                              notifySaved("Удаление логотипа");
                            } catch (err: any) { alert("Ошибка: " + (err?.message || err)); }
                          }}
                          className="px-3 py-2 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-bold transition"
                        >
                          Удалить
                        </button>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1.5 leading-tight">
                      PNG / SVG / WebP · до 2 МБ · рекоменд. 512×512 px
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-1">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Валюта</label>
                  <select
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-500"
                    value={settings.currency ?? "RUB"}
                    onChange={(e) => onUpdateSettings({ ...settings, currency: e.target.value })}
                  >
                    <option value="RUB">RUB (₽)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Налог (%)</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-500"
                    value={settings.taxRate ?? 0}
                    onChange={(e) => onUpdateSettings({ ...settings, taxRate: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Дорожек</label>
                  <input
                    type="number" min="1" max="24"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-500"
                    value={settings.laneCount ?? 4}
                    onChange={(e) => onUpdateSettings({ ...settings, laneCount: parseInt(e.target.value) || 1 })}
                  />
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Слоган / подзаголовок на ТВ</label>
                  <input
                    type="text"
                    placeholder="Например: Семейный боулинг-клуб · Бар и кухня"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-500"
                    value={(settings as any).clubTagline ?? ""}
                    onChange={(e) => onUpdateSettings({ ...settings, clubTagline: e.target.value } as any)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Телефон брони</label>
                    <input
                      type="text"
                      placeholder="+7 (999) 000-00-00"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-500"
                      value={(settings as any).clubPhone ?? ""}
                      onChange={(e) => onUpdateSettings({ ...settings, clubPhone: e.target.value } as any)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Часы работы</label>
                    <input
                      type="text"
                      placeholder="12:00 – 02:00"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-500"
                      value={(settings as any).workingHours ?? ""}
                      onChange={(e) => onUpdateSettings({ ...settings, workingHours: e.target.value } as any)}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Гостевой Wi-Fi (сеть)</label>
                    <input
                      type="text"
                      placeholder="Bowling_Guest"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-500"
                      value={(settings as any).wifiSsid ?? ""}
                      onChange={(e) => onUpdateSettings({ ...settings, wifiSsid: e.target.value } as any)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Пароль Wi-Fi</label>
                    <input
                      type="text"
                      placeholder="bowling2026"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold outline-none focus:border-blue-500"
                      value={(settings as any).wifiPassword ?? ""}
                      onChange={(e) => onUpdateSettings({ ...settings, wifiPassword: e.target.value } as any)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Правила сессий */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="size-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <MaterialIcon name="schedule" className="text-xl" />
                </div>
                <div>
                  <h4 className="text-sm font-black uppercase tracking-wider text-slate-800">Правила сессий и времени</h4>
                  <p className="text-[11px] text-slate-400">Авто-остановка, доигровка и лимиты задолженности</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Grace-период (сек)</label>
                <input
                  type="number" min="0" max="600"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono font-bold outline-none focus:border-blue-500"
                  value={Number((settings as any).gameSettings?.postExpireGraceSec ?? 90)}
                  onChange={(e) => onUpdateSettings({
                    ...settings,
                    gameSettings: { ...((settings as any).gameSettings || {}), postExpireGraceSec: parseInt(e.target.value) || 0 }
                  } as any)}
                />
                <p className="text-[10px] text-slate-400">Запас на завершение броска после окончания оплаченного времени</p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Макс. долг (мин)</label>
                <input
                  type="number" min="0" max="999"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono font-bold outline-none focus:border-blue-500"
                  value={Number((settings as any).gameSettings?.maxOwedMinutes ?? 0)}
                  onChange={(e) => onUpdateSettings({
                    ...settings,
                    gameSettings: { ...((settings as any).gameSettings || {}), maxOwedMinutes: parseInt(e.target.value) || 0 }
                  } as any)}
                />
                <p className="text-[10px] text-slate-400">0 = без лимита постоплаты</p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Тон игры по умолчанию</label>
                  <select
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold outline-none"
                    value={(settings as any).gameSettings?.defaultTone ?? "standard"}
                    onChange={(e) => {
                      const val = e.target.value as any;
                      setTone(val);
                      onUpdateSettings({
                        ...settings,
                        gameSettings: { ...((settings as any).gameSettings || {}), defaultTone: val }
                      } as any);
                    }}
                  >
                    <option value="standard">🎳 Обычный</option>
                    <option value="kids">🎈 Детский</option>
                    <option value="adult">🔞 18+</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Сигнал конца (мин)</label>
                  <select
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold outline-none"
                    value={Number((settings as any).gameSettings?.lowTimeWarningMin ?? 5)}
                    onChange={(e) => onUpdateSettings({
                      ...settings,
                      gameSettings: { ...((settings as any).gameSettings || {}), lowTimeWarningMin: parseInt(e.target.value) || 5 }
                    } as any)}
                  >
                    <option value={3}>За 3 мин</option>
                    <option value={5}>За 5 мин</option>
                    <option value={10}>За 10 мин</option>
                  </select>
                </div>
                <div className="col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Автопереход ТВ в сон при простое</label>
                  <select
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold outline-none"
                    value={Number((settings as any).gameSettings?.sleepAfterIdleMin ?? 0)}
                    onChange={(e) => onUpdateSettings({
                      ...settings,
                      gameSettings: { ...((settings as any).gameSettings || {}), sleepAfterIdleMin: parseInt(e.target.value) || 0 }
                    } as any)}
                  >
                    <option value={0}>Выключено (всегда показывать заставку)</option>
                    <option value={10}>Через 10 минут простоя</option>
                    <option value={15}>Через 15 минут простоя</option>
                    <option value={30}>Через 30 минут простоя</option>
                    <option value={60}>Через 60 минут простоя</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => notifySaved("Настройки клуба")}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
              >
                <MaterialIcon name="save" className="text-base" /> Сохранить настройки клуба
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: TV DISPLAYS & THEMES */}
        {settingsSubTab === "tv" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Галерея тем */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="size-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <MaterialIcon name="palette" className="text-xl" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black uppercase tracking-wider text-slate-800">Глобальная тема ТВ</h4>
                    <p className="text-[11px] text-slate-400">Применяется ко всем дорожкам без индивидуальной темы</p>
                  </div>
      <div className="my-2 px-2">
        <button
          type="button"
          onClick={() => setCustomThemeOpen((v) => !v)}
          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow"
        >
          {customThemeOpen ? "✖ Закрыть импорт темы" : "➕ Добавить / зарегистрировать тему (.ts / .json)"}
        </button>
        {customThemeOpen && (
          <div className="mt-2 p-3 rounded-xl bg-slate-900/95 border border-emerald-500/40 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-emerald-300">
                Загрузите файл темы (.ts или .json) или вставьте код ниже:
              </span>
              <input
                type="file"
                accept=".ts,.json,.txt"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => setCustomThemeRaw(String(reader.result || ""));
                  reader.readAsText(file);
                }}
                className="text-xs text-slate-300"
              />
            </div>
            <textarea
              rows={5}
              value={customThemeRaw}
              onChange={(e) => setCustomThemeRaw(e.target.value)}
              placeholder="Вставьте содержимое файла темы (например, src/themes/my-theme.ts) или JSON..."
              className="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-slate-100"
            />
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleInstallCustomTheme}
                className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black uppercase"
              >
                Зарегистрировать тему
              </button>
              {customThemeMsg && <span className="text-xs font-bold text-amber-300">{customThemeMsg}</span>}
            </div>
          </div>
        )}
      </div>

                </div>
                <button
                  type="button"
                  onClick={() => setAdsModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm"
                >
                  <MaterialIcon name="campaign" className="text-sm" /> Реклама на ТВ
                </button>
              </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {/* Theme Filter Bar */}
                <div className="col-span-full flex flex-wrap items-center gap-2 mb-3">
                  {THEME_CATEGORIES.map(cat=>{
                    const cnt=cat.id==="all"?ALL_AVAILABLE_THEMES.length:ALL_AVAILABLE_THEMES.filter(t=>getThemeMeta(t).cat===cat.id).length;
                    const act=themeCatFilter===cat.id;
                    return(<button key={cat.id} type="button" onClick={()=>setThemeCatFilter(cat.id)} className={cn("px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1",act?"bg-indigo-600 text-white shadow-sm":"bg-white text-slate-600 border border-slate-200 hover:border-indigo-300")}>{cat.label}<span className={cn("px-1 rounded text-[9px]",act?"bg-white/20":"bg-slate-100 text-slate-500")}>{cnt}</span></button>);
                  })}
                </div>
                <div className="col-span-full flex items-center gap-2 mb-3">
                  <input type="text" value={themeSearch} onChange={e=>setThemeSearch(e.target.value)} placeholder="Поиск по названию, жанру или стилю..." className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] outline-none focus:border-indigo-500"/>
                  <select value={themeSortBy} onChange={e=>setThemeSortBy(e.target.value as any)} className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 outline-none cursor-pointer">
                    <option value="genre">По жанру</option><option value="alpha">А–Я</option><option value="ultra">ULTRA+ первые</option>
                  </select>
                </div>
                {ALL_AVAILABLE_THEMES
                  .filter(t=>{const m=getThemeMeta(t);if(themeCatFilter!=="all"&&m.cat!==themeCatFilter)return false;if(themeSearch.trim()){const q=themeSearch.trim().toLowerCase();return(PLUGIN_THEMES[t]?.name||t).toLowerCase().includes(q)||t.includes(q)||m.genre.toLowerCase().includes(q)||m.style.toLowerCase().includes(q);}return true;})
                  .sort((a,b)=>{const nA=PLUGIN_THEMES[a]?.name||a,nB=PLUGIN_THEMES[b]?.name||b;if(themeSortBy==="alpha")return nA.localeCompare(nB,"ru");if(themeSortBy==="ultra"){const uA=nA.includes("ULTRA")?0:1,uB=nB.includes("ULTRA")?0:1;if(uA!==uB)return uA-uB;}const mA=getThemeMeta(a),mB=getThemeMeta(b);if(mA.cat!==mB.cat)return mA.cat.localeCompare(mB.cat);return mA.genre.localeCompare(mB.genre,"ru");})
                  .map((theme: string) => {
                    const pv = THEME_PREVIEWS[theme] || { bg: "linear-gradient(135deg, #475569, #1e293b)", emoji: "🎳" };
                    const isActive = settings.tvSettings?.themeId === theme;
                    return (
                      <button
                        key={theme}
                        type="button"
                        onClick={() => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, themeId: theme } })}
                        className={cn(
                          "relative aspect-square rounded-xl border-2 overflow-hidden transition-all flex flex-col items-center justify-center gap-1",
                          isActive ? "border-blue-600 ring-2 ring-blue-200 shadow-md scale-[1.03]" : "border-slate-200 hover:border-slate-400"
                        )}
                        style={{ background: pv.bg }}
                        title={formatThemeLabel(theme)}
                      >
                        <span className="text-2xl">{pv.emoji}</span>
                        <span className="text-[9px] font-black uppercase text-white/90 px-1 text-center leading-tight">{PLUGIN_THEMES[theme]?.name || theme.replace(/-/g, " ")}</span>
                        {isActive && (
                          <span className="absolute top-1 right-1 size-4 rounded-full bg-blue-600 text-white text-[9px] flex items-center justify-center">✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
            </div>

            {/* Параметры экрана */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="size-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                  <MaterialIcon name="tune" className="text-xl" />
                </div>
                <div>
                  <h4 className="text-sm font-black uppercase tracking-wider text-slate-800">Параметры экрана ТВ</h4>
                  <p className="text-[11px] text-slate-400">Графика, звук, заставки ожидания и HUD</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Разрешение</label>
                  <select
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
                    value={(settings.tvSettings as any)?.resolution ?? "1920x1080"}
                    onChange={(e) => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, resolution: e.target.value } } as any)}
                  >
                    <option value="1920x1080">1920×1080 (FHD)</option>
                    <option value="2560x1440">2560×1440 (2K)</option>
                    <option value="3840x2160">3840×2160 (4K)</option>
                    <option value="1280x720">1280×720 (HD)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Качество графики (GPU)</label>
                  <div className="grid grid-cols-5 gap-1">
                    {[1, 2, 3, 4, 5].map((q) => {
                      const cur = Number((settings.tvSettings as any)?.quality ?? 3);
                      return (
                        <button
                          key={q}
                          type="button"
                          onClick={() => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, quality: q } } as any)}
                          className={cn(
                            "py-2 rounded-lg text-[10px] font-black transition-all border",
                            cur === q ? "bg-blue-600 text-white border-blue-600" : "bg-slate-50 text-slate-500 border-slate-200"
                          )}
                        >
                          {q}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Качество звука по умолчанию</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { q: 1, label: "8-Bit" },
                    { q: 2, label: "Ретро" },
                    { q: 3, label: "Полифония" },
                    { q: 4, label: "Ультра" },
                  ].map((item) => {
                    const curSq = Number((settings.tvSettings as any)?.soundQuality ?? 3);
                    return (
                      <button
                        key={item.q}
                        type="button"
                        onClick={() => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, soundQuality: item.q } } as any)}
                        className={cn(
                          "py-2 px-1.5 rounded-lg text-[10px] font-black transition-all border",
                          curSq === item.q ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-50 text-slate-600 border-slate-200"
                        )}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Масштаб таблицы счёта</label>
                  <span className="text-xs font-mono font-black text-blue-600">{localScoreScale}%</span>
                </div>
                <input
                  type="range" min={50} max={150} step={5}
                  value={localScoreScale}
                  onChange={(e) => {
                    const v = parseInt(e.target.value) || 100;
                    setLocalScoreScale(v);
                    if (_scoreScaleTimer.current) clearTimeout(_scoreScaleTimer.current);
                    _scoreScaleTimer.current = setTimeout(() => {
                      _scoreScaleTimer.current = null;
                      onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, scoreFontScale: v } } as any);
                    }, 400);
                  }}
                  onMouseUp={(e) => {
                    if (_scoreScaleTimer.current) {
                      clearTimeout(_scoreScaleTimer.current);
                      _scoreScaleTimer.current = null;
                    }
                    const v = parseInt((e.target as HTMLInputElement).value) || 100;
                    onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, scoreFontScale: v } } as any);
                  }}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Экраны свободной дорожки</label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Режим</span>
                    <select
                      className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold outline-none"
                      value={(settings.tvSettings as any)?.standbyMode ?? "all"}
                      onChange={(e) => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, standbyMode: e.target.value } } as any)}
                    >
                      <option value="all">Авто (все 13 сцен)</option>
                      <option value="eco">Только Эко (OLED)</option>
                      <option value="rules">Только правила</option>
                      <option value="promo">Только промо</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Смена слайдов</span>
                    <select
                      className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold outline-none"
                      value={Number((settings.tvSettings as any)?.standbySlideSec ?? 9)}
                      onChange={(e) => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, standbySlideSec: parseInt(e.target.value) || 9 } } as any)}
                    >
                      <option value={5}>5 сек</option>
                      <option value={9}>9 сек</option>
                      <option value={15}>15 сек</option>
                      <option value={25}>25 сек</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-100">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Элементы на экране</label>
                {[
                  { key: "showSpeed", label: "Показывать скорость шара (км/ч)" },
                  { key: "showAverage", label: "Показывать средний результат (AVG)" },
                  { key: "eventAnimations", label: "Анимации событий (Страйк / Спэр)" },
                  { key: "showLeader", label: "Подсвечивать лидера партии" },
                  { key: "showTicker", label: "Показывать бегущую строку" },
                  { key: "showThemeBadge", label: "Бейдж активной темы в шапке ТВ" },
                  { key: "showPlayerAvatars", label: "Показывать аватарки игроков на ТВ" },
                  { key: "showPinDeck", label: "Схема кеглей (Пиндек) внизу экрана" },
                  { key: "kidsCoopGoalEnabled", label: "Командная цель и сказка в детском режиме" },
                  { key: "birthdayCrownEnabled", label: "Корона и выделение именинников (🎂)" },
                  { key: "welcomeScreenEnabled", label: "Приветственный экран при старте" },
                  { key: "idleCharactersEnabled", label: "Персонажи при простое дорожки" },
                  { key: "oledBurnInProtection", label: "Защита OLED/LCD от выгорания" },
                ].map((item) => {
                  const val = (settings.tvSettings as any)?.[item.key] !== false;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, [item.key]: !val } } as any)}
                      className={cn(
                        "w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border text-[11px] font-bold text-left transition-colors",
                        val ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-slate-50 border-slate-200 text-slate-600"
                      )}
                    >
                      <span>{item.label}</span>
                      <span className={cn("shrink-0 w-8 h-4 rounded-full relative transition-colors", val ? "bg-emerald-500" : "bg-slate-300")}>
                        <span className={cn("absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all", val ? "left-4" : "left-0.5")} />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Тайминги</label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Приветствие (с)</span>
                    <input
                      type="number" min={3} max={60}
                      value={Number((settings.tvSettings as any)?.welcomeScreenDurationSec ?? 12)}
                      onChange={(e) => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, welcomeScreenDurationSec: Math.max(3, Math.min(60, parseInt(e.target.value) || 12)) } } as any)}
                      className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Итоги (с)</span>
                    <input
                      type="number" min={15} max={300} step={5}
                      value={Number((settings.tvSettings as any)?.postGameDurationSec ?? 90)}
                      onChange={(e) => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, postGameDurationSec: Math.max(15, Math.min(300, parseInt(e.target.value) || 90)) } } as any)}
                      className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Персонажи (с)</span>
                    <input
                      type="number" min={10} max={300} step={5}
                      value={Number((settings.tvSettings as any)?.idleCharactersDelaySec ?? 30)}
                      onChange={(e) => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, idleCharactersDelaySec: Math.max(10, Math.min(300, parseInt(e.target.value) || 30)) } } as any)}
                      className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Активность персонажей</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "subtle", label: "Спокойная" },
                    { id: "normal", label: "Обычная" },
                    { id: "active", label: "Активная" },
                  ].map((lvl) => {
                    const curInt = (settings.tvSettings as any)?.idleCharactersIntensity || "normal";
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, idleCharactersIntensity: lvl.id } } as any)}
                        className={cn(
                          "py-1.5 px-2 rounded-lg text-[10px] font-black transition-all border",
                          curInt === lvl.id ? "bg-blue-600 text-white border-blue-600" : "bg-slate-50 text-slate-600 border-slate-200"
                        )}
                      >
                        {lvl.label}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-1 pt-2 border-t border-slate-100">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Длительность баннеров бросков</label>
                  <div className="flex gap-2">
                    {[
                      { sec: 2.5, label: "Быстро (2.5с)" },
                      { sec: 3.6, label: "Стандарт (3.6с)" },
                      { sec: 5.5, label: "Подольше (5.5с)" },
                    ].map((b) => {
                      const curB = Number((settings.tvSettings as any)?.bannerDurationSec ?? 3.6);
                      return (
                        <button
                          key={b.sec}
                          type="button"
                          onClick={() => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, bannerDurationSec: b.sec } } as any)}
                          className={cn(
                            "flex-1 py-1.5 px-2 rounded-lg text-[10px] font-black transition-all border",
                            Math.abs(curB - b.sec) < 0.2 ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-50 text-slate-600 border-slate-200"
                          )}
                        >
                          {b.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await fetch("/api/system/tv/reload", { method: "POST" });
                      notifySaved("Команда перезагрузки отправлена на все ТВ-экраны");
                    } catch {
                      notifySaved("Настройки ТВ сохранены");
                    }
                  }}
                  className="w-full mt-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                >
                  <MaterialIcon name="refresh" className="text-sm" /> Перезагрузить все ТВ-экраны
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DATABASE & MQTT */}
        {settingsSubTab === "integrations" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* База данных */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="size-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <MaterialIcon name="database" className="text-xl" />
                </div>
                <div>
                  <h4 className="text-sm font-black uppercase tracking-wider text-slate-800">База данных</h4>
                  <p className="text-[11px] text-slate-400">Хранение статистики смен, тарифов и истории</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Движок БД</label>
                <select
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-500"
                  value={(settings as any).dbSettings?.type ?? "sqlite"}
                  onChange={(e) => onUpdateSettings({
                    ...settings,
                    dbSettings: { ...((settings as any).dbSettings || {}), type: e.target.value }
                  } as any)}
                >
                  <option value="sqlite">SQLite (Встроенная файловая БД)</option>
                  <option value="postgres">PostgreSQL (Внешний сервер)</option>
                </select>
              </div>

              {(settings as any).dbSettings?.type === "postgres" ? (
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Хост</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={(settings as any).dbSettings?.host ?? ""}
                      onChange={(e) => onUpdateSettings({ ...settings, dbSettings: { ...(settings as any).dbSettings, host: e.target.value } } as any)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Порт</label>
                    <input
                      type="number"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={(settings as any).dbSettings?.port ?? 5432}
                      onChange={(e) => onUpdateSettings({ ...settings, dbSettings: { ...(settings as any).dbSettings, port: parseInt(e.target.value) || 5432 } } as any)}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Путь к файлу БД</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none focus:border-blue-500"
                    value={(settings as any).dbSettings?.path ?? "data/bowsys.db"}
                    onChange={(e) => onUpdateSettings({ ...settings, dbSettings: { ...((settings as any).dbSettings || {}), path: e.target.value } } as any)}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => notifySaved("Настройки БД")}
                className="w-full bg-slate-900 hover:bg-black text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2"
              >
                <MaterialIcon name="save" className="text-base" /> Сохранить настройки БД
              </button>
            </div>

            {/* MQTT */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="size-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                    <MaterialIcon name="hub" className="text-xl" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black uppercase tracking-wider text-slate-800">MQTT Брокер</h4>
                    <p className="text-[11px] text-slate-400">Телеметрия и внешняя интеграция умного дома</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean((settings as any).mqttSettings?.enabled)}
                  onChange={(e) => onUpdateSettings({ ...settings, mqttSettings: { ...((settings as any).mqttSettings || {}), enabled: e.target.checked } } as any)}
                  className="size-5 accent-purple-600 cursor-pointer"
                />
              </div>

              <div className={cn("space-y-4 transition-all", !(settings as any).mqttSettings?.enabled && "opacity-40 pointer-events-none")}>
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">URL Брокера</label>
                    <input
                      type="text" placeholder="mqtt://localhost"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={(settings as any).mqttSettings?.brokerUrl ?? ""}
                      onChange={(e) => onUpdateSettings({ ...settings, mqttSettings: { ...(settings as any).mqttSettings, brokerUrl: e.target.value } } as any)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Порт</label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={(settings as any).mqttSettings?.port ?? 1883}
                      onChange={(e) => onUpdateSettings({ ...settings, mqttSettings: { ...(settings as any).mqttSettings, port: parseInt(e.target.value) || 1883 } } as any)}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Client ID</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={(settings as any).mqttSettings?.clientId ?? ""}
                      onChange={(e) => onUpdateSettings({ ...settings, mqttSettings: { ...(settings as any).mqttSettings, clientId: e.target.value } } as any)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Префикс топиков</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none"
                      value={(settings as any).mqttSettings?.topicPrefix ?? ""}
                      onChange={(e) => onUpdateSettings({ ...settings, mqttSettings: { ...(settings as any).mqttSettings, topicPrefix: e.target.value } } as any)}
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => notifySaved("Настройки MQTT")}
                className="w-full bg-slate-900 hover:bg-black text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2"
              >
                <MaterialIcon name="save" className="text-base" /> Сохранить настройки MQTT
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };


  // ─── Автозагрузка и регистрация пользовательских тем через Админку ───
  const [customThemeOpen, setCustomThemeOpen] = React.useState(false);
  const [customThemeRaw, setCustomThemeRaw] = React.useState("");
  const [customThemeMsg, setCustomThemeMsg] = React.useState<string | null>(null);
  const [, setThemesRevision] = React.useState(0);

  React.useEffect(() => {
    fetch("/api/themes/custom")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.themes)) {
          for (const t of d.themes) {
            if (t && t.id) (PLUGIN_THEMES as any)[t.id] = t;
          }
          setThemesRevision((x) => x + 1);
        }
      })
      .catch(() => {});
  }, []);

  const handleInstallCustomTheme = async () => {
    setCustomThemeMsg(null);
    const raw = customThemeRaw.trim();
    if (!raw) {
      setCustomThemeMsg("Вставьте JSON или содержимое .ts файла темы");
      return;
    }
    try {
      let parsed: any = null;
      if (raw.startsWith("{")) {
        parsed = JSON.parse(raw);
      } else {
        const m = raw.match(/ThemePlugin\s*=\s*(\{[\s\S]*\})\s*;?\s*export\s+default/);
        const objStr = m ? m[1] : raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
        parsed = new Function(`return (${objStr});`)();
      }
      if (!parsed || !parsed.id || !parsed.name || !parsed.board) {
        setCustomThemeMsg("Ошибка: объект темы должен содержать id, name и board");
        return;
      }
      const res = await fetch("/api/themes/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: parsed, raw_ts: raw.startsWith("{") ? "" : raw }),
      });
      const j = await res.json();
      if (!res.ok || !j.ok) {
        setCustomThemeMsg(j.detail || j.error || "Ошибка сохранения темы");
        return;
      }
      (PLUGIN_THEMES as any)[parsed.id] = parsed;
      setThemesRevision((x) => x + 1);
      setCustomThemeRaw("");
      setCustomThemeMsg(`✅ Тема «${parsed.name}» (${parsed.id}) зарегистрирована и доступна для выбора!`);
    } catch (e: any) {
      setCustomThemeMsg(`Ошибка разбора темы: ${e?.message || e}`);
    }
  };

  return (
    <div className="flex flex-col h-full">

      {/* Header */}
      <header className="admin-header px-3 sm:px-8 py-2.5 bg-white border-b border-slate-200 sticky top-0 z-10 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black tracking-tight text-slate-900">
              {adminSubTab === "lanes" && "Панель дорожек"}
              {adminSubTab === "dashboard" && "Обзор производительности"}
              {adminSubTab === "stats" && "Детальная аналитика"}
              {adminSubTab === "prices" && "Цены и тарифы"}
              {adminSubTab === "settings" && "Настройки системы"}
              {adminSubTab === "messages" && "Объявления и рекорды"}
              {adminSubTab === "system" && "Система, логи и бэкапы"}
              {adminSubTab === "tv-messages" && "Сообщения на ТВ-панели"}

              {/* RELEASE_V520_ADMIN_V1 */}
              <span className="ml-auto px-2.5 py-1 rounded-lg bg-slate-100 text-[10px] font-black text-slate-500 border border-slate-200">v5.5</span>
              <button
                onClick={() => { setAdminSubTab("staff"); onSubTabChange?.("staff"); }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 border border-slate-200 text-xs font-bold text-slate-700 transition-all"
                title="Перейти к сменам и сотрудникам">
                <span className={`size-2 rounded-full ${(settings as any)?.staffData?.activeShift ? "bg-emerald-500 animate-pulse" : "bg-amber-400"}`} />
                {(settings as any)?.staffData?.activeShift
                  ? `Смена: ${(settings as any).staffData.activeShift.staffName}`
                  : "Смена не назначена"}
              </button>
            </h2>
            <p className="text-[11px] text-slate-500 font-medium">
              Всего {Object.keys(lanes).length} дорожек • {stats.activeLanes} занято • {Object.keys(lanes).length - stats.activeLanes} свободно
            </p>
          </div>
        
        <div className="flex items-center gap-4">
          {adminSubTab === "lanes" && (
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button 
                onClick={() => setFilter("all")}
                className={cn(
                  "px-3 py-1.5 rounded-md text-[11px] font-bold transition-all",
                  filter === "all" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
                )}
              >
                Все
              </button>
              <button 
                onClick={() => setFilter("active")}
                className={cn(
                  "px-3 py-1.5 rounded-md text-[11px] font-bold transition-all",
                  filter === "active" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
                )}
              >
                Занятые · {laneCounts.active}
              </button>
              <button 
                onClick={() => setFilter("available")}
                className={cn(
                  "px-3 py-1.5 rounded-md text-[11px] font-bold transition-all",
                  filter === "available" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
                )}
              >
                Свободные · {laneCounts.available}
              </button>
            </div>
          )}
          <div className="h-6 w-[1px] bg-slate-200 mx-1"></div>
          <button className="size-8 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors">
            <MaterialIcon name="notifications" className="text-slate-400 text-lg" />
          </button>
        </div>
        </div>

      </header>
      
      <div className="admin-content p-3 sm:p-8 flex-1 overflow-y-auto relative">
        {equipmentFaults.length > 0 && (
          <div className="mb-6 flex">
            <button
              onClick={() => setShowEquipmentFaults(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 transition-colors shadow-sm"
            >
              <MaterialIcon name="report" className="text-rose-600 animate-pulse" />
              <span className="text-xs font-black uppercase tracking-widest text-rose-700">
                Неполадки оборудования · {equipmentFaults.length}
              </span>
            </button>
          </div>
        )}

        {/* Shift Management Overlay */}
        {stats.currentShift && !stats.currentShift.isOpen && (
          <div className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-8">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white p-12 rounded-[2.5rem] shadow-2xl max-w-md w-full text-center space-y-8"
            >
              <div className="size-24 bg-amber-50 text-amber-500 rounded-3xl flex items-center justify-center mx-auto">
                <MaterialIcon name="lock" className="text-5xl" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Смена закрыта</h3>
                <p className="text-slate-500 font-medium mt-2">Для управления дорожками и приема оплат необходимо открыть рабочую смену.</p>
              </div>
              <button 
                onClick={onOpenShift}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-3"
              >
                <MaterialIcon name="key" /> Открыть смену
              </button>
            </motion.div>
          </div>
        )}

        {/* Shift Warning */}
        {stats.currentShift?.isOpen && (
          (() => {
            const startTime = stats.currentShift?.startTime ? new Date(stats.currentShift.startTime).getTime() : NaN;
            const shiftDuration = !isNaN(startTime) ? (new Date().getTime() - startTime) / (1000 * 60 * 60) : 0;
            if (shiftDuration > 12) {
              return (
                <div className="mb-6 bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="size-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                      <MaterialIcon name="warning" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-amber-900">Смена длится слишком долго ({shiftDuration.toFixed(1)} ч.)</p>
                      <p className="text-xs text-amber-700">Рекомендуется закрыть смену для корректного биллинга и отчетности.</p>
                    </div>
                  </div>
                  <button 
                    onClick={onCloseShift}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
                  >
                    Закрыть смену
                  </button>
                </div>
              );
            }
            return null;
          })()
        )}

        <AnimatePresence mode="wait">
          {adminSubTab === "lanes" && (
            <motion.div 
              key="lanes"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="admin-lanes grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
            >
              {filteredLanes.map((lane) => {  {/* TRACK_CARDS_LAYOUT_V2 */}
                const rawTimeLeft = typeof lane.timeLeft === "number" && !isNaN(lane.timeLeft) ? lane.timeLeft : 0;
                const isBusy = lane.status === "busy" || lane.status === "paused" || lane.status === "settlement";
                const isCritical = lane.status === "busy" && rawTimeLeft <= 5;
                const playersArr = Array.isArray(lane.players) ? lane.players : [];
                const totalScore = playersArr.reduce((sum: number, pl: any) => sum + getPlayerTotalScore(pl), 0);
                const curFrame = Number((lane as any).currentFrame ?? (lane as any).current_frame ?? 1);
                const curBall = Number((lane as any).ballInFrame ?? (lane as any).ball_in_frame ?? 1);
                const curPlayerIdx = Number((lane as any).currentPlayerIdx ?? (lane as any).current_player_idx ?? 0);
                const freeAtTs = (lane as any).freeAt ?? (lane as any).free_at ?? null;

                return (
                  <div
                    key={lane.id}
                    onClick={(e) => {
                      const t = e.target as HTMLElement;
                      if (t.closest("button,input,select,a,label,textarea")) return;
                      setDetailLaneId(lane.id);
                    }}
                    title="Нажмите на карточку для просмотра статистики и рейтинга"
                    className={cn(
                      "admin-lane-card bg-white rounded-3xl p-5 border-2 transition-all flex flex-col gap-4 relative cursor-pointer shadow-sm hover:shadow-md min-w-0",
                      lane.status === "busy" && !isCritical && "border-blue-200",
                      lane.status === "busy" && isCritical && "border-rose-300 bg-rose-50/20",
                      lane.status === "paused" && "border-amber-200 bg-amber-50/15",
                      lane.status === "settlement" && "border-emerald-200 bg-emerald-50/15",
                      lane.status === "free" && "border-slate-200/90 hover:border-blue-300"
                    )}
                  >
                    {/* 1. ШАПКА */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-xl font-black text-slate-900 italic tracking-tight whitespace-nowrap">
                            ДОРОЖКА {lane.id.toString().padStart(2, "0")}
                          </h3>
                          {lane.linkedLaneId && (
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md text-[10px] font-black border border-blue-200 inline-flex items-center gap-1 whitespace-nowrap">
                              <MaterialIcon name="link" className="text-xs" /> №{lane.linkedLaneId}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-slate-500 truncate mt-0.5">
                          {lane.status === "free"
                            ? (lane.lastGame ? `Прошлая игра: ${fmtDurMin(lane.lastGame.duration_min || 0)}` : "Свободна к запуску")
                            : (lane.tariff?.name || "Стандартный тариф")}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5 whitespace-nowrap",
                          lane.status === "busy" && !isCritical && "bg-blue-600 text-white",
                          lane.status === "busy" && isCritical && "bg-rose-600 text-white animate-pulse",
                          lane.status === "paused" && "bg-amber-500 text-white",
                          lane.status === "settlement" && "bg-emerald-600 text-white",
                          lane.status === "free" && "bg-slate-100 text-slate-600"
                        )}>
                          <span className={cn("size-1.5 rounded-full shrink-0", lane.status === "free" ? "bg-slate-400" : "bg-white")} />
                          {lane.status === "busy" && "В игре"}
                          {lane.status === "paused" && "Пауза"}
                          {lane.status === "settlement" && "Расчёт"}
                          {lane.status === "free" && "Свободна"}
                        </span>
                        <LaneEmojiButton laneId={lane.id} />
                      </div>
                    </div>

                    {/* Ошибка датчика */}
                    {lane.sensorFault && (
                      <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2">
                        <MaterialIcon name="sensors_off" className="text-rose-600 text-base shrink-0" />
                        <p className="text-[11px] font-bold text-rose-700 leading-snug">
                          Датчик {lane.sensorFault.sensor} не отвечает (защитный таймер)
                        </p>
                      </div>
                    )}

                    {/* 2. ЖИВАЯ СЕССИЯ */}
                    {isBusy && (
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-baseline gap-1.5">
                              <span className={cn("text-2xl font-black tabular-nums tracking-tight", isCritical ? "text-rose-600" : "text-slate-900")}>
                                {(() => {
                                  const mins = Math.floor(rawTimeLeft / 60);
                                  const secs = rawTimeLeft % 60;
                                  return `${String(isNaN(mins) ? 0 : mins).padStart(2, "0")}:${String(isNaN(secs) ? 0 : secs).padStart(2, "0")}`;
                                })()}
                              </span>
                              <span className="text-[10px] font-bold text-slate-400 uppercase">осталось</span>
                            </div>
                            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                              {freeAtTs ? `До ${fmtClock(Number(freeAtTs))}` : `Отыграно ${fmtDurMin(lanePlayedMin(lane))}`} · Фр. {curFrame}/10 (бр. {curBall})
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); onSetPaid(lane.id, !lane.isPaid); }}
                              className={cn(
                                "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all whitespace-nowrap",
                                lane.isPaid
                                  ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                                  : "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
                              )}
                            >
                              {lane.isPaid ? "✓ Оплачено" : "! Долг"}
                            </button>
                            <span className="text-xs font-black text-blue-600 tabular-nums whitespace-nowrap">Счёт: {totalScore}</span>
                          </div>
                        </div>

                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={cn("h-full rounded-full transition-all", isCritical ? "bg-rose-600" : "bg-blue-600")}
                            style={{
                              width: `${(() => {
                                const dur = typeof lane.duration === "number" && lane.duration > 0 ? lane.duration : (rawTimeLeft || 1);
                                const pct = Math.min(100, Math.max(0, (rawTimeLeft / dur) * 100));
                                return isNaN(pct) ? 0 : pct;
                              })()}%`
                            }}
                          />
                        </div>

                        {playersArr.length > 0 && (
                          <div className="pt-2 border-t border-slate-200/70 space-y-1">
                            {playersArr.slice(0, 4).map((pl: any, idx: number) => {
                              const sc = getPlayerTotalScore(pl);
                              const activeTurn = idx === curPlayerIdx && lane.status === "busy";
                              return (
                                <div
                                  key={idx}
                                  className={cn(
                                    "flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg",
                                    activeTurn ? "bg-blue-600/10 text-blue-900 font-bold" : "text-slate-700"
                                  )}
                                >
                                  <span className="flex items-center gap-2 min-w-0">
                                    <span className={cn("size-2 rounded-full shrink-0", activeTurn ? "bg-blue-600 animate-pulse" : "bg-slate-300")} />
                                    <span className="truncate">{pl.name || `Игрок ${idx + 1}`}</span>
                                  </span>
                                  <span className="font-black tabular-nums shrink-0">{sc}</span>
                                </div>
                              );
                            })}
                            {playersArr.length > 4 && (
                              <p className="text-[10px] text-slate-400 px-2.5">+ ещё {playersArr.length - 4} игрок(ов)</p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* 3. ТЕМА И РЕЖИМ */}
                    <div className="space-y-2">
                      <LaneThemeSelector laneId={lane.id} currentTheme={(lane as any).theme} onChange={async (t: string) => { await setLaneTheme(lane.id, t); }} />
                      <LaneToneSelector laneId={lane.id} currentTone={(lane as any).tone} />
                      <LaneSpecialModeSelector lane={lane} allLanes={lanes} />
                    </div>

                    {/* 4. КНОПКИ УПРАВЛЕНИЯ */}
                    <div className="grid grid-cols-2 gap-2 mt-auto">
                      {lane.status === "free" ? (
                        <>
                          <button
                            onClick={() => { setTone("standard"); setShowStartModal(lane.id); }}
                            className="col-span-2 py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black uppercase tracking-wider text-xs shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                          >
                            <MaterialIcon name="play_arrow" className="text-base" /> Запустить игру
                          </button>
                          {lane.lastGame && (
                            <>
                              <button
                                onClick={() => onReopenGame(lane.id)}
                                className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                              >
                                <MaterialIcon name="replay" className="text-sm" /> Повтор
                              </button>
                              <button
                                onClick={() => setDetailLaneId(lane.id)}
                                className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                              >
                                <MaterialIcon name="summarize" className="text-sm" /> Итоги
                              </button>
                            </>
                          )}
                        </>
                      ) : (
                        <>
                          {lane.status === "busy" ? (
                            <button
                              onClick={() => onPauseGame(lane.id)}
                              className="py-2.5 px-3 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-xl font-black uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                            >
                              <MaterialIcon name="pause" className="text-sm" /> Пауза
                            </button>
                          ) : (
                            <button
                              onClick={() => onResumeGame(lane.id)}
                              className="py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl font-black uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                            >
                              <MaterialIcon name="play_arrow" className="text-sm" /> Продолжить
                            </button>
                          )}
                          <button
                            onClick={() => onStopGame(lane.id)}
                            className="py-2.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-black uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
                          >
                            <MaterialIcon name="stop" className="text-sm" /> Завершить
                          </button>
                          <button
                            onClick={() => setEditingLaneId(lane.id)}
                            className="py-2.5 px-3 bg-slate-900 hover:bg-black text-white rounded-xl font-black uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap"
                          >
                            <MaterialIcon name="tune" className="text-sm" /> Управление
                          </button>
                          <button
                            onClick={() => setDetailLaneId(lane.id)}
                            className="py-2.5 px-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-black uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap"
                          >
                            <MaterialIcon name="leaderboard" className="text-sm" /> Рейтинг / ТВ
                          </button>

                          {((lane.status as string) === "time_expired" || (lane.status as string) === "finished" || (lane.status === "busy" && rawTimeLeft <= 5)) && (
                            <div className="col-span-2 grid grid-cols-3 gap-1.5">
                              {[10, 30, 60].map((min: number) => (
                                <button
                                  key={min}
                                  onClick={async () => {
                                    await fetch(`/api/lanes/${lane.id}/extend`, {
                                      method: "POST",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({ add_minutes: min }),
                                    });
                                  }}
                                  className="py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-black uppercase text-[10px] transition-all whitespace-nowrap"
                                >
                                  +{min} мин
                                </button>
                              ))}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => setExpandedFboxTools((prev: any) => ({ ...prev, [lane.id]: !prev[lane.id] }))}
                            className="col-span-2 w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider flex items-center justify-between border border-slate-200/80 transition-colors"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <MaterialIcon name="build" className="text-sm" /> Инструменты FBox
                            </span>
                            <MaterialIcon name={expandedFboxTools[lane.id] ? "expand_less" : "expand_more"} className="text-sm shrink-0" />
                          </button>
                          {expandedFboxTools[lane.id] && (
                            <div className="col-span-2 grid grid-cols-2 gap-1.5">
                              <button
                                onClick={() => onSimulateThrow(lane.id)}
                                className="py-2 px-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl font-bold uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1 border border-blue-200 whitespace-nowrap"
                              >
                                <MaterialIcon name="sports_baseball" className="text-sm" /> Симуляция
                              </button>
                            </div>
                          )}
                        </>
                      )}

                      {/* AUDIO_FIX_ADMIN_V1: безлаговый ползунок громкости */}
                        {(() => {
                          const serverMap = (settings as any)?.laneAudio || {};
                          const srv = serverMap[lane.id] || serverMap[String(lane.id)] || {};
                          const loc = localLaneAudio[String(lane.id)] || {};
                          const la = { ...srv, ...loc };
                          const isMuted = la.muted === true;
                          const vol = typeof la.volume === "number" ? la.volume : 65;
                          const sq = Number(la.quality ?? (settings?.tvSettings as any)?.soundQuality ?? 3);
                          const qNames: Record<number, string> = { 1: "8-Bit", 2: "Ретро", 3: "Полифония", 4: "Ультра" };

                          const commitLaneAudio = (nextItem: Record<string, any>, immediate = false) => {
                            const key = String(lane.id);
                            setLocalLaneAudio((prev) => ({ ...prev, [key]: nextItem }));
                            if (laneAudioTimerRef.current[key]) clearTimeout(laneAudioTimerRef.current[key]);
                            const flush = () => {
                              const latestMap = (settings as any)?.laneAudio || {};
                              onUpdateSettings({
                                ...settings,
                                laneAudio: { ...latestMap, [lane.id]: nextItem },
                              } as any);
                            };
                            if (immediate) flush();
                            else laneAudioTimerRef.current[key] = setTimeout(flush, 250);
                          };

                          return (
                            <div className="col-span-2 pt-0.5">
                              <button type="button"
                                onClick={() => setExpandedLaneAudio((prev) => ({ ...prev, [lane.id]: !prev[lane.id] }))}
                                className="w-full py-2 px-3 rounded-xl bg-indigo-50/70 hover:bg-indigo-100/70 text-indigo-800 text-[10px] font-bold uppercase tracking-wider flex items-center justify-between border border-indigo-200/70 transition-colors">
                                <span className="inline-flex items-center gap-1.5">
                                  <MaterialIcon name={isMuted ? "volume_off" : "volume_up"} className="text-sm" />
                                  Звук ТВ · {isMuted ? "Выкл" : `${vol}%`} · {qNames[sq] || "Полифония"}
                                </span>
                                <MaterialIcon name={expandedLaneAudio[lane.id] ? "expand_less" : "expand_more"} className="text-sm shrink-0" />
                              </button>
                              {expandedLaneAudio[lane.id] && (
                                <div className="mt-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <button type="button"
                                      onClick={() => {
                                        const nextMuted = !isMuted;
                                        tvSounds.setEnabled(!nextMuted);
                                        commitLaneAudio({ muted: nextMuted, volume: vol, quality: sq }, true);
                                      }}
                                      className={cn(
                                        "px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all flex items-center gap-1 border",
                                        isMuted ? "bg-rose-100 text-rose-700 border-rose-200" : "bg-emerald-100 text-emerald-700 border-emerald-200"
                                      )}>
                                      <MaterialIcon name={isMuted ? "volume_off" : "volume_up"} className="text-xs" />
                                      {isMuted ? "Звук выкл" : "Звук вкл"}
                                    </button>
                                    <button type="button"
                                      onClick={async () => {
                                        const th = (lane as any)?.theme || settings?.tvSettings?.themeId || "modern-dark";
                                        try {
                                          const r = await fetch(`/api/lanes/${lane.id}/test_sound`, {
                                            method: "POST",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({ theme: th, volume: vol, quality: sq }),
                                          });
                                          if (r.ok) {
                                            window.dispatchEvent(new CustomEvent("bowsys:toast", {
                                              detail: { text: `🔊 Тест звука отправлен на ТВ дорожки ${lane.id}`, kind: "success" }
                                            }));
                                          } else {
                                            window.dispatchEvent(new CustomEvent("bowsys:toast", {
                                              detail: { text: `Ошибка отправки теста звука на ТВ ${lane.id}`, kind: "error" }
                                            }));
                                          }
                                        } catch {
                                          window.dispatchEvent(new CustomEvent("bowsys:toast", {
                                            detail: { text: "Нет связи с сервером", kind: "error" }
                                          }));
                                        }
                                      }}
                                      className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase transition-all flex items-center gap-1"
                                      title="Воспроизвести тестовую мелодию на ТВ-панели этой дорожки">
                                      <MaterialIcon name="volume_up" className="text-xs" /> Тест на ТВ
                                    </button>
                                  </div>

                                  <div className="space-y-1">
                                    <div className="flex justify-between text-[10px] font-bold text-slate-500">
                                      <span>Громкость ТВ</span>
                                      <span className="font-mono text-slate-800">{vol}%</span>
                                    </div>
                                    <input type="range" min={0} max={100} step={1} value={vol}
                                      onChange={(e) => {
                                        const nextVol = Number(e.target.value);
                                        const nextMuted = nextVol === 0;
                                        tvSounds.setVolume(nextVol / 100);
                                        tvSounds.setEnabled(!nextMuted);
                                        commitLaneAudio({ muted: nextMuted, volume: nextVol, quality: sq }, false);
                                      }}
                                      onPointerUp={() => commitLaneAudio({ muted: isMuted, volume: vol, quality: sq }, true)}
                                      className="w-full accent-indigo-600 h-1.5 cursor-pointer" />
                                  </div>

                                  <div className="space-y-1">
                                    <div className="text-[10px] font-bold text-slate-500">Качество синтеза (8-Bit → Ультра)</div>
                                    <div className="grid grid-cols-4 gap-1">
                                      {[
                                        { q: 1, label: "8-Bit" },
                                        { q: 2, label: "Ретро" },
                                        { q: 3, label: "Полиф." },
                                        { q: 4, label: "Ультра" },
                                      ].map((item) => (
                                        <button key={item.q} type="button"
                                          onClick={() => {
                                            if (typeof tvSounds.setQuality === "function") tvSounds.setQuality(item.q);
                                            commitLaneAudio({ muted: isMuted, volume: vol, quality: item.q }, true);
                                          }}
                                          className={cn(
                                            "py-1 px-1 rounded-md text-[10px] font-black transition-all border",
                                            sq === item.q ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                                          )}>
                                          {item.label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                            );
                        })()}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
          {adminSubTab === "dashboard" && <motion.div key="dash" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderDashboardView()}</motion.div>}
          {adminSubTab === "stats" && <motion.div key="stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderDashboardView()}</motion.div>}
          {/* RELEASE_V520_ADMIN_V1: StaffManagementModule в рабочей зоне */}
          {adminSubTab === "staff" && (
            <motion.div key="staff" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <StaffManagementModule settings={settings} onUpdateSettings={onUpdateSettings} />
            </motion.div>
          )}
          {adminSubTab === "prices" && (hasPerm("managePrices")
            ? <motion.div key="prices" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderPricesView()}</motion.div>
            : <div className="p-8 text-center text-slate-500 font-bold">🔒 Раздел «Тарифы и цены» недоступен для вашей роли</div>)}
          {adminSubTab === "settings" && (hasPerm("manageSystem")
            ? <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderSettingsView()}</motion.div>
            : <div className="p-8 text-center text-slate-500 font-bold">🔒 Раздел «Настройки системы» недоступен для вашей роли</div>)}
          {adminSubTab === "messages" && (hasPerm("manageTvAds")
            ? <motion.div key="messages" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderMessagesView()}</motion.div>
            : <div className="p-8 text-center text-slate-500 font-bold">🔒 Раздел «Объявления и рекорды» недоступен для вашей роли</div>)}
          {adminSubTab === "system" && (hasPerm("manageSystem")
            ? <motion.div key="system" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><SystemPanel /></motion.div>
            : <div className="p-8 text-center text-slate-500 font-bold">🔒 Раздел «Система, логи и бэкапы» недоступен для вашей роли</div>)}
          {adminSubTab === "tv-messages" && <motion.div key="tvmsg" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><TVMessages /></motion.div>}
        </AnimatePresence>
      </div>

      {/* Модальное окно запуска игры */}
      <AnimatePresence>
        {showStartModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight italic">Запуск дорожки {showStartModal}</h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Настройка новой игровой сессии</p>
                </div>
                <button 
                  onClick={() => { if (tone === "adult") { setTone("standard"); resetAdultLane(); } setShowStartModal(null); }}
                  className="size-12 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors"
                >
                  <MaterialIcon name="close" className="text-slate-500 text-2xl" />
                </button>
              </div>

              <div className="p-8 space-y-8 overflow-y-auto max-h-[70vh]">
                {/* Список игроков */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Игроки ({newPlayers.length})</label>
                    <button 
                      onClick={() => setNewPlayers([...newPlayers, `Игрок ${newPlayers.length + 1}`])}
                      className="text-blue-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-1 hover:underline"
                    >
                      <MaterialIcon name="add" className="text-sm" /> Добавить
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {newPlayers.map((name, idx) => {
                      const isBday = /🎂|\(др\)|именинник/i.test(name);
                      return (
                      <div key={idx} className="flex gap-1.5">
                        <input 
                          type="text" 
                          className={cn(
                            "flex-1 min-w-0 px-3.5 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-sm font-bold",
                            isBday ? "bg-amber-50 border-amber-400 text-amber-950" : "bg-slate-50 border-slate-200 focus:border-blue-500"
                          )}
                          value={name}
                          onChange={(e) => {
                            const updated = [...newPlayers];
                            updated[idx] = e.target.value;
                            setNewPlayers(updated);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...newPlayers];
                            const clean = updated[idx].replace(/\s*🎂|\s*\(др\)|\s*именинник/gi, "").trim();
                            updated[idx] = isBday ? clean : `${clean} 🎂`;
                            setNewPlayers(updated);
                          }}
                          title="Отметить именинника (праздничная корона и конфетти на ТВ)"
                          className={cn(
                            "size-11 rounded-xl flex items-center justify-center text-base font-black border transition-all shrink-0",
                            isBday
                              ? "bg-amber-400 border-amber-500 text-slate-950 shadow-sm"
                              : "bg-slate-50 border-slate-200 text-slate-400 hover:text-amber-600 hover:border-amber-300"
                          )}
                        >
                          🎂
                        </button>
                        <button 
                          onClick={() => setNewPlayers(newPlayers.filter((_, i) => i !== idx))}
                          className="size-11 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-100 transition-colors shrink-0"
                        >
                          <MaterialIcon name="delete" className="text-lg" />
                        </button>
                      </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  {/* Время */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Длительность (мин)</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[30, 60, 120].map(m => (
                        <button 
                          key={m}
                          onClick={() => setDuration(m)}
                          className={cn(
                            "py-3 rounded-xl text-xs font-black transition-all border-2",
                            duration === m ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-white border-slate-100 text-slate-500 hover:border-slate-200"
                          )}
                        >
                          {m}м
                        </button>
                      ))}
                    </div>
                    <input 
                      type="number" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold"
                      value={duration}
                      onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                    />
                  </div>

                  {/* Тариф и Оплата */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Тариф и Оплата</label>
                    <select 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold"
                      value={selectedTariff}
                      onChange={(e) => setSelectedTariff(e.target.value)}
                    >
                      {tariffs.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                      <button 
                        onClick={() => setPaymentType("prepaid")}
                        className={cn(
                          "flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                          paymentType === "prepaid" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
                        )}
                      >
                        Предоплата
                      </button>
                      <button 
                        onClick={() => setPaymentType("postpaid")}
                        className={cn(
                          "flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                          paymentType === "postpaid" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
                        )}
                      >
                        Постоплата
                      </button>
                    </div>
                  </div>

                  {/* TOURNAMENT_C_V1 — формат партии */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Формат партии</label>
                    <div className="grid grid-cols-4 gap-2">
                      {[0, 3, 6, 10].map((n) => (
                        <button
                          key={n}
                          onClick={() => setTournamentGames(n)}
                          className={cn(
                            "py-2.5 rounded-xl border-2 text-[10px] font-black uppercase tracking-widest transition-all",
                            tournamentGames === n
                              ? "bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20"
                              : "bg-white text-slate-500 border-slate-200 hover:border-amber-300"
                          )}
                        >
                          {n === 0 ? "По времени" : `🏆 ${n}`}
                        </button>
                      ))}
                    </div>
                    {tournamentGames > 0 && (
                      <p className="text-[10px] font-bold text-amber-600">🏆 Турнир · {tournamentGames} партий</p>
                    )}
                  </div>

                  {/* Режим озвучки */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Режим игры</label>
                    <div className="grid grid-cols-3 gap-2">
                      {([
                        { id: "standard", label: "Стандарт", cls: "border-slate-200" },
                        { id: "kids", label: "Детский", cls: "border-sky-200" },
                        { id: "adult", label: "18+", cls: "border-rose-200" },
                      ] as const).map((t) => (
                        <button
                          key={t.id}
                          onClick={() => (t.id === "adult" ? (setAdultGateLane(showStartModal), setAdultPwd(""), setAdultErr(""), setAdultGate(true)) : setTone(t.id))}
                          className={cn(
                            "py-2.5 rounded-xl border-2 text-[10px] font-black uppercase tracking-widest transition-all",
                            tone === t.id ? "bg-slate-900 text-white border-slate-900" : cn("bg-white text-slate-500", t.cls)
                          )}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                    {tone === "adult" && <p className="text-[10px] font-bold text-rose-500">Внимание: нецензурная озвучка на ТВ</p>}
                  </div>
                </div>

                {/* Калькулятор */}
                <div className="bg-blue-50 p-6 rounded-3xl flex justify-between items-center">
                  <div>
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Предварительная стоимость</p>
                    <p className="text-3xl font-black text-blue-600 tabular-nums">
                      {((duration / 60) * ((tariffs || []).find((t: any) => t.id === selectedTariff)?.price || tariffs[0]?.price || 800)).toLocaleString()} {settings.currency}
                    </p>
                  </div>
                  <MaterialIcon name="calculate" className="text-4xl text-blue-200" />
                </div>
              </div>

              <div className="p-8 bg-slate-50/50 border-t border-slate-100">
                <div className="mb-3">
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1.5">Специальный формат</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "normal", label: "🎳 Обычный" },
                    { id: "lane_vs_lane", label: "⚔️ Дор. на дор." },
                    { id: "elimination", label: "💀 На вылет" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setStartSpecialMode(opt.id as any);
                        if (opt.id === "lane_vs_lane" && !startVsTarget) {
                          const firstOther = Object.values(lanes || {}).find((l: any) => l && Number(l.id) !== Number(showStartModal));
                          if (firstOther) setStartVsTarget(String((firstOther as any).id));
                        }
                      }}
                      className={`py-2.5 rounded-xl border-2 text-[10px] font-black uppercase tracking-widest transition-all ${
                        startSpecialMode === opt.id
                          ? "bg-slate-900 text-white border-slate-900 shadow"
                          : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {startSpecialMode === "lane_vs_lane" && (
                  <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                    <select
                      value={startVsTarget}
                      onChange={(e) => setStartVsTarget(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-indigo-200 rounded-lg text-xs font-black text-indigo-900 outline-none"
                    >
                      <option value="">Выберите соперника...</option>
                      {Object.values(lanes || {})
                        .filter((l: any) => l && Number(l.id) !== Number(showStartModal))
                        .map((ol: any) => (
                          <option key={ol.id} value={ol.id}>vs Дорожка {ol.id} ({ol.status === "busy" ? "играет" : "свободна"})</option>
                        ))}
                    </select>
                    <select
                      value={startVsScoring}
                      onChange={(e) => setStartVsScoring(e.target.value as any)}
                      className="px-2.5 py-1.5 bg-white border border-indigo-200 rounded-lg text-xs font-black text-indigo-900 outline-none"
                    >
                      <option value="sum">Сумма очков</option>
                      <option value="avg">Средний балл</option>
                    </select>
                  </div>
                )}
                {startSpecialMode === "elimination" && (
                  <div className="mt-1.5">
                    <select
                      value={startElimRule}
                      onChange={(e) => setStartElimRule(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-xs font-black text-rose-900 outline-none"
                    >
                      <option value="knockout">💀 Вылет худшего после каждого фрейма</option>
                      <option value="lives">❤️ Режим 3 жизни (вылет при 0)</option>
                    </select>
                  </div>
                )}
              </div>
              <button
                onClick={async () => {
                  if (newPlayers.length > 0 && showStartModal) {
                    const lid = showStartModal;
                    const chosenMode = startSpecialMode;
                    const chosenTarget = Number(startVsTarget);
                    const chosenScoring = startVsScoring;
                    const chosenElim = startElimRule;
                    await onStartGame(lid, newPlayers, duration, selectedTariff, paymentType, tone, tournamentGames > 0 ? tournamentGames : undefined);
                    if (chosenMode === "lane_vs_lane" && chosenTarget) {
                      await fetch(`/api/lanes/${lid}/special-mode`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          mode: "lane_vs_lane",
                          target_lane_id: chosenTarget,
                          vs_scoring: chosenScoring,
                        }),
                      }).catch(() => {});
                    } else if (chosenMode === "elimination") {
                      await fetch(`/api/lanes/${lid}/special-mode`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          mode: "elimination",
                          elimination_rule: chosenElim,
                        }),
                      }).catch(() => {});
                    }
                    if (tone === "adult") setTone("standard");
                    setShowStartModal(null);
                    setNewPlayers(["Игрок 1"]);
                    setTournamentGames(0);
                    setStartSpecialMode("normal");
                  }
                }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-3"
                >
                  <MaterialIcon name="rocket_launch" /> ЗАПУСТИТЬ ИГРУ
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Модальное окно редактирования игры */}
      <AnimatePresence>
        {editingLaneId && selectedLane && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight italic">Управление дорожкой {selectedLane.id}</h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Редактирование активной сессии и счета</p>
                </div>
                <button 
                  onClick={() => setEditingLaneId(null)}
                  className="size-12 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors"
                >
                  <MaterialIcon name="close" className="text-slate-500 text-2xl" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                {/* Настройки игры */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Тариф</label>
                    <select 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold"
                      value={selectedLane.tariff?.id || ""}
                      onChange={(e) => onUpdateGameSettings(selectedLane.id, undefined, e.target.value)}
                    >
                      {tariffs.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Время (мин)</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold"
                      value={selectedLane.timeLeft}
                      onChange={(e) => onUpdateGameSettings(selectedLane.id, parseInt(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Статус оплаты</label>
                    <button 
                      onClick={() => onSetPaid(selectedLane.id, !selectedLane.isPaid)}
                      className={cn(
                        "w-full py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all border-2",
                        selectedLane.isPaid ? "bg-emerald-50 border-emerald-200 text-emerald-600" : "bg-rose-50 border-rose-200 text-rose-600"
                      )}
                    >
                      {selectedLane.isPaid ? "Оплачено" : "Долг"}
                    </button>
                  </div>
                  <div className="flex items-end">
                    <button 
                      onClick={() => onStopGame(selectedLane.id)}
                      className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-rose-600/20"
                    >
                      <MaterialIcon name="stop" className="text-sm" /> Стоп
                    </button>
                  </div>
                </div>

                {/* Калькулятор */}
                <div className="bg-blue-50 p-6 rounded-3xl flex justify-between items-center">
                  <div>
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Текущая стоимость</p>
                    <p className="text-3xl font-black text-blue-600 tabular-nums">
                      {(() => {
                        const tariffId = typeof selectedLane.tariff === 'object' && selectedLane.tariff ? selectedLane.tariff.id : selectedLane.tariff;
                        const tariffObj = typeof selectedLane.tariff === 'object' && selectedLane.tariff ? selectedLane.tariff : (tariffs || []).find((t: any) => t.id === tariffId);
                        const price = tariffObj?.price || tariffs[0]?.price || 800;
                        const durationMins = selectedLane.duration || selectedLane.timeLeft || 60;
                        return ((durationMins / 60) * price).toLocaleString();
                      })()} {settings.currency}
                    </p>
                  </div>
                  <MaterialIcon name="calculate" className="text-4xl text-blue-200" />
                </div>

                {/* Дополнительные действия */}
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setShowTransferModal(selectedLane.id)}
                    className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                  >
                    <MaterialIcon name="swap_horiz" className="text-sm" /> Перенос игры
                  </button>
                  <button 
                    onClick={() => setShowLinkModal(selectedLane.id)}
                    className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                  >
                    <MaterialIcon name="link" className="text-sm" /> Дорожка на дорожку
                  </button>
                </div>

                {/* Игроки */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400">Игроки</h4>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Имя нового игрока"
                        className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                        value={addPlayerName}
                        onChange={(e) => setAddPlayerName(e.target.value)}
                      />
                      <button 
                        onClick={() => {
                          if (addPlayerName) {
                            onAddPlayer(selectedLane.id, addPlayerName);
                            setAddPlayerName("");
                          }
                        }}
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold"
                      >
                        Добавить
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {selectedLane.players.map((player, pIdx) => (
                      <div key={pIdx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="size-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs shrink-0">
                            {player.name[0].toUpperCase()}
                          </div>
                          {editingPlayerIndex === pIdx ? (
                            <input 
                              type="text"
                              autoFocus
                              className="px-3 py-1 bg-white border border-blue-300 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20 w-full max-w-[200px]"
                              value={editingPlayerName}
                              onChange={(e) => setEditingPlayerName(e.target.value)}
                              onBlur={() => {
                                if (editingPlayerName.trim() && onRenamePlayer) {
                                  onRenamePlayer(selectedLane.id, pIdx, editingPlayerName.trim());
                                }
                                setEditingPlayerIndex(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  if (editingPlayerName.trim() && onRenamePlayer) {
                                    onRenamePlayer(selectedLane.id, pIdx, editingPlayerName.trim());
                                  }
                                  setEditingPlayerIndex(null);
                                } else if (e.key === 'Escape') {
                                  setEditingPlayerIndex(null);
                                }
                              }}
                            />
                          ) : (
                            <span 
                              className="font-bold text-slate-700 cursor-pointer hover:text-blue-600 transition-colors"
                              onClick={() => {
                                setEditingPlayerIndex(pIdx);
                                setEditingPlayerName(player.name);
                              }}
                              title="Нажмите для редактирования"
                            >
                              {player.name}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-black text-blue-600">{getPlayerTotalScore(player)}</span>
                          <button 
                            onClick={() => onRemovePlayer(selectedLane.id, pIdx)}
                            className="text-slate-300 hover:text-red-500 transition-colors"
                          >
                            <MaterialIcon name="delete" className="text-sm" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Редактирование счёта — через модалку */}
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400">Редактирование счёта</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Откройте удобный редактор — все 10 фреймов, живые пересчёты, быстрое удаление бросков.
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {selectedLane.players.map((player, pIdx) => {
                      const total = getPlayerTotalScore(player);
                      const rollsCount = ((player as any).rolls || []).length;
                      return (
                        <button
                          key={pIdx}
                          onClick={() => setScoreModal({
                            lane: selectedLane.id,
                            player: pIdx,
                            name: player.name,
                            rolls: (player as any).rolls || [],
                          })}
                          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-slate-200 bg-white hover:border-blue-400 hover:shadow-md active:scale-[0.99] transition-all text-left"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="size-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-black text-sm shrink-0">
                              {pIdx + 1}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-black text-slate-900 uppercase italic truncate">{player.name}</div>
                              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                Счёт: {total} · Бросков: {rollsCount}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xl font-black text-blue-600 tabular-nums">{total}</span>
                            <MaterialIcon name="edit" className="text-blue-500" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                <button 
                  onClick={() => setEditingLaneId(null)}
                  className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:bg-black transition-all"
                >
                  Готово
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Модальное окно переноса игры */}
      <AnimatePresence>
        {showTransferModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col p-8"
            >
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight italic mb-2">Перенос игры</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-6">Выберите свободную дорожку</p>
              
              <div className="grid grid-cols-3 gap-3 mb-8">
                {Object.values(lanes).filter(l => l.status === "free" && l.id !== showTransferModal).map(lane => (
                  <button
                    key={lane.id}
                    onClick={() => {
                      if (onTransferGame) onTransferGame(showTransferModal, lane.id);
                      setShowTransferModal(null);
                      setEditingLaneId(null);
                    }}
                    className="py-4 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-600 border border-slate-200 hover:border-blue-200 rounded-xl font-black text-lg transition-all"
                  >
                    {lane.id}
                  </button>
                ))}
                {Object.values(lanes).filter(l => l.status === "free" && l.id !== showTransferModal).length === 0 && (
                  <div className="col-span-3 text-center py-4 text-slate-400 text-sm font-bold">
                    Нет свободных дорожек
                  </div>
                )}
              </div>

              <button 
                onClick={() => setShowTransferModal(null)}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold uppercase tracking-widest text-xs transition-all"
              >
                Отмена
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Модальное окно Дорожка на дорожку */}
      <AnimatePresence>
        {showLinkModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col p-8"
            >
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight italic mb-2">Дорожка на дорожку</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-6">Связать с другой активной дорожкой</p>
              
              <div className="grid grid-cols-3 gap-3 mb-8">
                {Object.values(lanes).filter(l => l.status !== "free" && l.id !== showLinkModal).map(lane => (
                  <button
                    key={lane.id}
                    onClick={() => {
                      if (onLinkLanes) onLinkLanes(showLinkModal, lane.id);
                      setShowLinkModal(null);
                      setEditingLaneId(null);
                    }}
                    className="py-4 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-600 border border-slate-200 hover:border-blue-200 rounded-xl font-black text-lg transition-all"
                  >
                    {lane.id}
                  </button>
                ))}
                {Object.values(lanes).filter(l => l.status !== "free" && l.id !== showLinkModal).length === 0 && (
                  <div className="col-span-3 text-center py-4 text-slate-400 text-sm font-bold">
                    Нет других активных дорожек
                  </div>
                )}
              </div>

              <button 
                onClick={() => setShowLinkModal(null)}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold uppercase tracking-widest text-xs transition-all"
              >
                Отмена
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary Footer */}
      <div className="px-8 pb-8 shrink-0">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-wrap gap-8 items-center">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Активных игроков</span>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-slate-900">
                {Object.values(lanes).reduce((acc, lane) => acc + (lane.players?.length || 0), 0)}
              </span>

            </div>
          </div>
          <div className="w-[1px] bg-slate-100 self-stretch"></div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Выручка в час</span>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-slate-900">
                {fmtMoney(stats.hourlyRevenue[stats.hourlyRevenue.length - 1]?.revenue, settings.currency)}
              </span>

            </div>
          </div>
          <div className="w-[1px] bg-slate-100 self-stretch"></div>
          <div className="flex-1 flex flex-col gap-2">
            {(() => {
              const totalLanesCount = Object.keys(lanes || {}).length;
              const activeCount = Number(stats.activeLanes) || 0;
              const loadPercent = totalLanesCount > 0 ? Math.min(100, Math.max(0, Math.round((activeCount / totalLanesCount) * 100))) : 0;
              return (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Загрузка заведения</span>
                    <span className="text-[10px] font-bold text-blue-600 uppercase">
                      {loadPercent}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${loadPercent}%` }}
                      className="h-full bg-blue-600 rounded-full"
                    />
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Итоги партии показывает ТВ-панель; в админке отдельное окно не нужно */}

      {detailLaneId !== null && (() => {
        const lane: any = lanes[detailLaneId] || Object.values(lanes || {}).find((l: any) => l.id === detailLaneId);
        if (!lane) return null;
        const lg: any = lane.lastGame || {};
        const players: any[] = lane.players || [];
        const isBusy = lane.status === "busy";
        const played = isBusy
          ? lanePlayedMin(lane)
          : (lg.started_at && (lg.ended_at || lg.endedAt)
              ? Math.max(0, Math.floor(((lg.ended_at || lg.endedAt) - lg.started_at) / 60))
              : Number(lg.duration_min || 0));
        const freeAt = laneFreeAt(lane);
        const closedPlayers: any[] = lg.players || [];
        const shownPlayers: any[] = isBusy ? players : closedPlayers;
        const ranking: any[] = lane.tournamentRanking || lg.tournament_ranking || [];
        const records: any[] = lane.clubRecords?.best || lg.club_records?.best || [];

        // [BOWSYS] effectiveRanking v2 — order-level aggregation
        const __history = ((lane as any).gameCompletedResults
                       || (lane as any).game_completed_results
                       || (lane as any).gameResults
                       || (lane as any).game_results
                       || []);
        const __historyArr: any[] = Array.isArray(__history)
          ? __history.filter((g: any) => Array.isArray(g) && g.length > 0) : [];
        const __tRank: any[] = Array.isArray((lane as any).tournamentRanking)
          ? (lane as any).tournamentRanking : [];
        const __orderGames = (Array.isArray((lane as any).order_history) ? (lane as any).order_history.length : 0);

        try {
          // console.log('[bowsys][rating]') disabled
        } catch {}

        // Priority: if tournamentRanking already aggregates multiple games — trust it
        // (TournamentTracker is backend's source of truth for order sessions).
        const __tRankHasMulti = __tRank.some((r: any) => Number(r.games) > 1);
        const effectiveRanking: any[] = (() => {
          // Order-scoped rating: ONLY completed партии from order_history.
          // In-progress game NOT included (see state_manager.start_game: order_history resets per order).
          const _orHist = Array.isArray((lane as any).order_history) ? (lane as any).order_history : [];
          const _tRank: any[] = Array.isArray((lane as any).tournamentRanking) ? (lane as any).tournamentRanking : [];
          const _tRankHasMulti = _tRank.some((r: any) => Number(r.games) > 1);

          try {
            // console.log('[bowsys][detail-modal]') disabled
          } catch {}

          if (_orHist.length > 0) {
            const _agg = new Map<string, any>();
            const _add = (nm: string, score: number, win: number) => {
              const _n = nm || "Игрок";
              if (!_agg.has(_n)) _agg.set(_n, { name: _n, games: 0, wins: 0, total: 0 });
              const _e = _agg.get(_n)!;
              _e.games += 1;
              _e.total += Number(score) || 0;
              _e.wins += Number(win) || 0;
            };
            for (const _g of _orHist) {
              const _res = (_g && typeof _g === "object" && (_g as any).results) || (Array.isArray(_g) ? _g : []);
              if (!Array.isArray(_res)) continue;
              const _sr = [..._res].sort((a: any, b: any) => (Number(b.score) || 0) - (Number(a.score) || 0));
              for (let _i = 0; _i < _sr.length; _i++) {
                _add(_sr[_i].name || "Игрок", Number(_sr[_i].score) || 0, _i === 0 ? 1 : 0);
              }
            }
            return Array.from(_agg.values())
              .map(_e => ({ ..._e, avg: _e.games > 0 ? Math.round(_e.total / _e.games) : 0 }))
              .sort((a, b) => b.total - a.total)
              .map((_e, _i) => ({ ..._e, rank: _i + 1, place: _i + 1 }));
          }

          if (_tRankHasMulti) {
            return _tRank.map((r: any, i: number) => ({ ...r, rank: i + 1, place: i + 1 }));
          }

          // Если партия идёт прямо сейчас — показываем её в рейтинге заказа
          if (isBusy && players.length > 0) {
            const _live = players
              .map((p: any, idx: number) => ({
                name: p.name || `Игрок ${idx + 1}`,
                games: 1,
                wins: 0,
                total: getPlayerTotalScore(p),
                avg: getPlayerTotalScore(p),
              }))
              .sort((a, b) => b.total - a.total);
            const _topLive = _live.at(0); if (_topLive && _topLive.total > 0) _topLive.wins = 1;
            return _live.map((r, i) => ({ ...r, rank: i + 1, place: i + 1 }));
          }

          return [];
        })();
                return (
          <div className="fixed inset-0 z-[250] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setDetailLaneId(null)}>
            <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white rounded-t-3xl">
                <div>
                  <h3 className="text-xl font-black italic tracking-tighter text-slate-900">ДОРОЖКА {String(lane.id).padStart(2, "0")}</h3>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {lane.status === "busy" ? "Текущая игра" : lane.lastGame ? "Последняя закрытая игра" : "Статус дорожки"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                <button onClick={async () => {
                  try {
                    const r = await fetch(`/api/lanes/${lane.id}/show_rating`, { method: "POST" });
                    if (!r.ok) throw new Error("http");
                    window.dispatchEvent(new CustomEvent("bowsys:toast", { detail: { text: "Рейтинг выведен на ТВ", kind: "success" } }));
                  } catch {
                    window.dispatchEvent(new CustomEvent("bowsys:toast", { detail: { text: "Не удалось вывести рейтинг", kind: "error" } }));
                  }
                }} className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                  <MaterialIcon name="emoji_events" className="text-sm" /> Рейтинг на ТВ
                </button>
                <button onClick={() => setDetailLaneId(null)} className="p-2 rounded-full hover:bg-slate-100">
                  <MaterialIcon name="close" />
                </button>
              </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    ["Статус", lane.status === "busy" ? "В игре" : lane.status === "free" ? "Свободна" : lane.status],
                    ["Режим", lane.tone === "adult" ? "18+" : lane.tone === "kids" ? "Детский" : "Стандартный"],
                    ["Запущена", fmtClock(lane.startedAt || lg.started_at)],
                    ["Отыграно", fmtDurMin(played)],
                    ["Длительность", fmtDurMin(lane.duration || lg.duration_min)],
                    ["Осталось", isBusy ? fmtDurMin(lane.timeLeft) : "—"],
                    [isBusy ? "Освободится" : "Закрыта", isBusy && freeAt ? fmtClock(freeAt) : fmtClock(lg.ended_at || lg.endedAt)],
                    ["Тариф", lane.tariff?.name || "—"],
                  ].map(([k, v]) => (
                    <div key={String(k)} className="rounded-xl bg-slate-50 px-3 py-2">
                      <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">{k}</p>
                      <p className="text-sm font-black text-slate-800">{String(v)}</p>
                    </div>
                  ))}
                </div>

                {shownPlayers.length > 0 && (
                  <div>
                    <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-500 mb-2">
                      {isBusy ? "Текущая игра · игроки" : "Последняя игра · игроки"}
                    </h4>
                    <div className="rounded-xl border border-slate-100 overflow-hidden">
                      <table className="w-full text-xs">
                        <thead className="bg-slate-50 text-slate-400 uppercase text-[9px]">
                          <tr>
                            <th className="text-left px-3 py-2">Игрок</th>
                            <th className="text-right px-3 py-2">Фрейм</th>
                            <th className="text-right px-3 py-2">Партий</th>
                            <th className="text-right px-3 py-2">Счёт</th>
                            <th className="text-right px-3 py-2">Общий счёт</th>
                          </tr>
                        </thead>
                        <tbody>
                          {shownPlayers.map((p: any, i: number) => {
                            const frames: any[] = Array.isArray(p.frames) ? p.frames : [];
                            let completedFrames = 0;
                            let curFrameIdx = 0;
                            let curFrameSum = 0;
                            if (isBusy) {
                              for (let fi = 0; fi < frames.length; fi++) {
                                const fr: any = frames[fi];
                                const done = fr && (
                                  fr.completed === true
                                  || fr.is_strike === true
                                  || fr.is_spare === true
                                  || (Array.isArray(fr.rolls) && fr.rolls.length >= 2)
                                );
                                if (done) { completedFrames++; curFrameIdx = fi + 1; }
                                else { curFrameIdx = fi; break; }
                              }
                              if (curFrameIdx >= 10) curFrameIdx = 9;
                              const curFr = frames[curFrameIdx];
                              if (curFr && Array.isArray(curFr.rolls)) {
                                curFrameSum = curFr.rolls.reduce((a: number, b: any) => a + (Number(b) || 0), 0);
                              }
                            }
                            const frameLabel = isBusy
                              ? (completedFrames >= 10 ? "10/10" : `${Math.min(curFrameIdx + 1, 10)}/10`)
                              : "10/10";
                            const curScoreLabel = isBusy ? String(curFrameSum) : "—";
                            const currentTotal = Number(p.totalScore ?? p.total_score ?? 0);
                            const playerName = p.name || "";
                            const _rating = (effectiveRanking || []).find((r: any) => r?.name === playerName)
                              || { games: 1, total: currentTotal };
                            return (
                              <tr key={i} className="border-t border-slate-50">
                                <td className="px-3 py-2 font-bold text-slate-700">{p.name}</td>
                                <td className="px-3 py-2 text-right text-slate-500 tabular-nums">{frameLabel}</td>
                                <td className="px-3 py-2 text-right text-slate-500 tabular-nums">{_rating.games || 1}</td>
                                <td className="px-3 py-2 text-right tabular-nums">{curScoreLabel}</td>
                                <td className="px-3 py-2 text-right font-black text-blue-600 tabular-nums">{_rating.total ?? currentTotal}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {(() => {
                  const saveRanking = async () => {
                    try {
                      const r = await fetch(`/api/tournament/${lane.id}/update`, {
                        method: "POST", headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ ranking: rankDraft }),
                      });
                      if (r.ok) { setRankEditing(false); } else { alert("Не удалось сохранить рейтинг"); }
                    } catch { alert("Нет связи с сервером"); }
                  };
                  const resetRanking = async () => {
                    if (!window.confirm("Сбросить рейтинг за всё время для этой дорожки?")) return;
                    try {
                      await fetch(`/api/tournament/${lane.id}/reset`, { method: "POST" });
                      setRankDraft([]); setRankEditing(false);
                    } catch {}
                  };
                  return (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-500">Рейтинг заказа{__orderGames > 1 ? ` · ${__orderGames} партий` : ''}</h4>
                        <div className="flex items-center gap-1">
                          {!rankEditing ? (
                            <>
                              <button onClick={() => setRankEditing(true)} className="px-2 py-1 rounded-lg bg-blue-50 text-blue-600 text-[10px] font-black uppercase">Изменить</button>
                              <button onClick={resetRanking} className="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 text-[10px] font-black uppercase">Сброс</button>
                            </>
                          ) : (
                            <>
                              <button onClick={saveRanking} className="px-2 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-black uppercase">Сохранить</button>
                              <button onClick={() => setRankEditing(false)} className="px-2 py-1 rounded-lg bg-slate-100 text-slate-500 text-[10px] font-black uppercase">Отмена</button>
                              <button onClick={() => setRankDraft(d => [...d, { name: "Новый игрок", games: 0, wins: 0, total: 0, best: 0 }])}
                                      className="px-2 py-1 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-black uppercase">+</button>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-100 overflow-hidden">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-50 text-slate-400 uppercase text-[9px]">
                            <tr><th className="text-left px-3 py-2">#</th><th className="text-left px-3 py-2">Игрок</th><th className="text-right px-3 py-2">Партий</th><th className="text-right px-3 py-2">Побед</th><th className="text-right px-3 py-2">Сумма заказа</th><th className="text-right px-3 py-2">Средний</th></tr>
                          </thead>
                          <tbody>
                            {(rankEditing ? rankDraft : effectiveRanking).slice(0, 10).map((r: any, i: number) => (
                              <tr key={i} className="border-t border-slate-50">
                                <td className="px-3 py-2 font-black text-slate-400">{i + 1}</td>
                                {rankEditing ? (
                                  <>
                                    <td className="px-2 py-1"><input value={r.name || ""} onChange={(e) => setRankDraft(d => d.map((x, xi) => xi === i ? { ...x, name: e.target.value } : x))} className="w-full px-1 py-1 border border-slate-200 rounded text-xs" /></td>
                                    {(["games", "wins", "total"] as const).map(k => (
                                      <td key={k} className="px-1 py-1 text-right">
                                        <input type="number" min={0} value={r[k] ?? 0} onChange={(e) => setRankDraft(d => d.map((x, xi) => xi === i ? { ...x, [k]: Number(e.target.value) || 0 } : x))}
                                               className="w-14 px-1 py-1 border border-slate-200 rounded text-xs text-right" />
                                      </td>
                                    ))}
                                    <td className="px-2 py-1 text-right text-slate-400">—</td>
                                  </>
                                ) : (
                                  <>
                                    <td className="px-3 py-2 font-bold text-slate-700">{r.name}</td>
                                    <td className="px-3 py-2 text-right">{r.games}</td>
                                    <td className="px-3 py-2 text-right">{r.wins}</td>
                                    <td className="px-3 py-2 text-right font-black">{r.total}</td>
                                    <td className="px-3 py-2 text-right">{r.avg}</td>
                                  </>
                                )}
                              </tr>
                            ))}
                            {!rankEditing && effectiveRanking.length === 0 && (
                              <tr><td colSpan={6} className="px-3 py-3 text-center text-slate-400">Сыграйте ещё одну партию — рейтинг заказа появится после первой завершённой игры</td></tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}

                {records.length > 0 && (
                  <div>
                    <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-500 mb-2">Рекорды клуба</h4>
                    <div className="grid grid-cols-2 gap-1.5">
                      {records.slice(0, 6).map((b: any, i: number) => (
                        <div key={i} className="flex items-center gap-2 text-xs">
                          <span className="w-4 text-slate-400 font-black">{i + 1}</span>
                          <span className="flex-1 font-bold text-slate-700 truncate">{b.name}</span>
                          <span className="font-black text-rose-600">{b.score}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {adultGate && (
        <div className="fixed inset-0 z-[300] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-rose-200">
            <h3 className="text-lg font-black uppercase italic text-slate-900">Режим 18+</h3>
            <p className="text-xs text-slate-500 mt-1">Включает нецензурную лексику и грубые шутки на ТВ-панели. Для включения введите пароль.</p>
            <input
              type="text" autoComplete="off" style={{ WebkitTextSecurity: "disc" } as any}
              value={adultPwd}
              onChange={(e) => setAdultPwd(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") confirmAdultGate(); }}
              autoFocus
              placeholder="Пароль 18+"
              className="mt-4 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:border-rose-500"
            />
            {adultErr && <p className="mt-2 text-xs font-bold text-rose-600">{adultErr}</p>}
            <button
              onClick={confirmAdultGate}
              disabled={adultBusy || !adultPwd}
              className="mt-4 w-full py-3 rounded-xl bg-rose-600 disabled:opacity-50 text-white font-black uppercase tracking-widest"
            >
              {adultBusy ? "Проверка…" : "Включить 18+"}
            </button>
            <button onClick={() => { setAdultGate(false); setAdultPwd(""); setAdultErr(""); }}
                    className="mt-3 w-full py-2 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold uppercase">Отмена</button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showEquipmentFaults && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowEquipmentFaults(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-rose-50">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                    <MaterialIcon name="report" className="text-xl" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 uppercase">Неполадки оборудования</h3>
                    <p className="text-xs text-slate-500 font-medium">Найдено проблем: {equipmentFaults.length}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowEquipmentFaults(false)}
                  className="size-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 flex items-center justify-center transition-colors"
                >
                  <MaterialIcon name="close" className="text-lg" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[60vh] space-y-3">
                {equipmentFaults.map(f => (
                  <div key={f.key} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-rose-500"></span>
                      {f.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 ml-3.5">{f.detail}</p>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                <button
                  onClick={() => setShowEquipmentFaults(false)}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-wider hover:bg-black transition-colors"
                >
                  Понятно
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {scoreModal && (
        <ScoreEditModal
          laneId={scoreModal.lane}
          playerIdx={scoreModal.player}
          playerName={scoreModal.name}
          initialRolls={scoreModal.rolls}
          onClose={() => setScoreModal(null)}
          onSaved={() => setScoreModal(null)}
        />
      )}

    
      {adsModalOpen && <AdsPasteModal onClose={() => setAdsModalOpen(false)} />}
</div>
  );
};

// v4: добавь табы в switch:
//   {activeTab === "system" && <SystemPanel />}
//   {activeTab === "tv-messages" && <TVMessages />}



