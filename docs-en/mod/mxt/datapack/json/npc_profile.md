---
title: Cultivator NPC Profiles (npc_profile)
hide_table_of_contents: true
---

`mxt:npc_profile` defines a cultivator's identity, cultivation paths, appearance choices, initial cultivation state, and schedule. Place definitions under `data/<namespace>/mxt/npc_profile/<profile>.json`.

| Field | Type and default | Purpose |
| --- | --- | --- |
| `profession` | ID, candidate list, or grouped object, optional | A single ID or list belongs to `mxt:cultivation_path`. Cultivation path candidates can use IDs or weighted objects. |
| `weight` | Positive integer, defaults to 1 | Selection weight when no profile is specified. |
| `entities`, `condition` | List of entity types or tags, and an entity condition, optional | An empty list targets the generic cultivator. Include an entity type or tag to bind an existing mob. |
| `initialization` | Object, optional | `roots`, `physiques`, `realms`, and `techniques` list fixed entries. The `random` object adds weighted candidates. The first binding applies the normal grant rules. |
| `initialize_action` | [Entity action](../../../../library/saturn/types/action/entity-action.md) or array of actions, optional | Runs once on the server when a new cultivator enters the world, with that cultivator as the acting entity. |
| `appearance` | Object, optional | Defines the `models`, `skins`, `faces`, `hair`, `outfits`, and `accessories` pools. |
| `activities`, `schedule` | Activity map and schedule array, optional | A schedule entry names an `activity`, a `from` and `to` time, and an optional `priority`. |
| `cultivation`, `breakthroughs` | Lists of cultivation method and aura IDs, optional | Tries these methods at a meditation point. Breakthroughs use the existing realm rules. |
| `combat_abilities` | List of ability IDs, optional | Already granted abilities that the cultivator can try when hurt. Each ability uses its own eligibility, costs, and cooldown. |
| `teach`, `minimum_teach_favor` | Technique IDs and an integer, defaults to an empty list and 0 | An empty-hand interaction offers techniques the cultivator has learned. Favor ranges from -100 to 100. |
| `groups` | List of IDs, optional | Affiliations such as sects and factions. |

Use `mxt:identity` for an identity such as a wanderer and `mxt:cultivation_path` for disciplines such as talisman cultivation, sword cultivation, and alchemy. The legacy `mxt:profession` group also contributes to cultivation paths. When both groups are present, the cultivation paths keep their order and any new IDs from the legacy group follow them.

Data packs can supply their own group IDs. A profile can declare up to 16 groups. The cultivation path group supports up to 64 IDs, and each other group supports up to 32. Each group must contain at least one ID and may contain each ID only once. `/mxt npc inspect <target>` shows the profile labels by group. The schedule, techniques, and abilities determine the cultivator's behavior.

When a cultivator spawns, it draws a cultivation path by relative weight from its profile, whether the profile was picked automatically or specified in the command. A bare ID has weight 1. Weighted entries use `data` and `weight`, with an integer weight from 1 to 1,000,000.

With at least two candidates, there is a 5% chance of drawing a second path from the remaining candidates. The chosen paths are saved with the cultivator. Using `/mxt npc bind` on an existing mob applies every path listed in the profile.

`initialization.random` accepts separate weighted lists for `roots`, `physiques`, `realms`, and `techniques`. Each pool supplies up to one entry after the fixed entries in that category. Pools skip entries already listed as fixed. The realm pool also skips aura chains that have a fixed realm. Each selected entry follows its normal grant conditions. Later bindings retain the cultivation data acquired during the first binding.

`initialize_action` runs after the cultivation paths and initial cultivation state are set. It runs whether the profile is chosen automatically or specified in the spawn command. Arrays run in order. Manual binding, loading a saved cultivator, reloading packs, and rerolling appearance do not run the action again.

```json
{
  "profession": {
    "mxt:identity": ["example:wanderer"],
    "mxt:cultivation_path": [
      "example:talisman_cultivation",
      {"data": "example:sword_cultivation", "weight": 8},
      "example:alchemist"
    ]
  },
  "initialization": {
    "random": {
      "techniques": [
        {"data": "example:sword_manual", "weight": 3},
        {"data": "example:talisman_manual", "weight": 1}
      ]
    }
  },
  "initialize_action": {"type": "saturn:execute_command", "command": "tag @s add example_wanderer"},
  "appearance": {
    "models": [{"id": "wide", "weight": 3}, {"id": "slim"}],
    "faces": [{"id": "mxt:gentle"}, {"id": "mxt:bearded"}],
    "outfits": [{"id": "mxt:traveler", "palettes": [{"id": {"fabric": 7239792, "trim": 12361319, "detail": 14997945}}]}],
    "accessories": {"waist": {"choices": [{"id": "mxt:jade_pendant"}], "empty_weight": 1}}
  },
  "cultivation": ["example:meditation"],
  "activities": {"practice": {"type": "mxt:cultivate", "points": ["example:practice"]}},
  "schedule": [{"from": 1000, "to": 12000, "activity": "practice"}]
}
```

Each skin choice has an `id` and an optional `weight`. Parts can use `models` to restrict them to wide or slim arms. Outfit palettes specify `fabric`, `trim`, and `detail` as 24-bit RGB integers. These correspond to the red, green, and blue channels of the outfit mask. The selected appearance is saved on spawn or reroll.

Skin parts use 64×64 PNG files under `assets/<namespace>/textures/entity/cultivator/<skin|face|hair|outfit>/<part>.png`. The slim variant can use `_slim`, the outfit mask uses `_mask`, and the slim mask uses `_mask_slim`. Accessories use item definitions under `assets/<namespace>/items/npc/<accessory>.json`. The four slots are head, chest, waist, and back.

Operators can spawn a cultivator with `/mxt npc spawn [profile]` and set a point with `/mxt npc point <target> <point ID> <position>`. Activity types are `mxt:idle`, `mxt:return`, `mxt:cultivate`, and `mxt:patrol`. A schedule includes its starting tick and excludes its ending tick. Windows can wrap across midnight. A route target must be in the same dimension and in a loaded chunk.

Cultivators visit patrol points in order and try other points when one is missing, in a different dimension, or currently unreachable. Editing the current point makes the cultivator recalculate its route. Scheduled cultivation begins once the cultivator is grounded near the meditation point. Manual cultivation pauses scheduled movement.

Damage interrupts meditation and scheduled navigation. To retaliate, the cultivator must be able to see a nearby attacker. The cultivator faces the attacker before attempting the granted abilities listed in its profile.

With Jade installed, looking at a cultivator displays its profile, configured role groups, and current realm stages for aura types that show cultivation information. Toggle **Cultivator Information** in Jade's plugin settings.

Role translation keys use `<group namespace>.<group path>.<role namespace>.<role path>`. For example, `example:talisman_cultivation` in `mxt:cultivation_path` uses `mxt.cultivation_path.example.talisman_cultivation`. Jade also accepts legacy `mxt.profession.*` keys for cultivation paths. The custom group `example:craft` uses `mxt.npc_role_group.example.craft` as its label key. Jade displays the resource ID when a translation is missing.

For spawning, binding, setting points, and asking to learn techniques in chat, see [Cultivator NPCs](../../player-guide/cultivators.md).
