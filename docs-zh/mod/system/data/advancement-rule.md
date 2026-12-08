---
title: "成就触发规则"
sidebar_position: 9
---

`system:advancement_rule` 在玩家完成指定 Minecraft 成就时启动 System 的事件工作流。规则只在服务端加载，需要为玩家启用[成就工作流模块](../types/module/advancement.md)。

## JSON 字段

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `trigger` | Saturn 触发器 | 是 | — | 使用 [`saturn:advancement_completed`](../../../library/saturn/types/trigger.md#saturnadvancement_completed)，并填写具体的 `advancement` ID。 |
| `action` | AgentAction 对象 | 是 | — | `moduleId` 选择允许从事件启动的工作流，其余字段由动作定义。 |
| `enabled` | 布尔值 | 否 | `true` | 是否启用规则。 |

## 示例

```json title="data/example/system/advancement_rule/first_diamond.json"
{
  "trigger": {
    "type": "saturn:advancement_completed",
    "advancement": "minecraft:story/mine_diamond"
  },
  "action": {
    "moduleId": "system:advancement_followup",
    "featureId": "example:diamond_milestone",
    "rewardId": "example:diamond_reward"
  }
}
```

`system:advancement_followup` 写入 `featureId` 解锁标记，并将 `rewardId` 对应的[签到奖励条目](./signin-reward.md)固定入账。奖励条目须存在于服务端注册表并满足自身条件，独立于签到模块的 `rewards` 选择。其他数据定义可用 [`system:has_feature`](../types/entity-condition/has_feature.md) 检查解锁标记。事件来源的 `ruleId` 与 `advancementId` 由服务端提供。

## 覆盖与去重

条目 ID 即规则 ID。与[配置文件规则](../config/advancements.md)同 ID 时，数据包规则优先。数据包条目可以设置 `"enabled": false` 停用该规则，仍须填齐必填字段。迁移时保留原规则 ID 和成就 ID，继续使用已有基线与去重记录。玩家已完成的成就默认只建立基线，后续完成符合条件的成就才触发工作流。修改规则后重开世界或重启服务端。
