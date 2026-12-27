---
title: "companion · 同伴"
sidebar_position: 18
---

为可招募角色配置命令与援助效果。此文件描述契约，招募入口由交互流程提供。

`data/harbor/npco/companion/doctor.json` → `harbor:doctor`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `actor` / `behavior` | 角色和同伴行为 ID |
| `orders` | 可用命令数组 |
| `assist_range` / `assist_cooldown` | 援助半径以格计，冷却以 tick 计 |
| `assist_effect` / `assist_duration` / `assist_amplifier` | 效果 ID、持续刻数和从 0 开始的等级 |

## 示例

来自内置雾港数据。另存副本时使用自己的命名空间。

```json title="data/harbor/npco/companion/doctor.json"
{
  "actor": "harbor:doctor",
  "orders": [
    "follow",
    "stay",
    "guard",
    "come",
    "dismiss"
  ],
  "behavior": "harbor:companion_follow",
  "assist_threshold": 50,
  "assist_range": 6,
  "assist_cooldown": 200,
  "assist_effect": "minecraft:regeneration",
  "assist_duration": 100,
  "assist_amplifier": 0
}
```
