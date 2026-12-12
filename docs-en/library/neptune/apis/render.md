---
title: Rendering
sidebar_position: 5
---

# Rendering

## Entity renderers

| Class | Purpose |
| --- | --- |
| `EntityRendererBase<T>` | Humanoid mob renderer that takes a `Stage.StagedEntityTextureProvider` (and an optional eye texture) and resolves the texture from the entity's stage. |
| `CommonPlayerLikeEntityRenderer<T>` | Renders a mob with the player model; the constructor's `slim` flag picks the arm width. |
| `CommonPlayerLikeWithMarkerEntityRenderer<T>` | Same plus a marker texture (glint) layer. |
| `EntityTextureProvider` / `EntityWithMarkerTextureProvider` | Interfaces the rendered entity implements to supply its texture. |
| `MarkerFeatureRenderer<T>` | The layer drawing the marker texture. |

## Stages

| Class | Purpose |
| --- | --- |
| `Stage` | Seven stages, `Zero` to `Sixth`, with `getIndex()` / `getByIndex(int)`. |
| `Stage.StagedEntity` | Entity that reports a `Stage`. |
| `Stage.StagedEntityTextureProvider` | `Stage.ofProvider(modId, textures...)` builds a texture provider from one texture per stage; `setEyeTextureId(...)` and `createRenderer(context)` complete it. |

## Armor and cosmetics

| Class | Purpose |
| --- | --- |
| `IArmorRendererBase` / `IArmorRenderHelper` | Client extension hooks for custom armor models and textures. |
| `BackToolRenderer` / `BeltToolRenderer` | Render layers drawing a back or belt item on a player. |
| `CuriosHelper` | Registers which items are drawn on the back or belt, see [Utilities](./util.md). |

## Skulls and boss bars

| Class | Purpose |
| --- | --- |
| `SkullRenderRegistry` | Maps a `SkullBlock.Type` to a texture, model layer or `SkullModelBase`; `supported(block)` checks a block. `SkinInfo` holds the texture plus the `PlayerSkin.Model`. |
| `BossBarRenderHelper` | Custom boss bar textures per entity class: `addBossBarType(...)`, `addBossBar(...)`, `removeBossBar(...)`, `BossBarInfo`. |

## Models and textures

| Class | Purpose |
| --- | --- |
| `CircleShieldModel`, `DetonateModel`, `ShardModel`, `SphereModel` | Small reusable `EntityModel`s with their `LayerDefinition`s. |
| `RenderConstants` | Ready-made texture ids (`WHITE_TEXTURE`, `STONE_TEXTURE`, ...). |
| `SimpleTexture` | `AbstractTexture` built from a `NativeImage`; `upload(blur, clamp)`. |
