/**
 * ═══ АВТОРЕГИСТРАЦИЯ ВСЕХ ТЕМ ИЗ src/themes/*.ts + ПОЛЬЗОВАТЕЛЬСКИХ ТЕМ ИЗ АДМИНКИ ═══
 * Любой новый файл src/themes/<id>.ts подхватывается автоматически при сборке.
 */
import type { ThemePlugin } from "./types";
export * from "./types";

const modules = import.meta.glob("./*.ts", { eager: true }) as Record<string, { default?: ThemePlugin }>;

export const PLUGIN_THEMES: Record<string, ThemePlugin> = {};

for (const [path, mod] of Object.entries(modules)) {
  if (path.endsWith("/index.ts") || path.endsWith("/types.ts") || path.endsWith("/_template.ts")) continue;
  const pl = mod?.default;
  if (pl && typeof pl === "object" && typeof pl.id === "string" && pl.id.trim()) {
    PLUGIN_THEMES[pl.id] = pl;
  }
}

export const PLUGIN_THEME_LIST: ThemePlugin[] = Object.values(PLUGIN_THEMES);

export function registerCustomThemes(list: ThemePlugin[]): void {
  if (!Array.isArray(list)) return;
  for (const pl of list) {
    if (pl && typeof pl === "object" && typeof pl.id === "string" && pl.id.trim()) {
      PLUGIN_THEMES[pl.id] = pl;
      if (!PLUGIN_THEME_LIST.some((x) => x.id === pl.id)) {
        PLUGIN_THEME_LIST.push(pl);
      }
    }
  }
}

export function getPluginTheme(id: string | undefined): ThemePlugin | undefined {
  if (!id) return undefined;
  return PLUGIN_THEMES[id];
}

export const ALL_PLUGIN_THEME_IDS = (): string[] => Object.keys(PLUGIN_THEMES);
