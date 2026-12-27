---
title: "spawn_profile · Spawn profile"
sidebar_position: 7
---

Use for fixed spawns, random slots or replenishment. Test with low caps in a loaded area first.

`data/harbor/npco/spawn_profile/night_watch.json` → `harbor:night_watch`

## Fields

| Field | Description |
| --- | --- |
| `mode` | Required fixed, random_slots or random_replenish |
| `anchor` / `region` | Fixed mode needs an anchor, random modes also accept a region with center and radius |
| `actor_pool` | At least one actor choice |
| `min_count` / `max_count` | Random mode defaults to 0 and 4 |
| `cap_per_region` / `cap_per_dimension` / `cap_global` | Region, dimension and global caps default to 8, 32 and 64 |

## Example

From the bundled harbor. Use your own namespace for a copy.

```json title="data/harbor/npco/spawn_profile/night_watch.json"
{
  "mode": "fixed",
  "anchor": "harbor:watch",
  "dimension": "minecraft:overworld",
  "actor_pool": [
    {
      "actor": "harbor:sheep_admin",
      "weight": 1
    }
  ],
  "interval": 200,
  "cap_per_region": 1,
  "cap_per_dimension": 4,
  "cap_global": 8
}
```
