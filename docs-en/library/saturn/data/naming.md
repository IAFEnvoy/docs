---
title: Name Pools
description: Generate names from data packs, change word order by language, and allocate and persist names on worker threads.
sidebar_position: 9
---

Saturn 1.6.1 uses the same naming data format on Minecraft 26.1.2 and 1.21.1. This example generates names such as “Xuan Li” and “Xuan Qing Li”, displayed as “李玄” and “李玄清” in Chinese. **A pool only defines possible names.** The consuming mod decides what to name, when to draw and whether duplicates are allowed. To add terms to Sect, see the [Sect data pack example](../../../mod/sect/datapacks.md#naming-data-packs).

## Define slots and patterns {#pool}

The file path determines the entry ID in `saturn:name_pool`. This pool is `example:person`.

```json title="data/example/saturn/name_pool/person.json"
{
  "slots": {
    "surname": ["example:li", {"term": "example:wang", "weight": 2}],
    "given": ["example:xuan", "example:qing"]
  },
  "patterns": [
    {"id": "example:short", "pattern": "{surname}{given}", "weight": 30},
    {"id": "example:long", "pattern": "{surname}{given}{given#2}", "weight": 70}
  ]
}
```

- `slots` lists the terms. `patterns` defines how to combine them. Saturn draws a pattern first, then terms. Both weights are relative integers from 1 to 1,000,000 and default to 1. Here the long pattern has a 70% chance and Wang has a 2/3 chance.
- `{given}{given}` repeats one draw. `{given}{given#2}` draws independently twice, so the two terms may still match. Slot names start with a lowercase letter and allow lowercase letters, digits and underscores, up to 32 characters. Use `#1` through `#99` for separate bindings. `qualifier` is reserved for numbering.
- Use `{whole}` to draw a complete name or `Battle of {place}` for fixed text. Make a modifier optional by weighting two patterns, one with the slot and one without.

## Change word order by language {#translations}

Put translations in the **server data pack**, not `assets/.../lang/`. The pattern ID selects the format. Chinese uses the original pattern here, while English puts the surname last.

```json title="data/example/name_lang/en_us.json"
{
  "terms": {"example:li":"Li", "example:wang":"Wang", "example:xuan":"Xuan", "example:qing":"Qing"},
  "formats": {"example:short":"{given} {surname}", "example:long":"{given} {given#2} {surname}"}
}
```

```json title="data/example/name_lang/zh_cn.json"
{
  "terms": {"example:li":"李", "example:wang":"王", "example:xuan":"玄", "example:qing":"清"},
  "qualified_formats": {
    "example:short":"{surname}{given}·{qualifier}",
    "example:long":"{surname}{given}{given#2}·{qualifier}"
  }
}
```

Provide `en_us` for every term. `formats` must retain all bindings. `qualified_formats` must also include `{qualifier}`; otherwise the default suffix is ` (2)`. Incomplete translations fall back as a whole. Switching languages never redraws terms. Files merge in natural resource ID order. At the same path, higher priority packs override individual keys.

## Extend a pool with tags {#tags}

Have the mod read `#example:people` instead of `example:person` directly so other packs can contribute to the same tag.

```json title="data/example/tags/saturn/name_pool/people.json"
{"values": ["example:person"]}
```

A contribution can contain just `{"slots":{"given":["addon:yun"]}}`. Append its pool ID to the tag and supply translations. Members sort by resource ID, preserving array order. Identical terms with equal weights in a slot count once. Conflicting weights or definitions for the same pattern ID are errors. The merged result needs a pattern and nonempty slots for every reference. Reopen the world or restart the server after changing registry entries.

## Use names in a mod {#api}

Import types from `com.iafenvoy.saturn.data.naming` and the registry key from `com.iafenvoy.saturn.registry.SaturnResourceKeys.NAME_POOL`. The examples use 26.1.2. Replace `Identifier` with `ResourceLocation` and use `registryAccess().registryOrThrow(...)` on 1.21.1. Read resources and build an immutable snapshot on the server thread:

```java
var registry = level.registryAccess().lookupOrThrow(SaturnResourceKeys.NAME_POOL);
var people = Identifier.parse("example:people");
NamingSnapshot snapshot = NamingSnapshot.capture(registry,
    level.getServer().getResourceManager(), List.of(), List.of(people));
```

The last two arguments select entry IDs and tag IDs respectively. For a `Holder<NamePool>`, validate and compile with `NamePool.from(holder).compile(id, translations)`. Use `NamePool.HOLDER_CODEC` for references in other data definitions. Publish a new snapshot after reload; existing tasks can keep using the old one.

Workers only need the snapshot and stable seeds. Create one allocator per scope, restore history once outside the loop, then call `allocate` once per new object.

```java
var pool = snapshot.pool(people);
var naming = snapshot.naming();
var index = naming.allocator(Naming.CollisionPolicy.TERMS);
history.forEach(index::reserve);

long seed = Naming.key(worldSeed, people, objectId);
Naming.Name selected = index.allocate(pool, seed);
LocalizedName frozen = naming.render(selected);
String label = frozen.localized("zh_cn");
```

| Policy | Collision rule |
| --- | --- |
| `NONE` | Allows duplicates. Call `pool.draw(seed)` directly if no reservations are needed. |
| `TERMS` | Compares the actual term sequence, literals and qualifier. Translation changes do not affect allocation. |
| `LOCALIZED` | A normalized match in any loaded language counts as a collision. |

`allocate` automatically reserves the result once. Repeated `reserve` calls count separately; `release` removes one reference. The default retries eight times before numbering from 2. Use `new NameAllocator(snapshot.translations(), policy, exhaustion, retries)` to select `Naming.ExhaustionPolicy.ALLOW_DUPLICATE` or `FAIL` instead. Failure only means the retry budget ran out.

Reproducing a draw requires the same algorithm, ordered pool contents and seed. Unique allocation also depends on reservations, policy and commit order. Do not race writers against one index. Use `index.assign` to commit in stable ID order. Save `Naming.Name.CODEC` for future translation or `LocalizedName.CODEC` to freeze historical text. Both have a `STREAM_CODEC`. Do not save just the seed.
