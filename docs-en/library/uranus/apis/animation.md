---
title: Animation
sidebar_position: 2
---

# Animation

Animations are defined on the server, synced by id and played per entity on the client.

| Class | Purpose |
| --- | --- |
| `Animation` | One animation: numeric id plus duration in ticks. `create(duration)` assigns an id, `create(id, duration)` uses the given one. |
| `IAnimatedEntity` | Entity side of the engine: current animation, current tick and the full `Animation[]` the entity can play. `NO_ANIMATION` is the empty slot. |
| `AnimationHandler` | Singleton (`INSTANCE`). `sendAnimationMessage(entity, animation)` sets the animation and broadcasts it; `updateAnimations(entity)` advances the tick and fires the events. |
| `AnimationAI` | A vanilla `Goal` that plays one animation; override `getAnimation()`, optionally `isAutomatic()` and `shouldAnimate()`. |
| `AnimationEvent.Start` | Posted when an animation starts; cancelable. |
| `AnimationEvent.Tick` | Posted every tick of the animation with the current tick. |

Call `updateAnimations` from the entity's tick to advance the state; it fires `AnimationEvent.Start` / `AnimationEvent.Tick` on the NeoForge event bus. The client receives the animation *index* through `AnimationPayload`, so the array returned by `IAnimatedEntity#getAnimations()` must stay stable.
