---
title: "整合包物品来源"
sidebar_position: 13
---

`system:item_source` 为[物品查询](../types/module/items.md)补充机器加工、任务奖励、商人兑换等来源。服务端根据产出物品的注册 ID 匹配条目，将符合玩家条件的来源放在卡片的「整合包来源」分类。在系统输入框执行 `/recipe minecraft:iron_ingot pack` 可直接查看该分类。条目只用于展示获取方法。

## JSON 字段

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `label` | 翻译键字符串或文本组件 | 是 | — | 来源标题。 |
| `description` | 翻译键字符串或文本组件 | 否 | 空文本 | 获取方式、地点或操作说明。 |
| `stations` | 物品 ID 数组 | 否 | `[]` | 最多八个工作站或机器图标。 |
| `inputs` | 槽位数组 | 否 | `[]` | 最多 36 个材料槽位。 |
| `outputs` | 槽位数组 | 是 | — | 1～16 个非空产出槽位。 |
| `width` | 0～6 的整数 | 否 | `0` | 0 为材料列表，正数为布局列数。 |
| `enabled` | 布尔值 | 否 | `true` | 是否参与查询。 |
| `display_condition`、`condition` | [Saturn 实体条件](../../../library/saturn/types/condition/entity-condition.md)对象或数组 | 否 | 始终成立 | 两项都成立才显示，数组中的条件须全部成立。 |
| `activity` | 对象 | 否 | 始终开放 | 可用 `start_date`、`end_date`、`weekdays`、`hours` 限制来源的展示时间。 |

每个槽位的 `items` 是物品堆叠模板数组，最多八个可互换的物品。槽位的 `count` 是数量，默认 1，最多 9999。输入槽可写 `{"items":[]}`，在有形布局中保留空位。

## 示例

```json title="data/example/system/item_source/camp_trade.json"
{
  "label": { "text": "营地兑换" },
  "description": { "text": "在探索者营地向商人兑换。" },
  "stations": ["minecraft:barrel"],
  "inputs": [{ "items": [{ "id": "minecraft:emerald" }], "count": 2 }],
  "outputs": [{ "items": [{ "id": "minecraft:iron_ingot" }], "count": 4 }],
  "condition": { "type": "system:has_feature", "feature": "example:camp_discovered" }
}
```

该来源仅在玩家拥有 `example:camp_discovered` 解锁标记时可见。将[成就触发规则](./advancement-rule.md)的 `featureId` 设为同一 ID，即可在成就完成时授予此标记。省略 `condition` 可公开该来源。查询仍可使用原有配方、掉落和标签分类。
