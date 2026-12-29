---
title: Production loops
sidebar_position: 4
---

A production loop repeats a recipe for a set number of batches or continuously within the daily quota. Ask an administrator to grant you [Overpowered Mode](./overpowered.md), then deposit the ingredients in System Space. Enter the commands below in Minecraft chat.

## Your first loop

The built-in bread recipe costs six wheat for two bread per batch. Deposit 14 plain wheat in the first nine manual storage slots of System Space. These commands reserve two wheat and authorize two batches for a total of four bread. Preview the recipe first because packs can change the cost.

```text
/system loop preview system:bake_bread
/system loop allow minecraft:wheat
/system loop reserve 2
/system loop auto_store true
/system loop start system:bake_bread 2
/system loop status
```

## Pause, cancel and restock

Use `/system loop pause` to stop scheduling further batches, `resume` to continue and `cancel` to end the loop. Paid jobs stay in the jobs list. Count 0 requests continuous production within the daily quota. The `deny` filter takes priority over `allow`. Use `reset_filter` to clear both lists. Check `status`, free space or refill materials before resuming. Loops support item costs only and skip containers and modified stacks. Claim stored entitlements according to their reward type.

Production reserves apply per item ID across the first row. Each filter holds up to 32 IDs. Refresh details in settings to inspect the current batch, pause reason and today's automatic deposits. Offline summaries count elapsed world ticks. A stopped server adds no ticks.

## Pack settings

In the jobs module's `server` object, `daily_batches` defaults to 0. The built-in instance allows 64 per UTC day. Set `overpowered_speed` for speed and `loop_cost_percent` for input costs. Offline progress depends on elapsed world ticks and the recipe's `offline_seconds`. The additional batch cap `offline_batches` defaults to 0.
