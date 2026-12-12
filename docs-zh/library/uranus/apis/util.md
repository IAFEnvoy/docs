---
title: 工具
sidebar_position: 7
---

# 工具

## 对象与世界

| 类 | 用途 |
| --- | --- |
| `BlockUtil` | 对 `Block` 或 `BlockState` 的 `isLadder(...)` 与 `isBurning(...)`。 |
| `DamageUtil` | `build(world, origin, key)` / `build(entity, key)`：复用来源、换用另一个伤害类型的 `DamageSource`。 |
| `SoundUtil` | 按 `Identifier` 播放声音（客户端本地播放，服务端广播）；`playPlayerSound` 使用 `PLAYERS` 音源。`stopSound` 向该维度的玩家发送停止包。 |
| `VecUtil` | `createBlockPos(x, y, z)`、`createBottomCenter(x, y, z)`。 |
| `RegistryHelper` | 按 key 查注册表：`get`、`getEntry`、`getEnchantment`、`getDamageSource`。 |
| `WorldChunkUtil` | 区块/方块/实体是否加载的判定（`isBlockLoaded`、`isChunkLoaded`、`isEntityBlockLoaded` 等）。 |
| `EntityUtil` | 见[实体](./entity.md)。 |
| `PathUtil` | 见[实体](./entity.md)。 |

## 物品

| 类 | 用途 |
| --- | --- |
| `FoodUtils` | `getFoodPoints(stack, meatOnly, includeFish)` 与 `getFoodPoints(entity)`。 |
| `ToolMaterialUtil` | 用数值构造 `ToolMaterial`：`of(uses, speed, attackDamageBonus, enchantmentLevel, repair...)`，另有带错误方块标签的变体。 |
| `ISwingable` | 物品挥动钩子：`onEntitySwing(stack, entity)`、`onSwingHand(stack, level, x, y, z)`。 |

## 数学、形状与计时

| 类 | 用途 |
| --- | --- |
| `RandomHelper` | 有界 `nextInt` / `nextDouble`、`randomize(origin, ratio)`、`randomOne(list)`。 |
| `ShapeBuilder` | 方块坐标迭代器：`getAllInSphereMutable`、`getAllInCutOffSphereMutable`、`getAllInRandomlyDistributedRangeYCutOffSphereMutable`、`getAllInCircleMutable`。 |
| `Timeout` | 服务端 tick 回调：`create(waitTicks, callback)` 执行一次，`create(waitTicks, maxTimes, callback)` 重复。 |
| `ClientUtils` | 客户端插值工具与玩家皮肤类型渲染器。 |
| `MemorizeSupplier` | 只计算一次并缓存结果的 `Supplier`。 |
| `Consumer2`…`Consumer9`、`Function2`…`Function9`、`Predicate2`…`Predicate9` | 2-9 个参数的函数式接口。 |
| `Tuple2`…`Tuple4` | 2-4 个值的可变元组。 |
