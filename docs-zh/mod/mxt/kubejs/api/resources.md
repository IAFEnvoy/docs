---
title: MxtResources：整份消耗
description: 统一模拟 Cost 数组，再按顺序实扣；模拟失败整笔不扣，实扣失败只 WARN 并继续。
---

# `MxtResources`：整份消耗

<span id="mxtresources-整份消耗" />

`MxtResources` 用于处理完整 `Cost` 数组：按顺序模拟全部条目，通过后再逐条实际扣除。实际扣除失败时仅记录 WARN，后续费用与业务继续，不回滚或取消。单个 `Cost` 的操作见 [MxtCosts](./costs.md)。

## 方法 {#方法}

| 方法 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| `consume(entity, costs)` | 活着的实体、`Cost[]` | `Result<Map<Identifier, Double>>` | 重复目标诊断后按数组原序模拟和实扣，不合并、不重排。模拟失败不扣，实扣失败只 WARN 并继续。 |

`costs` 使用统一的 `Cost` 数组，支持五种写法；`{"id": ..., "amount": ...}` 简写解析为 `saturn:resource`。付款者必须是存活的实体；`saturn:item` 需要玩家背包，`saturn:js` 需要玩家，因此这两种类型对非玩家付款者返回无法支付。任一条目无法解码时，本次调用失败，不忽略该条目。

```js
const result = MxtResources.consume(player, [
  { id: 'mxt:spirit_power', amount: 10 },
  { type: 'mxt:aura', aura: 'mxt:fire_aura', amount: 'level + 2' }
])

if (result.getFailure().isEmpty()) {
  console.info(`已扣除: ${result.getData().orElse({})}`)
} else {
  const failure = result.getFailure().get()
  console.warn(`支付被拒绝: ${failure.name()}`)
}
```

`getData()` 汇总已知的实际数值扣款。模拟通过、实扣尝试结束后即返回成功，部分实扣失败也可能得到成功结果。模拟失败时，`getFailure()` 返回拒绝原因。原因包含数值 ID 时，可用 `getFailure().flatMap(failure => failure.resource())` 读取。

## Saturn 详细支付接口

通过 `SaturnResources.consumeDetailed` 读取完整的支付结果。

| 方法 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| `consumeDetailed(entity, costs)` | 活着的实体、`Cost[]` | `Result<Settlement>` | 支付一次，同时报告已知扣款和实扣失败。 |

`consumeDetailed` 成功时，`resources()` 汇总数值账目，`debits()` 返回已知扣款，`issues()` 按执行顺序列出实扣问题。每项提供 `target()` 和 `failure()`。预检拒绝时直接从 `getFailure()` 读取原因。需要详细结果时只调用 `consumeDetailed`，每次调用都会发起一笔支付。

## 相关 {#相关}

- 单个 `Cost` 与它的五种写法：[MxtCosts](./costs.md)、[共享数据类型](../../datapack/types/shared_data_types.md#cost)。
- 扣在哪个通道上（付款者、脚下灵气池、方块库存）：[共享数据类型](../../datapack/types/shared_data_types.md#cost)。
- 数值本身：[MxtValues](./values.md)、[数值 `resource`](../../../../library/saturn/data/resource.md)。
- [KubeJS API 参考](../api-reference.md)。
