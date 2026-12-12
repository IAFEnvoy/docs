---
title: 实体
sidebar_position: 3
---

# 实体

## 实体基类

| 类 | 用途 |
| --- | --- |
| `EntityWithBossBar` | 自带 `ServerBossEvent`（`bossBar` 字段）的 `Monster`，颜色由构造函数传入；按追踪状态增删玩家，并用生命值更新进度。 |
| `StagedMonsterEntityBase` | 实现 `Stage.StagedEntity` 的 `Monster`：持久化 `Stage`（`setStage(Stage)`、`setStage(int)`、`getStage()`、`getStageIndex()`）。 |
| `EntityBuildHelper` | `build(name, factory, category, trackingRange, updateInterval, fireImmune, Dimension)` 返回 `EntityType` 供应器；`Dimension.PLAYER` 与 `Dimension.scale(scale)` 用于设定碰撞箱尺寸。 |

## 工具

| 类 | 用途 |
| --- | --- |
| `EntityUtil` | `summon(...)`、`lightening(...)`（含仅视觉效果的重载）与 `item(...)` 掉落物品。 |
| `LootUtil` | 在指定位置生成战利品表：`loot(world, pos, table[, contextSet])` 或 `x, y, z` 重载，默认上下文为 `LootContextParamSets.EMPTY`。 |
| `RaycastHelper` | `raycastNearest(living, maxDistance)` 返回最近的 `EntityHitResult`；`raycastAll(...)` 按碰撞箱过滤。 |
| `FakeExplosionBehavior` | `ExplosionDamageCalculator`，其 `shouldBlockExplode` 恒为 `false`，所以爆炸只造成伤害、不破坏方块。 |
