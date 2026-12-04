---
title: API 参考
description: 查阅 Carpet JavaScript API 的命名空间、值类型和回调约定。
sidebar_position: 0
---

本文适用于使用 Rhino 的 Carpet `1.0-beta.2`。表格给出常用调用签名，各页还按用途列出相关函数名称，方便按命名空间查找。

| 命名空间 | 用途 |
| --- | --- |
| [`mc.world`](/docs/mod/carpet-neoforge/javascript/api/world) | 方块、坐标、标签、扫描与世界状态 |
| [`mc.entities`](/docs/mod/carpet-neoforge/javascript/api/entities) | 玩家、实体查找、属性与生成 |
| [`mc.inventory`](/docs/mod/carpet-neoforge/javascript/api/inventory) | 物品、容器、槽位、配方与界面 |
| [`mc.server`、`mc.tasks`、`mc.util`](/docs/mod/carpet-neoforge/javascript/api/server) | 命令、维度、调度、NBT 与工具函数 |
| [`mc.scoreboard`](/docs/mod/carpet-neoforge/javascript/api/scoreboard) | 计分项、分数、队伍与 Boss 栏 |
| [`mc.events`](/docs/mod/carpet-neoforge/javascript/events) | 事件回调、取消操作及实体事件示例 |

## 调用约定

`mc.entities.player("all")` 这样的函数也可能有 `mc.player("all")` 和 `player("all")` 等别名。在共享代码中可用分组名称明确函数来源。表格里的 `[argument]` 表示可选参数，`...args` 表示额外参数。

| 值 | JavaScript 表示 |
| --- | --- |
| 布尔值、数字、字符串 | 对应的 JavaScript 基本类型。 |
| 列表 | JavaScript 数组。坐标通常以 `[x, y, z]` 返回。 |
| 字符串键的映射 | 普通 JavaScript 对象，可用于应用配置或方块状态属性。 |
| 缺失值 | 通常为 `null`，读取结果前可以先检查。 |
| 实体、方块、NBT、界面或任务 | Carpet 句柄，可传回相应的 API。通过 `.type` 查看类型，通过 `String(handle)` 获取文本表示。 |

```js
const players = mc.entities.player("all");
const names = players.map(player => mc.entities.query(player, "name"));
console.log(names.join(", "));
```

需要延迟执行或切换上下文的 API 要传入函数。例如，`mc.server.in_dimension("minecraft:the_nether", () => mc.world.block(0, 64, 0))` 会在下界读取方块。如果先调用 `block(...)` 再传入结果，读取发生在当前维度。

## 运行限制

脚本可调用 Carpet 暴露的 Minecraft 函数。Rhino 不开放任意 Java 类。Carpet 会限制 JavaScript 的执行量，拒绝跨 API 传递循环引用或嵌套过深的数据。批量编辑较大的区域时，可用[延迟回调](/docs/mod/carpet-neoforge/javascript/events)分批执行。
