---
title: 事件与调度
description: 注册服务端或实体事件，取消支持的操作，并安排 JavaScript 回调。
sidebar_position: 2
---

应用中名为 `__on_<event>` 的函数会自动注册。下面的应用会在玩家加入后等待 20 tick，再记录玩家名和 UUID。

```js title="scripts/join_log.js"
function __config() {
  return {scope: "global"};
}

function __on_player_connects(player) {
  const name = mc.entities.query(player, "name");
  const uuid = mc.entities.query(player, "uuid");
  mc.server.schedule(20, () => console.log("Player joined", name, uuid));
}
```

将文件放进世界的 `scripts/` 目录并执行 `/script load join_log`。延迟以服务端 tick 为单位，20 TPS 时 20 tick 约为一秒。也可以用 `mc.server.schedule(delay, callback, ...args)` 在回调后面附加参数。卸载应用时会移除它安排的回调。

## 在运行时注册或移除回调

| 函数 | 用途 |
| --- | --- |
| `mc.events.on(name, callback)` | 为指定事件注册函数，按事件要求的顺序声明回调参数。 |
| `mc.events.exists(name)` | 检查是否识别该事件名。 |
| `mc.events.off(name)` | 移除当前应用为该事件注册的回调。 |

`player_breaks_block`、`explosion` 等事件支持取消。回调返回字符串 `"cancel"` 时会阻止相应操作。下面的示例拦截玩家破坏钻石块的操作。

```js
function __on_player_breaks_block(player, block) {
  if (String(block) === "diamond_block") return "cancel";
}
```

## 常用内置事件

| 事件 | 回调参数顺序 | 触发时机 |
| --- | --- | --- |
| `server_starts`、`server_shuts_down` | 无 | 服务器或单人世界启动、关闭。 |
| `tick` | 无 | 服务端正常 tick。 |
| `player_connects` | `player` | 玩家加入。 |
| `player_disconnects` | `player, reason` | 玩家离开。 |
| `player_dies`、`player_respawns` | `player` | 玩家死亡或开始重生。 |
| `player_changes_dimension` | `player, fromPos, fromDimension, toPos, toDimension` | 玩家传送时提供维度和位置。`toPos` 可能为 `null`。 |
| `player_message` | `player, message` | 玩家发送聊天消息。支持取消。 |
| `player_breaks_block` | `player, block` | 玩家尝试破坏方块。支持取消。 |
| `player_attacks_entity` | `player, target` | 玩家攻击实体。支持取消。 |
| `explosion` | `center, power, source, attacker, blockInteraction, fire` | 爆炸开始前。支持取消。 |
| `chunk_unloaded` | `x, z` | 区块卸载。参数是区块起始方块的坐标。 |

应用实例启动时的初始化可以放在 `__on_start()` 中，手动加载应用时也会调用。`server_starts` 随服务器生命周期触发。

## 监听单个实体

`mc.entities.entity_event(entity, event, callback)` 将回调绑定到实体句柄。下面的函数会在被监听的实体死亡时记录其类型和伤害来源。

```js
function watch(entity) {
  mc.entities.entity_event(entity, "on_death", (deadEntity, cause) => {
    console.log(mc.entities.query(deadEntity, "type"), cause);
  });
}
```

常用的实体事件有 `on_tick`、`on_removed`、`on_death`、`on_damaged` 和 `on_move`，首个参数都是实体句柄。`on_death` 还传入伤害来源名称，`on_damaged` 还传入伤害值、来源名称和攻击者，`on_move` 则传入先前的速度向量、旧位置和新位置。把回调改为 `null` 可解除当前应用对该实体和事件的监听。
