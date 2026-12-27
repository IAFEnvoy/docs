---
title: "actor_template · 角色模板"
sidebar_position: 2
---

把多个角色共享的外观、阵营和交互放入模板。子项省略字段即继承，显式空数组清空父列表。

`data/lantern/npco/actor_template/citizen.json` → `lantern:citizen`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `appearance` | 引用外观定义 |
| `factions` | 阵营 ID 数组 |
| `scale_percent_pool` | 候选缩放百分比，100 为原尺寸 |
| `interactions` | 入口数组，每项用 type 和 target 选择服务 |

## 示例

相关定义在[完整示例包](/resources/npco/npco-town.zip)中。复制时一并保留引用。

```json title="data/lantern/npco/actor_template/citizen.json"
{
  "storage": "chunk",
  "appearance": "lantern:default",
  "factions": [
    "lantern:town"
  ],
  "scale_percent_pool": [
    95,
    100,
    105
  ],
  "protected": false,
  "interactions": [
    {
      "type": "dialogue",
      "target": "lantern:greet"
    }
  ]
}
```
