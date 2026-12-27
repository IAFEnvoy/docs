---
title: "companion · Companion"
sidebar_position: 18
---

Configure commands and assistance for a recruitable character. An interaction must still offer recruitment.

`data/harbor/npco/companion/doctor.json` → `harbor:doctor`

## Fields

| Field | Description |
| --- | --- |
| `actor` / `behavior` | Actor and companion behavior IDs |
| `orders` | Available orders |
| `assist_range` / `assist_cooldown` | Assistance radius in blocks and cooldown in ticks |
| `assist_effect` / `assist_duration` / `assist_amplifier` | Effect ID, duration in ticks and zero-based amplifier |

## Example

From the bundled harbor. Use your own namespace for a copy.

```json title="data/harbor/npco/companion/doctor.json"
{
  "actor": "harbor:doctor",
  "orders": [
    "follow",
    "stay",
    "guard",
    "come",
    "dismiss"
  ],
  "behavior": "harbor:companion_follow",
  "assist_threshold": 50,
  "assist_range": 6,
  "assist_cooldown": 200,
  "assist_effect": "minecraft:regeneration",
  "assist_duration": 100,
  "assist_amplifier": 0
}
```
