---
title: Abilities
sidebar_position: 2
---

# Abilities

An ability is a registered `Ability` instance inside a registered `AbilityCategory`. Both are custom registries (`neptune:ability_category`, `neptune:ability`) created in `NeptuneRegistries` and offered to mods through `RegisterEvent`.

| Class | Purpose |
| --- | --- |
| `Ability<T>` | Sealed base: category, icon, `onInit`, `onApply`, apply sound, primary/secondary cooldown. Subclasses are `InstantAbility`, `DelayAbility`, `IntervalAbility`, `PersistAbility` and `DummyAbility`. |
| `InstantAbility` | Applies once. |
| `DelayAbility` | Applies after `setDelay(ticks)`. |
| `IntervalAbility` | Applies every `setInterval(...)` for `setTimes(...)` repeats. |
| `PersistAbility` | Toggled ability: `onTick`, `onUnapply`, `setUnapplySound`; `unapply(...)` / `tick(...)` drive the state. |
| `DummyAbility` | Does nothing. `neptune:empty` is the registry default and `DummyAbility.EMPTY` its instance. |
| `AbilityCategory` | Color and display flag for a group of abilities; `getAbilities`, `randomOne`, `byId`. `neptune:empty` is the default category. |
| `AbilityData` | Per-entity state, stored in the `neptune:ability` attachment: enabled categories, one `SingleAbilityData` per category and extra `Serializable` components. `AbilityData.get(living)` reads it. |
| `AbilityData.SingleAbilityData` | State of one category: active ability, cooldowns, enable/disable, `onKeyPressed`. |
| `AbilityDataHolder` | Context passed to `onApply`: entity, level, `processDamage`, `processProjectile`, `cancel`, `cooldown`. |
| `AbilityKeybindings` | Client only. `registerKeyBinding(category, KeyMapping)`; a press sends `AbilityKeybindingSyncPayload` to the server. |
| `AbilityHudRenderer` | Client only. `render(client, guiGraphics)` draws the enabled categories and their cooldowns. |
| `AbilityCommand` | Registers `/ability <targets> enable\|disable <category>`; `AbilitySuggestions` supplies the ids. |
| `AbilityStateChangeEvent` | NeoForge event fired when a player enables or disables an ability. |

Other mods register categories and abilities from `RegisterEvent`, keyed by `NeptuneRegistries.ABILITY_CATEGORY_KEY` and `NeptuneRegistries.ABILITY_KEY`.

`Ability#init` runs for every registered ability during `FMLCommonSetupEvent`. Items made by downstream mods can carry `neptune:ability`, `neptune:ability_category` and `neptune:active`, registered in `NeptuneDataComponents`.
