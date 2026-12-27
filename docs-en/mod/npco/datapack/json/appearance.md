---
title: "appearance · Appearance"
sidebar_position: 3
---

Player skins, entity visuals and GeckoLib share this format. Visual equipment has no inventory value.

`data/harbor/npco/appearance/baker_skin.json` → `harbor:baker_skin`

## Fields

| Field | Description |
| --- | --- |
| `renderer` | Defaults to npco:player_skin and selects the settings format |
| `settings` | Use entity_type and visual_nbt for mobs or arms and equipment for skins |
| `visual_scale` / `visual_offset` | Default scale 1 and zero offset vector |
| `fallback` | Fallback appearance ID, avoid cycles |
| `animation_map` | Maps gesture names to animations |

## Example

From the bundled harbor. Use your own namespace for a copy.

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
    "visual_nbt": {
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
