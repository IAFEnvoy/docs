---
title: MxtCultivation：修为与突破
description: 增加修为，查询突破条件，或沿灵气对应的境界链突破。
---

# `MxtCultivation`：修为与突破

<span id="mxtcultivation-修为与突破" />

`MxtCultivation` 支持增加修为、预览突破和实际突破。三个方法都用灵气 ID 定位境界链。

## 方法 {#方法}

| 方法 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| `add(entity, aura, amount)` | `LivingEntity`、灵气 ID、有限非负数 | `boolean` | 向该灵气对应的修为进度增加数值。客户端、未知灵气、负数或非有限数返回 `false`。 |
| `tryBreakthrough(entity, aura)` | `LivingEntity`、灵气 ID | `Result<Void>` | 尝试沿该灵气对应的境界链突破。 |
| `previewBreakthrough(entity, aura)` | `LivingEntity`、灵气 ID | `Result<BreakthroughPreview>` | 查询当前境界、下一境、修为、阈值、上限、小境界和资源报价。 |

查询成功后用 `getData()` 读取快照。快照提供 `currentRealm()`、`nextRealm()`、`progress()`、`requiredProgress()`、`maximumProgress()`、`minorStage()`、`resourceCosts()`、`hasOtherCosts()`、`costs()` 和 `failure()`。小境界从 `0` 起算，不适用的值为 `null`。`failure()` 为空时表示通过当前预检。`costs()` 提供 Saturn 已求值的逐项报价，包括物品与脚本费用的展示。突破事件对费用的修改或否决在实际突破时处理。玩家也可用 `/mxt breakthrough preview <灵气ID>` 查询。

```js
const preview = MxtCultivation.previewBreakthrough(player, 'example:qi').getData().orElse(null)
if (preview != null) console.info(preview.resourceCosts())
```

## 相关 {#相关}

- 数据包侧：[境界阶段 `realm_stage`](../../datapack/json/realm_stage.md)、[数值 `resource`](../../../../library/saturn/data/resource.md)、[灵气 `aura`](../../datapack/json/aura.md)。
- 读/改这一处的环境与数值：[MxtAura](./aura.md)、[MxtValues](./values.md)。
- 想拦下或改写突破消耗：[MxtEvents](./events.md) 的 `cultivationBreak`。
- [KubeJS API 参考](../api-reference.md)。
