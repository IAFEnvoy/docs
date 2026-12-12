---
title: 渲染
sidebar_position: 5
---

# 渲染

| 类 | 用途 |
| --- | --- |
| `IArmorRendererBase` | 基于 NeoForge 物品客户端扩展的盔甲钩子：`getHumanoidArmorModel(...)`，可选 `getArmorTexture(...)`。用 `IArmorRendererBase.register(renderer, items...)` 注册，内置的 `ClientRegistration` 会把表转换成 `RegisterClientExtensionsEvent` 调用。按实体的动画写在模型的 `setupAnim` 里。 |
| `IArmorRenderHelper` | 盔甲渲染器绘制单个装备槽时使用的辅助类。 |
| `ArmorModelBase` | `HumanoidModel` 基类；`submit(slot, poseStack, collector, light, state, texture, color)` 绘制一层盔甲。 |
| `EntityTextureProvider` | 实体提供自身贴图 id。 |
| `EntityWithMarkerTextureProvider` | 同上，另提供标记（glint）贴图。 |
| `ArrayLayeredTexture` | 由多个贴图名组合而成的 `ReloadableTexture`。 |
| `SimpleTexture` | 由 `NativeImage` 构建的 `DynamicTexture`；`upload(blur, clamp)` 上传。 |
| `DynamicItemRenderer` | 模型类型 `uranus:dynamic` 用的特殊物品渲染器。把物品与渲染器放进 `DynamicItemRenderer.RENDERERS`，`submit(...)` 会带物品堆与姿态被调用。 |
