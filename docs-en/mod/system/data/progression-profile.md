---
title: "Player progression profiles"
sidebar_position: 11
---

Use `system:progression_profile` to share Evaluate valuation settings between [offline sign-in](../types/module/signin.md) and [unlimited selling](../types/module/value_shop.md). Set `server.progression_profile` in each module to an entry ID from this registry. The built-in modules both reference `system:default`.

System samples the player's inventory, equipped items and, optionally, unlocked recipe outputs. It deduplicates by item and components. It sorts positive valuations in ascending order and selects index `floor((sample count - 1) × percentile)`. Fewer than two valid samples gives a base valuation of zero. A stage can calibrate the result using server-side conditions.

## JSON fields

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `settings` | Object | No | Defaults below | Sampling and range settings. |
| `settings.percentile` | Number, 0.5–0.99 | No | `0.9` | `0.9` uses P90 and `0.95` uses P95. |
| `settings.lower_factor` | Finite positive number | No | `0.8` | Lower multiplier for the preferred sign-in reward range. Must be at most `upper_factor`. |
| `settings.upper_factor` | Finite positive number | No | `1.3` | Upper valuation multiplier for sign-in rewards and unlimited selling. |
| `settings.recipes` | Boolean | No | `true` | Includes static item outputs from unlocked recipes in the sample. |
| `stages` | Array of stage objects | No | `[]` | Up to 64 stages. The first matching stage applies. |
| `stages[].condition` | [Saturn entity condition](../../../library/saturn/types/condition/entity-condition.md) | No | Always matches | Checks the current player. Place an unconditional fallback last. |
| `stages[].scale` | Finite positive number | No | `1.0` | Stage valuation multiplier. |
| `stages[].minimum` | Finite non-negative number | No | `0.0` | Hard lower bound. Must be at most `maximum`. |
| `stages[].maximum` | Finite non-negative number | No | No tighter upper bound | Hard upper bound. |

## Example

```json title="data/example/system/progression_profile/staged.json"
{
  "settings": {
    "percentile": 0.95,
    "lower_factor": 0.8,
    "upper_factor": 1.3,
    "recipes": true
  },
  "stages": [
    {
      "condition": {
        "type": "saturn:advancement",
        "advancement": "minecraft:story/enter_the_nether"
      },
      "minimum": 8,
      "maximum": 80
    },
    { "maximum": 8 }
  ]
}
```

Set `"progression_profile": "example:staged"` in each module definition. Without a profile reference, sign-in uses its inline `offline` settings, and unlimited selling uses the default P90 with an optional `ceiling_multiplier`. When a profile and `ceiling_multiplier` are both present, the latter overrides the upper multiplier for unlimited selling.

## Item exchanges and recipe unlocks

The default profile samples outputs of recipes the player has unlocked. Borrowing an item can unlock recipes that still count after the item is returned. The resulting percentile can rise or fall. Set `settings.recipes` to `false` to sample only the current inventory. Items can still change hands, so gate high-value rewards on the recipient’s own progress and set a cap for each stage.
