---
title: 模型
sidebar_position: 3
---

# 模型

| 类 | 用途 |
| --- | --- |
| `BasicEntityModel<T>` | 轻量实体模型基类，不基于原版 `ModelPart`；`parts()` 列出部件，`setupAnim(...)` 摆姿势。 |
| `BasicModelPart` | `BasicEntityModel` 的部件：子部件、方块、贴图偏移与旋转点。 |
| `AdvancedEntityModel<T>` | 在 `BasicEntityModel` 上增加默认姿势、按部件的贴图偏移与动作工具：`walk`、`swing`、`flap`、`chainSwing`、`chainWave`、`chainFlap`、`faceTarget`、`resetToDefaultPose`。 |
| `AdvancedModelBox` | `AdvancedEntityModel` 使用的部件；`Transform` 保存其旋转与偏移。 |
| `TabulaModel<T>` | 由 `TabulaModelContainer` 构建的 `AdvancedEntityModel`；`getCube(name)` 按名字取部件。`ITabulaModelAnimator<T>` 负责按实体摆姿势。 |
| `TabulaModelContainer` | 解析后的 TABULA 文件：方块、方块组、动画与贴图尺寸。相关容器：`TabulaCubeContainer`、`TabulaCubeGroupContainer`、`TabulaAnimationContainer`、`TabulaAnimationComponentContainer`。 |
| `TabulaModelHandler` | TABULA 文件的 Gson 反序列化器：`loadTabulaModel(InputStream)` 返回容器。 |
| `TabulaModelHandlerHelper` | 资源重载监听与缓存：`getContainer(id)`、`getModel(id[, animator])`、`loadTabulaModel(path)`。 |
| `ModelAnimator` | 客户端关键帧工具：`startKeyframe`、`rotate`、`move`、`endKeyframe`。 |
| `ChainBuffer` | 链式摆动/波浪的环形缓冲；先 `calculateChainSwingBuffer(...)` 再 `applyChainSwingBuffer(...)`。 |
| `ControlledAnimation` | 用计时器驱动 0-1 的动画进度，提供平滑/陡峭曲线。 |
| `IntermittentAnimation<T>` | 给 `IIntermittentEntity` 用的间歇式循环动画。 |
| `BasicModelBase<T>` / `BasicModelRenderer<T>` | 基于 `BasicModelRenderer` 的模型与渲染器组合，与上面的类并存。 |
| `HideableModelRenderer` / `HideableLayer` | 可在运行期隐藏的部件与渲染层。 |
