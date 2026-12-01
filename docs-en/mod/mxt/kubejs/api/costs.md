---
title: 'MxtCosts: A Single Cost'
description: Check or pay one Cost; for several entries use the two-pass ordered MxtResources payment.
---

# `MxtCosts`: A Single Cost

<span id="mxtcosts-a-single-cost" />

`MxtCosts` takes **one** `Cost`: it either answers "could this be paid here" or pays it in one go. For several entries use [MxtResources](./resources.md), which simulates the whole array before ordered deductions. Separate `MxtCosts.consume` calls check independently and do not share a preflight pass.

## Methods {#methods}

| Method | Parameters | Return value | Description |
| --- | --- | --- | --- |
| `check(player, definition)` | `Player`, any of the five `Cost` shapes | `boolean` | Only answers "could this be paid here": it is read-only and changes no inventory, value or aura, so a client script may call it. |
| `consume(player, definition)` | `Player`, any of the five `Cost` shapes | `boolean` | A simulation refusal returns `false` without deduction. Once simulation passes, a real failure or runtime exception only logs WARN and still returns `true`, without rollback. Server-only: on a client script it logs one warning and returns `false` without touching the player. |
| `register(id, check, consume)` | Callback ID, `(player, params, context) => boolean`, `(player, params, context) => void` | `void` | Registers a script cost. Datapack type: `saturn:js`. |

`check` only runs a simulation. Each `consume` call runs its own preflight and attempts the deduction if it passes.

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

A script cost needs a player and keeps its position in the cost array. Check must be read-only; consume failures are not refunded and do not cancel later fees or business effects. A `Cost` is checked with the payer alone, so the `context` a cost callback receives is built from that payer and carries no event payload; `context.value('level')` works, `context.value('damage')` does not.

Full cost registry dispatch is supported. The current built-in types:

```js
const examples = [
  // Spend a value. Typed cost form.
  { type: 'saturn:resource', resource: 'mxt:spirit_power', amount: 10 },

  // Spend a value. The id shorthand, accepted by MxtCosts and by MxtResources.consume.
  { id: 'mxt:spirit_power', amount: 10 },

  // Spend an aura. It charges the value that aura is measured in.
  { type: 'mxt:aura', aura: 'mxt:fire_aura', amount: 2 },

  // Spend items. items accepts an item ID, an item tag, or an ItemMatcher object.
  { type: 'saturn:item', items: ['minecraft:emerald', '#c:mystic_gems'], amount: 2 },

  // Delegate to a script. id is the callback registered with MxtCosts.register.
  { type: 'saturn:js', id: 'example:quest_token', params: { count: 3 } },
]
```

## Saturn Detailed Payment Methods

The following methods require a Saturn build that exposes detailed payment results.

| Method | Parameters | Return value | Description |
| --- | --- | --- | --- |
| `checkResult(player, definition)` | `Player`, any of the five `Cost` shapes | `Result<Void>` | Simulates one cost and exposes the refusal reason through `getFailure()`. |
| `consumeDetailed(player, definition)` | `Player`, any of the five `Cost` shapes | `Result<Settlement>` | Makes one payment and returns the same detailed result as [MxtResources](./resources.md). |

## Related {#related}

- Several entries paid in one go: [MxtResources](./resources.md).
- The `Cost` shapes and which channel each is charged to: [Shared Data Types](../../datapack/types/shared_data_types.md#cost).
- [KubeJS API Reference](../api-reference.md).
