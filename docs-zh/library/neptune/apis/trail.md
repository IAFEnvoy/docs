---
title: 拖尾
sidebar_position: 6
---

# 拖尾

拖尾是挂在实体上的缎带：按 id 注册，服务端启动，客户端渲染。

| 类 | 用途 |
| --- | --- |
| `TrailRegistry` | `register(id, constructors...)` 把一个 id 映射到多个 `Function<Entity, TrailProvider>`；`registerPredicate(id, predicate)` 决定何时移除；`get(id, entity)` 与 `shouldRemove(entity, id)` 供存储层调用。 |
| `TrailManager` | 服务端入口：`addTrail(entity, id)` / `removeTrail(entity, id)`（客户端调用无效果）。 |
| `TrailProvider` | 提供拖尾当前的位置、颜色、宽度、长度、偏移与光照。 |
| `EntityTrailProvider<T>` | 默认实现；用 `EntityTrailProvider.builder()` 配 `color`、`width`、`length`、`offset`，再 `build(entity)`。 |
| `TrailHolder` / `TrailHolder.TrailPoint` | 单条拖尾的点缓冲：`getVerticalRenderPoints()`、`getHorizontalRenderPoints()`、`update(...)`。 |
| `TrailEffect` | 客户端效果：`create(entity, provider, id)`、`remove(entity, id)`，负责 tick 与渲染全部拖尾。 |
| `TrailStorage` | 存储抽象，由 `ServerTrailStorage`（按维度记录并同步）与 `ClientTrailStorage`（接收 `TrailActionPayload`）实现。 |
