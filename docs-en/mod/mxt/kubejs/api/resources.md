---
title: 'MxtResources: Whole Cost Arrays'
description: 'Simulate a Cost array, then deduct in order; simulation refusals stop all deductions, while real failures warn and continue.'
---

# `MxtResources`: Whole Cost Arrays

<span id="mxtresources-whole-cost-arrays" />

`MxtResources` pays several entries together. It simulates the whole `Cost` array in order before any deduction. When a deduction fails, it logs a warning and proceeds with the later entries. [MxtCosts](./costs.md)

## Methods {#methods}

| Method | Parameters | Return value | Description |
| --- | --- | --- | --- |
| `consume(entity, costs)` | a living entity, `Cost[]` | `Result<Map<Identifier, Double>>` | Diagnoses duplicate targets, then simulates and deducts in array order without merging or reordering. Simulation refusals deduct nothing; real failures only warn and continue. |

`costs` is the **unified `Cost` array**: all five shapes can be written directly, and the older `{"id": ..., "amount": ...}` shorthand still works (it is read as `saturn:resource`). The payer has to be a **living entity** — it does not have to be a player, but `saturn:item` (which needs a player's inventory) and `saturn:js` (which needs a player) are unpayable for a non-player payer. An entry that cannot be decoded fails the call rather than being dropped silently.

```js
const result = MxtResources.consume(player, [
  { id: 'mxt:spirit_power', amount: 10 },
  { type: 'mxt:aura', aura: 'mxt:fire_aura', amount: 'level + 2' }
])

if (result.getFailure().isEmpty()) {
  console.info(`Deducted: ${result.getData().orElse({})}`)
} else {
  const failure = result.getFailure().get()
  console.warn(`Payment refused: ${failure.name()}`)
}
```

`getData()` totals known numeric debits. The call succeeds once preflight passes and deduction attempts finish, including when some deductions fail. If preflight fails, `getFailure()` returns the reason. To read the resource ID when available, use `getFailure().flatMap(failure => failure.resource())`.

## Saturn Detailed Payment Methods

Use `SaturnResources.consumeDetailed` to read the full payment result.

| Method | Parameters | Return value | Description |
| --- | --- | --- | --- |
| `consumeDetailed(entity, costs)` | a living entity, `Cost[]` | `Result<Settlement>` | Runs one payment and reports known debits and deduction issues. |

On a successful `consumeDetailed` call, `resources()` totals the known account debits, `debits()` lists known deductions, and `issues()` lists deduction problems in execution order. Each issue provides `target()` and `failure()`. A failed preflight returns its reason from `getFailure()`. Call only `consumeDetailed` when you need this information, as each call starts a payment.

## Related {#related}

- A single `Cost` and its five shapes: [MxtCosts](./costs.md) and [Shared Data Types](../../datapack/types/shared_data_types.md#cost).
- Which channel a cost is charged to (the payer, the aura pool underfoot, a block's own stock): [Shared Data Types](../../datapack/types/shared_data_types.md#cost).
- The values behind it: [MxtValues](./values.md) and [`resource`](../../../../library/saturn/data/resource.md).
- [KubeJS API Reference](../api-reference.md).
