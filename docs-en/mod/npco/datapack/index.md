---
title: "Data pack overview"
sidebar_position: 1
---

## Paths and references

Use `data/<namespace>/npco/<kind>/<path>.json`. For example, `data/example/npco/actor/port/guide.json` has the actor ID `example:port/guide`. Omit the kind and file extension from the ID. Dialogue nodes, offer keys and task names are local to their files.

1. Reference [appearance](./json/appearance.md), [behavior](./json/behavior.md) and [dialogue](./json/dialogue.md) from an [actor](./json/actor.md). Share fields with an [actor template](./json/actor_template.md).
2. Test with `/npc summon`. Use [placement](./json/placement.md) for a fixed shopkeeper, [population](./json/population.md) for town jobs, [spawn_profile](./json/spawn_profile.md) for replenishment or [entity_binding](./json/entity_binding.md) for existing mobs.
3. Actors default to `chunk` storage. Choose `ledger` for offline simulation and maintain stable instance IDs in the owning system. Several instances can share an actor.

:::warning
Data pack registries load when the world opens. Reopen the world or restart the server after editing JSON. Neither `/reload` nor `/npc config reload` replaces these definitions.
:::

[All JSON formats](./json/index.md) · [Actions and conditions](./types.md) · [Tutorials](../tutorial/index.md)
