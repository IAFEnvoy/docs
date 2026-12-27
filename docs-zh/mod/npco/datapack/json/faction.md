---
title: "faction · 阵营"
sidebar_position: 13
---

在角色的 factions 列表中加入阵营。分别定义双方视角，检查守卫与居民的目标选择。

`data/lantern/npco/faction/watch.json` → `lantern:watch`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `relations` | 阵营 ID 到关系分数的映射，正值友好，负值敌对 |

## 示例

相关定义在[完整示例包](/resources/npco/npco-town.zip)中。复制时一并保留引用。

```json title="data/lantern/npco/faction/watch.json"
{
  "relations": {
    "lantern:raiders": -100,
    "lantern:town": 100
  }
}
```
