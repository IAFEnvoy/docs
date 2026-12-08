---
title: "无限出售"
sidebar_position: 10
---

`system:value_shop` 根据 Evaluate 估值在系统商城提供不限库存的商品。玩家搜索后才生成候选，可在固定商品所用的商城页面查看。内置定义 `system:value_shop` 随发布包提供，需要服主主动启用。

## JSON 字段

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `type` | 资源 ID | 是 | — | `system:value_shop`。 |
| `currency` | [币种](../../data/currency.md) ID | 是 | — | 支付币种。 |
| `progression_profile` | [进度估值](../../data/progression-profile.md) ID | 否 | 使用内置 P90 参数 | 控制分位数、配方采样和阶段上限。内置模块定义引用 `system:default`。 |
| `ceiling_multiplier` | 数字，0.000001～10⁹ | 否 | 使用估值配置的 `upper_factor` | 可只覆盖出售上界倍率。 |
| `value_per_currency` | 数字，0.000001～10⁹ | 否 | `1.0` | 一个货币单位对应的 Evaluate 价值。 |
| `price_multiplier` | 数字，0.000001～10⁹ | 否 | `1.0` | 出售价倍率，与物品解锁上界独立。 |
| `items` | Saturn 物品匹配器 | 否 | 全部物品 | 可用物品 ID、`#tag`、混合数组或匹配器对象。 |
| `excluded_items` | Saturn 物品匹配器 | 否 | `[]` | 优先排除匹配的物品。 |
| `hide_fixed` | 布尔值 | 否 | `true` | 隐藏当前仍可购买的重复固定商品。 |

## 示例

```json title="data/example/system/system_module/value_shop.json"
{
  "server": {
    "type": "system:value_shop",
    "currency": "system:coin",
    "progression_profile": "system:default",
    "items": ["#minecraft:planks", "minecraft:iron_ingot"]
  },
  "client": "system:shop"
}
```

单件价格为 `ceil(估值 / value_per_currency × price_multiplier)`。玩家没有有效的正进度估值时，搜索不生成无限出售商品。进度上限只应用于无限出售，独立的 `system:value_buyback` 收购按自身准入规则处理。
