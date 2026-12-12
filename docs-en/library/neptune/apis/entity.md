---
title: Entities
sidebar_position: 3
---

# Entities

## Entity bases

| Class | Purpose |
| --- | --- |
| `EntityWithBossBar` | `Monster` that owns a `ServerBossEvent` (`bossBar` field) with the color passed to the constructor; adds/removes players on tracking and updates the progress from health. |
| `StagedMonsterEntityBase` | `Monster` implementing `Stage.StagedEntity`: persists a `Stage` (`setStage(Stage)`, `setStage(int)`, `getStage()`, `getStageIndex()`). |
| `EntityBuildHelper` | `build(name, factory, category, trackingRange, updateInterval, fireImmune, Dimension)` returns an `EntityType` supplier; `Dimension.PLAYER` and `Dimension.scale(scale)` help size the hitbox. |

## Helpers

| Class | Purpose |
| --- | --- |
| `EntityUtil` | `summon(...)`, `lightening(...)` (with a cosmetic variant) and `item(...)` to drop an item stack. |
| `LootUtil` | Spawn a loot table at a position: `loot(world, pos, table[, contextSet])` or the `x, y, z` overloads. Default context set is `LootContextParamSets.EMPTY`. |
| `RaycastHelper` | `raycastNearest(living, maxDistance)` returns the closest `EntityHitResult`; `raycastAll(...)` filters a box. |
| `FakeExplosionBehavior` | `ExplosionDamageCalculator` whose `shouldBlockExplode` always returns `false`, so an explosion deals damage without breaking blocks. |
