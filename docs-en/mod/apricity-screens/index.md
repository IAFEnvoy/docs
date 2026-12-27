---
title: Apricity Screens
description: Try a resource pack that rearranges inventory and furnace slots.
sidebar_position: 1
---

import useBaseUrl from '@docusaurus/useBaseUrl';

Apricity Screens lets client resource packs move Minecraft buttons, panels and item slots. **The mod ships without a theme.** Screens without matching rules keep their original layout.

## Requirements

This guide covers Apricity Screens **1.0-beta.2** for Minecraft **26.1.2**. On the client, use NeoForge **26.1.2.130** or a later compatible build and ApricityUI **1.3.3-fix.1** or later. Themes do not change server inventory data.

## Try the example

<a href={useBaseUrl('/resources/apricity-screens/workbench-26.1.2.zip')} download data-no-link-preview>Download the inventory and furnace pack</a>

1. Put the ZIP in your instance’s `resourcepacks` folder. Enable it in **Options → Resource Packs**.
2. Open your survival inventory with the recipe book closed. The highlighted hotbar should appear **above** the three storage rows. Try moving an item.
3. Add fuel and raw iron to a furnace. Look for a vertical fuel gauge and a percentage. Opening the recipe book temporarily restores the native layout. Close it to return to the theme.

![Hotbar above storage](./inventory.webp)

Only these two screens change. The main menu and creative inventory stay the same.

## Next steps

- [Share a panorama across menus](./panorama.md)
- [Create a title theme](./theme.md) or check [rules and targets](./rules.md).
- [Lay out slots and gauges](./containers.md) or [adapt another mod](./adapters.md).
- [Inspect a screen and restore native controls](./debug.md).
