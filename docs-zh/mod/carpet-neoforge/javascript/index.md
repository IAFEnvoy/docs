---
title: JavaScript 脚本
description: 安装 Rhino，执行第一个脚本，并查阅 Carpet JavaScript API。
slug: /mod/carpet-neoforge/javascript
---

Carpet (NeoForge) 通过 Rhino 执行服务端 JavaScript 应用。本文适用于 Minecraft `26.1.2` 上的 Carpet `1.0-beta.2`。

## 启用脚本

1. 在专用服务器或运行单人世界的 NeoForge 实例中，与 Carpet 一起安装对应版本的 [Rhino](https://www.curseforge.com/minecraft/mc-mods/rhino)。
2. 启动服务器或重新启动游戏。
3. 使用有脚本执行权限的命令来源执行 `/script run mc.entities.player('all').length`，返回当前在线玩家数。

缺少 Rhino 时，`/script` 不可用，Carpet 的其他功能仍可使用。`commandScript` 控制 `/script` 的使用权限，`commandScriptACE` 控制直接执行代码和管理应用的权限，默认值为 `ops`。

## 选择脚本的运行方式

| 要做什么 | 从这里开始 |
| --- | --- |
| 在游戏中试一行表达式 | `/script run mc.server.current_dimension()` |
| 将代码保存成文件、注册命令或共用库 | [应用与命令](/docs/mod/carpet-neoforge/javascript/apps) |
| 在玩家加入时或若干 tick 后执行代码 | [事件与调度](/docs/mod/carpet-neoforge/javascript/events) |
| 查找世界、实体、物品栏、服务端或计分板函数 | [API 参考](/docs/mod/carpet-neoforge/javascript/api/) |

## 从 Scarpet 迁移

将 `.sc` 应用改写为 `.js`，将 `.scl` 库改写为 `.lib.js`。变量、数组、对象、控制流和函数使用 JavaScript 语法。需要延迟执行或切换执行上下文时，给 API 传入 JavaScript 函数。

与 Minecraft 交互的函数大多沿用原有 Carpet 名称。例如，用 `mc.entities.query(player, "pos")` 读取玩家坐标。数组、普通对象及 Minecraft 对象句柄的传递方式见 [API 参考](/docs/mod/carpet-neoforge/javascript/api/)。
