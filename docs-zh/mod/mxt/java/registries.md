---
title: 注册表与 Codec
---

# 注册表与 Codec

<span id="注册表与-codec" />

固有注册表由 Java 注册，数据包通过 `type` 选择实现。数据包注册表的定义随世界加载，已配置网络 Codec 的表同步到客户端。配方、战利品表、进度、函数和服务端脚本可以用 `/reload` 重载。重新进入世界或重启专用服务器才会重读数据包注册表。

## 固有类型注册表 {#固有类型注册表}

`MxtRegistries` 声明以下固有注册表，键在 `MxtResourceKeys` 中定义。

| 字段 | 注册表 ID | 用途 |
| --- | --- | --- |
| `TALISMAN_TYPE` | `mxt:talisman_type` | 符箓类型 |
| `CURSE_TYPE` | `mxt:curse_type` | 诅咒类型 |
| `AURA_MAXIMUM_TYPE` | `mxt:aura_maximum_type` | 环境灵气上限 |
| `MOUNT_RENDER_TYPE` | `mxt:mount_render_type` | 载具渲染方式 |
| `FORMATION_ACTION_TYPE` | `mxt:formation_action_type` | 阵法功能 |
| `FORMATION_STROKE_TYPE` | `mxt:formation_stroke_type` | 阵法线条 |
| `SECRET_REALM_GENERATION_TYPE` | `mxt:secret_realm_generation_type` | 秘境生成方式 |

消耗、技能、Action、Condition 等通用表由 `SaturnRegistries` 声明，键在 `SaturnResourceKeys` 中定义。下面以附属登记一种费用为例。

```java
import com.iafenvoy.saturn.data.cost.Cost;
import com.iafenvoy.saturn.registry.SaturnRegistries;
import com.mojang.serialization.MapCodec;
import net.neoforged.neoforge.registries.DeferredRegister;

static final DeferredRegister<MapCodec<? extends Cost>> COSTS =
        DeferredRegister.create(SaturnRegistries.COST_TYPE, "example");
```

用 `COSTS.register("ritual", () -> RitualCost.CODEC)` 登记你的实现，并将 `COSTS` 绑定到附属的 mod event bus。数据包使用 `example:ritual`。

## 公式变量 {#公式变量}

使用 `SaturnRegistries.FORMULA_VARIABLE` 和 `SaturnRegistries.FORMULA_FUNCTION` 注册扩展。接口见 [Saturn 开发 API](../../../library/saturn/development/api.md)，本体可用变量见[公式变量](../datapack/types/formula_variables.md)。

## 数据包注册表 {#数据包注册表}

`MxtDatapackRegistries.register(event, key, codec)` 接受 `DataPackRegistryEvent.NewRegistry`、`ResourceKey<Registry<T>>` 和 `Codec<T>`。同一个 Codec 用于加载与客户端同步，登记的表会出现在 `/mxt registries`。本体的表见 [JSON 数据格式](../datapack/json/index.md)，Saturn 的表见 [Saturn 数据包](../../../library/saturn/data/index.md)。

## 读取注册表 {#读取注册表}

`MxtDatapackRegistries` 与 `SaturnDatapackRegistries` 均接受显式的 `HolderLookup.Provider`。在客户端应传入当前世界的注册表访问器，并确认目标表已同步。

| 方法 | 结果 |
| --- | --- |
| `get(access, key, id)` | `Optional<T>`，按 `Identifier` 读取定义值。 |
| `holder(access, key, id)` | `Optional<Holder<T>>`，读取定义引用。 |
| `holders(access, key)` | `Stream<Holder.Reference<T>>`。访问器须含目标表。 |
| `registries()` | 当前注册助手维护的注册表键列表。 |

```java
var aura = MxtDatapackRegistries.holder(level.registryAccess(), MxtResourceKeys.AURA, id);
var ability = SaturnDatapackRegistries.get(level.registryAccess(), SaturnResourceKeys.ABILITY, id);
```

标签检查使用 `holder.is(TagKey.create(key, tagId))`。

## Codec {#codec}

`CODEC` 读写指向定义的 `Holder<T>`，例如 `Aura.CODEC`。`DIRECT_CODEC` 读写定义对象本身，例如 `Aura.DIRECT_CODEC`，用于登记数据包注册表。
