---
title: Region simulation and Sect
description: Choose a region provider and distinguish ownership from generated structures.
sidebar_position: 7
---

## Choose a region provider

|`simulation.provider`|Region boundaries|
|---|---|
|`causality:dimension`|Square regions with sides of `region_chunks` chunks, 32 by default|
|`causality:whole_dimension`|One region per dimension|
|`sect:atlas`|Continents and domains from Sect 1.1 or later|

Installing Sect does not replace an existing grid. Use `example:atlas` in the [example pack](./index.md) to observe activity at continent, domain and local levels. `sample_ticks` sets the sampling interval. `local_radius` ranges from 0 to 8 chunks; 0 samples the player's chunk. Sampling does not generate distant terrain.

```json title="data/example/causality/simulation/atlas.json"
{
  "provider": "sect:atlas",
  "language": "zh_cn",
  "sample_ticks": 100,
  "world_ticks": 0,
  "local_radius": 0
}
```

## Find a former sect site

1. Enable structure generation, create a world with `example:lineage` and enter a dimension using the [Sect generator](../sect/world-generation.md).
2. As an administrator, run `/causality geo sects` for the local Sect directory. Use `/causality geo sites ruin` to list abandoned holdings in the historical records.
3. Look for `RUIN` with `PLANNED`. Visit the indicated dimension and coordinates to see the appearance chosen at generation.

`/causality geo sites` lists all entries by default. Supply one filter:

|Filter|Meaning|
|---|---|
|`all`, `occupied`|All entries, or sites still held by the original sect|
|`ruin`, `succession`|No surviving holder, or a successor has taken over|
|`virtual`|A faction without a physical site|
|`planned`, `generated`|Physical generation state, not survival of the sect|

**A sect's demise does not demolish existing buildings.** A site marked both `RUIN` and `GENERATED` may still look intact.
