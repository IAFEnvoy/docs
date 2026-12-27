---
title: 'MxtCultivation: Cultivation and Breakthroughs'
description: Add cultivation progress, preview breakthrough requirements, or attempt a breakthrough along an aura’s realm chain.
---

# `MxtCultivation`: Cultivation and Breakthroughs

<span id="mxtcultivation-cultivation-and-breakthroughs" />

`MxtCultivation` adds cultivation progress, previews breakthroughs and attempts breakthroughs. All three methods identify the realm chain by its aura ID.

## Methods {#methods}

| Method | Parameters | Return value | Description |
| --- | --- | --- | --- |
| `add(entity, aura, amount)` | `LivingEntity`, aura ID, finite non-negative number | `boolean` | Adds progress along the aura’s realm chain. It returns `false` on the client, for an unknown aura, or for a negative or non-finite amount. |
| `tryBreakthrough(entity, aura)` | `LivingEntity`, aura ID | `Result<Void>` | Attempts a breakthrough along the aura’s realm chain. |
| `previewBreakthrough(entity, aura)` | `LivingEntity`, aura ID | `Result<BreakthroughPreview>` | Reads the current and next realm, progress, threshold, cap, minor stage and resource quote. |

After a successful query, read the snapshot with `getData()`. It provides `currentRealm()`, `nextRealm()`, `progress()`, `requiredProgress()`, `maximumProgress()`, `minorStage()`, `resourceCosts()`, `hasOtherCosts()`, `costs()` and `failure()`. The minor stage is zero-based. Inapplicable fields are `null`. An empty `failure()` means the current checks pass. `costs()` gives the priced Saturn entries, including item and script cost displays. Event-driven cost changes and vetoes apply during an actual breakthrough attempt. Players can also use `/mxt breakthrough preview <aura_id>`.

```js
const preview = MxtCultivation.previewBreakthrough(player, 'example:qi').getData().orElse(null)
if (preview != null) console.info(preview.resourceCosts())
```

## Related {#related}

- Data pack side: [`realm_stage`](../../datapack/json/realm_stage.md), [`resource`](../../../../library/saturn/data/resource.md) and [`aura`](../../datapack/json/aura.md).
- Read or change the surroundings and values involved: [MxtAura](./aura.md) and [MxtValues](./values.md).
- Veto or rewrite a breakthrough's cost: `cultivationBreak` in [MxtEvents](./events.md).
- [KubeJS API Reference](../api-reference.md).
