---
title: "anchor · 锚点"
sidebar_position: 4
---

用一个位置供放置规则和访问任务引用。指定脚底位置，检查维度、地板和头顶空间。

`data/harbor/npco/anchor/bakery.json` → `harbor:bakery`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `dimension` / `position` | 必填维度 ID 和三个数值组成的坐标 |
| `yaw` | 水平朝向，默认 0 度 |
| `radius` / `safe_radius` | 到达和安全搜索半径，默认分别为 2 和 0 格 |

## 示例

来自内置雾港数据。另存副本时使用自己的命名空间。

```json title="data/harbor/npco/anchor/bakery.json"
{
  "dimension": "minecraft:overworld",
  "position": [
    10,
    80,
    5
  ],
  "yaw": 0,
  "radius": 3,
  "safe_radius": 6
}
```
