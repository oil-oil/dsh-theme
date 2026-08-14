<p align="center">
  <img src="./assets/readme/hero.svg" alt="dsh-theme: live palettes and typography for DeepSeek Harness" width="100%">
</p>

<p align="center">
  English | <a href="./README.zh.md">中文</a>
</p>

<p align="center">
  <a href="https://github.com/oil-oil/dsh-theme/actions"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/oil-oil/dsh-theme/ci.yml?style=flat-square&amp;label=CI"></a>
  <a href="./LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-3167E3?style=flat-square"></a>
  <img alt="DeepSeek Harness" src="https://img.shields.io/badge/DeepSeek%20Harness-0.1.0--rc.6-3167E3?style=flat-square">
</p>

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
