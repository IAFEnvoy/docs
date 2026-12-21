---
title: Cultivator NPCs
---

Install NPCOverhaul alongside MiXianTu and provide an actor and behavior in a data pack. Use NPCOverhaul to configure appearance, spawning, dialogue, and combat behavior. An operator can summon a configured actor with `/npc summon <actor ID>`.

Use `initial_samples` to draw identity and cultivation paths. Use `on_initialize` with a `saturn:entity` action whose `subject` is `npc` to grant a spirit root or [teach a technique](../datapack/types/action/entity_action_types.md#mxt-learn-technique). Behavior tasks can start and stop cultivation and [attempt breakthroughs](../datapack/types/action/entity_action_types.md#mxt-attempt-breakthrough) periodically.

For ledger actors, use `persistent_attachments` to include `mxt:spirit_identity`, `mxt:cultivation`, `mxt:technique`, `saturn:resource_holder`, and `saturn:ability_holder` as needed. Use `jade_tooltip` for sampled identity and cultivation paths. With Jade installed, MiXianTu displays the entity’s visible realm stages from its cultivation data.

## Data pack example {#actor-example}

Place this definition in `data/example/npco/actor/wandering_cultivator.json`. It draws one identity and one cultivation path, with a 5% chance of drawing a second path from the remaining candidates.

```json
{
  "schema_version": 1,
  "name": "Wandering Cultivator",
  "storage": "ledger",
  "initial_samples": [
    {
      "variable": "example:identity",
      "candidates": [
        {
          "value": "Wanderer"
        }
      ]
    },
    {
      "variable": "example:direction",
      "candidates": [
        {
          "value": "Sword cultivation"
        },
        {
          "value": "Talisman cultivation"
        }
      ],
      "extra": [
        {
          "variable": "example:second_direction",
          "chance": 0.05
        }
      ]
    }
  ],
  "jade_tooltip": [
    "Identity: {example:identity}",
    "Cultivation path: {example:direction}",
    "Second path: {example:second_direction}"
  ]
}
```

To enable autonomous cultivation, reference an NPCOverhaul behavior with the actor’s `behavior` field. Call `mxt:cultivate` on task entry and `mxt:stop_cultivating` on exit. Use `periodic.actions` to call `mxt:attempt_breakthrough`. Wrap each call in `saturn:entity` with `npc` as the subject.
