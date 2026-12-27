---
title: "动作、条件和抽样"
sidebar_position: 3
---

## 首次初始化

下面的角色先抽取一个方向，再以 5% 概率从剩余候选中抽第二个。每个分组独立抽取。结果写入实例变量，重新加载同一实例不重抽。初始化动作在实体加入世界后执行。


```json title="data/example/npco/actor/traveler.json"
{
  "name": "Traveler",
  "initial_samples": [
    {
      "variable": "example:route",
      "candidates": [
        {
          "value": "river",
          "weight": 3
        },
        {
          "value": "hill"
        }
      ],
      "extra": [
        {
          "variable": "example:second",
          "chance": 0.05
        }
      ]
    }
  ],
  "on_initialize": [
    {
      "type": "saturn:entity",
      "subject": "npc",
      "action": {
        "type": "saturn:no_op"
      }
    },
    {
      "type": "add_variable",
      "scope": "instance",
      "key": "example:visits",
      "amount": 1
    }
  ]
}
```

`saturn:no_op` 用于检查动作结构。替换为实际的 [Saturn 实体动作](../../../library/saturn/types/action/entity-action.md) 时，保留外层的 `subject`。初始化可用 npc，交互时可选 player，受击时才有实际攻击者。主体缺失时检查服务端诊断。

## 条件与双实体动作

把下面的选项放进对话的 `options`。关系值达到 2 后可选，选中后发布自定义信号。接收方需要另行订阅该信号。

```json
{
  "id": "alarm",
  "label": "Alarm",
  "when": {"type": "relationship", "domain": "player", "min": 2},
  "actions": [{
    "type": "saturn:bientity",
    "actor": "npc",
    "target": "player",
    "action": {"type": "npco:emit", "signal": "example:alarm"}
  }]
}
```

## 在 Saturn 中使用 NPC 能力

| 类型 | 用途 |
| --- | --- |
| `npco:is_npc` | 实体条件，可限制 actor 或 state |
| `npco:test` | 用 condition 检查 NPC 条件 |
| `npco:run` | 按顺序执行 actions 列表 |
| `npco:signal_machine` | 向状态机发送事件，默认 npco:signal |
| `npco:set_variable` | 用 key 和 value 写实例变量 |
