---
title: "anchor · Anchor"
sidebar_position: 4
---

Share a location between placements and visits. Specify feet coordinates and check the dimension, floor and headroom.

`data/harbor/npco/anchor/bakery.json` → `harbor:bakery`

## Fields

| Field | Description |
| --- | --- |
| `dimension` / `position` | Required dimension ID and three coordinates |
| `yaw` | Yaw in degrees, default 0 |
| `radius` / `safe_radius` | Arrival and safe search radii, default 2 and 0 blocks |

## Example

From the bundled harbor. Use your own namespace for a copy.

```json title="data/harbor/npco/anchor/bakery.json"
{
  "dimension": "minecraft:overworld",
  "position": [
    10,
    80,
    5
  ],
  "yaw": 0,
  "radius": 3,
  "safe_radius": 6
}
```
