---
title: "actor_template · Actor template"
sidebar_position: 2
---

Share appearance, factions and interactions. Omitting a field inherits it. An explicit empty array clears an inherited list.

`data/lantern/npco/actor_template/citizen.json` → `lantern:citizen`

## Fields

| Field | Description |
| --- | --- |
| `appearance` | Appearance ID |
| `factions` | Array of faction IDs |
| `scale_percent_pool` | Scale choices in percent, 100 keeps original size |
| `interactions` | Service entries with type and target |

## Example

The [complete example pack](/resources/npco/npco-town.zip) includes the referenced definitions.

```json title="data/lantern/npco/actor_template/citizen.json"
{
  "storage": "chunk",
  "appearance": "lantern:default",
  "factions": [
    "lantern:town"
  ],
  "scale_percent_pool": [
    95,
    100,
    105
  ],
  "protected": false,
  "interactions": [
    {
      "type": "dialogue",
      "target": "lantern:greet"
    }
  ]
}
```
