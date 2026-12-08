---
title: "拥有功能解锁标记"
sidebar_position: 10
---

`system:has_feature` 检查已绑定系统的服务端玩家是否具有指定解锁标记。标记可由[成就触发规则](../../data/advancement-rule.md)写入。可在模块条件、物品来源、商城商品、维修规则等接受 Saturn 实体条件的位置使用。

## JSON 字段

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `type` | 资源 ID | 是 | — | `system:has_feature`。 |
| `feature` | 资源 ID | 是 | — | 要检查的标记，对应成就动作的 `featureId`。 |

## 示例

```json
{
  "type": "system:has_feature",
  "feature": "example:diamond_milestone"
}
```
