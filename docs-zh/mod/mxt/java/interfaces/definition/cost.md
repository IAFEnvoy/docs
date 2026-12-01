---
title: Cost
---

# Cost

<span id="cost" />

`com.iafenvoy.saturn.data.cost.Cost` 将一项费用绑定到确定的付款目标和金额。通过 `SaturnRegistries.COST_TYPE` 登记自定义 Codec，示例见[注册表与 Codec](../../registries.md)。通用扩展接口见 [Saturn 开发 API](../../../../../library/saturn/development/api.md)，数据包写法见[共享数据类型](../../../datapack/types/shared_data_types.md#cost)。

MiXianTu 提供 `mxt:aura`。默认从付款者的数值账户扣除该灵气对应的资源。调用方也可通过 `com.iafenvoy.mxt.data.cost.context.AuraCostContexts.withAuraSource(context, source)` 绑定灵气存储。`AuraCostSources.pool(level, pos)` 使用该坐标的共享灵气池，`AuraCostSources.handler(handler)` 使用传入的 `AuraHandler`。自定义来源实现 `com.iafenvoy.mxt.api.AuraCostSource`，由 `bind(context, aura, amount)` 返回本次付款的事务。存储通道以 double 计量。

`CostContext.of(payer, "example:ritual")` 中的来源字符串用于日志诊断。服务端可用 `CostPayment.pay(costs, context)` 结算整份费用。它按数组顺序模拟，再按同一顺序实际扣除。实扣失败会记录 WARN 并继续。详见[消耗规则](../../../technical/cost.md)。
