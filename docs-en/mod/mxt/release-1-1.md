---
title: 1.1 Release Notes
description: Upgrade from 1.0.4 and check dependencies, free flight and entity-free realm chain support.
---

## Changes in 1.1

- Fixed false descent violations during client stalls. The server checks descent distance only after an accepted position update.
- [Free flight](./java/free-flight.md) exposes eligibility, speed, altitude, cost and landing rules for living entities. Players still use vanilla controls. The navigation provider moves NPCs.
- [Entity-free cultivation](./java/cultivation-chain.md) locates realms and minor stages by cumulative experience and checks static breakthrough requirements using server registries without spawning entities.
- Updated Saturn. The optional NPCOverhaul integration targets `1.0-beta.1`.
- Flying swords and storm clouds accept legacy UUID strings. Hold bindings reload as one snapshot. The rift editor starts without a test ID.

## Upgrading from 1.0.4

**Java API change**　MXT 1.1 removes `FlightAltitude.ceiling(ServerPlayer, …)`. [Migrate custom altitude strategies to LivingEntity](./java/free-flight.md#flight-altitude) and recompile. Datapacks using only built-in altitude strategies need no changes.

1. Back up the world, configuration and datapacks. Replace MXT and Saturn on both sides in a test copy and remove duplicate jars. Use Minecraft 26.1.2, NeoForge 26.1.2.130 or a later build for that game version, Java 25, Jupiter and ApricityUI. See [Installation](./installation.md).
2. Saturn requires at least `1.7.0`. Enable CurseMaven in development and use the dependency below. Check the Saturn ranges of other addons and recompile extensions that call older APIs.
3. Start the test world from a fresh launch. Check realm links, resource balances and abilities granted by realms. Test takeoff and billing with the [flight tutorial](./tutorial/enable-player-flight.md). Rejoin and check again, keeping registry objects scoped to their original load.

```groovy
implementation "curse.maven:saturn-lib-1767455:10675056"
```

Add this dependency only for NPCOverhaul integration development. MXT itself can start without NPCOverhaul.

```groovy
compileOnly "curse.maven:npc-overhaul-1911550:10670532"
```

## Limits and follow-up

Entity-free simulation requires fixed thresholds. Dynamic formulas, entity conditions and tribulations need live context. Integrators supply NPC navigation adapters. Future ports need separate loader and dependency checks for 1.21.1 and 1.20.1. This jar targets 26.1.2 only.
