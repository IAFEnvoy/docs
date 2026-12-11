---
title: Sect API
description: Query named sects and continent IDs from another mod on the server.
sidebar_position: 5
---

Use `com.iafenvoy.mxt.sect.api.SectApi` on the server thread with a `ServerLevel` that uses the Cultivation Realm generator. These queries work without loading chunks.

| Method | Result |
| --- | --- |
| `continentAt(level, x, z)` | The continent containing the position on land, on an offshore island, or in coastal waters. Returns an empty optional in the open ocean. |
| `plateAt(level, x, z)` | The ID of the continent whose plate contains the position, including deep ocean. |
| `sects(level, continent)` | A future for an immutable list of named primary sects on the continent. An unknown continent or a continent from another dimension returns an empty list. |

```java
SectApi.continentAt(level, x, z).ifPresent(continent ->
        SectApi.sects(level, continent).thenAccept(sites -> {
            for (var site : sites) {
                if (site.status() != SectInfo.Status.GENERATED) continue;
                String displayName = site.name().localized("en_us");
                // Use the name in your mod.
            }
        }));
```

The first request may survey the continent in the background. Handle exceptional completion and use a callback instead of waiting on the server thread. Each `SectInfo` exposes its tier, position, localized name, and status. `PLANNED` entries can move or disappear as chunks are explored. Use `id()`, which consists of the structure ID and start chunk, to track a sect within a save.

[Java API source and usage notes](https://github.com/IAFEnvoy/Sect-Structure/blob/master/docs/sect-api.md).
