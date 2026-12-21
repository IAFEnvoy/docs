---
title: Stellar
description: Install Stellar and choose a built-in universe.
sidebar_position: 0
---

Stellar (mod ID `stellar`) replaces Minecraft’s sky with a simulated universe. With the default profile, the Overworld observes from Earth and the End observes from the Moon. Both dimensions share the same Solar System.

## Installation

| Component | Version covered here |
| --- | --- |
| Stellar | `1.0-beta.1`, network protocol `17` |
| Minecraft | `26.1.2` |
| NeoForge | `26.1.2.130` or a newer version for the same Minecraft release |
| Java | `25` |

Place the Stellar JAR in the instance’s `mods` directory. For multiplayer, install the same version on the server and all clients. After launch, the Overworld uses the default Solar System.

## Built-in profiles

| Profile ID | Contents |
| --- | --- |
| `stellar:solar` | The default Solar System with the Sun, eight planets, Pluto, moons, and a background of 5,046 stars from Stellarium |
| `stellar:triple` | Three stars interacting through gravity, observed from a planet |
| `stellar:black_hole` | A black hole with an animated accretion disk and gravitational lensing |
| `stellar:ring` | A central body and 48 satellites using the Barnes–Hut solver |
| `stellar:fixed` | A single red body at a fixed angle in the sky |

- [Observing and commands](./usage.md) covers telescopes, the star map, and profile selection.
- [Data pack configuration](./datapack.md) covers creating a system and choosing an observer for a dimension.
- [Developer API](./api.md) covers daylight, heating data, and rendering extensions.
