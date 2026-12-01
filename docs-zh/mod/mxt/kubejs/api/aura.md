---
title: MxtAura：世界灵气
description: 查询某个位置解析后的世界灵气，并添加或移除服务端的持久化灵气区域。
---

# `MxtAura`：世界灵气

<span id="mxtaura-世界灵气" />

`MxtAura` 是脚本读世界灵气的入口，也是唯一能从脚本**写**世界灵气的入口：它给服务端添加持久化的长方体区域，用来表达"这片地方从现在起有这种灵气"。区域本身由数据包里的 [`aura_zone`](../../datapack/json/aura_zone.md) 定义，脚本只是摆位置。

## 方法 {#方法}

| 方法 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| `get(level, pos)` | 服务端 `Level`、`BlockPos` | `AuraResult` 或 `null` | 查询服务端指定坐标的灵气。传入客户端世界时返回 `null`。 |
| `getLocal()` | 无 | `AuraClientState.Snapshot` 或 `null` | 在客户端读取服务端最近一次发送的本地玩家原始采样。切换世界后重新等待采样。 |
| `addBox(level, zone, minX, minY, minZ, maxX, maxY, maxZ, priority)` | 服务端 `Level`、已加载 aura zone ID、两个方块坐标、整数优先级 | `string` | 添加持久化长方体区域，返回生成的区域 ID。 |
| `remove(level, area)` | 服务端 `Level`、`addBox` 返回的区域 ID | `boolean` | 删除对应持久化区域。 |

`addBox` 仅接受 `ServerLevel`，且 `zone` 必须是已加载的 `aura_zone` 数据包 ID；否则抛出异常。`AuraResult` 常用只读方法：`aura()`、`concentration()`、`maximum()`、`regenPerTick()`、`cultivationSpeed()`、`source()`、`sourceKind()`、`suppressCultivate()`。

`aura()` 和其中的池都是只读快照。需要临时计算时可对单个池调用 `copy()`。服务端查询可以补初始化已经加载的区块灵气池。

本地采样的 `source()` 通过 Java `Optional` 返回区域 Holder。`actual()` 与 `environment()` 分别返回实际灵气与环境灵气的只读池映射，也可以调用 `actualConcentration()` 和 `environmentConcentration()` 读取各自的总量。已收到的空采样会返回采样对象。首次收包前、切换世界后尚未收包时、断线后或在服务端调用时返回 `null`。客户端 HUD 单独对采样做插值。

```js
// kubejs/server_scripts/mxt_aura.js
const aura = MxtAura.get(player.level(), player.blockPosition())
if (aura.suppressCultivate()) {
  console.info('cultivation is suppressed here')
}

const area = MxtAura.addBox(player.level(), 'example:fire_vein',
  -8, 60, -8, 8, 72, 8, 10)
// 之后可以随时收回：
MxtAura.remove(player.level(), area)
```

```js
// kubejs/client_scripts/mxt_aura.js
function readLocalAura() {
  const sample = MxtAura.getLocal()
  return sample == null ? null : sample.actualConcentration()
}
```

## 相关 {#相关}

- 数据包侧：[灵气区域 `aura_zone`](../../datapack/json/aura_zone.md)、[灵气身份 `aura`](../../datapack/json/aura.md)、[方块灵气 `block_aura`](../../datapack/json/block_aura.md)、[物品灵气 `item_aura`](../../datapack/json/item_aura.md)。
- 灵气与元素的关系：[MxtElements](./elements.md)；灵气池的分配与算法：[灵气](../../technical/aura.md)。
- [KubeJS API 参考](../api-reference.md)。
