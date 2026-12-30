---
title: Apricity Screens
description: Try a resource pack that rearranges inventory and furnace slots.
sidebar_position: 1
---

import useBaseUrl from '@docusaurus/useBaseUrl';

Apricity Screens lets client resource packs move Minecraft buttons, panels and item slots. **The mod ships without a theme.** Screens without matching rules keep their original layout.

## Requirements

This guide covers Apricity Screens **1.0-beta.4** for Minecraft **26.1.2**. On the client, use NeoForge **26.1.2.130** or a later compatible build and ApricityUI **1.3.3-fix.1** or later. Themes do not change server inventory data.

## Try the container example

<a href={useBaseUrl('/resources/apricity-screens/workbench-26.1.2.zip')} download data-no-link-preview>Download the inventory and furnace pack</a>

1. Put the ZIP in your instance’s `resourcepacks` folder. Enable it in **Options → Resource Packs**.
2. Open your survival inventory with the recipe book closed. The highlighted hotbar should appear **above** the three storage rows. Try moving an item.
3. Add fuel and raw iron to a furnace. Look for a vertical fuel gauge and a percentage. Opening the recipe book temporarily restores the native layout. Close it to return to the theme.

![Hotbar above storage](./inventory.webp)

Only these two screens change. The main menu and creative inventory stay the same.

## Next steps

### Tutorials

[Create a theme](./tutorial/theme.md), [share a panorama](./tutorial/panorama.md) or [lay out slots](./tutorial/containers.md). For content pages, [compose a list](./tutorial/composition.md) and [add interactions](./tutorial/interaction.md). Check the [data attribute reference](./tutorial/data-attributes.md) and [F8 inspection guide](./tutorial/debug.md) when troubleshooting.

### JSON Data Formats

Use [rules and targets](./json/rules.md) to change an existing screen. For a new page with a hotkey, see [screen definitions and Fieldnotes](./json/screens.md). Keep a roster in [list data](./json/lists.md) so authors can update it independently.

### Java API

[Register data and extensions](./java/extensions.md) or [adapt a modded screen](./java/adapters.md).
