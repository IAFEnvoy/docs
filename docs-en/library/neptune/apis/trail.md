---
title: Trails
sidebar_position: 6
---

# Trails

Trails are ribbons attached to entities. They are registered by id, started on the server and rendered on the client.

| Class | Purpose |
| --- | --- |
| `TrailRegistry` | `register(id, constructors...)` maps an id to `Function<Entity, TrailProvider>`s; `registerPredicate(id, predicate)` decides when the trail is removed; `get(id, entity)` and `shouldRemove(entity, id)` are used by the stores. |
| `TrailManager` | Server-side entry: `addTrail(entity, id)` / `removeTrail(entity, id)` (no-op on the client). |
| `TrailProvider` | Supplies the trail's current position, color, width, length, offset and light. |
| `EntityTrailProvider<T>` | Default implementation; build one with `EntityTrailProvider.builder()` and `color`, `width`, `length`, `offset`, then `build(entity)`. |
| `TrailHolder` / `TrailHolder.TrailPoint` | The point buffer of one trail; `getVerticalRenderPoints()`, `getHorizontalRenderPoints()`, `update(...)`. |
| `TrailEffect` | Client-side effect: `create(entity, provider, id)`, `remove(entity, id)`; ticks and renders every tracked trail. |
| `TrailStorage` | Storage abstraction, implemented by `ServerTrailStorage` (tracks entities per level and syncs) and `ClientTrailStorage` (receives `TrailActionPayload`). |
