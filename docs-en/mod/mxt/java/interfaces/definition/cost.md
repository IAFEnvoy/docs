---
title: Cost
---

# Cost

<span id="cost" />

`com.iafenvoy.saturn.data.cost.Cost` binds one charge to a specific payment target and amount. Register custom codecs in `SaturnRegistries.COST_TYPE` as shown in [Registries and Codecs](../../registries.md). See the [Saturn Development API](../../../../../library/saturn/development/api.md) for the shared extension contract and [Shared Data Types](../../../datapack/types/shared_data_types.md#cost) for data pack syntax.

MiXianTu provides `mxt:aura`, which defaults to charging the corresponding numeric resource in the payer's account. Callers can bind an aura store through `com.iafenvoy.mxt.data.cost.context.AuraCostContexts.withAuraSource(context, source)`. `AuraCostSources.pool(level, pos)` uses the shared aura pool at that position. `AuraCostSources.handler(handler)` uses the supplied `AuraHandler`. Extensions implement `com.iafenvoy.mxt.api.AuraCostSource` and return the bound transaction from `bind(context, aura, amount)`. Aura stores use double-precision amounts.

The origin in `CostContext.of(payer, "example:ritual")` is a diagnostic label. On the server, `CostPayment.pay(costs, context)` simulates all entries in array order and then deducts them in the same order. A failed deduction logs a warning and processing continues. See [Costs](../../../technical/cost.md).
