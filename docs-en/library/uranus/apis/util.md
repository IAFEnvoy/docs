---
title: Utilities
sidebar_position: 7
---

# Utilities

## Objects and world

| Class | Purpose |
| --- | --- |
| `BlockUtil` | `isLadder(...)` and `isBurning(...)` for a `Block` or `BlockState`. |
| `DamageUtil` | `build(world, origin, key)` / `build(entity, key)`: a `DamageSource` reusing the origin and another damage type. |
| `SoundUtil` | Play sounds by `Identifier` (client: locally, server: broadcast); `playPlayerSound` uses the `PLAYERS` sound source. `stopSound` sends a stop packet to the level's players. |
| `VecUtil` | `createBlockPos(x, y, z)`, `createBottomCenter(x, y, z)`. |
| `RegistryHelper` | Registry lookups by key: `get`, `getEntry`, `getEnchantment`, `getDamageSource`. |
| `WorldChunkUtil` | Loaded block/chunk/entity checks (`isBlockLoaded`, `isChunkLoaded`, `isEntityBlockLoaded`, ...). |
| `EntityUtil` | See [Entities](./entity.md). |
| `PathUtil` | See [Entities](./entity.md). |

## Items

| Class | Purpose |
| --- | --- |
| `FoodUtils` | `getFoodPoints(stack, meatOnly, includeFish)` and `getFoodPoints(entity)`. |
| `ToolMaterialUtil` | Build a `ToolMaterial` from numbers: `of(uses, speed, attackDamageBonus, enchantmentLevel, repair...)`, plus a variant taking the incorrect-block tag. |
| `ISwingable` | Item hook for swings: `onEntitySwing(stack, entity)`, `onSwingHand(stack, level, x, y, z)`. |

## Math, shapes and timing

| Class | Purpose |
| --- | --- |
| `RandomHelper` | Bounded `nextInt` / `nextDouble`, `randomize(origin, ratio)`, `randomOne(list)`. |
| `ShapeBuilder` | Iterator over block positions: `getAllInSphereMutable`, `getAllInCutOffSphereMutable`, `getAllInRandomlyDistributedRangeYCutOffSphereMutable`, `getAllInCircleMutable`. |
| `Timeout` | Callbacks on the server tick: `create(waitTicks, callback)` runs once, `create(waitTicks, maxTimes, callback)` repeats. |
| `ClientUtils` | Client-side interpolation helpers and player skin-type renderers. |
| `MemorizeSupplier` | `Supplier` that computes its value once and keeps it. |
| `Consumer2`…`Consumer9`, `Function2`…`Function9`, `Predicate2`…`Predicate9` | Functional interfaces for 2-9 arguments. |
| `Tuple2`…`Tuple4` | Mutable tuples of 2-4 values. |
