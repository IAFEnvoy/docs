---
title: 规则数据包标签
description: 用数据包让 Carpet 规则支持更多兼容的原版或模组方块和物品。
sidebar_position: 3
---

用这些标签可以扩展 Carpet 规则识别的方块或物品。将标签文件放进服务器或单人世界使用的数据包。

## 给规则添加方块

本例将浮冰添加为 `renewableBlackstone` 的催化方块，保留内置的蓝冰。在世界的 `datapacks/` 目录下创建 `carpet-example` 文件夹，并放入以下两个文件。

```json title="pack.mcmeta"
{
  "pack": {
    "description": "Extra Carpet rule tags",
    "min_format": [101, 1],
    "max_format": [101, 1]
  }
}
```

```json title="data/carpet/tags/block/renewable_blackstone_catalysts.json"
{
  "replace": false,
  "values": [
    "minecraft:packed_ice"
  ]
}
```

1. 执行 `/reload`，然后用 `/datapack list enabled` 确认数据包已启用。如果数据包出现在可用列表中，可用 `/datapack enable "file/carpet-example"` 启用。
2. 执行 `/carpet renewableBlackstone true`。在浮冰的旁边或下方放置熔岩，即可生成黑石。

方块标签放在 `data/carpet/tags/block/`，物品标签放在 `data/carpet/tags/item/`。使用 `"replace": false` 保留 Carpet 和优先级较低的数据包提供的条目。`values` 中可以填写注册 ID，也可以用 `#` 引用另一个标签。如果某个方块来自可选模组，可以写成 `{"id":"example:frosted_stone","required":false}`。修改已启用的数据包后，成功执行 `/reload` 即可生效。

## 支持的标签

下表中只有 `#carpet:cactus_rotators` 是物品标签，其余都是方块标签。

| 规则 | 标签 | 默认成员和要求 |
| --- | --- | --- |
| `renewableBlackstone` | `#carpet:renewable_blackstone_catalysts` | 蓝冰。规则检查熔岩上方和四周的催化方块。 |
| `liquidDamageDisabled` | `#carpet:liquid_damage_disabled_replaceable` | 水和熔岩方块。流体也能进入空气，其他流动条件仍然适用。 |
| `updateSuppressionBlock` | `#carpet:update_suppression_rails` | 激活铁轨。标签中的方块要放在屏障上方，并具备标准布尔属性 `powered`。 |
| `chainStone` | `#carpet:chain_stone_blocks` | 包含 `#minecraft:chains`。标签中的方块需要标准 `axis` 属性。规则也识别继承原版锁链方块的模组方块。 |
| `chainStone` | `#carpet:chain_stone_connectors` | 末地烛。具备标准 `facing` 或 `axis` 属性的连接件，轴向对齐时可以接到锁链末端。 |
| `movableBlockEntities` | `#carpet:immovable_block_entities` | 排除末影箱、附魔台、末地折跃门、末地传送门、移动活塞方块、刷怪笼、幽匿感测体和校频幽匿感测体。移动活塞方块即使被移出标签也无法搬运。 |
| `movableBlockEntities` | `#carpet:movable_block_entity_push_overrides` | 砂轮。标签成员采用普通推动反应，排除标签优先。 |
| `movableAmethyst` | `#carpet:movable_amethyst` | 紫水晶母岩。标签成员采用普通推动反应，用精准采集镐开采时可掉落对应物品。原有掉落已经包含该物品时，保持原有数量。规则也识别继承紫水晶母岩的模组方块。 |
| `flippinCactus`、`rotatorBlock` | `#carpet:cactus_rotators` | 仙人掌物品。相应规则启用后，添加的物品可供玩家或发射器旋转方块。 |
| `flippinCactus`、`rotatorBlock` | `#carpet:rotator_hoppers` | 漏斗。添加的方块需具备漏斗的 `facing` 属性，朝向水平方向时可水平旋转。 |
| `hopperCounters`、`carpets` | `#carpet:hopper_counter/<color>` | 对应颜色的羊毛。把每种方块加入一个颜色标签，例如 `#carpet:hopper_counter/light_blue`。总标签 `#carpet:hopper_counter_blocks` 已引用全部 16 种颜色。 |
| `structureBlockIgnored` | `#carpet:structure_block_ignored` | 结构空位。规则默认使用此标签，保存结构时跳过其中的方块。 |

### 保存结构时指定要忽略的标签

执行 `/carpet structureBlockIgnored #minecraft:wool`，保存结构时会跳过羊毛标签中的方块。也可以用 `/carpet structureBlockIgnored minecraft:stone` 指定单个方块。旧配置中的单个方块 ID 仍然有效。若要扩展默认集合，在 `data/carpet/tags/block/structure_block_ignored.json` 中加入条目，并使用规则的默认值 `#carpet:structure_block_ignored`。
