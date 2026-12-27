---
title: "population · 人口"
sidebar_position: 6
---

为同一区域设置多个居民岗位。把岗位 ID 当成稳定标识，避免随意改名。

`data/harbor/npco/population/residents.json` → `harbor:residents`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `home` | 中心锚点 ID |
| `slots` / `pool` | 岗位数组与带权角色候选，weight 是相对权重 |
| `bounds` | 活动半径，默认 12 格，最大 256 |
| `max_active` | 同时激活的数量上限，非负整数 |
| `storage` | 默认 ledger |

## 示例

来自内置雾港数据。另存副本时使用自己的命名空间。

```json title="data/harbor/npco/population/residents.json"
{
  "home": "harbor:dock",
  "slots": [
    {
      "id": "fisher"
    },
    {
      "id": "courier"
    },
    {
      "id": "visitor"
    }
  ],
  "pool": [
    {
      "actor": "harbor:resident",
      "weight": 3
    },
    {
      "actor": "harbor:doctor",
      "weight": 1
    }
  ],
  "schedule": "harbor:town_day",
  "behavior": "harbor:wander",
  "bounds": 12,
  "max_active": 3
}
```
