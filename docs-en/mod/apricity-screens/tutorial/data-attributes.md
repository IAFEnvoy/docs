---
title: Special data attributes
description: Look up native buttons, events, bindings, scrolling, dialogs and container attributes by node.
slug: /mod/apricity-screens/data-attributes
sidebar_position: 6
---

For Apricity Screens 1.0-beta.4 on Minecraft 26.1.2. Use `data-action` for an existing Minecraft widget and `data-click` for a button you create. Keep them on separate nodes. For links use `<a href>`.

Use this HTML in a [standalone page](../json/screens.md). Enter text to enable the button. Activate it by mouse or keyboard and press Esc to dismiss the dialog.

~~~html
<html><body>
  <input id="query" data-input="set(query,$input)" data-bind-value="var:query">
  <button id="review" data-enabled="var:query" data-click="popup(preview)">Preview</button>
  <div id="preview" data-popup="modal" data-display="flex" style="display:none">
    <span data-bind="var:query"></span>
    <button data-click="dismiss()">Close</button>
  </div>
</body></html>
~~~

Compact conditions treat empty text, `0` and `false` as false. Only click, right click, double click and keyboard activation supply a gesture. Delays drop it. See [actions and data](./interaction.md), [container layouts](./containers.md) and [templates and lists](./composition.md).

## Events and lifecycle

| Attribute | Where and when it applies |
| --- | --- |
| `data-action` | Native widget marker. Use a translation key, zero-based #index, edit or image. `menu.example@2` selects the second match. Index wins. This creates no button. |
| `data-native-state` | Set normal on a fully replaced title button. CSS can match normal, selected or disabled. Without it the bridge sets text color. |
| `data-click` · `data-right` · `data-double` | Left press, right press and second double-click press respectively. The first click has already run. |
| `data-press` · `data-release` | Any mouse press and release. Release targets the original node if still usable. Neither authorizes external links. |
| `data-enter` · `data-leave` | Pointer enters or leaves the listening node. Moving between its descendants does not retrigger it. |
| `data-activate` | Enter, keypad Enter or Space. Falls back to `data-click`. Editors retain their own keys. |
| `data-focus` · `data-blur` | AUI focus gained or lost. `tabindex` controls order. Use -1 to skip Tab traversal. |
| `data-input` · `data-change` | Use `set(query,$input)` on input and `set(flag,$checked)` on checkbox change. With `data-observe`, change observes the binding instead. |
| `data-observe` | Binding key. First sample sets a baseline. Changes trigger `data-change` on the same node. Up to 64 observers. |
| `data-open` · `data-loaded` | Actions on body. Open runs once per visit, loaded once per mount after the overlay clears. Definition `on_open` takes priority. |
| `data-suspend` · `data-resume` · `data-close` | Temporary detach, return and final exit on body. Use immediate state edits on suspend and close. `on_close` overrides close. Delays do not survive disposal. |
| `data-tab` · `data-resize` | Body notifications after a tab action changes the selection or the GUI size changes. The former does not represent a Tab keystroke. |
| `data-tick` · `data-interval-ms` | Body timer action and interval in milliseconds. Default 1000, range 50–10000. Checked on page updates, without precise scheduling. |

## Bindings and conditions

| Attribute | Where and when it applies |
| --- | --- |
| `data-bind` · `data-default` | Binding key or JSON expression and fallback for empty text. Replaces node text. Use a leaf rather than a parent with controls. |
| `data-bind-src` | Bind a local texture ID to texture only. Web image addresses are unsupported. |
| `data-bind-value` | Value key for input, textarea or select. Skips focused editors and passwords. Maximum 2048 characters. |
| `data-bind-checked` | Boolean binding on input. Add an event to write changes back. |
| `data-bind-progress` | Fill width on a child. Value divided by max, clamped to 0–100%. max defaults to 100 and must be positive. |
| `data-if` · `data-enabled` | Conditions for visibility and activation. Cannot enable a vanilla-disabled widget. On a popup, if gates opening. |
| `data-class-if` · `data-class` | Toggle the named class according to the condition. Default class is active. |
| `data-watch` | Comma-separated provider IDs on body, up to 16. Invalidation schedules a page rebuild. |
| `data-watch-list` | Comma-separated local list names on body, such as team. Recompiles templates after list changes. Separate from Java provider IDs. |
| `data-layout` · `data-layout-enabled` | Named group. Any member with `false` hides the group initially. Use `toggle_layout(notes)` for notes. Keep popup and `data-if` on separate nodes. |
| `data-popup` · `data-display` | Node with an id. panel is non-modal, other values are modal. Initially hidden, eight layers maximum. display chooses the restored CSS display such as flex. |
| `data-draggable` | Presence enables dragging, even with the value `false`. Movement writes the inline transform. |
| `data-tooltip` | Translation key with title as fallback. The existing page tooltip pass is suppressed while modal. |

