---
title: Built-in Behaviors
description: Default companion tasks, chat commands, trigger conditions, and mana costs.
sidebar_position: 1.5
---

The tables describe the default behavior bindings. You can give active orders to your carried team through experimental team coordination. To order a specific companion, put its name after `!`, as in `!Blade fetch 8 minecraft:raw_iron`. For block orders, look at an awakened block you own and use `!this`. [Awakening and addressing companions](./play.md)

For the difference between instant, active, passive, and triggered tasks, see [Task Concepts](./concepts.md).

## Shared behavior

All default companions support the instant `psychic:status` task. Send `!status` or `!this status` to check the current task, pose, or block status, along with the companion's level and mana.

### Movement and materials

Swords, pickaxes, axes, hoes, shovels, and shears have these commands.

| Task ID | Example | Effect |
| --- | --- | --- |
| `psychic:hover` | `!hover` | Switch to hovering near the owner. |
| `psychic:free` | `!fly` | Switch to free flight near the owner. |
| `psychic:back` | `!back` | Recall the companion to the owner's back and cancel its current flight task. |
| `psychic:equip` | `/psychic equip` or the wheel's Equip entry | Take the companion off your back when your main hand is empty. |
| `psychic:collect` | `!collect` | Fly to an eligible drop within 5 blocks. A team order handles one drop. A named order also tries to pick up other drops near the destination. |
| `psychic:fetch` | `!fetch 8 minecraft:raw_iron` | Search loaded containers within the default 8-block range and deliver the requested items to the owner. Accepts an item ID or an item tag such as `#c:foods/raw_meat`. |

Hover, free flight, and return are instant commands that change the movement mode. When idle in the air, `psychic:follow` brings a companion closer if it falls behind. `psychic:wander` moves it around the owner in free-flight mode. Both run passively.

### Tools

Aim at a block or mob within interaction reach and give the work order. Add a name to use a specific companion. The tool flies to eligible targets and normal tool durability rules apply.

| Tool | Task ID | Example | Effect |
| --- | --- | --- | --- |
| Pickaxe | `psychic:mine` | `!mine` | Mine the targeted block with a pickaxe suitable for its drops. |
| Pickaxe | `psychic:mine_vein` | `!mine vein` | Unlocks at level 3. Mine connected ore of the same type, starting at the targeted block, up to 8 blocks by default. |
| Axe | `psychic:process_wood_and_copper` | `!work block` | Use the applicable axe action on the target. |
| Axe | `psychic:strip_log` | `!strip log` | Strip a log or wood block. |
| Axe | `psychic:scrape_copper` | `!scrape copper` | Remove one oxidation stage from unwaxed copper. |
| Axe | `psychic:unwax_copper` | `!remove wax` | Remove wax from copper. |
| Hoe | `psychic:till` | `!till` | Till the target into farmland when supported. |
| Shovel | `psychic:work_shovel` | `!use shovel` | Apply the available shovel action to the target. |
| Shovel | `psychic:make_path` | `!make path` | Flatten a suitable block into a path. |
| Shovel | `psychic:douse_campfire` | `!douse campfire` | Extinguish a lit campfire. |
| Shears | `psychic:trim` | `!trim` | Trim a supported plant, such as cave vines or kelp. |
| Shears | `psychic:shear` | `!shear` | Shear the targeted mob if it can be sheared. |

### Sword combat

| Task ID | Trigger |
| --- | --- |
| `psychic:assist` | The owner hits a valid target. For a player owner, use a direct melee hit. |
| `psychic:defend` | The owner takes damage from a valid living attacker. The team assigns at most one companion to an attacker. |
| `psychic:watch_threats` | At level 3, use `!watch` or the wheel's watch entry. The companion reports visible hostile mobs nearby. |

For combat between players, assistance and defense require the same attacker to damage the same opponent twice within 5 seconds. Combat starts within 6 blocks of the owner. The default pursuit range after engagement is 32 blocks. A sword can strike repeatedly and collect drops from a mob it kills. Its default storage holds nine stacks, and stored drops wait for inventory space. Use `/psychic assist off` or `/psychic assist on` for the selected sword.

## Block companions

### Furnace

