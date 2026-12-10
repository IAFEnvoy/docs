---
title: Psychic
description: Awaken tools, weapons, and machines and give them orders through Minecraft chat.
sidebar_position: 0
---

Awaken your tools, weapons, and machines as companions. Give them names and call them in Minecraft chat to mine blocks, bring you supplies, or keep your workshop running.

- **Fly and fight alongside you.** Press **Q** while holding your awakened tool to send it into a hover. Let it fly freely or recall it to your back. A spirit sword can assist in combat, protect you, and bring back drops from mobs it kills.
- **Work with tools and blocks.** Send a pickaxe to mine a block, ask a chest for supplies, or ring a bell from chat. A furnace can fetch ingredients and fuel and keep checking nearby barrels for raw iron, returning the ingots to the source barrel.
- **Grow through work.** Companions spend mana on flight and work and recover it over time. Some tasks award experience. Leveling up increases mana capacity and regeneration.

## Installation

| Component | Version |
| --- | --- |
| Minecraft | 26.1.2 |
| NeoForge | 26.1.2.129 or a newer 26.1.2 build |
| Psychic | 1.0-beta.2 (current source build) |
| Saturn | 1.6-beta.1 for Minecraft 26.1.2 |
| Jupiter | 2.4.2 or newer |
| Java | 25 |
| KubeJS | Optional for scripting. The project builds against 26.1.2-8.0.8. |
| Jade | Optional for companion names and mana bars. |

Install Psychic, Saturn, and Jupiter in `mods/` on both the client and server. Psychic includes Assistant Core. Install Jade if you want to see a flying companion's or awakened block's name and mana in the tooltip.

## Get started

As an operator, hold a supported item and run `/psychic awaken`, or look at a supported block and run `/psychic awaken block`. Only the companion's owner can give it orders. Modpacks can define their own survival awakening rules with Saturn.

Look at an ore block and send `!mine` to let your carried companions choose who goes. **Team coordination is experimental.** Press **G** to open the wheel for the selected companion. Built-in orders work offline. Servers can configure an AI model for free chat and unresolved orders.

- Awaken your first companion and try the built-in commands. [Player guide](./play.md)
- Understand what starts a task and how it runs. [Task Concepts](./concepts.md)
- Look up default tasks, commands, and mana costs. [Built-in behaviors](./behaviors.md)
- Configure names, local routing, and model fallback. [Chat configuration](./chat.md)
- Add companions and tasks with data packs, resource packs, or Java. [Extension guide](./extensions.md)
- Write task callbacks and register custom routing slots in server scripts. [KubeJS integration](./kubejs.md)

## Build from source

Clone with `--recurse-submodules` or run `git submodule update --init --recursive` in an existing checkout. Run `./gradlew build` with Java 25. Gradle downloads `curse.maven:saturn-lib-1767455:10183540` from CurseMaven by default. The packaged JAR is in `build/libs/`. Install the matching Saturn JAR on both the client and server when playing.

To develop against Saturn source, run `./gradlew publishToMavenLocal` in a Saturn 26.1.2 checkout with the independent wheel API, then run `./gradlew build -Psaturn_local_version=1.6-beta.1` in Psychic. Set the property to the version you published locally.

Use `./gradlew runTestClient` or `./gradlew runTestServer` to load the separate `psychic_test` mod and its example data packs in development.

[Assistant Core](../../library/assistant-core/index.md) · [Saturn](../../library/saturn/index.md) · [Jupiter](../../library/jupiter/index.md)
