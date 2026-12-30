---
title: Your first theme
description: Bind native title buttons to an HTML page.
slug: /mod/apricity-screens/theme
sidebar_position: 1
---

Extract the [example pack](../index.md) into a new folder under `resourcepacks`. Keep `pack.mcmeta` at its root. Disable the ZIP copy and add these two UTF-8 files to the folder.

## Match the title screen

```json title="assets/example/apricity_screens/rules/title.json"
{
  "target": "minecraft:title",
  "mode": "replace",
  "page": "example:title",
  "full_override": true
}
```

`example:title` resolves to the HTML file below. Both files must come from the same pack.

## Position the buttons

```html title="assets/example/apricity_screens/pages/title.html"
<!DOCTYPE html>
<html><head><meta name="aui-viewport" content="mode=gui">
<style>
body {margin:0; width:100vw; height:100vh; color:#effdf9; background-color:#112830;}
.name {position:absolute;left:6vw;top:26vh;width:46vw;font-size:15px;}
.sub {position:absolute;left:6vw;top:52vh;width:46vw;font-size:8px;color:#81d7bf;}
.item {position:absolute;left:56vw;width:38vw;height:9vh;display:flex;justify-content:center;align-items:center;background-color:#214349;font-size:10px;text-align:center;}
</style></head>
<body>
<div class="name">Apricity Screens</div><div class="sub">HTML / NATIVE ACTIONS</div>
<div class="item" style="top:12vh" data-action="menu.singleplayer"> </div>
<div class="item" style="top:23vh" data-action="menu.multiplayer"> </div>
<div class="item" style="top:34vh" data-action="fml.menu.mods"> </div>
<div class="item" style="top:45vh" data-action="menu.options"> </div>
<div class="item" style="top:56vh" data-action="menu.quit"> </div>
</body></html>
```

Enable the folder pack and return to the title screen. Open **Options** and go back. To move the column left, change `left:56vw` to `left:50vw` and press `F3+T`.

`data-action` positions an existing widget. The title adapter copies its localized label and retains the click handler. **Full title replacement hides unmapped buttons.** Include every entry players need. A key cannot create a missing button.

Prefer translation keys. `#0` means the first widget, `image` an image button and `edit` a text field. Numbered matches take precedence. Use [F8](./debug.md) to distinguish widgets sharing a key. Do not repeat an action key in HTML.

Use inline CSS or a [local stylesheet](./composition.md). Scripts, external stylesheet links, iframes, `@import` and `aui-mouse-events` are rejected. Rules and pages are each limited to 512 KiB. Server packs are skipped. Use trusted local packs only.

[Share a panorama across menus](./panorama.md). Remove the solid body background from `title.html` so the scenery shows through.

Find individual fields in the [data attribute reference](./data-attributes.md).
