---
title: "poi · Point of interest"
sidebar_position: 11
---

Share limited workstations between residents. Put a lectern near a resident to test this definition.

`data/lantern/npco/poi/desk.json` → `lantern:desk`

## Fields

| Field | Description |
| --- | --- |
| `blocks` | Block IDs that can serve as workstations |
| `capacity` | Concurrent occupants per workstation |
| `search_radius` | Search radius in blocks |
| `reservation_timeout` | Reservation timeout in ticks |

## Example

The [complete example pack](/resources/npco/npco-town.zip) includes the referenced definitions.

```json title="data/lantern/npco/poi/desk.json"
{
  "blocks": [
    "minecraft:lectern"
  ],
  "capacity": 1,
  "search_radius": 10,
  "reservation_timeout": 200
}
```
