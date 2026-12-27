---
title: "开店与定点生成"
sidebar_position: 2
---

沿用[向导教程](./index.md)的命名空间和对话。用下列角色文件替换原文件，其余三个文件为新增内容。

## 增加商品与入口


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

## 把店铺放到地图上

在主世界 (100, 79, 100) 准备地面，清空上方两格。锚点保存坐标，放置规则指定谁在这里出现。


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

重开世界后前往渡口，选择商店，用一颗绿宝石换三个面包。先前手动召唤的向导和放置规则的向导是不同实例。
