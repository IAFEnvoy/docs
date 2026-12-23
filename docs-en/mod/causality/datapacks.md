---
title: Your first data pack
description: Record each player's first visit and give a timeline a localized name.
sidebar_position: 3
---

[Download the example](./index.md) or create these three files. Put `pack.mcmeta` at the ZIP root. This example targets the Minecraft 26.1.2 data pack format.

```json title="pack.mcmeta"
{
  "pack": {
    "description": "Causality: First Visit",
    "min_format": [
      101,
      1
    ],
    "max_format": [
      101,
      1
    ]
  }
}
```

## Register a profile

```json title="data/example/causality/profile/tutorial.json"
{
  "entries": [
    "example:first_visit"
  ]
}
```

The path gives this profile its ID, `example:tutorial`. `entries` references event definitions, not individual rule IDs. Adding an event file alone does not enable it for this profile.

## Record one visit per player

```json title="data/example/causality/event/first_visit.json"
{
  "scope": {
    "kind": "player"
  },
  "facts": {
    "visited": false
  },
  "rules": [
    {
      "id": "mark_first_visit",
      "on": "causality:player_ready",
      "when": {
        "type": "causality:fact",
        "fact": "visited",
        "value": false
      },
      "then": [
        {
          "type": "causality:set",
          "fact": "visited",
          "value": true
        }
      ]
    }
  ]
}
```

Each login sends `causality:player_ready`. Initially `visited` is `false`. The first match sets it to `true`, so later logins still send the signal but fail the condition. A second player has a separate value.

Enable the pack, select `example:tutorial` and check `/causality status`. Reopen the world after registry changes. Use a fresh save for incompatible changes such as a different fact type.

## Registry paths

Use `data/<namespace>/causality/<registry>/<path>.json` for the ID `<namespace>:<path>`.

|Registry|Purpose|
|---|---|
|`profile`|Combine events, history, calendars, simulation and object types|
|`event`|Declare scope, initial facts and [rules](./events.md)|
|`history`|Configure prehistory and authors|
|`simulation`|Control sampling, geography and time scale|
|`calendar`|Interpret dates, intervals and eras|
|`object_type`|Define persistent world objects such as factions|

## Localize the timeline

```json title="assets/example/lang/zh_cn.json"
{
  "causality.profile.example.tutorial": "首次到访"
}
```

Put the language file in a client resource pack. Use `en_us.json` for English. The key is `causality.profile.<namespace>.<path>` with slashes in the path replaced by dots. A server data pack does not supply client translations. Missing names fall back to the ID.
