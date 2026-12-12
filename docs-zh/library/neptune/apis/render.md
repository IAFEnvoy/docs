---
title: 渲染
sidebar_position: 5
---

# 渲染

## 实体渲染器

| 类 | 用途 |
| --- | --- |
| `EntityRendererBase<T>` | 人形生物渲染器，接收 `Stage.StagedEntityTextureProvider`（与可选的头部贴图），按实体所处阶段解析贴图。 |
| `CommonPlayerLikeEntityRenderer<T>` | 用玩家模型渲染生物；构造函数的 `slim` 参数选择手臂宽度。 |
| `CommonPlayerLikeWithMarkerEntityRenderer<T>` | 同上，另加标记（glint）贴图层。 |
| `EntityTextureProvider` / `EntityWithMarkerTextureProvider` | 被渲染实体实现，用于提供自身贴图。 |
| `MarkerFeatureRenderer<T>` | 绘制标记贴图的层。 |

## 阶段

| 类 | 用途 |
| --- | --- |
| `Stage` | 七个阶段，`Zero` 到 `Sixth`，配 `getIndex()` / `getByIndex(int)`。 |
| `Stage.StagedEntity` | 上报 `Stage` 的实体。 |
| `Stage.StagedEntityTextureProvider` | `Stage.ofProvider(modId, textures...)` 按每阶段一张贴图构造提供器；`setEyeTextureId(...)` 与 `createRenderer(context)` 完成配置。 |

## 盔甲与饰品

| 类 | 用途 |
| --- | --- |
| `IArmorRendererBase` / `IArmorRenderHelper` | 自定义盔甲模型与贴图的客户端扩展钩子。 |
| `BackToolRenderer` / `BeltToolRenderer` | 在玩家身上绘制背部或腰部物品的渲染层。 |
| `CuriosHelper` | 注册哪些物品画在背上或腰上，见[工具](./util.md)。 |

## 头颅与 Boss 条

| 类 | 用途 |
| --- | --- |
| `SkullRenderRegistry` | 把 `SkullBlock.Type` 映射到贴图、模型层或 `SkullModelBase`；`supported(block)` 判断方块是否支持。`SkinInfo` 保存贴图与 `PlayerSkin.Model`。 |
| `BossBarRenderHelper` | 按实体类自定义 Boss 条贴图：`addBossBarType(...)`、`addBossBar(...)`、`removeBossBar(...)`、`BossBarInfo`。 |

## 模型与贴图

| 类 | 用途 |
| --- | --- |
| `CircleShieldModel`、`DetonateModel`、`ShardModel`、`SphereModel` | 可复用的小型 `EntityModel`，各自带 `LayerDefinition`。 |
| `RenderConstants` | 现成的贴图 id（`WHITE_TEXTURE`、`STONE_TEXTURE` 等）。 |
| `SimpleTexture` | 由 `NativeImage` 构建的 `AbstractTexture`；`upload(blur, clamp)`。 |
