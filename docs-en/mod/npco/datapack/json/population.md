---
title: "population · Population"
sidebar_position: 6
---

Populate several jobs around one location. Keep slot IDs stable across edits.

`data/harbor/npco/population/residents.json` → `harbor:residents`

## Fields

| Field | Description |
| --- | --- |
| `home` | Home anchor ID |
| `slots` / `pool` | Slots and weighted actor choices, weight is relative |
| `bounds` | Activity radius in blocks, default 12, maximum 256 |
| `max_active` | Nonnegative cap on active residents |
| `storage` | Defaults to ledger |

## Example

From the bundled harbor. Use your own namespace for a copy.

```json title="data/harbor/npco/population/residents.json"
{
  "home": "harbor:dock",
  "slots": [
    {
      "id": "fisher"
    },
    {
      "id": "courier"
    },
    {
      "id": "visitor"
    }
  ],
  "pool": [
    {
      "actor": "harbor:resident",
      "weight": 3
    },
    {
      "actor": "harbor:doctor",
      "weight": 1
    }
  ],
  "schedule": "harbor:town_day",
  "behavior": "harbor:wander",
  "bounds": 12,
  "max_active": 3
}
```
