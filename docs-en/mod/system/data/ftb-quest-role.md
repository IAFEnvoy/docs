---
title: "FTB quest roles"
sidebar_position: 10
---

Use `system:ftb_quest_role` to override automatic FTB Quests classification for a quest or chapter. Entries can load without FTB Quests. System uses them when the FTB integration is enabled.

## JSON fields

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `role` | Enum | Yes | — | `normal` for ordinary quests, `guide` for guides, `starter_gift` for starter gifts, or `excluded` to omit the quest from System's FTB entry points. |
| `quests` | Array of hexadecimal strings | No | `[]` | Selects quest IDs, up to 4,096 entries. |
| `chapters` | Array of hexadecimal strings | No | `[]` | Selects chapter IDs, up to 4,096 entries. |
| `order` | Integer | No | `0` | The highest value wins among matches at the same level. Ties go to the first resource ID in sort order. |

Supply at least one ID in `quests` or `chapters`. Each ID uses 1–16 hexadecimal characters without a `0x` prefix. Quest rules take precedence over chapter rules.

## Example

```json title="data/example/system/ftb_quest_role/tutorials.json"
{
  "role": "guide",
  "chapters": ["5A71080000000000"],
  "order": 20
}
```

```json title="data/example/system/ftb_quest_role/first_delivery.json"
{
  "role": "normal",
  "quests": ["5A71080001000000"]
}
```

Replace the IDs with those from your pack. The second rule makes one quest in a guide chapter an ordinary quest. Unmatched quests still use automatic classification. An explicit starter gift must be non-repeatable, have at least one objective and use only checkmark objectives. It must grant at least one valid item, and all rewards must be visible item or experience rewards. A quest that fails these checks is treated as ordinary. Guides and gifts still follow FTB's visibility, text gating and reward claim rules. See the [FTB guide index](../guides/quest-guides.md).
