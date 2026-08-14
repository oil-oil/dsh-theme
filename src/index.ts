import type { Context } from "@deepseek-ai/cordis";
import { settingsNamespace } from "@deepseek-ai/dsh-settings";
import z from "@deepseek-ai/schemastery";

import {
  CODE_FONT_IDS,
  CODE_FONT_SIZES,
  DEFAULT_THEME_STUDIO_SETTINGS,
  THEME_STUDIO_NAMESPACE,
  UI_FONT_IDS,
  UI_FONT_SIZES,
} from "./theme-settings.js";

const color = (fallback: string) =>
  z
    .string()
    .pattern(/^#[\dA-F]{6}$/i)
    .default(fallback);

const ThemeStudioSettingsSchema = z.object({
  lightAccent: color(DEFAULT_THEME_STUDIO_SETTINGS.lightAccent),
  lightBackground: color(DEFAULT_THEME_STUDIO_SETTINGS.lightBackground),
  lightForeground: color(DEFAULT_THEME_STUDIO_SETTINGS.lightForeground),
  lightSurface: color(DEFAULT_THEME_STUDIO_SETTINGS.lightSurface),
  lightSidebar: color(DEFAULT_THEME_STUDIO_SETTINGS.lightSidebar),
  darkAccent: color(DEFAULT_THEME_STUDIO_SETTINGS.darkAccent),
  darkBackground: color(DEFAULT_THEME_STUDIO_SETTINGS.darkBackground),
  darkForeground: color(DEFAULT_THEME_STUDIO_SETTINGS.darkForeground),
  darkSurface: color(DEFAULT_THEME_STUDIO_SETTINGS.darkSurface),
  darkSidebar: color(DEFAULT_THEME_STUDIO_SETTINGS.darkSidebar),
  uiFont: z
    .union([...UI_FONT_IDS])
    .default(DEFAULT_THEME_STUDIO_SETTINGS.uiFont),
  codeFont: z
    .union([...CODE_FONT_IDS])
    .default(DEFAULT_THEME_STUDIO_SETTINGS.codeFont),
  uiFontSize: z
    .union([...UI_FONT_SIZES])
    .default(DEFAULT_THEME_STUDIO_SETTINGS.uiFontSize),
  codeFontSize: z
    .union([...CODE_FONT_SIZES])
    .default(DEFAULT_THEME_STUDIO_SETTINGS.codeFontSize),
});

export const name = "dsh-theme";

export function apply(ctx: Context): void {
  ctx.inject(["settings"], (settingsCtx) => {
    settingsCtx.settings.register(
      settingsNamespace(THEME_STUDIO_NAMESPACE),
      ThemeStudioSettingsSchema,
      { applies: "live" },
    );
  });
}
