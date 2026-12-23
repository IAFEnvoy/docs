---
title: Realm data packs
description: Configure continent spacing, domains, biomes, settlements, and county roads.
sidebar_position: 3
---

To customize the built-in Cultivation Realm, copy its dimension definition into your data pack at `data/sect/dimension/cultivation.json`. Keep the generator type and noise settings set to `sect:cultivation_realm`. Use the current bundled definition as your starting point. [Dimension JSON](https://github.com/IAFEnvoy/Sect-Structure/blob/master/src/main/resources/data/sect/dimension/cultivation.json)

1. Change the desired fields inside `generator`.
2. Enable the pack when creating a test world. On a dedicated server, for example, put the pack in the world's `datapacks` directory and set `initial-enabled-packs=vanilla,mod_data,file/realm-settings` for a pack named `realm-settings`.
3. Check the result in freshly generated chunks. Existing terrain and structures remain saved, so changing geography in an explored world can create seams.

## Geography and roads {#geography-and-roads}

The values below come from the bundled dimension file.

| Field | Bundled value | Accepted values and effect |
| --- | --- | --- |
| `continent_spacing` | `61440` | Integer, 4,096–1,048,576 blocks. Base spacing for continent placement. |
| `min_ocean_gap` | `3072` | Integer, 0–16,384 blocks. Minimum separation between continent envelopes. |
| `continent_scale` | `1.0` | Number, 0.25–2. Overall continent size multiplier. |
| `min_domains`, `max_domains` | `4`, `40` | Integers, 1–100. Set both to the same value to fix a continent's domain count. |
| `biomes` | `{}` | Object mapping realm zones to registered biome IDs. For example, `"temperate_lowlands": "minecraft:meadow"` changes the temperate lowland biome. |
| `sect_cluster_max_size` | `4` | Integer, 1–16. Maximum number of sects in a cluster. |
| `county_road_max_distance` | `4096` | Integer, 0–4,096 blocks. Maximum distance between county centers when considering a road. Set to `0` to disable new county roads. A custom dimension that omits this field uses `2048`. |
| `county_bridge_max_length` | `128` | Integer, 0–128 blocks. Maximum county bridge span. Set to `0` to disable county road bridges. |

If you replace a biome and want sects to generate there, check that the biome belongs to the corresponding structure's biome tag under `data/sect/tags/worldgen/biome/has_structure/`. [Built-in biome tags](https://github.com/IAFEnvoy/Sect-Structure/tree/master/src/main/resources/data/sect/tags/worldgen/biome/has_structure)

## Settlements and names

- Adjust `placement.county_to_sect_ratio` in `data/sect/worldgen/structure_set/county.json` to change the target county count. The bundled target is `2.5` counties per sect. Terrain and collision checks may reduce the number that can generate. [County structure set](https://github.com/IAFEnvoy/Sect-Structure/blob/master/src/main/resources/data/sect/worldgen/structure_set/county.json)

### Naming data packs {#naming-data-packs}

Sect 1.0.1 uses [Saturn name pools](../../library/saturn/data/naming.md). To add “Tower” as a possible sect suffix without copying the built-in pool, put these four files in one data pack:

```json title="data/example/saturn/name_pool/towers.json"
{"slots": {"suffix": [{"term": "example:tower", "weight": 2}]}}
```

```json title="data/sect/tags/saturn/name_pool/sects.json"
{"values": ["example:towers"]}
```

```json title="data/example/name_lang/en_us.json"
{"terms": {"example:tower": "Tower"}}
```

```json title="data/example/name_lang/zh_cn.json"
{"terms": {"example:tower": "楼"}}
```

The tag belongs to `sect`; the contribution and its terms use your namespace. Other tags include `#sect:continent`, `#sect:counties`, `#sect:villages` and `#sect:domains/temperate`. Reopen the world or restart the server after adding a pool. Reserved sect names keep their terms and qualifiers, but editing translations can change the displayed text.

### County road materials {#county-road-materials}

- Road, bridge, and dock palettes can be customized by climate through material sets. [Road material format](https://github.com/IAFEnvoy/Sect-Structure/blob/master/docs/sect-city-road-design.md#材料风格数据包)

[Return to Getting Started](./index.md).
