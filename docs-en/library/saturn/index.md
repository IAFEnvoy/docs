---
title: "Saturn"
sidebar_position: 0
---

Saturn is a NeoForge development library for data-driven mods. Modpack authors can define resources, abilities, trigger rules and player information rows in JSON; mod authors can extend actions, conditions, costs, getters and the HUD.

## Supported versions

| Minecraft | Minimum NeoForge | Java | Saturn |
| --- | --- | --- | --- |
| 26.1.2 | 26.1.2.99 | 25 | 1.6.1 |
| 1.21.1 | 21.1.268 | 21 | 1.6.1 |

Use the JAR built for your Minecraft version. Both builds share the [name pool](./data/naming.md) JSON format. Java examples use the 26.1.2 class names unless noted.

## Start here

- [Installation and basic conventions](./install.md): where to install, dependencies, resource IDs, data pack directories and when changes take effect.
- [Data definitions](./data/index.md): one page for each standalone JSON definition.
- [Type reference](./types/index.md): actions, conditions, abilities, costs, triggers, information expressions and more, grouped by type family; each family page includes fields, defaults, examples and behavior notes.
- [Triggers](./guides/triggers.md): publishing, subscriptions, rebuilding and advancement completion events.
- [Costs and payment](./guides/costs.md): cost preparation, trial calculation and commit.
- [Player information](./guides/information.md): information rows, groups, getters and missing-value handling.
- [Adapting Origins data](./development/origins-ports.md): equivalent types, field differences and compatibility limits.
- [Development API](./development/api.md): registries, DataStorage, HUD, file access and extension interfaces.

[Source code](https://github.com/IAFEnvoy/Saturn)
