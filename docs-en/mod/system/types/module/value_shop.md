---
title: "Unlimited selling"
sidebar_position: 10
---

`system:value_shop` adds unlimited-stock offers to the System shop based on Evaluate values. Searches generate candidates for the same shop page that shows fixed offers. The built-in `system:value_shop` definition ships with the mod and can be enabled by the server administrator.

## JSON fields

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | Yes | — | `system:value_shop`. |
| `currency` | [Currency](../../data/currency.md) ID | Yes | — | Payment currency. |
| `progression_profile` | [Progression profile](../../data/progression-profile.md) ID | No | Built-in P90 settings | Sets the percentile, recipe sampling and stage limits. The supplied module definition references `system:default`. |
| `ceiling_multiplier` | Number, 0.000001–10⁹ | No | The profile's `upper_factor` | Overrides the sales ceiling multiplier. |
| `value_per_currency` | Number, 0.000001–10⁹ | No | `1.0` | Evaluate value per currency unit. |
| `price_multiplier` | Number, 0.000001–10⁹ | No | `1.0` | Sale price multiplier, independent of the item's unlock ceiling. |
| `items` | Saturn item matcher | No | All items | Accepts item IDs, `#tags`, mixed arrays or matcher objects. |
| `excluded_items` | Saturn item matcher | No | `[]` | Excludes matching items, taking precedence over `items`. |
| `hide_fixed` | Boolean | No | `true` | Hides duplicates of fixed items that can still be purchased. |

## Example

```json title="data/example/system/system_module/value_shop.json"
{
  "server": {
    "type": "system:value_shop",
    "currency": "system:coin",
    "progression_profile": "system:default",
    "items": ["#minecraft:planks", "minecraft:iron_ingot"]
  },
  "client": "system:shop"
}
```

The unit price is `ceil(value / value_per_currency × price_multiplier)`. Searches generate unlimited-stock offers when the player has a positive progression valuation. The progression ceiling applies to unlimited selling. The separate `system:value_buyback` module uses its own eligibility rules.
