---
title: "combat · Combat"
sidebar_position: 14
---

An actor can reference a shared combat definition or inline it. Test one guard before tuning group targeting.

`data/lantern/npco/combat/watch.json` → `lantern:watch`

## Fields

| Field | Description |
| --- | --- |
| `targeting` | Range in blocks, interval in ticks and ordered target priorities |
| `pursuit` | Maximum pursuit distance, time before forgetting and return behavior |
| `abilities` | Ability list with type-specific range and cooldown |

## Example

The [complete example pack](/resources/npco/npco-town.zip) includes the referenced definitions.

```json title="data/lantern/npco/combat/watch.json"
{
  "targeting": {
    "range": 20,
    "interval": 10,
    "priorities": [
      "owner_attacker",
      "last_attacker",
      "allied_attacker",
      "nearest_hostile"
    ]
  },
  "pursuit": {
    "max_distance": 30,
    "forget_after": 100,
    "return_home": true
  },
  "abilities": [
    {
      "type": "melee",
      "range": 2.8,
      "cooldown": 20
    }
  ]
}
```
