---
title: "appearance · 外观"
sidebar_position: 3
---

玩家皮肤、生物渲染和 GeckoLib 共用同一个入口。展示装备只影响画面，不能作为背包物品扣除。

`data/harbor/npco/appearance/baker_skin.json` → `harbor:baker_skin`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `renderer` | 默认 npco:player_skin，按渲染器选择 settings 格式 |
| `settings` | 生物模型填 entity_type 和 nbt，皮肤可指定 arms 和装备 |
| `visual_scale` / `visual_offset` | 默认 1 和三维零向量 |
| `fallback` | 备用外观 ID，避免循环引用 |
| `animation_map` | 把动作名映射到动画 |

## 示例

来自内置雾港数据。另存副本时使用自己的命名空间。

```json title="data/harbor/npco/appearance/baker_skin.json"
{
  "renderer": "npco:player_skin",
  "settings": {
    "source": "default",
    "arms": "slim",
    "mainhand": "minecraft:bread",
    "head": "minecraft:leather_helmet"
  }
}
```


```json title="data/harbor/npco/appearance/sheep_visual.json"
{
  "renderer": "npco:entity_renderer",
  "settings": {
    "entity_type": "minecraft:sheep",
    "nbt": {
      "Color": 14,
      "Sheared": true
    }
  }
}
```


```json title="data/harbor/npco/appearance/lan_gecko.json"
{
  "renderer": "npco:geckolib",
  "settings": {
    "geometry": "harbor:npc_geo",
    "texture": "harbor:textures/entity/npc_geo.png",
    "animations": {
      "idle": "harbor:npc_geo"
    }
  },
  "visual_scale": 1.0,
  "fallback": "harbor:lan_skin"
}
```


## 实体外观 NBT

`settings.nbt` 是可选 JSON 对象。客户端将其递归合并到临时实体的默认存档。列表整体替换，未填的子字段保留默认值。玩家用 `npco:player_skin`。不要填 UUID、位置、乘客、背包、队伍或模组附件。配置会发给客户端，请勿包含私密数据。

旧外观需手动将 `visual_nbt` 改为 `nbt`。羊和村民的幼年用 `Age: -24000`。村民的职业、群系和等级放在 `VillagerData` 下，键名用小写。模组实体需要能在客户端独立创建和读取存档，具体字段以实体自身实现为准。

```json
{
  "renderer": "npco:entity_renderer",
  "settings": {
    "entity_type": "minecraft:villager",
    "nbt": {
      "VillagerData": {"profession": "minecraft:farmer", "level": 3}
    }
  }
}
```
