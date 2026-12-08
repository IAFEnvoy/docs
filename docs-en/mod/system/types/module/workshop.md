---
title: "Equipment workshop"
sidebar_position: 10
---

`system:workshop` repairs, upgrades and salvages individual main-hand items. Enter `/repair` or `/维修` in the System input box to preview the durability restored and the cost. Confirm to pay and apply the quoted repair. Repairs work without AI.

## JSON fields

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | Yes | — | `system:workshop`. |
| `repairs` | ID, `#tag` or mixed array | No | Uses legacy `costs` | Available [repair rules](../../data/repair-rule.md). Use `[]` to disable repair. |
| `costs` | [Saturn cost](../../../../library/saturn/types/cost.md) array | No | Omitted | Legacy flat repair cost, used when `repairs` is omitted. Use `[]` for free repairs. Omitting both fields leaves repairs unavailable. |
| `upgrades` | ID, `#tag` or mixed array | No | `[]` | Available upgrades from `system:upgrade_rule`. |
| `salvage` | ID, `#tag` or mixed array | No | `[]` | Available salvage rules from `system:salvage_rule`. |

## Complete module example

```json title="data/example/system/system_module/repair.json"
{
  "order": 45,
  "server": {
    "type": "system:workshop",
    "repairs": "#system:default"
  },
  "client": "system:workshop"
}
```

The built-in workshop selects repair rules through `#system:default`. Its default repair takes 12 System Coins from the player's wallet and restores all missing durability. Custom rules can vary with equipment, damage and conditions. See [Module definition](../../data/module.md) for common fields.

Only the latest quote per player is valid, and it expires after two minutes. Switching slots, replacing the item, changing durability or components, or reconnecting invalidates it. Confirmation rechecks the rule's conditions and uses the frozen cost and restoration amount. Item costs exclude the slot holding the repair target.

## Java entry point

`com.iafenvoy.system.module.builtin.WorkshopSystemModule` uses the `assistant.workshop.Workshop` service.
