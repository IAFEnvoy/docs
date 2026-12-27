---
title: "Shops and fixed placement"
sidebar_position: 2
---

Keep the namespace and dialogue from the [guide tutorial](./index.md). Replace the actor file and add the three other files.

## Add an offer and an interaction


```json title="data/example/npco/actor/guide.json"
{
  "name": "林 / Lin",
  "storage": "chunk",
  "interactions": [
    {
      "type": "dialogue",
      "target": "example:welcome"
    },
    {
      "type": "shop",
      "target": "example:supplies"
    }
  ]
}
```


```json title="data/example/npco/shop/supplies.json"
{
  "offers": {
    "bread": {
      "cost": [
        {
          "item": "minecraft:emerald"
        }
      ],
      "result": {
        "item": "minecraft:bread",
        "count": 3
      },
      "stock": 8,
      "restock": 24000
    }
  }
}
```

## Place the shop on the map

Prepare a floor at (100, 79, 100) in the Overworld with two clear blocks above it. The anchor supplies the location and the placement chooses the actor.


```json title="data/example/npco/anchor/ferry.json"
{
  "dimension": "minecraft:overworld",
  "position": [
    100,
    80,
    100
  ],
  "yaw": 90,
  "safe_radius": 3
}
```


```json title="data/example/npco/placement/ferry_guide.json"
{
  "actor": "example:guide",
  "anchor": "example:ferry"
}
```

Reopen the world, visit the ferry, choose the shop and exchange one emerald for three loaves. A manually summoned guide and the placed guide are separate instances.
