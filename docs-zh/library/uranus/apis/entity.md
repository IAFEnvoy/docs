---
title: 实体
sidebar_position: 4
---

# 实体

## 碰撞

| 类 | 用途 |
| --- | --- |
| `ICustomCollisions` | 标记在自行处理方块碰撞的实体上。 |
| `CustomCollisionsNavigator` | 给上述实体用的 `GroundPathNavigation`。 |
| `CustomCollisionsNodeProcessor` | 该导航器使用的节点求值器。 |
| `CustomCollisionsBlockCollisions` | 同一批实体的碰撞箱迭代器。 |

## 寻路

异步 A* 实现在 `com.iafenvoy.uranus.object.entity.pathfinding.raycoms` 下，任务跑在共享线程池上。

| 类 | 用途 |
| --- | --- |
| `AdvancedPathNavigate` | 替代 `PathNavigation`：创建任务、记录目标并驱动 tick。`MovementType` 选择任务类型。 |
| `AbstractAdvancedPathNavigate` | 抽象基类，提供 `moveToXYZ`、`moveAwayFromXYZ`、`moveToLivingEntity`、`moveToRandomPos` 与 `RestrictionType`。 |
| `PathResult` | 单个任务的句柄：`isInProgress`、`hasPath`、`getPath`、`getStatus`、`startJob`。 |
| `AbstractPathJob`、`PathJobMoveToLocation`、`PathJobMoveAwayFromLocation`、`PathJobRandomPos` | 各任务实现。 |
| `MNode`、`PathPointExtended` | 搜索节点与结果路径中的节点。 |
| `PathingOptions` | 门、铁轨、藤蔓、游泳、攀爬与飞行的开关。 |
| `PathingStuckHandler` | 卡住恢复：破坏方块、放梯子、搭叶桥、传送与伤害。 |
| `ChunkCache`、`SurfaceType`、`Pathfinding`、`PathfindingConstants` | 区块快照、表面分类、共享线程池与方向常量。 |
| `PathFindingStatus` | 任务状态。 |
| `IAdvancedPathingMob`、`IPassabilityNavigator`、`IStuckHandler`、`ITallWalker`、`ICustomSizeNavigator` | 由实体或第三方寻路代码实现的钩子。 |

## 工具

| 类 | 用途 |
| --- | --- |
| `PathUtil` | 路径节点类型工具：`getDanger(type)`、`getAiPathNodeType(state, level, pos)`。 |
| `EntityUtil` | `summon(...)`、`lightening(...)`、`item(...)` 生成工具。 |
| `IIntermittentEntity` | 播放间歇动画的实体。 |