## Scrolling and transitions

| Attribute | Where and when it applies |
| --- | --- |
| `data-scroll` · `data-axis` | Unique region name and axis. x is horizontal, otherwise vertical. Set a bounded size and overflow in CSS. |
| `data-auto-scroll` · `data-pause-hover` · `data-loop` | Document units per second, negative for reverse. Set each flag to `true` for hover pause or looping. Manual input pauses for three seconds. Reduced motion disables automatic scrolling. |
| `data-threshold` · `data-at-scroll` | Run the action on an upward crossing of a 0–1 threshold, default 1. The first sample does not trigger it. |
| `data-edge-fade` · `data-edge-size` | Vertical edge tint `#RRGGBB` and height in GUI units. Default 12, capped at one third of visible height. |
| `data-screen-ready` · `data-loading-background` | Set `false` on body to wait for the loading overlay. An optional local background texture ID covers image readiness for up to about three seconds. Changes to `true` when ready. |
| `data-closing` | Framework writes `true` on body at the start of a delayed exit. Pair with `exit_ms` and a CSS selector. |
| `data-animation-group` | CSS animation group for actions such as `pause_animation(intro)`. reset_animation only removes the play-state override. |
| `data-stagger` · `data-parallax` | Child animation spacing on a parent, 0–5000 ms with a cumulative cap of 30000. Parallax amplitude is limited to −256 through 256. |
| `data-splashes` | Pipe-separated slogans. One is selected at mount and replaces the text. |

## Native containers

| Attribute | Where and when it applies |
| --- | --- |
| `data-container` | Panel geometry marker. The first match wins. Vanilla retains slot ownership. |
| `data-slot-origin` · `data-labels` | On body, panel interprets slot coordinates relative to the panel, otherwise use GUI coordinates. Set labels to html to draw your own labels. |
| `data-panel` · `data-slot` · `data-border` | Body panel, slot fill and slot border colors. slot and slot-grid may override the latter two. Use `#RRGGBB` or `#AARRGGBB`. |
| `data-track` · `data-fuel` · `data-progress` | Body defaults for track, fuel and progress colors. A custom meter may set its own track. |
| `data-meter` · `data-fill` · `data-direction` | Unique adapter meter ID such as `furnace:progress`, `furnace:fuel`, `brewing:progress` or `brewing:fuel`. Optional fill color and direction. up fills upwards, default is right. |

## Existing assets and previews

| Attribute | Where and when it applies |
| --- | --- |
| `data-avatar` · `data-mod-icon` | Use player on an avatar box, up to 32. Without a player the default skin is used. For a mod icon put the mod ID on texture. |
| `data-slides` · `data-interval` · `data-random` · `data-fade` | Up to 64 comma-separated local paths on img or IDs on texture. Interval defaults to 5000 ms. Positive intervals have a 250 ms floor. Nonpositive disables cycling. `true` randomizes. Fade is at most half the interval. |
| `data-fallback` | Local image path for img, local ID for texture, placeholder text for model previews. |
| `data-item` · `data-count` · `data-glint` | Item ID, count 1–99 and `true` to force glint. Without a world only a flat PNG is looked up. Display only. |
| `data-components` | Item preview JSON object, up to 4096 characters. Only damage, dyed_color, enchantment_glint_override, custom_model_data and enchantments in the minecraft namespace. |
| `data-entity` · `data-scale` | Vanilla living entity ID or `minecraft:player`. Preview scale 0.01–8, default 1. No world uses a placeholder. |
| `data-yaw` · `data-pitch` · `data-spin` · `data-follow` | Set yaw and pitch in degrees and spin in degrees per second. Pitch is limited to ±90°. `true` gives mouse following priority. |

## Reserved attributes

| Attribute | Where and when it applies |
| --- | --- |
| `data-as-link` · `data-as-origin` | Compiler metadata for the isolated `href` destination and developer source hint. Write `href` and use classes for styling. |
