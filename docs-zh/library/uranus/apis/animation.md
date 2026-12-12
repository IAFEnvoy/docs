---
title: 动画
sidebar_position: 2
---

# 动画

动画定义在服务端，按 id 同步，由客户端按实体播放。

| 类 | 用途 |
| --- | --- |
| `Animation` | 一条动画：数字 id 加持续 tick 数。`create(duration)` 自动分配 id，`create(id, duration)` 使用指定 id。 |
| `IAnimatedEntity` | 实体侧接口：当前动画、当前 tick，以及该实体可播放的 `Animation[]`。`NO_ANIMATION` 是空动画。 |
| `AnimationHandler` | 单例（`INSTANCE`）。`sendAnimationMessage(entity, animation)` 设置并广播动画；`updateAnimations(entity)` 推进 tick 并触发事件。 |
| `AnimationAI` | 播放一条动画的原版 `Goal`；重写 `getAnimation()`，可选重写 `isAutomatic()` 与 `shouldAnimate()`。 |
| `AnimationEvent.Start` | 动画开始时发布，可取消。 |
| `AnimationEvent.Tick` | 动画每 tick 发布，带当前 tick。 |

在实体的 tick 中调用 `updateAnimations` 推进状态，它会在 NeoForge 事件总线上发布 `AnimationEvent.Start` / `AnimationEvent.Tick`。客户端收到的是动画**下标**（`AnimationPayload`），所以 `IAnimatedEntity#getAnimations()` 返回的数组必须保持稳定。
