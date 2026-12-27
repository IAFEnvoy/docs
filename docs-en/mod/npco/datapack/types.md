---
title: "Actions, conditions and sampling"
sidebar_position: 3
---

## First initialization

This actor picks one route and has a 5% chance to pick a distinct second route. Groups draw independently. Results persist in instance variables and survive reconstruction. Initialization actions run after the entity joins the world.


```json title="data/example/npco/actor/traveler.json"
{
  "name": "Traveler",
  "initial_samples": [
    {
      "variable": "example:route",
      "candidates": [
        {
          "value": "river",
          "weight": 3
        },
        {
          "value": "hill"
        }
      ],
      "extra": [
        {
          "variable": "example:second",
          "chance": 0.05
        }
      ]
    }
  ],
  "on_initialize": [
    {
      "type": "saturn:entity",
      "subject": "npc",
      "action": {
        "type": "saturn:no_op"
      }
    },
    {
      "type": "add_variable",
      "scope": "instance",
      "key": "example:visits",
      "amount": 1
    }
  ]
}
```

The no-op checks the action shape. Keep `subject` when replacing it with a [Saturn entity action](../../../library/saturn/types/action/entity-action.md). Use npc during initialization, player during player interaction and the attacker only when damage supplies one. Check server diagnostics for missing subjects.

## Conditions and two-entity actions

Place this choice in a dialogue's `options`. It becomes available at relationship score 2 and emits a custom signal. A receiver must subscribe to the signal.

```json
{
  "id": "alarm",
  "label": "Alarm",
  "when": {"type": "relationship", "domain": "player", "min": 2},
  "actions": [{
    "type": "saturn:bientity",
    "actor": "npc",
    "target": "player",
    "action": {"type": "npco:emit", "signal": "example:alarm"}
  }]
}
```

## NPC types in Saturn

| Type | Use |
| --- | --- |
| `npco:is_npc` | Entity condition with optional actor or state |
| `npco:test` | Evaluate an NPC condition in condition |
| `npco:run` | Execute the actions list in order |
| `npco:signal_machine` | Send a machine event, default npco:signal |
| `npco:set_variable` | Write an instance variable with key and value |
