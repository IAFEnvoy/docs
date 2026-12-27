---
title: "actor · Actor"
sidebar_position: 1
---

Define a summonable character. Run /npc summon lantern:resident to check its name and interactions.

`data/lantern/npco/actor/resident.json` → `lantern:resident`

## Fields

| Field | Description |
| --- | --- |
| `extends` | Optional actor template ID |
| `storage` | Use chunk for entity saves or ledger for reconstruction |
| `name_pool` / `equipment_pool` | Optional arrays of names and equipment |
| `initial_samples` / `on_initialize` | Sample instance variables before first-time actions |
| `persistent_attachments` | List serializable attachment IDs for ledger reconstruction |

## Example

The [complete example pack](/resources/npco/npco-town.zip) includes the referenced definitions.

```json title="data/lantern/npco/actor/resident.json"
{
  "extends": "lantern:citizen",
  "name": "镇民",
  "name_pool": [
    "青禾",
    "长安",
    "小满"
  ],
  "equipment_pool": [
    "minecraft:book",
    "minecraft:paper"
  ],
  "schedule": "lantern:day",
  "jade_tooltip": [
    "姓名：{npco:display_name}"
  ]
}
```
