---
title: "state_machine · State machine"
sidebar_position: 12
---

This machine becomes alert on damage and returns to idle after 200 ticks. Set the actor's state_machine to example:watch.

`data/example/npco/state_machine/watch.json` → `example:watch`

## Fields

| Field | Description |
| --- | --- |
| `initial` | Local name of the initial state |
| `states` | Map of state names to nodes |
| `transitions` | Outgoing edges with a local target and event ID |
| `after` / `priority` | Delay in ticks and transition priority |

## Example



```json title="data/example/npco/state_machine/watch.json"
{
  "initial": "idle",
  "states": {
    "idle": {
      "transitions": [
        {
          "event": "npco:hurt",
          "target": "alert"
        }
      ]
    },
    "alert": {
      "transitions": [
        {
          "after": 200,
          "target": "idle"
        }
      ]
    }
  }
}
```
