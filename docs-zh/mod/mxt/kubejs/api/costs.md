---
title: MxtCosts：单个消耗
description: 预检或支付一个 Cost；多个条目请用 MxtResources 的两遍顺序支付。
---

# `MxtCosts`：单个消耗

<span id="mxtcosts-单个消耗" />

`MxtCosts` 收的是**一个** `Cost`：只回答"这里付得出吗"，或者一次性把它付掉。多个条目请用 [MxtResources](./resources.md)，它把整份数组先统一模拟，再按顺序实扣；多次 `MxtCosts.consume` 各自独立检查，不能共用一次预检。

## 方法 {#方法}

| 方法 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| `check(player, definition)` | `Player`、任一种 `Cost` 写法 | `boolean` | 只回答「这里付得出吗」：只读，不改变背包、数值或灵气，客户端脚本也可以调用。 |
| `consume(player, definition)` | `Player`、任一种 `Cost` 写法 | `boolean` | 模拟失败返回 `false` 且不扣款；模拟通过后尝试实扣，实扣失败或运行时异常只 WARN，仍返回 `true`，不回滚。仅服务端：在客户端脚本中调用只记录一次警告并返回 `false`，不会改动玩家。 |
| `register(id, check, consume)` | 回调 ID、`(player, params, context) => boolean`、`(player, params, context) => void` | `void` | 注册脚本 Cost。数据包类型：`saturn:js`。 |

`check` 仅模拟。每次 `consume` 都会重新预检，并在预检通过后尝试扣除。

```js
MxtCosts.register('example:quest_token',
  (player, params, context) => {
    const needed = params.count || 1
    return player.persistentData.getInt('tokens') >= needed
  },
  (player, params, context) => {
    const needed = params.count || 1
    player.persistentData.putInt('tokens', player.persistentData.getInt('tokens') - needed)
  }
)
```

```json
{"type": "saturn:js", "id": "example:quest_token", "params": {"count": 3}}
```

脚本 Cost 需要玩家，并保持它在消耗数组中的位置；check 必须只读，consume 失败不自动退款，也不取消后续费用与业务。`Cost` 只用付款者做检查，因此回调获取的 `context` 由该付款者构建，不含事件载荷——`context.value('level')` 可用，`context.value('damage')` 不可用。

支持完整 Cost 注册表分派。当前内置类型：

```js
const examples = [
  // 消耗数值。完整写法
  { type: 'saturn:resource', resource: 'mxt:spirit_power', amount: 10 },

  // 消耗数值。兼容简写（`MxtCosts` 与 `MxtResources.consume` 都接受）。
  { id: 'mxt:spirit_power', amount: 10 },

  // 消耗灵气。付款者支付时扣该灵气度量的数值。
  { type: 'mxt:aura', aura: 'mxt:fire_aura', amount: 2 },

  // 消耗物品。items 接受物品 ID、物品 tag，或 ItemMatcher 对象。
  { type: 'saturn:item', items: ['minecraft:emerald', '#c:mystic_gems'], amount: 2 },

  // 交给脚本。id 是 MxtCosts.register 注册的回调。
  { type: 'saturn:js', id: 'example:quest_token', params: { count: 3 } },
]
```

## Saturn 详细支付接口

以下接口仅在所安装的 Saturn 构件提供详细支付结果时可用。

| 方法 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| `checkResult(player, definition)` | `Player`、任一种 `Cost` 写法 | `Result<Void>` | 模拟一次，可用 `getFailure()` 读取拒绝原因。 |
| `consumeDetailed(player, definition)` | `Player`、任一种 `Cost` 写法 | `Result<Settlement>` | 支付一次，详细结果与 [MxtResources](./resources.md) 相同。 |

## 相关 {#相关}

- 多条目一次付清：[MxtResources](./resources.md)。
- `Cost` 的形状与它扣在哪条通道上：[共享数据类型](../../datapack/types/shared_data_types.md#cost)。
- [KubeJS API 参考](../api-reference.md)。
