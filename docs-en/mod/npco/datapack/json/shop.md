---
title: "shop · Shop"
sidebar_position: 17
---

Read offers from the player's perspective. The shop sells bread and buys wheat. Keep offer keys stable when changing stock.

`data/harbor/npco/shop/bread.json` → `harbor:bread`

## Fields

| Field | Description |
| --- | --- |
| `offers` | Required offer map, each with cost and result |
| `cost` / `result` | One or two payments and one output stack |
| `stock` / `limit` | Shared stock and personal limit, default -1 for unlimited |
| `restock` | Restock interval defaults to 24000 ticks |
| `when` / `on_success` | Offer condition and actions after purchase, the shop can have its own when |

## Example

From the bundled harbor. Use your own namespace for a copy.

```json title="data/harbor/npco/shop/bread.json"
{
  "offers": {
    "bread": {
      "cost": [
        {
          "item": "minecraft:emerald",
          "count": 2
        }
      ],
      "result": {
        "item": "minecraft:bread",
        "count": 3
      },
      "stock": 12,
      "restock": 24000,
      "limit": 4
    },
    "sell_wheat": {
      "cost": [
        {
          "item": "minecraft:wheat",
          "count": 12
        }
      ],
      "result": {
        "item": "minecraft:emerald"
      },
      "stock": 8,
      "restock": 24000
    }
  }
}
```
