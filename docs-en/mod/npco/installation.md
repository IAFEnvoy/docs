---
title: "Installation"
sidebar_position: 2
---

## Requirements

| Component | Version | Installation |
| --- | --- | --- |
| Minecraft | 26.1.2 | Java 25 |
| NeoForge | 26.1.2.130+ | Client and server |
| NPCOverhaul | 1.2.0 | Match both sides |
| Jupiter | 2.4.2+ | Install separately |
| Saturn | 1.6.1+ | Install separately |
| ApricityUI | 1.3.2+ | Install separately |
| Assistant-Core | 1.0+ | Bundled |

## First launch

1. Close the game and put matching builds of the mod and its three separate dependencies in the instance’s `mods` directory. Install them on the dedicated server too.
2. Create a test world with commands enabled. Run `/npc info` to check the configuration.
3. Install the pack in the [guide tutorial](./tutorial/index.md), reopen the world and summon the guide. Offline questions require no API key.

## Optional integrations

- KubeJS 26.1.2-8.0.8+ enables [server scripts](./kubejs.md).
- GeckoLib 5.5.2+ enables animated models. Configure a [fallback appearance](./datapack/json/appearance.md).
- Jade 26.1.10+ displays author-defined character tooltips.
