---
title: Utilities
sidebar_position: 8
---

# Utilities

## Math, random and timing

| Class | Purpose |
| --- | --- |
| `MathUtil` | `positionToPitch` / `positionToYaw`, `rotationToPosition`, `lerpVec`, `rotateClockwise`, `rotateCounterClockwise`. |
| `RandomHelper` | Bounded `nextInt` / `nextDouble`, `randomize(origin, ratio)`, `rangeRand`, `randomOne(list)`. |
| `PerlinNoise` | 2D Perlin noise: `new PerlinNoise(seed, baseHeight, configs)` with `getHeight(x, y)`; `NoiseConfig` scales and weights one octave. |
| `Timeout` | Callbacks on the server tick: `create(waitTicks, callback)`, `create(waitTicks, maxTimes, callback)`, `create(waitTicks, maxTimes, callback, finalize)`. |
| `Tickable` | `tick(...)` hook used by `AbilityData` and other per-tick state. |
| `Serializable` | NBT `encode` / `decode` pair, also used by ability data components. |

## Objects and world

| Class | Purpose |
| --- | --- |
| `BannerUtil` | See [Items](./items.md). |
| `DamageUtil` | `build(world, origin, key)` and `build(entity, key)`: a `DamageSource` reusing the origin and another damage type. |
| `ParticleUtil` | `spawn3x3Particles(...)`, `spawnCircleParticles(...)`. |
| `SoundUtil` | Play sounds by id or `SoundEvent`, `playPlayerSound`, `stopSound`. |
| `VecUtil` | `createBlockPos(x, y, z)`, `createBottomCenter(x, y, z)`. |
| `RaycastHelper`, `FakeExplosionBehavior` | See [Entities](./entity.md). |

## Cosmetics

| Class | Purpose |
| --- | --- |
| `CuriosHelper` | Back and belt cosmetic registration for Curios: `registerBack(item, alone, transformer)`, `registerBelt(item, transformer)`, plus the `Item...` array overloads. `getEquippedForCosmetic(living)` and `getBack` / `getBelt` read the registry. `BackHolder`, `BeltHolder` and `Place` are its data types. |
