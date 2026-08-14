import { settingsNamespace } from "@deepseek-ai/dsh-settings";
import z from "@deepseek-ai/schemastery";
//#region src/theme-settings.ts
const THEME_STUDIO_NAMESPACE = "dsh-theme";
const THEME_COLOR_FIELDS = [
	"lightAccent",
	"lightBackground",
	"lightForeground",
	"lightSurface",
	"lightSidebar",
	"darkAccent",
	"darkBackground",
	"darkForeground",
	"darkSurface",
	"darkSidebar"
];
const UI_FONT_IDS = [
	"system",
	"inter",
	"avenir",
	"rounded",
	"serif"
];
const CODE_FONT_IDS = [
	"sf-mono",
	"jetbrains",
	"fira-code",
	"menlo",
	"cascadia"
];
const UI_FONT_SIZES = [
	12,
	13,
	14,
	15,
	16
];
const CODE_FONT_SIZES = [
	11,
	12,
	13,
	14,
	15
];
const THEME_TYPOGRAPHY_FIELDS = [
	"uiFont",
	"codeFont",
	"uiFontSize",
	"codeFontSize"
];
[...THEME_COLOR_FIELDS, ...THEME_TYPOGRAPHY_FIELDS];
const DEFAULT_THEME_STUDIO_SETTINGS = {
	lightAccent: "#0169CC",
	lightBackground: "#FFFFFF",
	lightForeground: "#0D0D0D",
	lightSurface: "#F7F7F7",
	lightSidebar: "#FCFCFC",
	darkAccent: "#5AA7F2",
	darkBackground: "#111111",
	darkForeground: "#F4F4F4",
	darkSurface: "#1A1A1A",
	darkSidebar: "#0D0D0D",
	uiFont: "system",
	codeFont: "sf-mono",
	uiFontSize: 14,
	codeFontSize: 12
};
//#endregion
//#region src/index.ts
const color = (fallback) => z.string().pattern(/^#[\dA-F]{6}$/i).default(fallback);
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
	uiFont: z.union([...UI_FONT_IDS]).default(DEFAULT_THEME_STUDIO_SETTINGS.uiFont),
	codeFont: z.union([...CODE_FONT_IDS]).default(DEFAULT_THEME_STUDIO_SETTINGS.codeFont),
	uiFontSize: z.union([...UI_FONT_SIZES]).default(DEFAULT_THEME_STUDIO_SETTINGS.uiFontSize),
	codeFontSize: z.union([...CODE_FONT_SIZES]).default(DEFAULT_THEME_STUDIO_SETTINGS.codeFontSize)
});
const name = "dsh-theme";
function apply(ctx) {
	ctx.inject(["settings"], (settingsCtx) => {
		settingsCtx.settings.register(settingsNamespace(THEME_STUDIO_NAMESPACE), ThemeStudioSettingsSchema, { applies: "live" });
	});
}
//#endregion
export { apply, name };
