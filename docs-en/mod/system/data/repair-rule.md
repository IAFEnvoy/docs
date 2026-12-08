---
title: "Equipment repair rules"
sidebar_position: 12
---

A `system:repair_rule` defines eligible equipment, how much durability a repair restores and how much it costs. Reference entry IDs, `#tags` or a mixed array in `server.repairs` on the [equipment workshop](../types/module/workshop.md). Tag files belong in `data/<namespace>/tags/system/repair_rule/<path>.json`.

## JSON fields

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `item` | Vanilla ItemPredicate | Yes | — | Matches the main-hand item by item, tag or component criteria. |
| `costs` | [Saturn cost](../../../library/saturn/types/cost.md) list | Yes | — | The cost of a repair. Use `[]` for a free repair. |
| `restore` | [Saturn number provider](../../../library/saturn/types/number.md) | No | All missing durability | Durability to restore as a deterministic value or formula. The result is rounded down and capped at the missing durability. |
| `order` | Integer | No | `0` | The highest value wins among enabled matching rules. Ties are sorted by resource ID. |
| `enabled` | Boolean | No | `true` | Whether the rule can match. |
| `display_condition`, `condition` | [Saturn entity condition](../../../library/saturn/types/condition/entity-condition.md) object or array | No | Always passes | The selected rule must pass both fields. Every condition in an array must pass. |
| `activity` | Object | No | Always open | Restricts dates, weekdays or daily times in the server's business time zone with `start_date`, `end_date`, `weekdays` and `hours`. |

## Formula variables

| Variable | Meaning |
| --- | --- |
| `repair_damage` | Missing durability points. |
| `repair_max_damage` | Maximum durability points. |
| `repair_durability` | Remaining durability as a fraction from 0 to 1. |
| `repair_amount` | Durability restored by the quote, available only in `costs`. |

## Example

```json title="data/example/system/repair_rule/iron_pickaxe.json"
{
  "item": { "items": ["minecraft:iron_pickaxe"] },
  "costs": [
    { "type": "system:currency", "currency": "system:coin", "amount": "max(1, ceil(repair_amount / 16))" }
  ],
  "restore": "max(1, floor(repair_damage / 2))",
  "order": 10
}
```

Set `"repairs": ["example:iron_pickaxe", "#system:default"]` in the workshop module to prioritize this rule for iron pickaxes and keep the default repair available for other equipment. System selects the rule by item and priority first, then checks its conditions. A blocked rule or a zero restoration amount prevents a quote. Confirmation rechecks the main-hand item, module and rule conditions, then uses the frozen cost and restoration amount from the quote.
