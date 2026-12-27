---
title: "shop · 商店"
sidebar_position: 17
---

每项报价从玩家视角阅读。示例包含出售面包和收购小麦。商品键用于区分报价，调整库存时保留原键。

`data/harbor/npco/shop/bread.json` → `harbor:bread`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `offers` | 必填商品映射，每项包含 cost 和 result |
| `cost` / `result` | 玩家支付 1 到 2 组物品，领取一组结果 |
| `stock` / `limit` | 总库存和个人限购，默认 -1 表示不限制 |
| `restock` | 补货间隔默认 24000 tick |
| `when` / `on_success` | 报价条件与成交后动作，商店本身也可设置 when |

## 示例

来自内置雾港数据。另存副本时使用自己的命名空间。

```json title="data/harbor/npco/shop/bread.json"
{
  "offers": {
    "bread": {
      "cost": [
        {
          "item": "minecraft:emerald",
          "count": 2
        }
      ],
      "result": {
        "item": "minecraft:bread",
        "count": 3
      },
      "stock": 12,
      "restock": 24000,
      "limit": 4
    },
    "sell_wheat": {
      "cost": [
        {
          "item": "minecraft:wheat",
          "count": 12
        }
      ],
      "result": {
        "item": "minecraft:emerald"
      },
      "stock": 8,
      "restock": 24000
    }
  }
}
```
