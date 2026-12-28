---
title: Entity-Free Cultivation
description: Use CultivationChain to read realm thresholds, locate cumulative experience and assess static breakthrough requirements.
---

## Locate a realm by cumulative experience

Query the active server registries by **aura ID**. In [Define aura and realms](../tutorial/define-aura-and-realms.md), `example:qi` starts at zero in the first realm and needs 2000 points to enter the next. At 1500 total the segment progress is 1500 and the fraction is 0.75. Handle admission to the first realm separately.

```java
import com.iafenvoy.mxt.api.CultivationChain;
import net.minecraft.core.HolderLookup;
import net.minecraft.resources.Identifier;

class Preview {
    static void inspect(HolderLookup.Provider registries) {
        var lookup = CultivationChain.inspect(registries, Identifier.parse("example:qi"));
        lookup.failure().ifPresent(System.out::println);
        lookup.chain().ifPresent(chain -> {
            double total = 1500;
            chain.position(total).ifPresent(pos -> {
                System.out.println(pos.stage().id());
                System.out.println(pos.minorStage());
                System.out.println(chain.progressRatio(total));
                chain.next(pos.stage().id()).ifPresent(target -> {
                    double projected = chain.advance(total, 500, target.baseExperience());
                    double segment = projected - pos.stage().baseExperience();
                    System.out.println(chain.assess(target.id(), segment));
                    System.out.println(chain.requirements(target.id()));
                });
            });
        });
    }
}
```

`advance(total, gain, ceiling)` adds experience up to an inclusive cumulative cap. The projection reaches 2000. Pass **segment experience** measured from the original stage's base to `assess`. Decide whether to advance before writing your ledger. Calling `position(2000)` already selects the next stage, even if breakthrough is pending. Store the current realm ID and banked progress separately when deferring promotion.

## Query semantics

- `find` returns a read-only view. Queries for the same aura share a cumulative experience index until the registry cache is rebuilt. `inspect` also distinguishes unknown aura, missing first realm, unindexed chain, aura mismatch, dynamic or invalid thresholds. Check `isCurrent()` and query again after reload. Keep holders scoped to one world.
- `stages()` follows chain order. Use `stage(id)`, `previous(id)` and `next(id)` with realm IDs. The target's `requiredProgress` and `maximumProgress` correspond to `breakthrough_exp` and `max_experience`. The last matching stage wins ties. The final stage has no progress ratio. Minor stages are zero-based and absent without a subdivision.
- `requirements(targetId)` describes conditions, abilities or tags, costs and tribulation. `focusGroup(registries, techniqueId)` looks up the technique's focus group. Neither writes entity data.

## Handle assessments

`ELIGIBLE` passes only the static checks. Leave `REQUIRES_CONTEXT` unresolved until live context is available. `BLOCKED` and `INSUFFICIENT_PROGRESS` indicate a static rejection and insufficient experience respectively. Refresh on `STALE`. Check inputs on `UNKNOWN_STAGE` and `INVALID_PROGRESS`. Simulation never pays costs, runs actions or triggers events or tribulations. The caller schedules time progression and live settlement.
