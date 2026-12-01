---
title: 'MxtAura: World Aura'
description: Read the resolved world aura at a position, and add or remove persistent server-side aura areas.
---

# `MxtAura`: World Aura

<span id="mxtaura-world-aura" />

`MxtAura` is how a script reads world aura, and the only way a script can **write** it: it adds a persistent cuboid area to the server, which is how "this place carries this aura from now on" is expressed. The area itself is defined by an [`aura_zone`](../../datapack/json/aura_zone.md) in the data pack; the script only places it.

## Methods {#methods}

| Method | Parameters | Return value | Description |
| --- | --- | --- | --- |
| `get(level, pos)` | Server `Level`, `BlockPos` | `AuraResult` or `null` | Queries the aura at the given server position. A client world returns `null`. |
| `getLocal()` | None | `AuraClientState.Snapshot` or `null` | Reads the latest server sample for the local player on the client. A world change clears the previous sample. |
| `addBox(level, zone, minX, minY, minZ, maxX, maxY, maxZ, priority)` | Server `Level`, a loaded aura zone ID, two block coordinates, integer priority | `string` | Adds a persistent cuboid area and returns the generated area ID. |
| `remove(level, area)` | Server `Level`, the area ID returned by `addBox` | `boolean` | Removes the matching persistent area. |

`addBox` only accepts a `ServerLevel`, and `zone` must be a loaded `aura_zone` data pack ID; otherwise it throws an exception. The commonly used read-only methods of `AuraResult` are `aura()`, `concentration()`, `maximum()`, `regenPerTick()`, `cultivationSpeed()`, `source()`, `sourceKind()` and `suppressCultivate()`.

`aura()` and its pools are read-only snapshots. Use `copy()` on an individual pool for temporary calculations. A server query can initialize the aura pool of an already loaded chunk.

The local sample exposes the zone through `source()` as a Java `Optional`. `actual()` and `environment()` return read-only maps of the actual and environmental pools. Use `actualConcentration()` and `environmentConcentration()` for the respective totals. A received sample with no aura is still a sample object. `getLocal()` returns `null` before the first packet, after a world change while waiting for a sample, after disconnect, and on the server. The HUD interpolates the samples separately.

```js
// kubejs/server_scripts/mxt_aura.js
const aura = MxtAura.get(player.level(), player.blockPosition())
if (aura.suppressCultivate()) {
  console.info('cultivation is suppressed here')
}

const area = MxtAura.addBox(player.level(), 'example:fire_vein',
  -8, 60, -8, 8, 72, 8, 10)
// The area can be taken back at any later point:
MxtAura.remove(player.level(), area)
```

```js
// kubejs/client_scripts/mxt_aura.js
function readLocalAura() {
  const sample = MxtAura.getLocal()
  return sample == null ? null : sample.actualConcentration()
}
```

## Related {#related}

- Data pack side: [`aura_zone`](../../datapack/json/aura_zone.md), [`aura`](../../datapack/json/aura.md), [`block_aura`](../../datapack/json/block_aura.md) and [`item_aura`](../../datapack/json/item_aura.md).
- How aura relates to elements: [MxtElements](./elements.md); how the pools are allocated: [Aura](../../technical/aura.md).
- [KubeJS API Reference](../api-reference.md).
