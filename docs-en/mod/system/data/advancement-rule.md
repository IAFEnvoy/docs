---
title: "Advancement trigger rules"
sidebar_position: 9
---

A `system:advancement_rule` starts a System event workflow when a player completes a specified Minecraft advancement. Rules load on the server and require the player to have the [advancement workflow module](../types/module/advancement.md) enabled.

## JSON fields

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `trigger` | Saturn trigger | Yes | — | Use [`saturn:advancement_completed`](../../../library/saturn/types/trigger.md#saturnadvancement_completed) and supply a specific `advancement` ID. |
| `action` | AgentAction object | Yes | — | `moduleId` selects a workflow that accepts event calls. The action defines the remaining fields. |
| `enabled` | Boolean | No | `true` | Enables the rule. |

## Example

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

`system:advancement_followup` stores the `featureId` unlock marker and credits the [sign-in reward entry](./signin-reward.md) identified by `rewardId`. The reward must exist in the server registry and pass its own conditions. The sign-in module's `rewards` selection does not apply to event rewards. Other definitions can check the marker with [`system:has_feature`](../types/entity-condition/has_feature.md). The server supplies the event's `ruleId` and `advancementId`.

## Overrides and duplicate prevention

The entry ID is the rule ID. A data pack rule takes precedence over a [configuration file rule](../config/advancements.md) with the same ID. Set `"enabled": false` to disable it and keep the other required fields. Keep both the original rule ID and advancement ID when migrating to retain the existing baseline and duplicate-prevention records. Advancements already completed by the player establish a baseline. An eligible completion after that baseline can start the workflow. Reopen the world or restart the server after editing the rules.
