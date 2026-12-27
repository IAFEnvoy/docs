---
title: "Operator commands"
sidebar_position: 9
---

These commands require game master permissions. Editor and machine commands require owner permissions. Use a test world for commands that create or migrate data.

| Command | Purpose |
| --- | --- |
| `/npc info example:guide` | Inspect an actor |
| `/npc summon example:guide` | Create an instance here |
| `/npc content` · `/npc diagnostics` | Check loaded content and diagnostics |
| `/npc instances` | Find instance keys |
| `/npc lesson status @s` | Inspect your lesson progress |
| `/npc perf entities` · `/npc perf behavior` · `/npc perf pathfinding` | Inspect entities, behaviors and navigation |
| `/npc config reload` | Reload runtime settings |
| `/npc audit <key>` · `/npc audit_export <key>` | Inspect a person or order and export to server npco-exports |

Exports may contain private receipts. Keep them private and read [reconciliation](./java/transactions.md) before handling frozen orders.
