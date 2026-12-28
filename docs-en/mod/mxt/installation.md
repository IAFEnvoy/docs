---
title: Installation
description: Requirements, dependencies and optional integrations for running MiXianTu on a NeoForge client and server.
---

# Installation

<span id="installation" />

MiXianTu is a NeoForge mod, so it installs like any other mod: set up a matching NeoForge installation for the required Minecraft version, then put the MiXianTu jar and its required dependency in the `mods` folder of both the client and the server.

## Requirements {#requirements}

| Item | Requirement |
|---|---|
| Minecraft | `26.1.2` |
| Java | `25` |
| NeoForge | `26.1.2.130` or newer |
| Side | Client and server (`BOTH`) |

## Dependencies {#dependencies}

Jupiter, ApricityUI and Saturn are required dependencies and are **not** bundled inside the mod jar, so they have to be installed separately next to MiXianTu. Every other required dependency is packaged inside the MiXianTu jar through Jar-in-Jar and needs no manual download.

Saturn is the library this mod builds on - abilities, triggers, actions and conditions, resources and the registry skeleton all live there - see the [1.1 requirements](./release-1-1.md) before upgrading.

| Dependency | Download |
|---|---|
| Jupiter | [https://www.curseforge.com/minecraft/mc-mods/jupiter](https://www.curseforge.com/minecraft/mc-mods/jupiter) |
| Saturn | [https://www.curseforge.com/minecraft/mc-mods/saturn-lib](https://www.curseforge.com/minecraft/mc-mods/saturn-lib) |
| ApricityUI | [https://www.curseforge.com/minecraft/mc-mods/apricityui](https://www.curseforge.com/minecraft/mc-mods/apricityui) |

## Workstation addons

Install Alchemy Workstations, Forging Workstations or Talisman Workstations on both client and server for the corresponding workflow. They work separately or together. Addons own workstation blocks and process data; MiXianTu owns shared materials and outputs. All addon items use the MiXianTu creative tab.

## Optional Integrations {#optional-integrations}

| Mod | Purpose |
|---|---|
| [Reincarnation](../reincarnation/index.md) | Optional lifespan and rebirth integration. See [MiXianTu lifespan integration](./player-guide/lifespan.md). |
| [Yes Steve Model](./player-guide/ysm.md) | Optional on the client. Supported YSM models can display the meditation pose. |
| KubeJS | Only needed if you want to register content from scripts. See [KubeJS](./kubejs/index.md) |
| JEI | Recipe viewer integration: shows Spirit Shaped and Spirit Shapeless crafting and their aura cost |
| Jade | Block information integration: block aura, the Spirit Crafting Table's aura, the Display Stand's stored spirit power, a spirit herb's age and maturity, and a heat block's maximum furnace temperature and heating rate |

## Configuration {#configuration}

Every setting lives in the **in-game config screen**: open **Mods → MiXianTu → Config**.

:::warning

Nothing under `config/` needs a hand edit, and hand-editing it is not recommended.

:::

| Part | Permission | Tabs |
|---|---|---|
| Client Settings | none (this machine only) | Wheel Menu, Resource Bars, Information Panel, Techniques, Rifts, Tooltips, Compatibility |
| Server Config | **operator** | Curios Slots, Cultivation, Talisman, Aura, Formations, Command Aliases, Compatibility |

These docs name a setting as **Server Config → Tab → Entry** or **Client Settings → Tab → Entry**, which is what you look up in the screen.
