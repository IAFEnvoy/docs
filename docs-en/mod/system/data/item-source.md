---
title: "Modpack item sources"
sidebar_position: 13
---

A `system:item_source` adds a way to obtain an item to the [item query module](../types/module/items.md), such as a machine process, quest reward or merchant trade. The server matches entries by output item registry ID. Entries available to the player appear under “Modpack sources” on the card. Enter `/recipe minecraft:iron_ingot pack` in the System input box to open that category directly. These entries describe how to obtain items.

## JSON fields

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | Translation-key string or text component | Yes | — | Source title. |
| `description` | Translation-key string or text component | No | Empty text | Instructions or location. |
| `stations` | Array of item IDs | No | `[]` | Up to eight workstation or machine icons. |
| `inputs` | Array of slots | No | `[]` | Up to 36 input slots. |
| `outputs` | Array of slots | Yes | — | One to 16 non-empty output slots. |
| `width` | Integer from 0 to 6 | No | `0` | Use 0 for a material list or a positive value for a fixed number of columns. |
| `enabled` | Boolean | No | `true` | Includes the source in queries. |
| `display_condition`, `condition` | [Saturn entity condition](../../../library/saturn/types/condition/entity-condition.md) object or array | No | Always passes | Both fields must pass for the source to appear. Every condition in an array must pass. |
| `activity` | Object | No | Always open | Restricts when the source appears with `start_date`, `end_date`, `weekdays` and `hours`. |

A slot's `items` array contains up to eight interchangeable item stack templates. The slot's `count` defaults to 1 and supports values up to 9,999. Use an input slot with `{"items":[]}` to leave a gap in a shaped layout.

## Example

```json title="data/example/system/item_source/camp_trade.json"
{
  "label": { "text": "Camp trade" },
  "description": { "text": "Trade with the merchant at the explorer camp." },
  "stations": ["minecraft:barrel"],
  "inputs": [{ "items": [{ "id": "minecraft:emerald" }], "count": 2 }],
  "outputs": [{ "items": [{ "id": "minecraft:iron_ingot" }], "count": 4 }],
  "condition": { "type": "system:has_feature", "feature": "example:camp_discovered" }
}
```

Players with the `example:camp_discovered` unlock marker can see this source. Set an [advancement trigger rule](./advancement-rule.md)'s `featureId` to the same ID to grant the marker when an advancement completes. Omit `condition` to show the source to everyone. The existing recipe, loot and tag categories remain available in source queries.
