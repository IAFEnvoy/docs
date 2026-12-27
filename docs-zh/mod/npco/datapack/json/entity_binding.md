---
title: "entity_binding · 实体绑定"
sidebar_position: 8
---

给已有生物附加服务，保留原实体。多条绑定同时有效时，同一互斥组只采用排序最靠前的绑定。

`data/harbor/npco/entity_binding/villager_guide.json` → `harbor:villager_guide`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `targets` | 至少一个目标，按 entity、tag 或 family 匹配 |
| `when` | 可选条件，选择入口时服务端再次检查 |
| `priority` / `exclusive_group` | 优先级默认 0，组名为资源 ID |
| `interactions` | 对话、商店等服务入口数组 |

## 示例

来自内置雾港数据。另存副本时使用自己的命名空间。

```json title="data/harbor/npco/entity_binding/villager_guide.json"
{
  "targets": [
    {
      "entity": "minecraft:villager"
    }
  ],
  "priority": 10,
  "interactions": [
    {
      "type": "dialogue",
      "target": "harbor:villager_greeting",
      "priority": 10
    }
  ]
}
```
