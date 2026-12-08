---
title: "装备维修规则"
sidebar_position: 12
---

`system:repair_rule` 定义哪些装备可维修、一次恢复多少耐久，以及如何收费。在[装备工坊](../types/module/workshop.md)的 `server.repairs` 中引用条目 ID、`#tag` 或混合数组。标签位于 `data/<namespace>/tags/system/repair_rule/<path>.json`。

## JSON 字段

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `item` | 原版 ItemPredicate | 是 | — | 匹配主手物品，可按物品、标签或组件限定。 |
| `costs` | [Saturn 费用](../../../library/saturn/types/cost.md)列表 | 是 | — | 当前规则的维修费用。`[]` 表示免费。 |
| `restore` | [Saturn 数字提供器](../../../library/saturn/types/number.md) | 否 | 全部损耗 | 恢复点数，使用确定性数值或公式，向下取整并限制在当前损耗内。 |
| `order` | 整数 | 否 | `0` | 多条启用的规则都匹配时，优先取最高值，同值按资源 ID 排序。 |
| `enabled` | 布尔值 | 否 | `true` | 是否参与匹配。 |
| `display_condition`、`condition` | [Saturn 实体条件](../../../library/saturn/types/condition/entity-condition.md)对象或数组 | 否 | 始终成立 | 选中规则须同时通过两项条件。数组中的条件须全部成立。 |
| `activity` | 对象 | 否 | 始终开放 | 可用 `start_date`、`end_date`、`weekdays`、`hours` 限制业务时区内的日期、星期及每日时段。 |

## 公式变量

| 变量 | 含义 |
| --- | --- |
| `repair_damage` | 已损耗的耐久点数。 |
| `repair_max_damage` | 最大耐久点数。 |
| `repair_durability` | 当前剩余耐久比例，0～1。 |
| `repair_amount` | 本次报价恢复的点数，仅用于 `costs`。 |

## 示例

```json title="data/example/system/repair_rule/iron_pickaxe.json"
{
  "item": { "items": ["minecraft:iron_pickaxe"] },
  "costs": [
    { "type": "system:currency", "currency": "system:coin", "amount": "max(1, ceil(repair_amount / 16))" }
  ],
  "restore": "max(1, floor(repair_damage / 2))",
  "order": 10
}
```

在工坊模块中添加 `"repairs": ["example:iron_pickaxe", "#system:default"]`，铁镐优先使用此规则，其他装备仍可匹配默认规则。服务端先按物品与优先级选规则，再检查条件。选中的规则条件不符或恢复量为零时，直接拒绝报价。确认时重新检查主手装备、模块和规则条件，沿用报价冻结的费用和恢复量。
