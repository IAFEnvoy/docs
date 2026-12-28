---
title: MiXianTu
description: "Documentation for MiXianTu, a NeoForge cultivation mod framework: installation, player content, datapack format, KubeJS API and Java API."
---

# MiXianTu

<span id="mixiantu" />

:::info Extension of Saturn
MiXianTu is an extension of [Saturn](../../library/saturn/index.md): shared types such as actions, conditions, number providers, triggers and costs are registered by Saturn, and `mxt:` spellings of them resolve to the matching `saturn:` entries through Saturn aliases.
:::

MiXianTu is a **cultivation mod framework** for NeoForge. It provides the **generic rules and runtime** that cultivation gameplay needs — cultivation, aura environment, realms and resources, abilities, formations, tribulations and economy — without prescribing any particular setting or numbers.

The actual items, blocks and recipes are provided by datapacks, KubeJS or other content mods, and MiXianTu's registries and binding tables give them gameplay.

- **Players**: installing the mod on its own only gives you framework items, Curios slots, HUD and commands; what available gameplay depends on the datapack or content pack you use.
- **Content and mod authors**: define your own cultivation rules, aura distribution, abilities, formations, crafts and item bindings with datapacks, KubeJS or the Java API, without changing the mod itself.

:::info Workstation addons
Furnaces, forge tables, drawing tables and their workflows are provided by three optional workstation addons. The core keeps shared brushes, cinnabar, paper, dregs, pills and talismans. Addon items use the MiXianTu creative tab.
:::

## Where to start {#where-to-start}

| Goal | Documentation |
|---|---|
| Install the mod and check requirements | [Installation](./installation.md) |
| Reproduce problems and inspect module timings | [Development Mode](./tutorial/dev-mode.md) |
| Build your first content step by step | [Tutorials](./tutorial/index.md) |
| Learn the keybinds, HUD, items and commands | [Player Guide](./player-guide/keys-and-wheel.md) |
| Write your first datapack | [Datapack overview](./datapack/overview.md) |
| Look up every field of a registry | [JSON Data Formats](./datapack/json/index.md) |
| Browse the built-in action and condition types | [Types Reference](./datapack/types/index.md) |
| Extend the framework from a script | [KubeJS](./kubejs/index.md) |
| Build an addon in Java | [Java API](./java/index.md) |
| Read how a subsystem is implemented inside | [Technical Details](./technical/index.md) |
| Common questions | [FAQ](./faq.md) |

## Requirements {#requirements}

| Item | Requirement |
|---|---|
| Minecraft | `26.1.2` |
| NeoForge | `26.1.2.130` |
| Dependencies | Install Jupiter, Saturn 1.7.0 or later, and ApricityUI separately. Other required libraries are bundled. |
| Optional | KubeJS (scripted content), JEI (recipe viewer), Jade (block information) |

## Modules {#module-status}

### Shared rules and resources

| Module | Description |
| --- | --- |
| [Datapack rules](./datapack/overview.md) | Combine Saturn conditions, actions, triggers, formulas and costs to control loading and runtime behavior. |
| Resources | Define recovery and costs for cultivation experience, spiritual power and other resources. Show balances on the HUD. |
| Elements and reactions | Define elemental affinities, resistances and reactions, including trigger sources and consumption. |
| Ambient aura | Set aura levels by dimension, biome and block. Time and formations affect local readings, particles, fog and HUD feedback. |
| Item binding and quality | Attach attributes, passive effects and abilities to existing items. Resolve quality from stack components, item definitions or registry defaults, in that order. |
| Abilities | Configure targets, costs, cooldowns, duration and triggers. Add sword arcs, meteors or beams. |
| Friends and targeting | Resolve temporary and permanent friendships by UUID. Mods and scripts can contribute decisions. FTB Teams supports offline teammates. |

### Characters and progression

| Module | Description |
| --- | --- |
| Spirit roots and physiques | Set acquisition rules and exclusions that affect cultivation speed, abilities, attributes and damage. |
| Techniques | Learn active and passive abilities from manuals. Set prerequisites, costs and cooldowns for switching focus within a group. |
| [Cultivation and realms](./java/cultivation-chain.md) | Gain experience through meditation and advance through realms and minor stages. Query progress without an entity or adjust lifespan through [Reincarnation](./player-guide/lifespan.md). |
| Creature progression | Define attributes, inner cores and level chains in creature profiles. Let spirit beasts grow through proficiency. |
| Contracts and commands | Form contracts and use a bell to command spirit beasts to follow, wander, guard or return. Store them in a spirit beast bag. |
| [Character screen and wheel](./player-guide/keys-and-wheel.md) | Inspect equipment, contracts and resources. Hold R to select an ability or aura. Secondary wheels reflect equipment and contracted beasts. |

### Combat and exploration

| Module | Description |
| --- | --- |
| Curses | Apply recurring effects to characters and configure how they trigger and clear. |
| [Energy shields](./datapack/json/energy_shield.md) | Deploy stationary or mobile shields with separate entry and exit rules, projectile interception and visible cracks as durability drops. |
| Formations | Build area effects that consume resources over time and temporarily grant buffs or debuffs. |
| [Free flight](./java/free-flight.md) | Set speeds, altitude limits, upkeep and controlled descent on ability loss. Players and other living entities can share flight rules. |
| Tribulations | Sequence actions, delays and checks during breakthroughs. Scale difficulty by realm and aura and define separate outcomes. |
| Souls | Preserve an entity snapshot as a translucent apparition on death. Support command-based creation, retrieval and expiry. |
| Secret realms | Create instanced dimensions with custom terrain, structures, spawn points, capacity and time limits. Summon portals with tokens and export layouts. |

### Equipment, crafting and trade

| Module | Description |
| --- | --- |
| Equipment slots | Equip back, waist and artifact slots, display equipment on the character and swap items with the main hand by hotkey. |
| Artifacts and mounted flight | Store spiritual power and grant abilities through items. Configure speed, seats, fuel and appearance for flying artifacts. |
| Spirit crafting table | Combine ingredients according to a recipe and charge aura when the output is collected. |
| Spirit herbs | Give existing blocks growth and harvest rules. Determine yield quality from plant age. |
| Pills and medicinal properties | Define medicinal properties, uses, cooldowns and toxicity. Integrate custom heat sources. |
| Talismans | Define carriers, infusion and activation rules, including targets, costs, consumption and durability. |
| Currency and trade | Assign denominations to items and support exchange, change, direct trades, trading stations and checks. |

**Workstation addons**　[Alchemy](./addons/alchemy/index.md) adds furnaces and recipes, [Forging](./addons/forging/index.md) adds blueprints and smithing, and [Talisman](./addons/talisman/index.md) adds drawing stations and stroke scoring.

## Links {#links}

- **[Datapack Visual Editor](https://datapack.mcdev.tech/)**: edit this mod's datapacks in the browser as a form, with field descriptions and registry completion.
