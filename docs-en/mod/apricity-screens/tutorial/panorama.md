---
title: Shared panoramas and transitions
slug: /mod/apricity-screens/panorama
sidebar_position: 2
---

import useBaseUrl from '@docusaurus/useBaseUrl';

<a href={useBaseUrl('/resources/apricity-screens/panorama-26.1.2.zip')} download data-no-link-preview>Download the example pack</a>

Enable the pack and open Options from the title screen. Both pages share a two-tone horizon. For vanilla menus with only the sky changed, keep `pack.mcmeta` and the two files below.

```json title="assets/example/apricity_screens/rules/panorama.json"
{
  "target": "*",
  "mode": "panorama",
  "page": "example:sky",
  "priority": -100
}
```

```html title="assets/example/apricity_screens/pages/sky.html"
<!DOCTYPE html>
<html><head><meta name="aui-viewport" content="mode=gui">
<style>
body { margin:0; width:100vw; height:100vh; background-color:#126060; }
.horizon { position:absolute; top:65vh; width:100vw; height:35vh; background-color:#072442; }
</style></head><body><div class="horizon"></div></body></html>
```

This opaque page replaces the cubemap and gradient when a screen calls `Screen.extractPanorama`. Native blur, logos and controls remain. The sky ignores widget bindings. Narrow the target with `minecraft:title` or an exact class name.

## Separate foregrounds

Remove the body background from [title.html](./theme.md). The default foreground priority of 0 beats the sky at −100.

```json title="assets/example/apricity_screens/rules/title.json"
{
  "target": "minecraft:title",
  "mode": "replace",
  "full_override": true,
  "shared_panorama": true,
  "page": "example:title"
}
```

```json title="assets/example/apricity_screens/rules/options.json"
{
  "target": "net.minecraft.client.gui.screens.options.OptionsScreen",
  "mode": "replace",
  "adapter": "generic",
  "full_override": true,
  "shared_panorama": true,
  "page": "example:settings"
}
```

```html title="assets/example/apricity_screens/pages/settings.html"
<!DOCTYPE html>
<html><head><meta name="aui-viewport" content="mode=gui">
<style>body {margin:0;width:100vw;height:100vh;}
.done {position:absolute;left:30vw;top:88vh;width:40vw;height:20px;}</style>
</head><body><div class="done" data-action="gui.done"></div></body></html>
```

The generic adapter moves only Done here. When `replace` wins, `shared_panorama` adds the highest-ranked matching sky without blur between layers. A missing sky restores the native screen. Switching directly between pages sharing the same sky rule preserves its animation. Resizing, reloading or leaving the group can reset it.

## Reveal buttons after loading

Set `fadeStartupOverlay = true` in `config/apricity_screens-client.toml` to fade out the ApricityUI startup texture. This defaults to off and works independently of `overlay` rules. Adapt the existing title page with these styles and attributes.

```html
<style>
.item { opacity:0; transition:opacity 400ms; }
body[data-screen-ready="true"] .item { opacity:1; }
.item[data-native-state="selected"] { color:#a7f3d0; }
.item[data-native-state="disabled"] { color:#849291; }
</style>
<body data-screen-ready="false">
  <div class="item" data-action="menu.options" data-native-state="normal"> </div>
  <!-- Keep the other title actions here. -->
</body>
```

The body switches to `true` once the overlay closes. Optionally add `data-loading-background="example:textures/gui/cover.png"` to the body and supply the texture. It fills the window until both pages have ready images for two consecutive frames. Only the image wait times out after three seconds. On title actions, `data-native-state` lets CSS control colors for `normal`, `selected` (hover or focus) and `disabled`.

## Language and palette {#styles}

Add these fields to a rule. `{{language}}` uses the current language mapping, then `default`, then the game language code. Use `[a-z0-9_-]+` for variant names.

```json
{
  "language_variants": {"zh_cn": "han", "default": "latin"},
  "palette": "example:dusk"
}
```

Register the palette in a client mod.

```java
ScreenStyles.register(Identifier.parse("example:dusk"),
    () -> new ScreenStyles.Palette("dusk", Identifier.parse("example:styles/dusk.css")));
```

Place `/* @palette */` after your inline defaults. The first 64 KiB of the highest-priority readable local `assets/example/styles/dusk.css` supplies color variables like `--accent: #89DCCB;` to `body`. `{{variant}}` becomes `dusk`, or `default` without a provider.
