---
title: 工具
sidebar_position: 8
---

# 工具

## 数学、随机与计时

| 类 | 用途 |
| --- | --- |
| `MathUtil` | `positionToPitch` / `positionToYaw`、`rotationToPosition`、`lerpVec`、`rotateClockwise`、`rotateCounterClockwise`。 |
| `RandomHelper` | 有界 `nextInt` / `nextDouble`、`randomize(origin, ratio)`、`rangeRand`、`randomOne(list)`。 |
| `PerlinNoise` | 2D Perlin 噪声：`new PerlinNoise(seed, baseHeight, configs)` 配 `getHeight(x, y)`；`NoiseConfig` 描述单个八度的缩放与权重。 |
| `Timeout` | 服务端 tick 回调：`create(waitTicks, callback)`、`create(waitTicks, maxTimes, callback)`、`create(waitTicks, maxTimes, callback, finalize)`。 |
| `Tickable` | `tick(...)` 钩子，`AbilityData` 等按 tick 推进的状态使用。 |
| `Serializable` | NBT 的 `encode` / `decode` 对，技能数据组件也用它。 |

## 对象与世界

| 类 | 用途 |
| --- | --- |
| `BannerUtil` | 见[物品](./items.md)。 |
| `DamageUtil` | `build(world, origin, key)` 与 `build(entity, key)`：复用来源、换用另一个伤害类型的 `DamageSource`。 |
| `ParticleUtil` | `spawn3x3Particles(...)`、`spawnCircleParticles(...)`。 |
| `SoundUtil` | 按 id 或 `SoundEvent` 播放、`playPlayerSound`、`stopSound`。 |
| `VecUtil` | `createBlockPos(x, y, z)`、`createBottomCenter(x, y, z)`。 |
| `RaycastHelper`、`FakeExplosionBehavior` | 见[实体](./entity.md)。 |

## 饰品

| 类 | 用途 |
| --- | --- |
| `CuriosHelper` | Curios 背饰与腰饰注册：`registerBack(item, alone, transformer)`、`registerBelt(item, transformer)`，以及接收 `Item...` 数组的重载。`getEquippedForCosmetic(living)`、`getBack` / `getBelt` 读取注册表。`BackHolder`、`BeltHolder` 与 `Place` 是它的数据类型。 |
