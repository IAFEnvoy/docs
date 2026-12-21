---
title: Observing and commands
description: Craft telescopes, use the 3D star map, and switch profiles.
sidebar_position: 1
---

## Telescopes

1. Place an Amethyst Shard, a vanilla Spyglass, and a Copper Ingot from top to bottom in one crafting-table column to craft a **Telescope**.
2. Hold right-click to observe and scroll to zoom from `1×` to `1024×`. Each observation starts at `8×`. The view turns with the sky to help you keep the same area in sight.
3. Combine a Telescope, a Gold Ingot, and an Eye of Ender in any arrangement to craft an **Advanced Telescope**. Aim at a planet or moon to see its name, distance, and angular size fade in below and to the right of the crosshair.

Looking directly at a sufficiently bright star causes temporary blindness. Brighter stars cause longer blindness. Faint planets fade as daylight increases, so look for them after sunset. During a solar eclipse, world lighting dims as the Sun is covered.

## Catalog stars {#star-catalog}

The default Solar System uses the brightest tier of Stellarium’s Hipparcos/Gaia DR3 catalog, with 5,046 stars. Aim the Advanced Telescope at a catalog star to see its apparent magnitude and an estimated distance when parallax is available. Stellar provides English and Simplified Chinese names for 47 bright stars, including Sirius, Vega, Altair, and Polaris. Other stars display their HIP or Gaia DR3 number.

1. After the first launch, find the bundled catalog and `README.md` in your Minecraft instance’s `config/stellar/stars/` folder.
2. Place compatible Stellarium Hipparcos/Gaia DR3 `.cat` files in that folder. Keep one version of each catalog tier.
3. Restart Minecraft. Each client reads its local files. Use the same catalogs on each client for matching skies in multiplayer.

For a custom system, enable the catalog in its [background configuration](./datapack.md#star-catalog).

## 3D star map

Operators can run `/stellar universe` in-game. Left-drag to rotate, scroll to zoom, and select a body on the map or in the list. Right-click to reset the view. Use the controls in the upper-right corner to switch dimensions.

The map draws full paths for predefined orbits and trails of recent positions for gravity simulations. The arrow on the observation body points toward the zenith in that dimension’s sky.

## Profile commands

| Command | Permission | Action |
| --- | --- | --- |
| `/stellar profile list` | Any player | List available profiles |
| `/stellar profile get` | Any player | Show the active profile and dimension bindings |
| `/stellar profile set <id>` | Game master | Apply a profile such as `stellar:triple` |
| `/stellar profile reset` | Game master | Select the default profile in `startup.json` |

When you select a system, Stellar resumes its saved state if the saved physics parameters match. Changing parameters such as mass, starting position, or the solver makes the system start from the new initial conditions. The `reset` command restores the default profile selection.
