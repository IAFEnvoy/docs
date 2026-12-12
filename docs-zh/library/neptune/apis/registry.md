---
title: 注册表
sidebar_position: 9
---

# 注册表

| 类 | 用途 |
| --- | --- |
| `Neptune` | 模组入口：`MOD_ID`、`LOGGER`、`Neptune.id(path)`；注册各延迟注册器，并为每条技能调用 `Ability#init`。 |
| `NeptuneRegistries` | 两个自定义注册表：`ABILITY_CATEGORY` 与 `ABILITY`（默认项 `neptune:empty`）、它们的 `ResourceKey`，以及注册它们的 `NewRegistryEvent` 钩子。 |
| `NeptuneAttachments` | `neptune:ability` 附件，存放 `AbilityData`；参与序列化、同步与死亡复制，并在 `onLivingTick` 中 tick。 |
| `NeptuneDataComponents` | 物品组件 `neptune:ability`、`neptune:ability_category` 与 `neptune:active`。 |
| `NeptuneItems`、`NeptuneBlocks`、`NeptuneBlockEntities` | `neptune:weapon_desk` 的物品、方块与方块实体。 |
| `NeptuneRecipes` | `WeaponDeskRecipe` 的配方类型与序列化器注册器。 |
| `NeptuneScreenHandlers` | `neptune:weapon_desk` 的菜单类型。 |
| `NeptuneTags` | 物品标签 `neptune:render/big_weapon` 与 `neptune:render/reverse_weapon`。 |
