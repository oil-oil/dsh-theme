import type { ClientContext } from "@deepseek-ai/dsh-client-runtime/client";
import type { SettingsScope } from "@deepseek-ai/dsh-client-runtime/client";
import type {} from "@deepseek-ai/dsh-client-locale/client";
import type {} from "@deepseek-ai/dsh-client-ui-settings/client";
import type { BoundActions } from "@deepseek-ai/dsh-client-ui-slots";
import type {
  ThemePreference,
  ThemeSnapshot,
} from "@deepseek-ai/dsh-client-ui-theme/client";
import type {} from "@deepseek-ai/dsh-client-ui-theme/client";

import "./studio.css";
import {
  decodeThemeStudioSettings,
  DEFAULT_THEME_STUDIO_SETTINGS,
  THEME_STUDIO_FIELDS,
  THEME_STUDIO_NAMESPACE,
  type ThemeColorField,
  type ThemeStudioField,
  type ThemeStudioSettings,
  type ThemeTypographyField,
} from "../theme-settings.js";
import { en, NS, type ThemeStudioKey, zh } from "./locales.js";
import { getThemePreset, type ThemePresetId } from "./presets.js";
import { createThemeStudioStore } from "./store.js";
import { ThemeStudio, type ThemeStudioInjected } from "./ThemeStudio.js";
import { buildThemeTokenOverrides } from "./theme-tokens.js";

declare module "@deepseek-ai/dsh-client-ui-slots" {
  interface LocaleNamespaceMap {
    "dsh.theme": ThemeStudioKey;
  }
}

const THEME_SOURCE = "dsh-theme";
const SAVE_DELAY = 320;

type ThemeStudioActions = BoundActions<
  ReturnType<typeof createThemeStudioStore>
>;

export const inject = [
  "slots",
  "locale",
  "connection",
  "remote",
  "settingsScope",
  "theme",
];

export function apply(ctx: ClientContext): void {
  const scope: SettingsScope<ThemeStudioSettings> = ctx.settingsScope.bind({
    namespace: THEME_STUDIO_NAMESPACE,
    decode: decodeThemeStudioSettings,
  });
  const store = createThemeStudioStore();
  const pendingWrites = new Map<
    ThemeStudioField,
    ThemeStudioSettings[ThemeStudioField]
  >();
  let actions: ThemeStudioActions | undefined;
  let currentSettings = { ...DEFAULT_THEME_STUDIO_SETTINGS };
  let releaseOverride: () => void = () => {};
  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  let saveVersion = 0;
  let writesInFlight = 0;

  const syncStore = () => {
    const snapshot = scope.getSnapshot();
    actions?.syncSettings(currentSettings, snapshot.status, snapshot.writable);
  };

  const applyPreview = () => {
    const nextRelease = ctx.theme.overrideTokens(
      THEME_SOURCE,
      buildThemeTokenOverrides(currentSettings),
    );
    releaseOverride();
    releaseOverride = nextRelease;
  };

  const adoptScope = () => {
    const snapshot = scope.getSnapshot();
    if (
      snapshot.value !== undefined &&
      pendingWrites.size === 0 &&
      writesInFlight === 0
    ) {
      currentSettings = { ...snapshot.value };
      applyPreview();
    }
    syncStore();
  };

  const flushWrites = async () => {
    saveTimer = undefined;
    const writes = [...pendingWrites];
    if (writes.length === 0) return;

    pendingWrites.clear();
    const version = saveVersion;
    writesInFlight += 1;
    actions?.setSaveStatus("saving");

    try {
      await Promise.all(
        writes.map(([field, value]) => scope.set(field, value)),
      );
      if (
        version === saveVersion &&
        pendingWrites.size === 0 &&
        writesInFlight === 1
      ) {
        actions?.setSaveStatus("idle");
      }
    } catch {
      actions?.setSaveStatus("error");
      const accepted = scope.getSnapshot().value;
      if (accepted !== undefined && pendingWrites.size === 0) {
        currentSettings = { ...accepted };
        applyPreview();
      }
    } finally {
      writesInFlight -= 1;
      if (pendingWrites.size > 0 && saveTimer === undefined) {
        saveTimer = setTimeout(() => void flushWrites(), SAVE_DELAY);
      }
    }
  };

  const scheduleSave = <Field extends ThemeStudioField>(
    field: Field,
    value: ThemeStudioSettings[Field],
  ) => {
    if (!scope.getSnapshot().writable) return;
    pendingWrites.set(field, value);
    saveVersion += 1;
    actions?.setSaveStatus("saving");
    if (saveTimer !== undefined) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => void flushWrites(), SAVE_DELAY);
  };

  const setSetting = <Field extends ThemeStudioField>(
    field: Field,
    value: ThemeStudioSettings[Field],
  ) => {
    currentSettings = { ...currentSettings, [field]: value };
    syncStore();
    applyPreview();
    scheduleSave(field, value);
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
    actions?.syncSettings(
      currentSettings,
      scope.getSnapshot().status,
      scope.getSnapshot().writable,
    );
    applyPreview();
    for (const field of THEME_STUDIO_FIELDS) {
      scheduleSave(field, currentSettings[field]);
    }
  };

  const applyPreset = (id: ThemePresetId) => {
    applySettings({ ...currentSettings, ...getThemePreset(id).palette });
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
  ctx.effect(
    () => scope.subscribe(adoptScope),
    "dsh-theme: settings subscription",
  );
  ctx.effect(() => {
    applyPreview();
    return () => {
      if (saveTimer !== undefined) clearTimeout(saveTimer);
      releaseOverride();
    };
  }, "dsh-theme: live theme override");

  adoptScope();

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
