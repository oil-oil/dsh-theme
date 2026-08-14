import { describe, expect, it } from "vitest";

import { DEFAULT_THEME_STUDIO_SETTINGS } from "../theme-settings.js";
import { THEME_PRESETS, getThemePreset, themePresetIdOf } from "./presets.js";

function luminance(hex: string): number {
  const channels = hex
    .slice(1)
    .match(/.{2}/g)!
    .map((channel) => Number.parseInt(channel, 16) / 255)
    .map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function contrast(first: string, second: string): number {
  const [lighter, darker] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (lighter! + 0.05) / (darker! + 0.05);
}

describe("theme presets", () => {
  it("recognizes a preset from its actual palette values", () => {
    const proof = getThemePreset("proof");
    expect(
      themePresetIdOf({ ...DEFAULT_THEME_STUDIO_SETTINGS, ...proof.palette }),
    ).toBe("proof");
  });

  it("treats an edited preset as a custom palette", () => {
    const proof = getThemePreset("proof");
    expect(
      themePresetIdOf({
        ...DEFAULT_THEME_STUDIO_SETTINGS,
        ...proof.palette,
        lightAccent: "#775533",
      }),
    ).toBeUndefined();
  });

  it("keeps text and primary accents readable in both color schemes", () => {
    for (const { id, palette } of THEME_PRESETS) {
      for (const mode of ["light", "dark"] as const) {
        const prefix = mode === "light" ? "light" : "dark";
        const background = palette[`${prefix}Background`];
        const foreground = palette[`${prefix}Foreground`];
        const surface = palette[`${prefix}Surface`];
        const inlineCode = palette[`${prefix}InlineCode`];
        const accent = palette[`${prefix}Accent`];

        expect(
          contrast(foreground, background),
          `${id} ${mode} text`,
        ).toBeGreaterThanOrEqual(7);
        expect(
          contrast(foreground, surface),
          `${id} ${mode} surface text`,
        ).toBeGreaterThanOrEqual(7);
        expect(
          contrast(foreground, inlineCode),
          `${id} ${mode} inline code text`,
        ).toBeGreaterThanOrEqual(7);
        expect(
          contrast(accent, background),
          `${id} ${mode} accent`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("keeps sidebars on the clean base background", () => {
    for (const { id, palette } of THEME_PRESETS) {
      expect(palette.lightSidebar, `${id} light sidebar`).toBe(
        palette.lightBackground,
      );
      expect(palette.darkSidebar, `${id} dark sidebar`).toBe(
        palette.darkBackground,
      );
    }
  });
});
