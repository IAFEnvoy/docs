---
title: Enable Player Flight
---

# Enable Player Flight

After [defining aura and realms](./define-aura-and-realms.md), let players unlock free flight upon reaching `example:foundation`. This guide uses the same realm chain and `example:qi` resource.

## Define the flight ability

```json title="data/example/saturn/ability/body_flight.json"
{
  "type": "mxt:free_flight",
  "horizontal_speed": 6,
  "vertical_speed": 3,
  "altitude": { "type": "mxt:surface", "height": 24 },
  "condition": { "type": "mxt:realm", "realm": "example:foundation", "comparison": ">=" },
  "costs": [
    { "type": "saturn:resource", "resource": "example:qi", "amount": 2 }
  ],
  "cost_interval": 20,
  "failure_policy": "free_fall"
}
```

The base horizontal speed is 6 blocks per second, with ascent and descent at 3 blocks per second. The ceiling is 24 blocks above natural terrain. Takeoff charges the first interval, then flight consumes 2 points of `example:qi` every 20 game ticks. Running out causes free fall. Set `failure_policy` to `safe_descent` for a protected landing. The realm condition checks the current realm, so falling below the threshold also ends eligibility.

## Grant the ability from the realm

Merge these fields into the existing object in `data/example/mxt/realm_stage/foundation.json`. If minor stages are already configured, keep their count. Add the ability to the existing `stage: 0` entry or add that entry if absent. Keep the original `next_realm`, since minor stages use the next realm’s breakthrough requirement.

```json
{
  "minor_stages": 3,
  "minor_stage_abilities": [
    { "stage": 0, "ability": ["example:body_flight"] }
  ]
}
```

## Test in game

1. Reopen the test world to load the data pack definitions. Switch to Survival and follow the parent tutorial to break through to Foundation.
2. Give yourself at least 10 points of `example:qi` for testing. Double-tap jump from the ground to take off. Hold jump to ascend, hold sneak to descend, and double-tap jump again to stop.
3. While flying close to the ground, set the `example:qi` balance to 0. The next failed upkeep payment ends flight, and vanilla gravity takes over.

See the [free flight configuration reference](../datapack/types/other/ability.md#free-flight).

For other living entities, see [Free flight and NPCOverhaul](../java/free-flight.md).
