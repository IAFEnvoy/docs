---
title: Player Guide
description: Awaken, name, and command companions, and set up automatic furnace smelting.
sidebar_position: 1
---

## Awaken a companion

1. To awaken an item as an operator, hold one supported item in your main hand and run `/psychic awaken`.
2. To awaken a supported block entity as an operator, look at the block within reach and run `/psychic awaken block`.
3. Run `/psychic list` to see your companions.

The commands awaken the target immediately and make you its owner. Modpacks can define their own survival awakening rules with Saturn. [Awakening actions and conditions](./extensions.md#awakening-actions-and-conditions)

## Name and address companions

Only the owner can name, select, and command a companion. Run `/psychic select <number or name>`, then use `/psychic name <name>` to set the selected companion's primary name. Use `/psychic alias add <alias>` or `/psychic alias remove <alias>` to manage aliases. While looking at an awakened block, you can use `/psychic block name <name>` or `/psychic block alias add <alias>` and `/psychic block alias remove <alias>`.

Type `!<name> <instruction>` in chat. The prefix `！` also works. A companion can match its in-game item or block name, primary name, or an alias. All available companions that tie for the longest name match receive the order. To address a single block, give it a unique name or look at it and use `!this status`. With a companion selected, you can also send `!status`.

## Carried companions

Press **Q** (Drop Selected Item) while holding an awakened tool you own to send it into a hover. This is enabled by default. If the companion cannot take off, the item drops normally. Server owners can turn this off with `gameplay.launch_on_toss` in `config/psychic/psychic-server.json`.

| Instruction | Effect |
| --- | --- |
| `!Blade hover` | Summon a companion named Blade to hover nearby. |
| `!Blade fly` | Let it fly freely nearby. |
| `!Blade back` | Recall it to your back. |
| `!team back` | Recall your carried companions. |
| `!Blade fetch 8 minecraft:raw_iron` | Send it to nearby containers to fetch materials and deliver them to your inventory. |
| `!Miner mine` | Send a pickaxe named Miner to mine the block you are looking at within reach. |

The companion keeps its original item while flying or riding on your back. Up to four companions can occupy those slots. With an empty main hand, use `/psychic equip` to take the selected companion off your back.

A spirit sword can keep attacking after it joins a fight and carry back drops from mobs it kills. The default sword stores up to nine stacks. Excess drops stay at the kill site, and stored items wait for space in your inventory. To trigger PvP assistance, hit the same opponent twice within five seconds. Use `/psychic assist off` or `/psychic assist on` to control automatic assistance for the selected companion.

## Supply and run a furnace

Put ingredients and fuel in nearby containers within eight blocks of a default awakened furnace. The search uses loaded containers and skips awakened containers, which can give out supplies on their own owner's orders. While looking at the furnace, send `!this smelt 8 minecraft:raw_iron`. It gathers the input, tops up the fuel as needed, and leaves the ingots in its output slot.

| Instruction | Effect |
| --- | --- |
| `!this smelt all minecraft:raw_iron` | Smelt nearby raw iron in batches and return each batch to its source container. |
| `!this watch smelt minecraft:barrel minecraft:raw_iron` | Check nearby barrels for raw iron on an ongoing basis and return the output to the source barrel. |
| `!this unwatch smelt` | Remove the ongoing rule. A batch that has already started can finish. |
| `!this cancel` | Cancel pending loading, stop tracking a finite order, or stop the next bulk batch. |

An ongoing rule runs while the furnace's chunk is loaded and the owner who set it is online in the same dimension. If the source container is full or inaccessible, the output stays in the furnace. An awakened block dropped as an item keeps its identity, names, owner, mana, experience, and applicable persistent rules. Placing it as the same type of block entity restores them.

## Tool and block abilities

| Companion | Instruction examples |
| --- | --- |
| Axe | `!strip log`, `!scrape copper`, `!remove wax` |
| Hoe, shovel, shears | `!till`, `!make path`, `!douse campfire`, `!trim`, `!shear` |
| Chest, trapped chest, barrel, shulker box, hopper, shelf | `!this inventory`, `!this inventory minecraft:iron_ingot`, `!this give me 4 minecraft:iron_ingot`, `!this store 4 minecraft:iron_ingot` |
| Dispenser, dropper, crafter | `!this pulse`, plus the inventory instructions above |
| Jukebox | `!this play record`, `!this now playing`, `!this stop playback`, `!this eject record` |
| Bell | `!this press`, `!this hold 3s`, `!this release` |
| Lectern, ender chest, enchanting table, beacon, daylight detector | `!this press` |

For tools, select the relevant companion and aim at a reachable block or mob. For native block interactions such as ringing a bell, stand where the normal empty-hand interaction would work. Containers and pulse machines can also answer `!this read redstone` with their highest incoming signal.

See all default tasks and costs. [Built-in behaviors](./behaviors.md)

## Mana and progression

Carried and block companions have mana and experience. At level 1, the default profile has 100 mana and regenerates 0.5 mana per second. Hovering and free flight each have their own running costs. A companion can return to your back to rest and resume flight after recovering enough mana. Tasks that run out of mana pause and resume once enough has recovered. In a furnace order the item transfers cost mana and vanilla smelting proceeds normally once the items are loaded.

Tasks that award experience increase the companion's level, raising its mana capacity and regeneration. With Jade installed, look at an awakened block or a flying companion to see its primary name and current mana. [Configure growth and task costs](./extensions.md#mana-and-growth)
