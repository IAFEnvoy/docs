---
title: Registries and Codecs
description: How MiXianTu registers built-in types and reads data pack definitions.
---

# Registries and Codecs

<span id="registries-and-codecs" />

Java code populates built-in registries. Data packs select an implementation through `type`. Data pack registries load with the world, and registries with a network codec sync to clients. `/reload` reloads recipes, loot tables, advancements, functions and server scripts. Reopen the world or restart the dedicated server to reload data pack registries.

## Built-In Type Registries {#built-in-type-registries}

`MxtRegistries` declares the following built-in registries. Their keys are defined in `MxtResourceKeys`.

| Field | Registry ID | Purpose |
| --- | --- | --- |
| `TALISMAN_TYPE` | `mxt:talisman_type` | Talisman type |
| `CURSE_TYPE` | `mxt:curse_type` | Curse type |
| `AURA_MAXIMUM_TYPE` | `mxt:aura_maximum_type` | Environmental aura maximum |
| `MOUNT_RENDER_TYPE` | `mxt:mount_render_type` | Mount rendering |
| `FORMATION_ACTION_TYPE` | `mxt:formation_action_type` | Formation action |
| `FORMATION_STROKE_TYPE` | `mxt:formation_stroke_type` | Formation stroke |
| `SECRET_REALM_GENERATION_TYPE` | `mxt:secret_realm_generation_type` | Secret realm generation |

Shared registries for costs, abilities, actions and conditions are declared in `SaturnRegistries`, with keys in `SaturnResourceKeys`. An add-on registers a custom cost type as follows.

```java
import com.iafenvoy.saturn.data.cost.Cost;
import com.iafenvoy.saturn.registry.SaturnRegistries;
import com.mojang.serialization.MapCodec;
import net.neoforged.neoforge.registries.DeferredRegister;

static final DeferredRegister<MapCodec<? extends Cost>> COSTS =
        DeferredRegister.create(SaturnRegistries.COST_TYPE, "example");
```

Register your implementation with `COSTS.register("ritual", () -> RitualCost.CODEC)` and attach `COSTS` to the add-on’s mod event bus. Data packs select it with `example:ritual`.

## Formula Variables {#formula-variables}

Register extensions through `SaturnRegistries.FORMULA_VARIABLE` and `SaturnRegistries.FORMULA_FUNCTION`. See the [Saturn Development API](../../../library/saturn/development/api.md) and the [MiXianTu formula variables](../datapack/types/formula_variables.md).

## Datapack Registries {#datapack-registries}

`MxtDatapackRegistries.register(event, key, codec)` takes a `DataPackRegistryEvent.NewRegistry`, a `ResourceKey<Registry<T>>` and a `Codec<T>`. It uses the codec for loading and client sync and adds the registry to `/mxt registries`. See [JSON Data Formats](../datapack/json/index.md) and [Saturn Data Packs](../../../library/saturn/data/index.md).

## Reading Registries {#reading-registries}

Both `MxtDatapackRegistries` and `SaturnDatapackRegistries` take an explicit `HolderLookup.Provider`. On the client, use the current world’s registry access and query a synced registry.

| Method | Result |
| --- | --- |
| `get(access, key, id)` | `Optional<T>` with the value for the given `Identifier`. |
| `holder(access, key, id)` | `Optional<Holder<T>>` with the definition reference. |
| `holders(access, key)` | `Stream<Holder.Reference<T>>`. The provider must contain the registry. |
| `registries()` | The list of registered keys maintained by that helper. |

```java
var aura = MxtDatapackRegistries.holder(level.registryAccess(), MxtResourceKeys.AURA, id);
var ability = SaturnDatapackRegistries.get(level.registryAccess(), SaturnResourceKeys.ABILITY, id);
```

Use `holder.is(TagKey.create(key, tagId))` to test a tag.

## Codecs {#codecs}

`CODEC`, such as `Aura.CODEC`, reads and writes a `Holder<T>` reference to a definition. `DIRECT_CODEC`, such as `Aura.DIRECT_CODEC`, handles the definition itself and is used to register the data pack registry.
