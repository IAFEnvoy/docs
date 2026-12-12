---
title: Registries
sidebar_position: 9
---

# Registries

| Class | Purpose |
| --- | --- |
| `Neptune` | Mod entry: `MOD_ID`, `LOGGER`, `Neptune.id(path)`; registers the deferred registers and runs `Ability#init` for every registered ability. |
| `NeptuneRegistries` | The two custom registries: `ABILITY_CATEGORY` and `ABILITY` (default entry `neptune:empty`), their `ResourceKey`s and the `NewRegistryEvent` hook that registers them. |
| `NeptuneAttachments` | `neptune:ability` attachment holding `AbilityData`; serialized, synced and copied on death, ticked from `onLivingTick`. |
| `NeptuneDataComponents` | Item components `neptune:ability`, `neptune:ability_category` and `neptune:active`. |
| `NeptuneItems`, `NeptuneBlocks`, `NeptuneBlockEntities` | The `neptune:weapon_desk` item, block and block entity. |
| `NeptuneRecipes` | Recipe type and serializer registers for `WeaponDeskRecipe`. |
| `NeptuneScreenHandlers` | The `neptune:weapon_desk` menu type. |
| `NeptuneTags` | Item tags `neptune:render/big_weapon` and `neptune:render/reverse_weapon`. |
