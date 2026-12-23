---
title: Sect API
description: Query continents, domains, plates and sects on the server, persist IDs and handle asynchronous results.
sidebar_position: 5
---

Use `SectApi` to find a player's domain, the name of its continent and the sects in that domain without loading chunks or drawing a chart. Check `supports(level)` rather than the dimension ID: the Overworld can also use the Cultivation Realm generator.

## Setup

This page covers **Sect 1.0.1** and **Saturn 1.6.1**, tested on Minecraft 26.1.2, NeoForge 26.1.2.129 and Java 25. Put the Sect JAR in `libs/` and resolve Saturn through CurseMaven:

```groovy title="build.gradle"
repositories {
  maven { url = "https://cursemaven.com" }
}

dependencies {
  implementation files('libs/sect-1.0.1.jar')
  implementation "curse.maven:saturn-lib-1767455:10542352"
}
```

Use `com.iafenvoy.mxt.sect.api.SectApi`. Declare runtime dependencies on `sect` and `saturn` without bundling them. Import `ContinentId` from `com.iafenvoy.mxt.sect.atlas`, `LocalizedName` from [Saturn](../../library/saturn/data/naming.md) (`com.iafenvoy.saturn.data.naming`), and other query models from `com.iafenvoy.mxt.sect.api`.

## Find sects in a player's domain

Call `PlayerGeography.query(player)` on the server thread. This example prints names and returns the sects in the domain at the player's initial position. On an island without a domain, it still prints the continent name but returns an empty list. It does not test whether the player is inside a sect building.

```java title="PlayerGeography.java"
import com.iafenvoy.mxt.sect.api.SectApi;
import com.iafenvoy.mxt.sect.api.SectInfo;
import net.minecraft.server.level.ServerPlayer;
import java.util.List;
import java.util.concurrent.CompletableFuture;

public final class PlayerGeography {
    public static CompletableFuture<List<SectInfo>> query(ServerPlayer player) {
        var level = player.level();
        var server = level.getServer();
        var pos = player.blockPosition();
        if (!SectApi.supports(level)) return CompletableFuture.completedFuture(List.of());
        return SectApi.locationAtAsync(level, pos.getX(), pos.getZ()).thenComposeAsync(result -> {
            if (result.isEmpty() || player.level() != level || player.isRemoved())
                return CompletableFuture.completedFuture(List.of());
            var location = result.get();
            location.continent().flatMap(c -> SectApi.continentName(level, c))
                    .ifPresent(n -> System.out.println(n.localized("en_us")));
            if (location.domain().isEmpty()) return CompletableFuture.completedFuture(List.of());
            var id = location.domain().get();
            return SectApi.domainName(level, id).thenCombine(SectApi.sects(level, id), (name, sects) -> {
                name.ifPresent(n -> System.out.println(n.localized("en_us")));
                for (var sect : sects) System.out.println(sect.name().localized("en_us") + " " + sect.status());
                return sects;
            });
        }, server);
    }
}
```

:::warning Threads and cost
Start every call on the server thread. Building a cold domain grid can take hundreds of milliseconds. Use `domainAt` for warm areas and prefer `locationAtAsync` for distant positions. Never block the server thread with `join()` or `get()`. A cached future may complete immediately. Schedule world access on the server executor and recheck the player and level. Handle exceptional completion separately: cancellation, a full queue or a failed survey does not mean there are no sects.
:::

## Method reference

The table omits the first argument, `ServerLevel level`. Supply block coordinates `x` and `z` or a `BlockPos pos`; Y is ignored. `root` is a structure's starting `ChunkPos`, not its center. `continent` and `id` are `ContinentId` values, `domainId` is a `DomainId` and `sectId` is a `SectInfo.Id`. Unsupported levels yield empty optionals or lists.

