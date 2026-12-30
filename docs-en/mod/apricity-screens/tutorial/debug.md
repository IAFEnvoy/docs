---
title: Inspection and recovery
description: Find a slot number, diagnose a skipped rule or disable a broken theme.
slug: /mod/apricity-screens/debug
sidebar_position: 7
---

## Inspect the current screen

Press `F8` with a screen open. The header shows the class, selected adapter and rule when available. Yellow numbers are menu slot indices. Blue numbers identify widgets. Hover a slot to compare panel-relative and GUI coordinates. Hover a widget to see its binding key and dimensions. Press `F8` again to hide the inspector.

![F8 slot indices on a chest](../inspector.webp)

## No visible change?

1. If the header says `native`, check the exact target, page path and [rule priority](../json/rules.md). Close the recipe book. Confirm the ZIP contains `pack.mcmeta` at its root.
2. Search `logs/latest.log` for `Skipping theme` or `retaining native screen`. Check for repeated indices, overlapping slots, zero-sized elements or buttons outside the viewport. Test windowed mode and fullscreen.
3. Correct the pack and press `F3+T`. A failed theme is skipped until resources reload.

## Restore native screens

Close the game before editing `config/apricity_screens-client.toml`. Both options default to `true`.

- `allowFullOverride = false` skips full replacements. A lower-priority decoration can still apply.
- `enabled = false` disables all themes and the inspector.

If menu buttons are inaccessible, add `-Dapricity_screens.disabled=true` to the launcher’s JVM arguments, start the game and disable the offending pack. Remove the argument before testing again.

In an independent screen, use `Shift+Esc` to leave the navigation chain. Press `F8` to inspect the page ID, resource pack, navigation path, load time, element count, hit ancestors, focus and latest action, condition or binding. For additional diagnostics set `developerMode = true` in the client configuration.
