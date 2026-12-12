---
title: Rendering
sidebar_position: 5
---

# Rendering

| Class | Purpose |
| --- | --- |
| `IArmorRendererBase` | Client armor hook backed by NeoForge item client extensions: `getHumanoidArmorModel(...)`, optional `getArmorTexture(...)`. Register with `IArmorRendererBase.register(renderer, items...)`; the bundled `ClientRegistration` turns the registry into `RegisterClientExtensionsEvent` calls. Per-entity animation belongs in the model's `setupAnim`. |
| `IArmorRenderHelper` | Helper used by an armor renderer to draw one equipment slot. |
| `ArmorModelBase` | `HumanoidModel` base; `submit(slot, poseStack, collector, light, state, texture, color)` draws one armor layer. |
| `EntityTextureProvider` | Entity supplies its texture id. |
| `EntityWithMarkerTextureProvider` | Same, plus a marker/glint texture. |
| `ArrayLayeredTexture` | `ReloadableTexture` composed from a list of texture names. |
| `SimpleTexture` | `DynamicTexture` built from a `NativeImage`; `upload(blur, clamp)` sends it. |
| `DynamicItemRenderer` | Special item renderer for the model type `uranus:dynamic`. Put the item and renderer into `DynamicItemRenderer.RENDERERS`; `submit(...)` is called with the item stack and pose. |
