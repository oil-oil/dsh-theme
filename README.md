English | [中文](README.zh.md)

<div align="center">
  <img src="assets/readme/deepseek-harness.svg" width="64" alt="DeepSeek Harness logo">
  <h1>dsh-theme</h1>
  <p>Live theme editing for DeepSeek Harness.</p>
</div>

`dsh-theme` is a standalone community plugin for customizing the DeepSeek Harness Web UI. Changes are applied immediately and saved to the active Harness profile.

## Features

- Light, dark, and system appearance modes.
- Nine curated palettes: Clear Blue, Paper Green, Forest Green, Cool White, Warm Sand, Cool Violet, Soft Gray, High Contrast, and Rose Mist.
- Live accent, background, foreground, surface, and sidebar color controls.
- Separate UI and code font families.
- Separate UI and code font sizes.
- Theme settings stored through the official Harness Settings API.

## Install

```sh
npx @deepseek-ai/dsh plugin --profile web add github:oil-oil/dsh-theme
```

Restart the `web` profile, then open **Settings → Appearance**.

## Development

```sh
pnpm install
pnpm test
pnpm typecheck
pnpm build
```

For local development:

```sh
npx @deepseek-ai/dsh plugin --profile web add ./dsh-theme
```

## Scope

The plugin uses the official Harness Theme, Settings, and Slot APIs. Font families and semantic font sizes can therefore be changed without replacing Harness components.

Harness does not currently expose a global radius token. `dsh-theme` intentionally avoids fragile global CSS overrides, so component radius customization is not included.

## License

[MIT](LICENSE)

---

This is an independent community project and is not affiliated with or endorsed by DeepSeek. The DeepSeek Harness logo is sourced from the [official DeepSeek Harness repository](https://github.com/deepseek-ai/deepseek-harness) and is used only to identify the compatible platform.
