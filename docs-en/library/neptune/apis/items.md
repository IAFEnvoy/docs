---
title: Items
sidebar_position: 4
---

# Items

| Class | Purpose |
| --- | --- |
| `RestrictedItem` | `Item` that takes a `RestrictPredicate`; `inventoryTick` consults it. `RestrictPredicate` is the functional interface it accepts. |
| `ToolMaterialUtil` | `of(uses, speed, attackDamageBonus, incorrectTag, enchantmentLevel, repair...)` builds a `Tier` from those numbers; the repair ingredients are passed as `Supplier<ItemLike>` varargs. |
| `BannerUtil` | Build a banner `ItemStack`: `create(translateKey, baseItem, holderGetter, patterns...)` and the lazy `lazy(...)` variant for a `HolderGetter<BannerPattern>`. |

## Weapon Desk

| Class | Purpose |
| --- | --- |
| `WeaponDeskBlock` / `WeaponDeskBlockEntity` | The `neptune:weapon_desk` block and its block entity; opening it creates the menu. |
| `WeaponDeskRecipe` | Datapack recipe (`neptune:weapon_desk`) with two `IngredientGroup`s — material and stick — and the result stack. `IngredientGroup` pairs an `Ingredient` with a required count. |
| `WeaponDeskScreenHandler` / `WeaponDeskScreen` | Menu and screen; the handler exposes the matching recipes and the selected one. |
| `NeptuneTags` | `neptune:render/big_weapon` and `neptune:render/reverse_weapon` mark how held weapons are rendered. |
