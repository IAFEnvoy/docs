---
title: API Reference
sidebar_position: 2
---

# API Reference

Every class is under `com.iafenvoy.neptune`; client-only code is annotated with `@OnlyIn(Dist.CLIENT)` and lives in the same packages.

| Page | Package | Covers |
| --- | --- | --- |
| [Abilities](./ability.md) | `ability` | Ability registry, categories, per-entity data, HUD and command |
| [Entities](./entity.md) | `object.entity`, `world` | Entity bases, boss bars, spawn/loot/raycast helpers |
| [Items](./items.md) | `item`, `object.item` | Restricted items, tool materials, banners, Weapon Desk |
| [Rendering](./render.md) | `render` | Entity renderers, armor, accessories, skulls, boss bar textures |
| [Trails](./trail.md) | `trail` | Trail registry, providers, rendering and sync |
| [Networking](./network.md) | `network` | Payloads and their client/server handlers |
| [Utilities](./util.md) | `util`, `object`, `compat` | Math, random, noise, timing, Curios cosmetics |
| [Registries](./registry.md) | `registry` | Deferred registers and the custom ability registries |
