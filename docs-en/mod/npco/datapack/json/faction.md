---
title: "faction · Faction"
sidebar_position: 13
---

Add the faction to the actor's factions list. Define each perspective and check guard targeting.

`data/lantern/npco/faction/watch.json` → `lantern:watch`

## Fields

| Field | Description |
| --- | --- |
| `relations` | Faction IDs mapped to scores, positive for friendly and negative for hostile |

## Example

The [complete example pack](/resources/npco/npco-town.zip) includes the referenced definitions.

```json title="data/lantern/npco/faction/watch.json"
{
  "relations": {
    "lantern:raiders": -100,
    "lantern:town": 100
  }
}
```
