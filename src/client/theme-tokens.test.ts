import { describe, expect, it } from "vitest";

import { DEFAULT_THEME_STUDIO_SETTINGS } from "../theme-settings.js";
import { getThemePreset } from "./presets.js";
import { buildThemeTokenOverrides } from "./theme-tokens.js";

function settingsFor(id: Parameters<typeof getThemePreset>[0]) {
  return { ...DEFAULT_THEME_STUDIO_SETTINGS, ...getThemePreset(id).palette };
}

describe("theme token overrides", () => {
  it("maps conversation tabs to the configured accent and text colors", () => {
    const settings = settingsFor("proof");
    const tokens = buildThemeTokenOverrides(settings);

    expect(tokens["--dsw-alias-state-business-primary"]).toEqual({
      light: settings.lightAccent,
      dark: settings.darkAccent,
    });
    expect(tokens["--dsw-alias-label-tertiary"]).toEqual({
      light: `color-mix(in oklch, ${settings.lightForeground} 50%, ${settings.lightBackground})`,
      dark: `color-mix(in oklch, ${settings.darkForeground} 50%, ${settings.darkBackground})`,
    });
  });

  it("derives interaction and sidebar states from the same palette", () => {
    const settings = settingsFor("github");
    const tokens = buildThemeTokenOverrides(settings);

    expect(tokens["--dsw-alias-interactive-bg-hover"]).toEqual({
      light: `color-mix(in oklch, ${settings.lightForeground} 6%, ${settings.lightBackground})`,
      dark: `color-mix(in oklch, ${settings.darkForeground} 6%, ${settings.darkBackground})`,
    });
    expect(tokens["--dsw-specific-sidebar-nav-item-active-accent"]).toEqual({
      light: `color-mix(in oklch, ${settings.lightAccent} 12%, ${settings.lightSidebar})`,
      dark: `color-mix(in oklch, ${settings.darkAccent} 12%, ${settings.darkSidebar})`,
    });
  });

  it("themes the running status, composer action, and sent message bubble", () => {
    const settings = settingsFor("proof");
    const tokens = buildThemeTokenOverrides(settings);

    expect(tokens["--dsw-static-deepseek-500"]).toEqual({
      light: settings.lightAccent,
      dark: settings.darkAccent,
    });
    expect(tokens["--dsw-alias-button-info-fill"]).toEqual({
      light: settings.lightAccent,
      dark: settings.darkAccent,
    });
    expect(tokens["--dsw-specific-bubble"]).toEqual({
      light: `color-mix(in oklch, ${settings.lightAccent} 10%, ${settings.lightBackground})`,
      dark: `color-mix(in oklch, ${settings.darkAccent} 10%, ${settings.darkBackground})`,
    });
  });

  it("maps inline markdown code to its configured theme color", () => {
    const settings = settingsFor("proof");
    const tokens = buildThemeTokenOverrides(settings);

    expect(tokens["--dsw-alias-markdown-inline-code"]).toEqual({
      light: settings.lightInlineCode,
      dark: settings.darkInlineCode,
    });
  });

  it("maps interface and code font families through Harness theme tokens", () => {
    const settings = {
      ...DEFAULT_THEME_STUDIO_SETTINGS,
      uiFont: "serif" as const,
      codeFont: "jetbrains" as const,
    };
    const tokens = buildThemeTokenOverrides(settings);

    expect(tokens["--dsw-font-family"]).toEqual({
      light: expect.stringContaining("Songti SC"),
      dark: expect.stringContaining("Songti SC"),
    });
    expect(tokens["--ds-font-family-code"]).toEqual({
      light: expect.stringContaining("JetBrains Mono"),
      dark: expect.stringContaining("JetBrains Mono"),
    });
    expect(tokens["--dsw-font-mono"]).toEqual(tokens["--ds-font-family-code"]);
  });

  it("scales semantic interface and code type tokens from stable defaults", () => {
    const tokens = buildThemeTokenOverrides({
      ...DEFAULT_THEME_STUDIO_SETTINGS,
      uiFontSize: 16,
      codeFontSize: 14,
    });

    expect(tokens["--dsw-font-s-14"]).toEqual({
      light: "16px/24px var(--dsw-font-family)",
      dark: "16px/24px var(--dsw-font-family)",
    });
    expect(tokens["--dsw-font-markdown-code-block-small"]).toEqual({
      light: "14px/20px var(--ds-font-family-code)",
      dark: "14px/20px var(--ds-font-family-code)",
    });
  });
});
