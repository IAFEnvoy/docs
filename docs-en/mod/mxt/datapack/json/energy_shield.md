---
title: Energy Shield (energy_shield)
description: Define the radius, access rules, durability and break actions of fixed and following shields.
hide_table_of_contents: true
---

# Energy Shield (energy_shield)

<span id="energy_shield" />

File location: `data/<namespace>/mxt/energy_shield/<path>.json`

An `energy_shield` defines a spherical shield. Activate it with the [`mxt:open_shield`](../types/action/entity_action_types.md#mxt-open-shield) entity action. Casting the same definition again in the same dimension replaces that caster’s previous shield.

The owner and their friends can spend resources to restore durability with [`mxt:repair_shield`](../types/action/entity_action_types.md#mxt-repair-shield).

## Fields {#fields}

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `radius` | Number | **required** | Radius in blocks, including fractions. Fixed shields allow 1–1024 and following shields allow 1–64. |
| `follow` | Boolean | `false` | Fixed shields use the action position. Following shields use the center of the player's bounding box and disappear when the player dies or leaves the dimension. |
| `duration` | Positive integer | **required** | Shield lifetime in ticks. |
| `entry` | `none` / `owner` / `friends` | `friends` | Controls entry through the shield. `none` denies everyone, `owner` admits only the caster and `friends` uses the caster's friend check. |
| `exit` | `none` / `owner` / `friends` | `friends` | Controls exit through the shield.Independent of `entry`. |
| `durability` | Nonnegative integer | `0` | Initial durability. Set to `0` for unlimited durability. |
| `on_contact` | [Entity action](../types/action/entity_action_types.md) | none | Run at the contact point by the blocked entity or melee attacker. |
| `on_projectile` | [Entity action](../types/action/entity_action_types.md) | none | Run by the blocked projectile before it is discarded. |
| `on_break` | [Entity action](../types/action/entity_action_types.md) | none | Entity action run by the caster if loaded in this dimension when durability runs out. Expiration does not trigger it. |
| `color` | Integer | **required** | Decimal RGB integer from 0 to 16777215. |
| `cracks` | Boolean | `true` | Angular cracks extend as durability falls. |
| `hit_sound` | Sound event ID | `minecraft:block.heavy_core.place` | Plays at the impact point when the shield loses durability and survives. |
| `break_sound` | Sound event ID | `minecraft:block.glass.break` | Replaces the hit sound at the impact point when durability runs out. |
| `break_particle` | Particle object | `{"type":"minecraft:end_rod"}` | Particles that spread outward from the surface when the shield breaks. |
| `break_particle_count` | Integer | `128` | Particle count per nearby viewer, from 0 to 1024. Set to `0` to disable. |
| `break_particle_speed` | Number | `0.15` | Initial outward speed from 0 to 4. Actual motion depends on the particle type. |

## Blocking and durability {#blocking-and-durability}

A blocked entity triggers `on_contact` without wearing down the shield just by touching it. A following shield stops its carrier if it would sweep across an entity denied passage. The shield still blocks the hit that breaks it.

- **Melee.** Left-click a shield surface from a blocked direction. Closer entities or blocks take priority. The attack uses the player’s attack damage, weapon, cooldown, critical hits and applicable enchantments. Striking a shield does not trigger a sweep.
- **Projectiles.** Access depends on the shooter. Unknown shooters are blocked. The intercepted projectile runs `on_projectile` and then resolves its own impact. Arrow damage reflects speed, base damage, Power and critical hits. Snowballs do not wear down a shield. Java addons can integrate custom projectiles through [ShieldProjectile](../../java/interfaces/projectile/shield-projectile.md).
- **Sword auras.** An intercepted aura runs [`collide_action`](../../tutorial/launch-a-sword-aura.md) as the original caster at the surface and then disappears. The aura has no fixed impact damage. Use `mxt:explode` to detonate it on impact.
- **Explosions.** The source and direction determine whether `entry` or `exit` permits a blast through. Unknown sources are blocked. Damage depends on distance from the blast to the surface and block occlusion. Sheltered entities and blocks remain protected even when the blast breaks the shield.

## Damage and action variables {#dynamic-costs}

Each hit subtracts the positive damage dealt by the attack, rounded to the nearest integer. The following variables are available to `on_contact` and `on_projectile`.

| Variable | Meaning |
| --- | --- |
| `shield_durability` | Initial durability. Zero means unlimited. |
| `shield_remaining` | Durability before this hit. |
| `melee_damage` | Melee damage before rounding. Zero for other contacts. |

## Sounds and break particles {#effects}

Hit sounds play only when durability decreases. Expiration, recasting and removal do not trigger break effects.

Particles spread outward from the surface within 32 blocks of the viewer. Small shields can produce a complete sphere. Large shields emit particles only on the nearby portion of the surface. Client particle settings may reduce the visible count.

## Examples {#examples}

### Open a fixed shield with an active ability {#open-a-fixed-shield-with-an-active-ability}

Create `data/example/mxt/energy_shield/dome.json`. This shield stays at the action position for 600 ticks and has a radius of 3 blocks. Friends can enter and nobody can leave.

```json
{
  "radius": 3,
  "duration": 600,
  "entry": "friends",
  "exit": "none",
  "durability": 5,
  "on_contact": { "type": "mxt:damage", "amount": 1 },
  "color": 3788031,
  "cracks": true
}
```

Create an [active ability](../../../../library/saturn/data/ability.md) in `data/example/saturn/ability/shield_dome.json`. Set `shield` to the shield definition ID without the directory prefix or file extension.

```json
{
  "type": "mxt:active",
  "cooldown": 40,
  "entity_action": {
    "type": "mxt:open_shield",
    "shield": "example:dome"
  }
}
```

### Switch to a following shield {#switch-to-a-following-shield}

Save this definition as `data/example/mxt/energy_shield/escort.json` and change the ability’s `shield` to `example:escort`. Only players can open following shields. This shield lets the caster’s projectiles out and loses durability based on attack damage when another player strikes it from outside.

```json
{
  "radius": 2.5,
  "follow": true,
  "duration": 400,
  "entry": "owner",
  "exit": "owner",
  "durability": 100,
  "color": 16763981
}
```

### Custom sounds and particles {#dynamic-example}

This shield blocks both directions, uses amethyst sounds and emits 96 electric sparks when it breaks.

```json
{
  "radius": 3,
  "duration": 600,
  "entry": "none",
  "exit": "none",
  "durability": 20,
  "hit_sound": "minecraft:block.amethyst_block.hit",
  "break_sound": "minecraft:block.amethyst_block.break",
  "break_particle": { "type": "minecraft:electric_spark" },
  "break_particle_count": 96,
  "break_particle_speed": 0.2,
  "color": 3788031
}
```
