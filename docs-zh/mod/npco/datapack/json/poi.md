---
title: "poi · 兴趣点"
sidebar_position: 11
---

让多个居民在有限的工作位置间分配名额。测试时在居民附近摆放讲台。

`data/lantern/npco/poi/desk.json` → `lantern:desk`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `blocks` | 作为工作点的方块 ID 数组 |
| `capacity` | 单个工作点可同时容纳的人数 |
| `search_radius` | 搜索半径，单位为格 |
| `reservation_timeout` | 预留超时，单位为 tick |

## 示例

相关定义在[完整示例包](/resources/npco/npco-town.zip)中。复制时一并保留引用。

```json title="data/lantern/npco/poi/desk.json"
{
  "blocks": [
    "minecraft:lectern"
  ],
  "capacity": 1,
  "search_radius": 10,
  "reservation_timeout": 200
}
```
