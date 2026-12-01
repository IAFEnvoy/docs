---
title: Extension Guide
description: Add companion modules, tasks, awakening rules, and Java or KubeJS actions.
sidebar_position: 3
---

## Define a companion and its tasks

Each registry entry takes its ID from the namespace and the file name. For example, `data/example/psychic/behavior/greet.json` defines `example:greet`.

| Path under `data/<namespace>/psychic/` | Purpose |
| --- | --- |
| `spirit/<name>.json` | Defines eligible items or block entities, address aliases, render profile, search radius, and growth profile. |
| `behavior/<name>.json` | Defines a task, its scheduling and routing rules, and the action that executes it. |
| `spirit_module/<name>.json` | Groups tasks, Saturn abilities, routing concepts, and task mana costs. |
| `module_binding/<name>.json` | Enables modules for an entity type or block entity type, with an optional item tag filter on entity bindings. |
| `growth_profile/<name>.json` | Defines mana capacity, regeneration, chat cost, and experience thresholds. |

A spirit definition requires exactly one of `item_tag` or `block_entity_tag`. Enter the tag ID without a `#`. When definitions overlap, the highest `priority` wins, with IDs breaking ties. `address_aliases` adds call names. `material_search_range` is a radius in blocks from 0 to 16, with a default of 0. Built-in tools and the furnace use 8. Use `growth_profile` to select a custom growth profile and `render` to select a client render profile.

### Add a task to axes

Add these three files to a data pack. The new binding adds a greeting to the built-in axe modules. It reuses the existing `psychic:axe` awakening definition. Every matching binding contributes its modules.

```json title="data/example/psychic/behavior/greet.json"
{
  "type": "instant",
  "target_types": ["carried"],
  "commands": ["greet"],
  "action": {
    "type": "psychic:say",
    "text": { "text": "Hello!" }
  }
}
```

```json title="data/example/psychic/spirit_module/greeting.json"
{
  "tasks": ["example:greet"],
  "task_mana": {
    "example:greet": { "instant_mana": 1 }
  }
}
```

```json title="data/example/psychic/module_binding/greeting_axe.json"
{
  "entity_type": "psychic:spirit",
  "item_tag": "psychic:axe",
  "modules": ["example:greeting"]
}
```

Reopen the world or restart the server to load the registry entries. Awaken an axe, select it, and send `!greet`. To bind a module to a machine, use `block_entity_type`. Entity and block entity selectors and entries in `modules` also accept `#namespace:tag`.

