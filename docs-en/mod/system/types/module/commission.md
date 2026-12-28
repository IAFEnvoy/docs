---
title: Fixed commissions
sidebar_position: 39
---

Enter `/commissions` in System and accept a task card. AI and FTB Quests are optional. Submitting previews inventory costs. Confirm within two minutes to pay the whole batch. Claim the reward manually into System Space.

## Module definition

`commissions` accepts an ID, tag or mixed array. Enabled configurations combine their catalogs and use the highest capacity. `capacity` ranges from 1 to 128 and defaults to 16. Pending rewards and unresolved payments still occupy slots.

```json title="data/example/system/system_module/commission.json"
{
  "server": {
    "type": "system:commission",
    "commissions": "#system:default",
    "capacity": 4,
    "overpowered": true
  },
  "client": "system:commission"
}
```

## Terms and recovery

Acceptance locks costs, reward, limit and terms. Payment still requires current access, conditions and an open activity window. Retain definitions for outstanding contracts during migration. Daily Stone requires 64 cobblestone normally or 16 in Overpowered mode. Both pay two coins and share one daily completion.

Optional `terms.cooldown_seconds` starts at delivery and `terms.deadline_seconds` starts at acceptance. Both default to 0 for no restriction and allow up to 31536000. Set `overpowered_costs`, `overpowered_reward`, `overpowered_terms` or a non-lifetime `overpowered_limit` to replace the corresponding value. Use `overpowered_only: true` to restrict new contracts.

## Authorize one delivery

After accepting in Overpowered mode, run `/system commission auto system:daily_stone first_row` in game chat. Revoke with `/system commission auto system:daily_stone off`. Every 100 ticks System checks one authorized contract while online. It uses plain items in the first manual row of System Space, skipping containers and bundles. Loop job filters and cross-slot reserves apply. Switching, pausing or resuming player mode requires fresh authorization. Claim manually.

Temporarily disabling enhancements through server policy suspends existing authorizations. They can resume when policy allows. A policy change invalidates old acceptance cards and manual payment quotes. Use `off` to revoke this authorization permanently.

After interrupted inventory payment, administrators should inspect inventory and `/system commission list <player>`. Only after verifying consumption use `/system commission resolve <player> <run-id> consumed <reason>`. Use `not_consumed` for verified nonpayment. Never resubmit while the outcome is unknown.
