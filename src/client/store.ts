import { defineStore } from "@deepseek-ai/dsh-client-runtime/client";
import type { ThemePreference } from "@deepseek-ai/dsh-client-ui-theme/client";

import {
  DEFAULT_THEME_STUDIO_SETTINGS,
  type ThemeStudioSettings,
} from "../theme-settings.js";

export type SaveStatus = "idle" | "saving" | "error";
export type SettingsStatus = "loading" | "ready" | "unavailable";

export interface ThemeStudioState {
  activeScheme: "light" | "dark";
  preference: ThemePreference;
  saveStatus: SaveStatus;
  settings: ThemeStudioSettings;
  settingsStatus: SettingsStatus;
  writable: boolean;
}

export function createThemeStudioStore() {
  return defineStore({
    init: (): ThemeStudioState => ({
      activeScheme: "light",
      preference: "system",
      saveStatus: "idle",
      settings: { ...DEFAULT_THEME_STUDIO_SETTINGS },
      settingsStatus: "loading",
      writable: false,
    }),
    actions: {
      syncSettings: (
        draft,
        settings: ThemeStudioSettings,
        status: SettingsStatus,
        writable: boolean,
      ) => {
        draft.settings = { ...settings };
        draft.settingsStatus = status;
        draft.writable = writable;
      },
      syncTheme: (
        draft,
        preference: ThemePreference,
        activeScheme: "light" | "dark",
      ) => {
        draft.preference = preference;
        draft.activeScheme = activeScheme;
      },
      setSaveStatus: (draft, status: SaveStatus) => {
        draft.saveStatus = status;
      },
    },
  });
}