| Method | Return type | Purpose |
| --- | --- | --- |
| `supports()` | `boolean` | Check the active generator and terrain configuration. |
| `continentAt(x, z)` | `Optional<ContinentId>` | Find the continent using chart coordinates. |
| `plateAt(x, z)` | `Optional<ContinentId>` | Find the plate at the exact block, even in deep water. |
| `domainAt(x, z) / domainAt(pos)` | `Optional<DomainId>` | Look up the exact domain without sampling the full column. |
| `locationAt(x, z) / locationAt(pos)` | `Optional<LocationInfo>` | Sample the exact terrain column, water and ownership. |
| `locationAtAsync(x, z)` | `CompletableFuture<Optional<LocationInfo>>` | Sample a distant or unfamiliar location in the background. |
| `continent(id)` | `Optional<ContinentInfo>` | Read the name, center, domain count, reach and scale. |
| `continentName(id)` | `Optional<LocalizedName>` | Get the continent name. |
| `domains(continent)` | `CompletableFuture<List<DomainInfo>>` | List all domains in chart index order. |
| `domain(domainId)` | `CompletableFuture<Optional<DomainInfo>>` | Read the name, theme, representative center and equivalent radius. |
| `domainName(domainId)` | `CompletableFuture<Optional<LocalizedName>>` | Get the domain name using the full sequence of themes. |
| `sects(continent)` | `CompletableFuture<List<SectInfo>>` | Get a snapshot of primary sects on the continent. |
| `sects(domainId)` | `CompletableFuture<List<SectInfo>>` | Filter by current position, excluding sects outside domains. |
| `sect(continent, sectId)` | `CompletableFuture<Optional<SectInfo>>` | Resolve a sect within one continent. |
| `sectName(continent, sectId)` | `CompletableFuture<Optional<LocalizedName>>` | Resolve the current sect name. |
| `countyName(root) / villageName(root)` | `Optional<LocalizedName>` | Name a county or village by start chunk without verifying its existence. |
| `invalidate()` | `void` | Discard runtime query state for this level. |

## Coordinates and ownership

Like the [Continent Chart](./navigation.md), `continentAt` rounds each coordinate down to a multiple of four. For example, `-1` becomes `-4`. Near a shoreline this can differ from the exact block. For consistent results, read `continent()` and `domain()` from the same `LocationInfo`.

- `plate()` can still identify a plate in the far or endless ocean, where there is no chartable continent.
- `mainland()` indicates the mainland grid. Islands and coastal waters belong to a continent but have no domain. Mainland rivers can have a domain, while enclosed inland basins may not. Check `island()`, `ocean()`, `inlandWater()` and `zone()` for terrain details.
- `theme()` describes a domain, not its identity. `DomainTheme.CODEC` uses `temperate`, `frozen`, `desert` and `forbidden`. Several domains can share a theme. `DomainInfo.equivalentRadius()` is measured in blocks and does not describe the actual boundary. Do not infer ownership from the nearest center.

## Persist IDs and display names

Scope references to a save. `ContinentId` contains grid coordinates, layout version and dimension. Prefer the ID returned by the API. The two-argument constructor defaults to the Cultivation Realm; for the Overworld use `new ContinentId(x, z, Level.OVERWORLD)` with grid coordinates. `DomainId` pairs that ID with a zero-based domain index. Preserve missing domains as empty values; never turn `-1` into `0`.

Both types expose `CODEC` and `STREAM_CODEC`. This example uses `com.mojang.serialization.JsonOps` to round-trip a trusted `DomainId`. Handle decoding errors for external input.

```java
var json = DomainId.CODEC.encodeStart(JsonOps.INSTANCE, domainId).getOrThrow();
var restored = DomainId.CODEC.parse(JsonOps.INSTANCE, json).getOrThrow();
```

Persist a sect with both `ContinentId.CODEC` and `SectInfo.Id.CODEC`. The latter stores the structure ID and start chunk, not the dimension. Resolve a corrected position with `sect(level, continent, sectId)`. Revalidate references after changes to the seed, generator settings or layout algorithm. Display names with an explicit locale such as `name.localized("en_us")`. Never use display names or enum ordinals as save keys.

## Sect status and rollback

`PLANNED` entries are forecasts or checked plans. They can move or disappear after exploration. `GENERATED` means an effective structure start was observed, not that the building is intact. When a small sect can be matched to a larger plan at the same root, `tier()` keeps the planned tier, `size()` returns `SMALL` and `fallback()` is true. Older records cannot prove every fallback. A missing plan does not imply that a sect was destroyed.

In-flight requests for the same target can share work within a level. Lists are immutable snapshots. Refresh them as needed rather than requesting a whole continent every tick. The first query may reserve chart names in saved data. Replacing the resource manager refreshes name caches. Unloading a level or stopping the server clears query services.

For in-place rollback, pause caller tasks and call `SectApi.invalidate(level)` on the server thread for the old level. After the rollback tool restores and rebinds chunks, players and `SavedDataStorage`, call it again for the current level. Discard old snapshots and queued callbacks, then query again. Invalidation does not restore files or replace vanilla in-memory saved data. Restart the server if only files were restored. Sect does not automatically listen for Rewind rollbacks.


## Site display names {#site-name}

`SectInfo.name()` and `SectApi.sectName` return the original name. Use `SectApi.siteDisplayName(level, info)` to respect an external name override. It falls back to the original name. Check `SectApi.isAbandoned(level, SectSiteId.of(info))` rather than inferring abandonment from a name.

```java
LocalizedName name = SectApi.siteDisplayName(level, info);
String label = name.localized(player.clientInformation().language());
```