| Task ID | Example | Effect |
| --- | --- | --- |
| `psychic:smelt` | `!this smelt 8 minecraft:raw_iron` | Smelt one specified batch and leave the output in the furnace. A product ID such as `minecraft:iron_ingot` also works for a finite order. |
| `psychic:smelt_all` | `!this smelt all minecraft:raw_iron` | Process matching input in nearby containers and return the output of each batch to its source. |
| `psychic:watch_smelt` | `!this watch smelt minecraft:barrel minecraft:raw_iron` | Set or replace a rule for one container block type and one input item. |
| `psychic:smelt_when_available` | Automatic after setting a rule | Process matching input as it becomes available and return the output to its source container. |
| `psychic:unwatch_smelt` | `!this unwatch smelt` | Remove the rule. A batch already in progress can finish. |
| `psychic:notify_smelt` | `!this notify me when smelted` | Unlocks at level 3. Watch a running furnace and notify the owner when it produces output. |
| `psychic:cancel` | `!this cancel` | Cancel loading, stop tracking the current finite order, or stop subsequent batches of the current bulk order. |

The default furnace searches within 8 blocks for ingredients and fuel. Automatic extraction skips awakened containers. The recurring rule checks loaded containers while its owner is online in the same dimension. If a source container cannot receive the output, the output stays in the furnace. [Furnace setup and persistence](./play.md#supply-and-run-a-furnace)

### Containers, machines, and interactions

| Supported companion | Task ID | Example | Effect |
| --- | --- | --- | --- |
| Chest, trapped chest, barrel, shulker box, hopper, shelf, dispenser, dropper, crafter | `psychic:count_inventory` | `!this inventory` or `!this inventory minecraft:iron_ingot` | Report occupied slots or the total count of a given item or item tag. |
| Same containers and machines | `psychic:give_inventory` | `!this give me 4 minecraft:iron_ingot` | Give the owner the exact amount requested when the transfer can complete. |
| Same containers and machines | `psychic:receive_inventory` | `!this store 4 minecraft:iron_ingot` | Move the exact amount from the owner into the container when the transfer can complete. |
| Same containers and machines, jukebox, and the press-only blocks listed below | `psychic:read_redstone` | `!this read redstone` | Report the highest incoming redstone signal, from 0 to 15. |
| Dispenser, dropper, crafter | `psychic:block_pulse` | `!this pulse` | Run one native activation. Supply the items or recipe the machine requires. |
| Jukebox | `psychic:jukebox_play` | `!this play record` | Start the inserted record from the beginning. |
| Jukebox | `psychic:jukebox_status` | `!this now playing` | Report what is playing. |
| Jukebox | `psychic:jukebox_stop` | `!this stop playback` | Stop playback with the record still inserted. |
| Jukebox | `psychic:jukebox_eject` | `!this eject record` | Eject the record above the jukebox. |
| Bell, lectern, ender chest, enchanting table, beacon, daylight detector | `psychic:block_press` | `!this press` | Perform the normal empty-hand interaction. |
| Bell | `psychic:block_hold` | `!this hold 3s` | Repeat the interaction every second for the requested duration. Defaults to 2 seconds and accepts up to 10 seconds. |
| Bell | `psychic:block_release` | `!this release` | End the current hold. |

For press and hold, stand where you can normally use the block. For a bell, aim at a side that can ring it.

## Default mana costs

| Behavior | Minimum to start or resume | Cost |
| --- | --- | --- |
| Hover | 5 | 0.5 per second |
| Free flight | 5 | 1 per second |
| Collect, fetch, mine, mine vein, assist, defend, watch | 5 | 1 per second while working |
| Guard | 40 | 40 on a successful guard |
| Other tool tasks | 3 | 1 per second while working |
| Single, bulk, or triggered smelting | 5 | 1 per item transfer operation, such as one load or one return. Vanilla smelting uses fuel. |
| Give or receive from a container | 0 | 1 per completed transfer |
| Pulse a machine | 0 | 2 per activation |
| Start a jukebox record | 0 | 1 per play command |

Other tasks in the tables have no built-in mana cost. Data packs can change task costs in the providing module. [Mana and growth configuration](./extensions.md#mana-and-growth)
