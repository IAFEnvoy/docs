---
title: "spawn_profile · 生成规则"
sidebar_position: 7
---

需要定点刷出、随机槽位或动态补员时使用。先在已加载区域用较小上限测试。

`data/harbor/npco/spawn_profile/night_watch.json` → `harbor:night_watch`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `mode` | 必填 fixed、random_slots 或 random_replenish |
| `anchor` / `region` | 固定模式需要锚点，随机模式可用含 center 和 radius 的区域 |
| `actor_pool` | 至少一个角色候选 |
| `min_count` / `max_count` | 随机模式默认 0 和 4 |
| `cap_per_region` / `cap_per_dimension` / `cap_global` | 区域、维度、全局上限默认 8、32、64 |

## 示例

来自内置雾港数据。另存副本时使用自己的命名空间。

```json title="data/harbor/npco/spawn_profile/night_watch.json"
{
  "mode": "fixed",
  "anchor": "harbor:watch",
  "dimension": "minecraft:overworld",
  "actor_pool": [
    {
      "actor": "harbor:sheep_admin",
      "weight": 1
    }
  ],
  "interval": 200,
  "cap_per_region": 1,
  "cap_per_dimension": 4,
  "cap_global": 8
}
```
