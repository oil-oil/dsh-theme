import type {
  ThemeColorField,
  ThemeStudioSettings,
} from "../theme-settings.js";

export const THEME_PRESET_IDS = [
  "codex",
  "proof",
  "everforest",
  "github",
  "gruvbox",
  "linear",
  "notion",
  "raycast",
  "rosePine",
] as const;

export type ThemePresetId = (typeof THEME_PRESET_IDS)[number];
export type ThemePaletteSettings = Pick<ThemeStudioSettings, ThemeColorField>;

export interface ThemePreset {
  id: ThemePresetId;
  palette: ThemePaletteSettings;
}

export const THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: "codex",
    palette: {
      lightAccent: "#0169CC",
      lightBackground: "#FFFFFF",
      lightForeground: "#0D0D0D",
      lightSurface: "#F7F7F7",
      lightInlineCode: "#F0F0F0",
      lightSidebar: "#FFFFFF",
      darkAccent: "#5AA7F2",
      darkBackground: "#111111",
      darkForeground: "#F4F4F4",
      darkSurface: "#1A1A1A",
      darkInlineCode: "#282828",
      darkSidebar: "#111111",
    },
  },
  {
    id: "proof",
    palette: {
      lightAccent: "#3D755D",
      lightBackground: "#FAF9F6",
      lightForeground: "#292D29",
      lightSurface: "#FFFFFF",
      lightInlineCode: "#EDEDEA",
      lightSidebar: "#FAF9F6",
      darkAccent: "#83B69D",
      darkBackground: "#171A17",
      darkForeground: "#E8EBE6",
      darkSurface: "#222622",
      darkInlineCode: "#2C2F2C",
      darkSidebar: "#171A17",
    },
  },
  {
    id: "everforest",
    palette: {
      lightAccent: "#4E713F",
      lightBackground: "#F8FAF6",
      lightForeground: "#303A32",
      lightSurface: "#FFFFFF",
      lightInlineCode: "#ECEEEA",
      lightSidebar: "#F8FAF6",
      darkAccent: "#A7C080",
      darkBackground: "#181C1A",
      darkForeground: "#E1E5DC",
      darkSurface: "#222724",
      darkInlineCode: "#2C302D",
      darkSidebar: "#181C1A",
    },
  },
  {
    id: "github",
    palette: {
      lightAccent: "#0969DA",
      lightBackground: "#FFFFFF",
      lightForeground: "#1F2328",
      lightSurface: "#F6F8FA",
      lightInlineCode: "#F2F2F2",
      lightSidebar: "#FFFFFF",
      darkAccent: "#58A6FF",
      darkBackground: "#0D1117",
      darkForeground: "#E6EDF3",
      darkSurface: "#161B22",
      darkInlineCode: "#23272D",
      darkSidebar: "#0D1117",
    },
  },
  {
    id: "gruvbox",
    palette: {
      lightAccent: "#8F4F18",
      lightBackground: "#FAF8F1",
      lightForeground: "#352F2B",
      lightSurface: "#FFFFFF",
      lightInlineCode: "#EEECE5",
      lightSidebar: "#FAF8F1",
      darkAccent: "#D7995B",
      darkBackground: "#1F1F1D",
      darkForeground: "#F2E6C9",
      darkSurface: "#2A2926",
      darkInlineCode: "#34332E",
      darkSidebar: "#1F1F1D",
    },
  },
  {
    id: "linear",
    palette: {
      lightAccent: "#5864C7",
      lightBackground: "#FFFFFF",
      lightForeground: "#252A35",
      lightSurface: "#F6F7FA",
      lightInlineCode: "#F2F2F3",
      lightSidebar: "#FFFFFF",
      darkAccent: "#8C97FF",
      darkBackground: "#15161B",
      darkForeground: "#E6E9EF",
      darkSurface: "#202127",
      darkInlineCode: "#2A2B30",
      darkSidebar: "#15161B",
    },
  },
  {
    id: "notion",
    palette: {
      lightAccent: "#1969AA",
      lightBackground: "#FFFFFF",
      lightForeground: "#37352F",
      lightSurface: "#F7F7F5",
      lightInlineCode: "#F3F3F3",
      lightSidebar: "#FFFFFF",
      darkAccent: "#5A9DDE",
      darkBackground: "#191919",
      darkForeground: "#E5E5E4",
      darkSurface: "#242424",
      darkInlineCode: "#2D2D2D",
      darkSidebar: "#191919",
    },
  },
  {
    id: "raycast",
    palette: {
      lightAccent: "#0A6BC0",
      lightBackground: "#FFFFFF",
      lightForeground: "#181818",
      lightSurface: "#F7F7F7",
      lightInlineCode: "#F1F1F1",
      lightSidebar: "#FFFFFF",
      darkAccent: "#4FA3F8",
      darkBackground: "#141414",
      darkForeground: "#F2F2F2",
      darkSurface: "#1F1F1F",
      darkInlineCode: "#2A2A2A",
      darkSidebar: "#141414",
    },
  },
  {
    id: "rosePine",
    palette: {
      lightAccent: "#A14F5D",
      lightBackground: "#FAF8F7",
      lightForeground: "#433E5D",
      lightSurface: "#FFFFFF",
      lightInlineCode: "#EFEDEE",
      lightSidebar: "#FAF8F7",
      darkAccent: "#EA9A97",
      darkBackground: "#201E2C",
      darkForeground: "#E0DEF4",
      darkSurface: "#2A2738",
      darkInlineCode: "#333140",
      darkSidebar: "#201E2C",
    },
  },
];

export function getThemePreset(id: ThemePresetId): ThemePreset {
  const preset = THEME_PRESETS.find((candidate) => candidate.id === id);
  if (preset === undefined) throw new Error(`Unknown theme preset: ${id}`);
  return preset;
}

export function themePresetIdOf(
  settings: ThemeStudioSettings,
): ThemePresetId | undefined {
  return THEME_PRESETS.find((preset) =>
    Object.entries(preset.palette).every(
      ([field, value]) =>
        settings[field as ThemeColorField].toUpperCase() === value,
    ),
  )?.id;
}
