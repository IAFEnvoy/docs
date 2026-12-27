---
title: "Your first NPC"
sidebar_position: 1
---

[Download the ferry guide pack](/resources/npco/npco-guide.zip). Place the ZIP in your test world's `datapacks` directory, enable it and reopen the world or restart the server. To build it by hand, create the following three files.

## Define the actor and dialogue

The actor's `target` refers to a dialogue file. Its `entry` points to a node inside that file. Update the corresponding reference whenever you rename one.


```json title="pack.mcmeta"
{
  "pack": {
    "description": "NPCOverhaul | Ferry guide",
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


```json title="data/example/npco/actor/guide.json"
{
  "name": "林 / Lin",
  "storage": "chunk",
  "interactions": [
    {
      "type": "dialogue",
      "target": "example:welcome"
    }
  ]
}
```


```json title="data/example/npco/dialogue/welcome.json"
{
  "entry": "hello",
  "nodes": {
    "hello": {
      "type": "say",
      "text": "欢迎来到渡口。 / Welcome to the ferry.",
      "options": [
        {
          "id": "bye",
          "label": "再见 / Bye"
        }
      ]
    }
  }
}
```

## Verify

```mcfunction
/datapack list enabled
/npc info example:guide
/npc summon example:guide
```

Run the commands on clear ground. Right-click “林 / Lin” to see the ferry greeting and farewell option. Summoning again creates another character. Interact with the existing one to test it again.

## Next steps

- [Add a shop and a fixed location](./shop.md)
- [Download Lantern town](/resources/npco/npco-town.zip), summon `lantern:resident` and place a lectern nearby to try the [work schedule](../datapack/json/schedule.md).
- [Download offline knowledge](/resources/npco/npco-knowledge.zip), summon `example:smith` and ask “Do you know Mira” and “Who taught her”.
