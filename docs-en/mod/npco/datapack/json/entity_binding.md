---
title: "entity_binding · Entity binding"
sidebar_position: 8
---

Add services to existing mobs. When several bindings match, only the highest ranked binding in each exclusive group applies.

`data/harbor/npco/entity_binding/villager_guide.json` → `harbor:villager_guide`

## Fields

| Field | Description |
| --- | --- |
| `targets` | At least one selector using entity, tag or family |
| `when` | Optional condition rechecked on selection |
| `priority` / `exclusive_group` | Priority defaults to 0, group is a resource ID |
| `interactions` | Array of services such as dialogue and shop |

## Example

From the bundled harbor. Use your own namespace for a copy.

```json title="data/harbor/npco/entity_binding/villager_guide.json"
{
  "targets": [
    {
      "entity": "minecraft:villager"
    }
  ],
  "priority": 10,
  "interactions": [
    {
      "type": "dialogue",
      "target": "harbor:villager_greeting",
      "priority": 10
    }
  ]
}
```
