import type { Context as ClientContext } from "@deepseek-ai/cordis";
import type {} from "@deepseek-ai/dsh-client-locale/client";
import type {} from "@deepseek-ai/dsh-client-ui-renderer/client";
import type {} from "@deepseek-ai/dsh-client-ui-settings/client";
import type { BoundActions } from "@deepseek-ai/dsh-client-ui-slots";
import type {
  ThemePreference,
  ThemeSnapshot,
} from "@deepseek-ai/dsh-client-ui-theme/client";
import type {} from "@deepseek-ai/dsh-client-ui-theme/client";

import "./studio.css";
import {
  DEFAULT_THEME_STUDIO_SETTINGS,
  type ThemeColorField,
  type ThemeStudioField,
  type ThemeStudioSettings,
  type ThemeTypographyField,
} from "../theme-settings.js";
import { en, NS, type ThemeStudioKey, zh } from "./locales.js";
import {
  browserThemeStudioStorage,
  loadThemeStudioSettings,
  saveThemeStudioSettings,
} from "./persistence.js";
import { themePresetSettings, type ThemePresetId } from "./presets.js";
import { createThemeStudioStore } from "./store.js";
import { ThemeStudio, type ThemeStudioInjected } from "./ThemeStudio.js";
import { buildThemeTokenOverrides } from "./theme-tokens.js";

declare module "@deepseek-ai/dsh-client-ui-slots" {
  interface LocaleNamespaceMap {
    "dsh.theme": ThemeStudioKey;
  }
}

const THEME_SOURCE = "dsh-theme";

type ThemeStudioActions = BoundActions<
  ReturnType<typeof createThemeStudioStore>
>;

export const inject = [
  "slots",
  "locale",
  "theme",
];

export function apply(ctx: ClientContext): void {
  const storage = browserThemeStudioStorage();
  let currentSettings = loadThemeStudioSettings(storage);
  const store = createThemeStudioStore(currentSettings);
  let actions: ThemeStudioActions | undefined;
  let releaseOverride: () => void = () => {};

  const syncStore = () => {
    actions?.syncSettings(currentSettings);
  };

  const applyPreview = () => {
    const nextRelease = ctx.theme.overrideTokens(
      THEME_SOURCE,
      buildThemeTokenOverrides(currentSettings),
    );
    releaseOverride();
    releaseOverride = nextRelease;
  };

  const persist = () => {
    actions?.setSaveStatus("saving");
    actions?.setSaveStatus(
      saveThemeStudioSettings(storage, currentSettings) ? "idle" : "error",
    );
  };

  const setSetting = <Field extends ThemeStudioField>(
    field: Field,
    value: ThemeStudioSettings[Field],
  ) => {
    currentSettings = { ...currentSettings, [field]: value };
    syncStore();
    applyPreview();
    persist();
  };

  const setColor = (field: ThemeColorField, value: string) => {
    setSetting(field, value);
  };

  const setTypography = <Field extends ThemeTypographyField>(
    field: Field,
    value: ThemeStudioSettings[Field],
  ) => {
    setSetting(field, value);
  };

  const applySettings = (settings: ThemeStudioSettings) => {
    currentSettings = { ...settings };
    syncStore();
    applyPreview();
    persist();
  };

  const applyPreset = (id: ThemePresetId) => {
    applySettings(themePresetSettings(id));
  };

  const resetTheme = () => {
    applySettings(DEFAULT_THEME_STUDIO_SETTINGS);
  };

  const syncTheme = (snapshot: ThemeSnapshot) => {
    actions?.syncTheme(snapshot.preference, snapshot.active.colorScheme);
  };

  ctx.effect(
    () => ctx.locale.register(NS, { zh, en }),
    "dsh-theme: dictionaries",
  );

  ctx.on("theme/change", syncTheme);
  ctx.effect(() => {
    applyPreview();
    return () => {
      releaseOverride();
    };
  }, "dsh-theme: live theme override");

  const injectProps = (bound: ThemeStudioActions): ThemeStudioInjected => {
    actions = bound;
    syncStore();
    const snapshot = ctx.theme.getTheme();
    syncTheme(snapshot);

    return {
      applyPreset,
      resetTheme,
      setColor,
      setTypography,
      setTheme: (preference: ThemePreference) => ctx.theme.setTheme(preference),
    };
  };

  ctx.slots.inject("settings.section", () =>
    ctx.slots.register(
      {
        name: "settings.section",
        id: "dsh-theme",
        order: 5,
        label: () => ctx.locale.bind(NS)("nav"),
        store,
        locale: NS,
        inject: injectProps,
      },
      ThemeStudio,
    ),
  );
}
