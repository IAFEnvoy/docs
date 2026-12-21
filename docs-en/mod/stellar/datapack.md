---
title: Data pack configuration
description: Create a system, bind dimensions, and configure simulation and rendering.
sidebar_position: 2
---

Use a data pack to define bodies, backgrounds, and the observation site for each dimension. This example targets Minecraft 26.1.2 and uses a texture bundled with Stellar.

## Create a fixed sky

Create `stellar-example/` in the world’s `datapacks/` directory and save these files at the indicated paths.

```json title="pack.mcmeta"
{
  "pack": {
    "description": "Example Stellar sky",
    "min_format": [101, 1],
    "max_format": [101, 1]
  }
}
```

```json title="data/example/stellar/systems/beacon.json"
{
  "schema": 2,
  "mode": "orbit",
  "bodies": [
    {
      "id": "beacon",
      "locked": true,
      "azDeg": 0,
      "altDeg": 30,
      "widthDeg": 5,
      "renderer": { "type": "stellar:planet", "texture": "stellar:red" }
    }
  ],
  "background": {
    "seed": 10842,
    "processors": [{ "type": "stellar:random_stars", "count": 4800 }]
  }
}
```

```json title="data/example/stellar/profiles/beacon.json"
{
  "schema": 1,
  "dimensions": {
    "minecraft:overworld": { "system": "example:beacon" }
  }
}
```

Run `/reload`, then `/stellar profile set example:beacon`. The body appears due north at an altitude of 30°. The system ID for `data/example/stellar/systems/beacon.json` is `example:beacon`. The profile ID is derived separately from the file under `profiles/`.

Each `dimensions` key is a dimension ID. Dimensions that reference the same system share its simulation. For systems with moving bodies, `body` must point to a moving body. The observation site is on its equator. Omit `body` for a system with only locked bodies. To change the default, override `data/stellar/stellar/startup.json` in the pack. For example, use `{"schema":1,"defaultProfile":"example:beacon"}`.

`/reload` refreshes the available profiles. Run `profile set` or `profile reset` again to apply edits immediately. The world saves profile selection and simulation state keyed by matching physics parameters. The old save format is not migrated automatically.

## Systems and bodies

| Field | Type and purpose |
| --- | --- |
| `schema`, `mode`, `bodies` | Required. Use integer `2`, a mode string, and an array of bodies |
| `secondsPerTick` | Required when any body moves. Positive simulation seconds per game tick |
| `id`, `renderer` | Required per body. A unique string within the system and a renderer configuration object |
| `locked` | Boolean, defaults to `false`. Set it to `true` to fix a body using `azDeg`, `altDeg`, and `widthDeg`, in degrees. Width must be greater than 0 and at most 170 |
| `radius`, `visualScale` | Moving bodies require a positive radius in meters. `visualScale` is an optional angular size multiplier. Omit it or use `0` for `1×` |
| `spin` | Optional object. `period` is the rotation period in seconds. `phaseDeg` defaults to `0`. In orbit mode, `relativeTo` can reference another moving body |

`orbit` mode requires one central body with `origin: true`. Each other moving body uses an `orbit` object with `parent` (body ID), `a` (semi-major axis in meters), and `period` (seconds). Optional fields are `e` (eccentricity, `0 ≤ e < 1`), `i`, `longitudeOfAscendingNode`, `argumentOfPeriapsis`, and `M0`. Each defaults to `0`, with angles in degrees.

`gravity` mode uses velocity Verlet integration. Each moving body needs `mass` in kilograms and three-element arrays `p` (initial position in meters) and `v` (initial velocity in meters per second). The system requires positive values for `step` (integration step in seconds) and `epsilon` (softening distance in meters). `collisions` defaults to `false` and bodies can pass through one another. With it enabled, contact protection may halt the simulation. Collision response is unimplemented. An optional `relativity` object supports `model: "schwarzschild_1pn"`, `sources` (1 to 16 moving body IDs), and `strength` (default `1`).

| `solver` field | Purpose |
| --- | --- |
| `type` | `direct` computes pairwise forces and is the default when `solver` is omitted. `barnes_hut` approximates forces with an octree. `auto` selects by body count |
| `minBodies` | Required for `auto`. The solver enables the octree at this moving-body count |
| `theta`, `leafCapacity`, `maxDepth` | Octree settings, defaulting to `0.5`, `8`, and `24`, respectively |

## Rendering, daylight, and backgrounds

| `renderer.type` | Type-specific fields |
| --- | --- |
| `stellar:planet` | Requires `texture`. Optional `equator` (angles `tiltDeg` and `nodeDeg`) or `ringOrbit` (ID of a satellite orbiting the planet) |
| `stellar:satellite`, `stellar:corona` | Require `texture` |
| `stellar:moon` | Requires `texture` and `phaseLight`, which points to another moving body. The full moon uses the base texture. The other phases use suffixes `_phase_1` through `_phase_15` |
| `stellar:black_hole` | Optional `rotationSpeed`, `diskTilt` (degrees), and `lensingStrength`, defaulting to `0.5`, `15`, and `1`, respectively |

`texture: "example:rock"` refers to `assets/example/textures/sky/rock.png` in a resource pack. All built-in types support `color` (for example `"#FFD17B"`) and `intensity` (`0` to `4`, default `0.8`) for rendering.

Add `daylight: {}` to make a body a light source. Optional `brightness` (`0` to `1`, default `1`) controls world lighting and telescope exposure. `heat` (nonnegative, default `1`) controls the API’s relative heat contribution. Moving light sources can set `maxDistance` and `fadeStart` in meters. Light fades smoothly from `fadeStart` and reaches zero at `maxDistance`. `fadeStart` defaults to `80%` of `maxDistance`.

Omit `background` for no decorative sky. `seed` is the integer seed synchronized by the server, with a default of `0`. The `processors` array uses fully qualified type IDs in layer order, with at most 8 layers. Static processors can generate up to 32,000 points in total. The catalog layer has its own limit.

| Background type | Parameters and defaults |
| --- | --- |
| `stellar:random_stars` | `count: 4000`, `brightness: 1` |
| `stellar:milky_way` | `count: 9000`, `brightness: 1`, `tiltDeg: 60`, `widthDeg: 7` |
| `stellar:star_catalog` | `brightness: 1` |

`brightness` accepts values from `0` to `2`. To add a processor or renderer type, see the [developer API](./api.md).

### Star catalog background {#star-catalog}

The built-in Solar System uses `stellar:star_catalog` by default. To enable it in a custom system, use the following background configuration.

```json
{
  "background": {
    "processors": [{ "type": "stellar:star_catalog", "brightness": 1 }]
  }
}
```

The server synchronizes the processor settings, and the client reads the files in `config/stellar/stars/`. The `seed` does not affect catalog star positions. The processor supports Stellarium Hipparcos/Gaia DR3 binary catalog record types `0`, `1`, and `2`, with major version `0` and epoch `JD 2457389`. It keeps up to the 32,000 brightest records by apparent magnitude and draws their directions at the catalog epoch using their color indices. The layer draws stellar points and can be combined with other background processors. See [Catalog stars](./usage.md#star-catalog) for installation steps.
