---
title: "combat · 战斗"
sidebar_position: 14
---

角色的 combat 可引用共享配置或内联定义。先测试单个守卫，再调整多人索敌范围。

`data/lantern/npco/combat/watch.json` → `lantern:watch`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `targeting` | range 为距离，interval 为检查间隔，priorities 决定索敌顺序 |
| `pursuit` | max_distance 限制追击，forget_after 控制遗忘时间，return_home 控制返回 |
| `abilities` | 能力数组，按 type 配置攻击距离和冷却 |

## 示例

相关定义在[完整示例包](/resources/npco/npco-town.zip)中。复制时一并保留引用。

```json title="data/lantern/npco/combat/watch.json"
{
  "targeting": {
    "range": 20,
    "interval": 10,
    "priorities": [
      "owner_attacker",
      "last_attacker",
      "allied_attacker",
      "nearest_hostile"
    ]
  },
  "pursuit": {
    "max_distance": 30,
    "forget_after": 100,
    "return_home": true
  },
  "abilities": [
    {
      "type": "melee",
      "range": 2.8,
      "cooldown": 20
    }
  ]
}
```
