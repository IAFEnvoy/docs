---
title: "placement · Placement"
sidebar_position: 5
---

Place a resident at a fixed counter. Create another placement with a different anchor for a second counter.

`data/harbor/npco/placement/baker.json` → `harbor:baker`

## Fields

| Field | Description |
| --- | --- |
| `actor` / `anchor` | Actor and anchor IDs |
| `behavior` | Optional behavior for this placement |
| `bindings` | Map local service names to targets, here counter selects the bakery |

## Example

From the bundled harbor. Use your own namespace for a copy.

```json title="data/harbor/npco/placement/baker.json"
{
  "actor": "harbor:baker",
  "anchor": "harbor:bakery",
  "behavior": "harbor:stand",
  "bindings": {
    "counter": {
      "type": "shop",
      "id": "harbor:bread"
    }
  }
}
```
