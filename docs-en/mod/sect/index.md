---
title: Sect
description: Enter the Cultivation Realm and find sects, county towns, and roads.
sidebar_position: 1
---

Sect adds the Cultivation Realm (`sect:cultivation`), a dimension of continents, river valleys, and mountain ranges. Its sects, outer districts, and county towns generate in dimensions using the `sect:cultivation_realm` generator. The Overworld keeps its usual structure generation. Buildings already placed in existing saves stay in place.

![A sect built into the landscape](./assets/sect.webp)

## Install and enter the realm

1. Use **Minecraft 26.1.2** with **NeoForge 26.1.2.129 or later**. Install **Sect 1.0.1** and the matching [Saturn 1.6.1](../../library/saturn/install.md) on both the server and every client. Sect bundles Ultramarine, but not Saturn.
2. Enable **Generate Structures** when creating the world. On a dedicated server, use `generate-structures=true`.
3. With the same permission as vanilla `/tp`, run the command below. On a server, an operator can send a player with `/sect tp sect:cultivation <player>`.

```text
/sect tp sect:cultivation
```

The command looks for a safe landing near your current X/Z coordinates. If those coordinates are at sea, it searches nearby mainland.

## Find settlements

Small sects center on a garden courtyard. Medium sects connect several courtyards by branching streets. Large and enormous sects extend into separate districts with facilities such as training yards, libraries, alchemy halls, and treasuries.

County towns have gates, markets, and streets. County roads use bridges, switchbacks, cliffside walkways, and docks where the terrain calls for them. Nearby vanilla villages can connect to the county network.

Run these commands while in the realm:

| Command | Result |
| --- | --- |
| `/locate structure #sect:sect` | Locate a sect or one of its outer districts. |
| `/locate structure sect:large` | Locate a large sect's main entrance. Use `sect:enormous` for the largest tier. |
| `/locate structure sect:county` | Locate a county town. |
| `/sect search sect <name>` | Search the current continent for a sect by name. |
| `/sect search continent <name>` | Search nearby continents by name. |

The search commands accept partial names in any installed naming language. Click a result's coordinates to put a teleport command in the chat input. Running that command requires teleport permission.

[Read the chart and compass guide](./navigation.md) or [configure realm generation with a data pack](./datapacks.md).
