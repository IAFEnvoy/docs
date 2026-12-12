---
title: Models
sidebar_position: 3
---

# Models

| Class | Purpose |
| --- | --- |
| `BasicEntityModel<T>` | Lightweight entity model base that is not built on vanilla `ModelPart`; `parts()` lists the parts, `setupAnim(...)` poses them. |
| `BasicModelPart` | Part of a `BasicEntityModel`: children, boxes, texture offset and rotation point. |
| `AdvancedEntityModel<T>` | `BasicEntityModel` with default poses, per-part texture offsets and motion helpers: `walk`, `swing`, `flap`, `chainSwing`, `chainWave`, `chainFlap`, `faceTarget`, `resetToDefaultPose`. |
| `AdvancedModelBox` | Part used by `AdvancedEntityModel`; `Transform` holds its rotation and offset. |
| `TabulaModel<T>` | `AdvancedEntityModel` built from a `TabulaModelContainer`; `getCube(name)` looks a part up by name. `ITabulaModelAnimator<T>` supplies per-entity posing. |
| `TabulaModelContainer` | Parsed TABULA file: cubes, cube groups, animations and texture size. Related containers: `TabulaCubeContainer`, `TabulaCubeGroupContainer`, `TabulaAnimationContainer`, `TabulaAnimationComponentContainer`. |
| `TabulaModelHandler` | Gson deserializer for a TABULA file: `loadTabulaModel(InputStream)` returns the container. |
| `TabulaModelHandlerHelper` | Reload listener plus cache: `getContainer(id)`, `getModel(id[, animator])`, `loadTabulaModel(path)`. |
| `ModelAnimator` | Keyframe helper on the client: `startKeyframe`, `rotate`, `move`, `endKeyframe`. |
| `ChainBuffer` | Ring buffer for chain swing/wave motions; `calculateChainSwingBuffer(...)` then `applyChainSwingBuffer(...)`. |
| `ControlledAnimation` | Timer driving a 0-1 animation progress with smooth/steep curves. |
| `IntermittentAnimation<T>` | Looping on/off animation for `IIntermittentEntity`. |
| `BasicModelBase<T>` / `BasicModelRenderer<T>` | Model and renderer pair built on `BasicModelRenderer`, kept alongside the classes above. |
| `HideableModelRenderer` / `HideableLayer` | Part and render layer that can be hidden at runtime. |