| Task field | Purpose |
| --- | --- |
| `type` | Required. `active` for a scheduled order, `passive` for ongoing behavior, `triggered` for an event, or `instant` for immediate execution. Active and instant tasks can be called from chat. |
| `target_types` | `carried` for item companions and `fixed` for block entities. The action must also support the target and task type. |
| `priority` | Defaults to 10. Lower values run first when tasks compete for control. |
| `requires` | Registers which capabilities must be present, such as `psychic:flight`. |
| `commands`, `examples` | Explicit commands and language-keyed examples. Example matching handles tasks without arguments. |
| `arguments` | Enables text arguments. Defaults to `false`. The action validates argument syntax. |
| `trigger` | Event ID for a triggered task. Built-in combat uses `psychic:hit` and `psychic:hurt`. |
| `routing` | Declares a local routing operation, field requirements and defaults, and how to assemble arguments. [Chat configuration](./chat.md#tune-local-intent-matching) |
| `tool_description` | Describes a callable task and its argument syntax for model routing. |
| `interruptible`, `resume` | Whether an ongoing task can yield to another one and resume afterward. Both default to `true`. |
| `timeout_ticks`, `cooldown_ticks` | Timeout and cooldown in ticks. Both default to zero. |
| `growth.experience_per_result` | Experience awarded per result, defaulting to zero. The action reports completed results. |

## Awakening actions and conditions {#awakening-actions-and-conditions}

Attach Saturn's awakening action to the trigger or ability that should awaken the target. Psychic registers the following types for both item and block contexts.

| Type | Registry | Parameters and effect |
| --- | --- | --- |
| `psychic:awaken` | ItemAction, BlockAction | Awakens one eligible item or block entity. `assign_owner` defaults to `true` and uses the living item holder or block action actor. Use `false` to create an ownerless companion. |
| `psychic:restore_spirit_mana` | ItemAction, BlockAction | `amount` is a Saturn numeric formula in mana points. Restoration stops at the companion's current capacity. |
| `psychic:awakened` | ItemCondition, BlockCondition | Checks whether the target is awakened. |
| `psychic:owned_by` | ItemCondition, BlockCondition | `owner` defaults to `actor`. Use `any` to require an owner or `none` to require an ownerless companion. |
| `psychic:spirit_mana` | ItemCondition, BlockCondition | Checks that an awakened target has at least `minimum` mana. |

Within a Saturn entity action, use the following to awaken the actor's main-hand item.

```json
{
  "type": "saturn:equipped_item_action",
  "slot": "mainhand",
  "action": { "type": "psychic:awaken" }
}
```

## Reuse built-in abilities

A module's `abilities` list can reference entries in `data/<namespace>/saturn/ability/<name>.json`. A module can provide abilities by themselves. A task that uses a built-in ability refers to its ID with `action.ability`. Bind the module with the ability to the same companion.

| Ability type | Configuration |
| --- | --- |
| `psychic:tool_use`, `psychic:shearing` | List NeoForge item ability names in `item_abilities` for block use. Shearing can filter targets with `entity_tag`. |
| `psychic:container`, `psychic:redstone_sensor` | Use `side` to restrict the resource handler face or redstone input face. Container task modes are `count`, `give`, and `receive`. |
| `psychic:block_pulse` | `blocks` selects block IDs or a tag. Bind it to machines that use their scheduled block tick to activate. |
| `psychic:jukebox` | Supports jukebox block entities. Task modes are `play`, `stop`, `eject`, and `status`. |
| `psychic:block_interaction` | Executes native empty-hand interaction or Saturn block actions via `on_press`, `on_hold`, and `on_release`. `max_hold_ticks` defaults to 0, which allows press only. Set `repeat_interval_ticks` for repetition. |
| `psychic:strike`, `psychic:storage` | Configure combat and loot storage. Strike defaults to a 20-tick attack interval and 32-block pursuit range. Storage `slots` accepts 1–27. |

When adding a custom container, bind `psychic:container` and `psychic:redstone_sensor` modules to its block entity type to reuse the default tasks. Use `psychic:loot_captured` in Saturn trigger listeners when you need to react to drops a companion collects after a kill.

## Mana and growth {#mana-and-growth}

A module's `task_mana` maps task IDs in its `tasks` list to costs. Each cost defaults to zero.

| Field | Unit and timing |
| --- | --- |
| `minimum_mana` | Points required to start or resume work. |
| `mana_per_second` | Points per second while the task runs. |
| `instant_mana` | Points spent on an instant task. |
| `transfer_mana` | Points spent when a task commits a discrete item transfer, such as furnace loading or returning a batch. |

Set a spirit definition's `growth_profile` to a profile ID. In the default profile, `max_level` is 10, `base_mana` is 100, and `mana_per_level` adds 10 per level above the first. `recovery_per_second` starts at 0.5 and `recovery_per_level` adds 0.05 per level. `chat_cost` is 20. `base_experience` is 80 for the first level-up, and `experience_step` adds 40 to each subsequent threshold.

## Configure the item render

Place render definitions in `assets/<namespace>/psychic/spirit_render/<name>.json` and reference them through the companion's `render` ID. Set `back`, `hover`, and `free` poses. The optional `work` pose defaults to `free`, and `back_opposite` defaults to `back` for alternate back slots. Poses support `offset`, `rotation` in degrees, `pivot`, and `scale`. In the air, the item's model is centered on the entity hitbox before these transformations. Use `item_model` for a custom resource-pack model and `align_attack` to orient the attack pose along the flight direction. Reload client resources to apply render edits.

## Extend with Java

Register a `MapCodec` for your `SpiritAction` through a `DeferredRegister` using `PsychicResourceKeys.ACTION_TYPE`. Reference the ID in `action.type`. `SpiritAction.execute` returns Saturn's `Result<Component>`. Use `SpiritReplies.ok` or `SpiritReplies.error` for translated replies. `SpiritContext.target()` exposes `SpiritTarget.Carried` or `SpiritTarget.Fixed`. Override `targets()` and `kinds()` when the action requires specific targets or task types.

Use `SpiritTasks.submit(context, execution)` for work that spans multiple ticks. `TaskExecution.tick()` returns `true` when finished. Use `started(resuming)`, `paused()`, and `stopped(reason)` for lifecycle transitions. Register capability checks with `SpiritTasks.registerRequirement` and dispatch events with `SpiritTasks.trigger`.

Use `SpiritTarget.identity()` for identity and ownership, `names()` and `names(SpiritNames)` for names, and `state()` for persistent behavior and growth. To add persistent module data, register a Saturn `DataStorage` codec in `DATA_STORAGE_TYPE`, read with `SpiritTarget.storage(id, kind)`, and save with `storage(id, value)`. Item data uses the `psychic:spirit_data` component. Block runtime and module data use the `psychic:block` attachment, while identity uses `psychic:identity`. To keep a storage ID on the original block instance, use `BlockSpiritTransfer.retainInBlock(id)`.

Protection integrations can cancel `SpiritAccessEvent`. For `psychic:extract_material`, `source()` identifies the source container position.

## Extend with KubeJS

Place callbacks in `kubejs/server_scripts/` and reference their IDs from task actions.

```js title="kubejs/server_scripts/psychic.js"
PsychicEvents.action('example:greet', event => {
  event.setReply('Ready to help.')
  event.success()
})
```

Replace the greeting task's `action` with `{"type":"psychic:script","callback":"example:greet"}` to use this callback. For work that spans multiple ticks, use `psychic:script_task` and `PsychicEvents.task`. `event.tick` counts actual running ticks starting at 1. Call `event.success()` to finish. Callbacks can read `event.player`, `event.arguments`, `event.item`, `event.blockEntity`, `event.entity`, and `event.origin` as applicable. Use Saturn's KubeJS conditions in Saturn rules when scripting awakening requirements.
