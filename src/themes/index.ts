import zohan_theme from "./zohan";
import wot_theme from "./wot";
import russia_theme from "./russia";
import royal_gold_theme from "./royal-gold";
import retro_8bit_theme from "./retro-8bit";
import pro_league_theme from "./pro-league";
import prince_of_persia_theme from "./prince-of-persia";
import popit_theme from "./popit";
import paper_theme from "./paper";
import pacman_theme from "./pacman";
import ocean_theme from "./ocean";
import new_year_theme from "./new-year";
import mortal_kombat_theme from "./mortal-kombat";
import minecraft_theme from "./minecraft";
import military_theme from "./military";
import mechanism_theme from "./mechanism";
import matrix_green_theme from "./matrix-green";
import mario_theme from "./mario";
import lego_classic_theme from "./lego-classic";
import leather_theme from "./leather";
import labubu_theme from "./labubu";
import kuban_theme from "./kuban";
import kolobok_theme from "./kolobok";
import kill_bill_theme from "./kill-bill";
import kids_pop_theme from "./kids-pop";
import kids_cartoon_theme from "./kids-cartoon";
import jdm_theme from "./jdm";
import japan_theme from "./japan";
import handoff_theme from "./handoff";
import gta6_theme from "./gta6";
import football_theme from "./football";
import fixies_theme from "./fixies";
import cyber_samurai_theme from "./cyber-samurai";
import cyber_neon_theme from "./cyber-neon";
import cosmic_theme from "./cosmic";
import circuit_theme from "./circuit";
import cartoon_modern_theme from "./cartoon-modern";
import avatar_theme from "./avatar";
import _template_theme from "./_template";
import grazovik_theme from "./grazovik";
import type { ThemePlugin } from "./types";
import { tvSounds } from "../modules/TvPanel/tvSounds";
export type { ThemePlugin } from "./types";

// Автозагрузка всех файлов тем (кроме types, index и _*)
const modules = import.meta.glob(
  ["./*.ts", "./*.tsx", "!./types.ts", "!./index.ts", "!./_*.ts", "!./_*.tsx"],
  { eager: true }
);

const loaded: Record<string, ThemePlugin> = {};
let injectedCss = "";

for (const mod of Object.values(modules) as Array<{ default?: ThemePlugin; theme?: ThemePlugin }>) {
  const plugin = mod?.default || mod?.theme;
  if (!plugin || !plugin.id || !plugin.board) continue;
  loaded[plugin.id] = plugin;
  if (plugin.audio) {
    try { tvSounds.registerTheme(plugin.id, plugin.audio as any); } catch {}
  }
  if (plugin.board.customCss) {
    injectedCss += `\n/* Theme: ${plugin.id} */\n${plugin.board.customCss}\n`;
  }
}

// Инжект CSS плагинов в <head>
if (typeof document !== "undefined" && injectedCss.trim()) {
  const styleId = "bowsys-plugin-themes-css";
  let el = document.getElementById(styleId) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement("style");
    el.id = styleId;
    document.head.appendChild(el);
  }
  el.textContent = injectedCss;
}

export const PLUGIN_THEMES: Record<string, ThemePlugin> = loaded;
export const PLUGIN_THEME_LIST: ThemePlugin[] = Object.values(loaded);

export function getPluginTheme(id?: string): ThemePlugin | undefined {
  if (!id) return undefined;
  return PLUGIN_THEMES[id];
}

export function getPluginThemeIds(): string[] {
  return Object.keys(loaded);
}
