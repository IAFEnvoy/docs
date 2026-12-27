---
title: "behavior · Behavior"
sidebar_position: 9
---

The resident visits a lectern before incrementing its reading counter. A lower priority wander task provides an alternative.

`data/lantern/npco/behavior/work.json` → `lantern:work`

## Fields

| Field | Description |
| --- | --- |
| `sense_interval` | Sensing interval in ticks, 1 to 2000, default 20 |
| `leash` | Leash distance in blocks, 1 to 256, default 24 |
| `tasks` | Task array selected by priority and when |
| `on_enter` / `on_exit` | Task fields executed on entry and exit, continuing a task does not re-enter it |
| `periodic` | Task field with interval, when and actions, default 20 ticks |
| `retaliation` | Behavior-level response to damage, requires actions, cooldown defaults to 20 ticks |

## Example

The [complete example pack](/resources/npco/npco-town.zip) includes the referenced definitions.

```json title="data/lantern/npco/behavior/work.json"
{
  "sense_interval": 10,
  "tasks": [
    {
      "id": "read",
      "type": "sequence",
      "priority": 10,
      "cooldown": 200,
      "timeout": 600,
      "children": [
        {
          "type": "visit_poi",
          "poi": "lantern:desk",
          "radius": 2,
          "animation": "read",
          "duration": 120
        },
        {
          "type": "action",
          "actions": [
            {
              "type": "add_variable",
              "key": "lantern:books",
              "scope": "instance",
              "amount": 1
            }
          ]
        }
      ]
    },
    {
      "id": "walk",
      "type": "wander",
      "radius": 5
    }
  ]
}
```
