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
