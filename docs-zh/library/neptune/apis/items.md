---
title: 物品
sidebar_position: 4
---

# 物品

| 类 | 用途 |
| --- | --- |
| `RestrictedItem` | 接收 `RestrictPredicate` 的 `Item`，`inventoryTick` 时会询问该谓词；`RestrictPredicate` 即它接受的函数式接口。 |
| `ToolMaterialUtil` | `of(uses, speed, attackDamageBonus, incorrectTag, enchantmentLevel, repair...)` 用这些数值构造 `Tier`；修复物品以 `Supplier<ItemLike>` 可变参数传入。 |
| `BannerUtil` | 构造旗帜物品堆：`create(translateKey, baseItem, holderGetter, patterns...)`，以及接收 `HolderGetter<BannerPattern>` 的 `lazy(...)` 变体。 |

## 武器台

| 类 | 用途 |
| --- | --- |
| `WeaponDeskBlock` / `WeaponDeskBlockEntity` | `neptune:weapon_desk` 方块及其方块实体；交互时打开菜单。 |
| `WeaponDeskRecipe` | 数据包配方（`neptune:weapon_desk`）：两个 `IngredientGroup`（材料与木棍）加结果物品堆。`IngredientGroup` 是 `Ingredient` 加所需数量。 |
| `WeaponDeskScreenHandler` / `WeaponDeskScreen` | 菜单与界面；菜单对外提供匹配配方与当前选中项。 |
| `NeptuneTags` | `neptune:render/big_weapon` 与 `neptune:render/reverse_weapon` 决定手持武器的渲染方式。 |
