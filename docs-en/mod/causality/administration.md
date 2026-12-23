---
title: Server setup and event graphs
description: Select a dedicated server timeline, export a graph and diagnose failed jobs or content updates.
sidebar_position: 8
---

## Configure a new world

Before the first dedicated server start, place the [full example pack](./index.md) in the target world's `datapacks/` directory. Set `content` in `config/causality-server.json`, preserving unrelated options. This example selects ten years of harbor history:

```json title="config/causality-server.json"
{
  "content": {
    "profile": "example:hundred",
    "updatePolicy": "compatible"
  }
}
```

`profile` defaults to `causality:default`. This setting initializes new dedicated worlds and supplies the single-player default. The creation screen does not write back to the file. Changing the default does not switch existing worlds. Join and check `/causality status`.

## Export and trace an event

1. As an administrator run `/causality export`, or enter `causality export` in the server console. Wait for the export to finish.
2. Find `events-yyyyMMdd-HHmmss.json` in `causality-exports/` in the server working directory. Exports in the same second get a numeric suffix. All exports share one `viewer.html`. On a dedicated server, copy the JSON file to your computer for the [online event graph viewer](./viewer.md). Copy `viewer.html` as well if you want to work offline.
3. Drop the JSON file into the viewer, either on the documentation site or in the local `viewer.html`. Search for `#5` to find an event or use `@` followed by an object number. Green links show triggers, purple links identify writes behind fact reads and orange marks pending jobs.
4. Dot mode preserves time intervals; cards favor readability. The default limit is 750 nodes per page. Lower it or filter for prehistory if the graph is dense. The export does not enumerate every possible future branch.

:::warning
Exports can disclose hidden events, player UUIDs, names and effects. Keep the raw files out of public download directories.
:::

## Diagnostics and recovery

Prefix these administrator commands with `/causality`.

|Subcommand|Purpose|
|---|---|
|`validate`|Check the current definition and report logical time, events, pending jobs and failures|
|`trace <id>`|Trace an event by sequence number|
|`preview <seed>`|Preview up to 32 initialization records in a separate ledger. Sect sites require a matching generator and seed|
|`failed list [after]`, `failed inspect <id>`|Page through up to 20 failures at a time and inspect the job, error and retries|
|`failed retry <id>`|Retry once at the current time after fixing the cause. Not available during skips or for replaced jobs|
|`failed discard <id>`|Discard a failed job without refunding payments, cancelling tournaments or deleting history|

## Update a data pack

Stop the server and back up the world, previous packs and mods. Test updates on a copy and reopen it. `compatible` permits changes that pass structural checks. It does not recompute history, but future results may differ. `strict` requires identical content fingerprints. If rejected, restore the old pack and backup rather than deleting the ledger or editing its fingerprint.

In `config/causality-common.json`, `scheduler.softBudgetUs` defaults to 1,000 microseconds and `scheduler.maxWorkUnitsPerTick` to 128. The time budget is a soft target. Check frequent intervals and scheduled job counts before increasing work per tick, which may affect responsiveness.
