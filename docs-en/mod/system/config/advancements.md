---
title: "Advancement-triggered workflows"
sidebar_position: 7
---

File: `config/system/system-advancements.json`. Side: **server**. A missing file is read after being copied from the file of the same name under the JAR's defaults.

Modpacks can define [advancement trigger rules](../data/advancement-rule.md) in a data pack. Data pack rules take precedence over file rules with the same ID. Keep the original rule and advancement IDs when migrating to retain duplicate-prevention records.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `rules` | Array | no | `[]` | Binds Minecraft advancement IDs to Agent actions. |

## rules entries

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `id` | Resource ID | yes | — | Stable identifier of the rule. |
| `advancementId` | Resource ID | yes | — | ID of the vanilla / mod advancement whose completion is watched. |
| `action` | AgentAction object | yes | — | `moduleId` selects a workflow that accepts event calls. The action defines the other fields. |

The default list is empty. Rules in this file use `advancementId`. Data pack rules use Saturn's `trigger` field.

## Bundled default file

```json title="config/system/system-advancements.json"
{
  "rules": []
}
```
