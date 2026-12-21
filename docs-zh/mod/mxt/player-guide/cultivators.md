---
title: 修士 NPC
---

同时安装 NPCOverhaul 和 MiXianTu，并在数据包中提供 actor 与行为定义。外观、生成、对话和战斗行为由 NPCOverhaul 配置。管理员可以用 `/npc summon <actor ID>` 召唤配置好的修士。

通过 `initial_samples` 抽取身份和修行方向。`on_initialize` 中可用 `saturn:entity` 动作授予灵根或[学习功法](../datapack/types/action/entity_action_types.md#mxt-learn-technique)，执行主体选 `npc`。行为任务可以启停修炼，也可以定期[尝试突破](../datapack/types/action/entity_action_types.md#mxt-attempt-breakthrough)。

账本模式下，按需在 `persistent_attachments` 中列出 `mxt:spirit_identity`、`mxt:cultivation`、`mxt:technique`、`saturn:resource_holder` 和 `saturn:ability_holder`。用 `jade_tooltip` 展示抽出的身份与修行方向。安装 Jade 后，MiXianTu 从实体的修炼数据读取可显示的境界。

## 数据包示例 {#actor-example}

将下面的定义放在 `data/example/npco/actor/wandering_cultivator.json`。身份固定从示例分组抽取一个，修行方向从两项中抽取一个，并有 5% 概率从剩余候选抽取第二个。

```json
{
  "schema_version": 1,
  "name": "游方修士",
  "storage": "ledger",
  "initial_samples": [
    {
      "variable": "example:identity",
      "candidates": [
        {
          "value": "游方散修"
        }
      ]
    },
    {
      "variable": "example:direction",
      "candidates": [
        {
          "value": "剑修"
        },
        {
          "value": "符修"
        }
      ],
      "extra": [
        {
          "variable": "example:second_direction",
          "chance": 0.05
        }
      ]
    }
  ],
  "jade_tooltip": [
    "身份: {example:identity}",
    "修行方向: {example:direction}",
    "第二方向: {example:second_direction}"
  ]
}
```

要加入自主修行，在 actor 中通过 `behavior` 引用 NPCOverhaul 行为定义。任务的 `on_enter` 和 `on_exit` 分别调用 `mxt:cultivate` 和 `mxt:stop_cultivating`。`periodic.actions` 可调用 `mxt:attempt_breakthrough`。这些动作均使用 `saturn:entity`，主体为 `npc`。
