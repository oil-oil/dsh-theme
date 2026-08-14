export const THEME_STUDIO_NAMESPACE = "dsh-theme";

export const THEME_COLOR_FIELDS = [
  "lightAccent",
  "lightBackground",
  "lightForeground",
  "lightSurface",
  "lightSidebar",
  "darkAccent",
  "darkBackground",
  "darkForeground",
  "darkSurface",
  "darkSidebar",
] as const;

export const UI_FONT_IDS = [
  "system",
  "inter",
  "avenir",
  "rounded",
  "serif",
] as const;

export const CODE_FONT_IDS = [
  "sf-mono",
  "jetbrains",
  "fira-code",
  "menlo",
  "cascadia",
] as const;

export const UI_FONT_SIZES = [12, 13, 14, 15, 16] as const;
export const CODE_FONT_SIZES = [11, 12, 13, 14, 15] as const;

export const THEME_TYPOGRAPHY_FIELDS = [
  "uiFont",
  "codeFont",
  "uiFontSize",
  "codeFontSize",
] as const;

export const THEME_STUDIO_FIELDS = [
  ...THEME_COLOR_FIELDS,
  ...THEME_TYPOGRAPHY_FIELDS,
] as const;

export type ThemeColorField = (typeof THEME_COLOR_FIELDS)[number];
export type ThemeTypographyField = (typeof THEME_TYPOGRAPHY_FIELDS)[number];
export type ThemeStudioField = (typeof THEME_STUDIO_FIELDS)[number];
export type UiFontId = (typeof UI_FONT_IDS)[number];
export type CodeFontId = (typeof CODE_FONT_IDS)[number];
export type UiFontSize = (typeof UI_FONT_SIZES)[number];
export type CodeFontSize = (typeof CODE_FONT_SIZES)[number];

export interface ThemeStudioSettings {
  lightAccent: string;
  lightBackground: string;
  lightForeground: string;
  lightSurface: string;
  lightSidebar: string;
  darkAccent: string;
  darkBackground: string;
  darkForeground: string;
  darkSurface: string;
  darkSidebar: string;
  uiFont: UiFontId;
  codeFont: CodeFontId;
  uiFontSize: UiFontSize;
  codeFontSize: CodeFontSize;
}

export const DEFAULT_THEME_STUDIO_SETTINGS: ThemeStudioSettings = {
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
  codeFontSize: 12,
};

const HEX_COLOR = /^#[\dA-F]{6}$/i;

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_COLOR.test(value);
}

function isOneOf<const Value>(
  value: unknown,
  candidates: readonly Value[],
): value is Value {
  return candidates.includes(value as Value);
}

export function decodeThemeStudioSettings(
  section: unknown,
): ThemeStudioSettings | undefined {
  if (section === null || typeof section !== "object") return undefined;

  const record = section as Record<string, unknown>;
  for (const field of THEME_COLOR_FIELDS) {
    if (!isHexColor(record[field])) return undefined;
  }

  const colors = Object.fromEntries(
    THEME_COLOR_FIELDS.map((field) => [field, record[field]]),
  ) as Pick<ThemeStudioSettings, ThemeColorField>;

  return {
    ...colors,
    uiFont: isOneOf(record.uiFont, UI_FONT_IDS)
      ? record.uiFont
      : DEFAULT_THEME_STUDIO_SETTINGS.uiFont,
    codeFont: isOneOf(record.codeFont, CODE_FONT_IDS)
      ? record.codeFont
      : DEFAULT_THEME_STUDIO_SETTINGS.codeFont,
    uiFontSize: isOneOf(record.uiFontSize, UI_FONT_SIZES)
      ? record.uiFontSize
      : DEFAULT_THEME_STUDIO_SETTINGS.uiFontSize,
    codeFontSize: isOneOf(record.codeFontSize, CODE_FONT_SIZES)
      ? record.codeFontSize
      : DEFAULT_THEME_STUDIO_SETTINGS.codeFontSize,
  };
}
