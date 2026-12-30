---
title: Create a screen
description: Open an HTML page from a button or function key and update an older theme.
slug: /mod/apricity-screens/screens
sidebar_position: 2
---

import useBaseUrl from '@docusaurus/useBaseUrl';

In Apricity Screens 1.0-beta.4 for Minecraft 26.1.2, a client pack can open a new screen without a Java class. Keep the ZIP’s `pack.mcmeta` and `assets` at its root.

## Explore Fieldnotes

<a href={useBaseUrl('/resources/apricity-screens/Fieldnotes-1.0-beta.4.zip')} download data-no-link-preview>Download the Fieldnotes sample pack</a>

Enable it above other title themes. Choose **Journal** or press `F6`. Follow **Trail guide → About → Contributors**, hover a portrait to pause the roll, then choose **Solid** for a plain backdrop. Escape retraces your steps. Use **Specimens** inside a world to request a model. Music starts only when you choose Play. The pack includes original illustrations, fictional names and reserved example addresses.

## Add a page

Extract the ZIP into its own resource pack folder. Disable the ZIP copy. Create these files under `assets/example/apricity_screens/`.

```json title="screens/notice.json"
{
  "title": "screen.example.notice",
  "page": "example:notice",
  "background": "vanilla",
  "hotkey": 296,
  "parameters": {"edition": "Spring"}
}
```

```html title="pages/notice.html"
<!DOCTYPE html>
<html><head><meta name="aui-viewport" content="mode=gui">
<style>
body { margin:0; width:100vw; height:100vh; background-color:#14282e; color:#fff; }
.line { position:absolute; left:25vw; width:50vw; height:22px; text-align:center; }
.return { cursor:pointer; user-select:none; background-color:#315857; }
</style></head><body>
<div class="line" style="top:30vh">{{edition}} survey</div>
<div class="line return" style="top:55vh" data-click="back()">Back</div>
</body></html>
```

```json title="assets/example/lang/en_us.json"
{"screen.example.notice":"Survey notes"}
```

Enable the unpacked folder. Press `F3+T` and then `F7` on the title screen. To add an entry to a [title theme](../tutorial/theme.md), place this in free space inside its body.

```html
<div style="position:absolute;left:4vw;top:80vh;width:80px;height:20px;cursor:pointer"
     data-click="open_screen(example:notice)">Survey</div>
```

## Definition fields

The path `screens/notice.json` supplies the screen ID `example:notice`. A different screen can reuse the same HTML.

| Field | Type and default | Meaning |
| --- | --- | --- |
| `page` | Required resource ID | HTML under `pages/` |
| `title` | String, screen ID | Minecraft translation key |
| `background` | String, `transparent` | `vanilla`, `shared` or `transparent`. Paint a private background on the body. |
| `shared_panorama` | Boolean, false | Supplies `shared` when `background` is absent. Provide a [panorama rule](../tutorial/panorama.md). |
| `pause_game` | Boolean, true | Requests single-player pause |
| `close_on_escape` | Boolean, true | Keep an accessible Back action if disabled |
| `hotkey` | Integer, −1 | GLFW F1–F25, excluding F8. Active in game, on the title and pause menus and inside custom screens. Enable allowFullOverride. |
| `requires` | String, empty | [Entry condition](../tutorial/interaction.md) |
| `parameters` | Object, empty | Default scalar strings, overridden by caller values |
| `language_variants`, `palette` | Optional map and ID | [Language mapping and palette](../tutorial/panorama.md#styles) |
| `on_open`, `on_close` | Optional actions | Lifecycle hooks |
| `exit_ms` | Integer, 0 | Delay returning for a CSS exit transition, up to 2,000 ms |

Use `body[data-closing="true"]` for the exit style and a matching CSS transition duration. Set `reduceMotion = true` in `config/apricity_screens-client.toml` to skip the exit delay and automatic scrolling.

## Upgrade from beta.3

Keep `rules/` for existing screens, `data-action` for Minecraft widgets and `data-bind` for text. Add `screens/` only for independent screens. Put new interactions on separate elements with `data-click`. Keep native container controls and slots in the original theme. Close the container before opening another page. Avoid repeating ancestor IDs or building chains longer than 16 screens.

Review old pages for duplicate IDs, script handlers, unsupported link protocols and external image URLs. Use local images, [components](../tutorial/composition.md) and a user-activated `open_url`. Reloading resources invalidates old page definitions. Save durable choices in preferences. If the title menu becomes inaccessible, use [emergency recovery](../tutorial/debug.md).

## Shared definitions and native targets

Use `"extends": "example:base"` in a rule or a standalone definition. The parent is resolved in the same resource directory, including across namespaces. A base with `"abstract": true` never becomes an entry. Child fields win. `parameters` and `language_variants` merge by key. Arrays replace their parent value. Neither `hotkey` nor `abstract` is inherited. A cycle or more than 16 definitions rejects that chain.

~~~json
{
  "extends": "example:base",
  "title": "screen.example.guide",
  "parameters": {"chapter": "overview"}
}
~~~

The parent file `assets/example/apricity_screens/screens/base.json` can contain `{"abstract":true,"page":"example:guide","background":"shared"}`. Define the referenced HTML page before opening the child.

Additional `minecraft:` destinations include `controls keybinds mouse chat_options fonts skin video credits resource_packs`. Use `stats` and `advancements` with an active player. Selecting a resource pack uses the vanilla confirmation flow and can invalidate the current visit.

Rules can target those destinations and `death connect create_world edit_world progress creative crafting beacon cartography grindstone loom smithing stonecutter hopper dispenser merchant crafter horse lectern` by name. Targeting an existing screen does not authorize constructing it or replacing its inventory logic. Prefer decoration unless the screen has an appropriate adapter.

Use `data-suspend`, `data-resume` and `data-resize` on the body for temporary detachment, return and GUI size changes. Suspension accepts immediate state edits. `screen:resource_progress` reads the latest sampled percentage while the vanilla resource overlay is present. Java integrations can close a `LoadingProgress.watchResources` subscription.

Use `data-animation-group="intro"` for CSS animation groups. Actions `pause_animation(intro)`, `resume_animation(intro)` and `toggle_animation(intro)` set the AUI play state. `reset_animation(intro)` removes the inline override. It does not seek to frame zero. Read the first element's state with `animation_paused:intro`.

Pack markup accepts passive HTML, local resource elements and explicitly registered `asx-` extensions. Raw AUI model nodes, file inputs, active document elements and unknown tags are rejected. Use an ordinary HTML wrapper for custom styling. Existing page media actions remain available for compatibility.
