---
title: 技能
sidebar_position: 2
---

# 技能

一条技能是一个注册在某个 `AbilityCategory` 下的 `Ability` 实例。两者各自是独立注册表（`neptune:ability_category`、`neptune:ability`），在 `NeptuneRegistries` 中创建，并通过 `RegisterEvent` 开放给其他模组。

| 类 | 用途 |
| --- | --- |
| `Ability<T>` | 密封基类：分类、图标、`onInit`、`onApply`、施放音效、主/副冷却。子类为 `InstantAbility`、`DelayAbility`、`IntervalAbility`、`PersistAbility` 与 `DummyAbility`。 |
| `InstantAbility` | 施放一次。 |
| `DelayAbility` | 延迟 `setDelay(tick)` 后施放。 |
| `IntervalAbility` | 每 `setInterval(...)` 施放一次，共 `setTimes(...)` 次。 |
| `PersistAbility` | 开关型：`onTick`、`onUnapply`、`setUnapplySound`；`unapply(...)` / `tick(...)` 驱动状态。 |
| `DummyAbility` | 什么都不做。`neptune:empty` 是注册表默认项，对应实例是 `DummyAbility.EMPTY`。 |
| `AbilityCategory` | 一组技能的分类：颜色与是否显示；`getAbilities`、`randomOne`、`byId`。`neptune:empty` 是默认分类。 |
| `AbilityData` | 每实体的状态，存在 `neptune:ability` 附件中：已启用的分类、每个分类一个 `SingleAbilityData`，以及额外的 `Serializable` 组件。用 `AbilityData.get(living)` 获取。 |
| `AbilityData.SingleAbilityData` | 单个分类的状态：当前技能、冷却、启用/禁用、`onKeyPressed`。 |
| `AbilityDataHolder` | 传给 `onApply` 的上下文：实体、世界、`processDamage`、`processProjectile`、`cancel`、`cooldown`。 |
| `AbilityKeybindings` | 仅客户端。`registerKeyBinding(category, KeyMapping)`；按下后向服务端发送 `AbilityKeybindingSyncPayload`。 |
| `AbilityHudRenderer` | 仅客户端。`render(client, guiGraphics)` 绘制已启用的分类及冷却。 |
| `AbilityCommand` | 注册 `/ability <targets> enable\|disable <category>`，id 补全由 `AbilitySuggestions` 提供。 |
| `AbilityStateChangeEvent` | 玩家启用或禁用技能时发布的 NeoForge 事件。 |

其他模组在 `RegisterEvent` 中以 `NeptuneRegistries.ABILITY_CATEGORY_KEY` 与 `NeptuneRegistries.ABILITY_KEY` 注册分类和技能。

`FMLCommonSetupEvent` 期间会对每条已注册技能调用 `Ability#init`。下游模组的物品可以携带 `neptune:ability`、`neptune:ability_category` 与 `neptune:active`，它们在 `NeptuneDataComponents` 中注册。
