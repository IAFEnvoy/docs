---
title: "Has feature marker"
sidebar_position: 10
---

`system:has_feature` checks whether a bound server player has a specified unlock marker. An [advancement trigger rule](../../data/advancement-rule.md) can grant the marker. Use this wherever a Saturn entity condition is accepted, such as on a module, item source, shop offer or repair rule.

## JSON fields

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | Yes | — | `system:has_feature`. |
| `feature` | Resource ID | Yes | — | The marker to check, corresponding to the advancement action's `featureId`. |

## Example

```json
{
  "type": "system:has_feature",
  "feature": "example:diamond_milestone"
}
```
