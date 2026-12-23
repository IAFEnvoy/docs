---
title: 灵域数据包
description: 配置大陆间距、界域、群系、聚落和县道。
sidebar_position: 3
---

要调整内置灵域，把维度定义复制到数据包的 `data/sect/dimension/cultivation.json`。生成器类型和噪声设置都使用 `sect:cultivation_realm`。以当前模组随附的定义为起点。[维度定义](https://github.com/IAFEnvoy/Sect-Structure/blob/master/src/main/resources/data/sect/dimension/cultivation.json)

1. 在 `generator` 内修改需要调整的字段。
2. 创建测试世界时启用数据包。以名为 `realm-settings` 的专服数据包为例，将它放入世界的 `datapacks` 目录，并设置 `initial-enabled-packs=vanilla,mod_data,file/realm-settings`。
3. 在新生成区块验收。旧地形和已落地结构保存在存档中，修改地理参数后，新旧区块交界可能出现接缝。

## 地理与道路 {#geography-and-roads}

下表的内置值来自随模组提供的维度文件。

| 字段 | 内置值 | 取值与效果 |
| --- | --- | --- |
| `continent_spacing` | `61440` | 整数，4,096～1,048,576 格。大陆布点的基准间距。 |
| `min_ocean_gap` | `3072` | 整数，0～16,384 格。大陆外包范围之间保留的最小海域宽度。 |
| `continent_scale` | `1.0` | 数值，0.25～2。大陆整体尺寸倍率。 |
| `min_domains`、`max_domains` | `4`、`40` | 整数，1～100。两个值设成相同即可固定每块大陆的界域数量。 |
| `biomes` | `{}` | 从灵域地理分区到已注册群系 ID 的对象。例如 `"temperate_lowlands": "minecraft:meadow"` 会把普通低地替换为草甸。 |
| `sect_cluster_max_size` | `4` | 整数，1～16。一簇宗门的最大数量。 |
| `county_road_max_distance` | `4096` | 整数，0～4,096 格。两座县城城心的最大试连距离。填 `0` 可关闭新县道。自定义维度省略此字段时取 `2048`。 |
| `county_bridge_max_length` | `128` | 整数，0～128 格。县道桥梁的最大跨距。填 `0` 可关闭县道架桥。 |

替换群系后，若想在新群系中生成宗门，检查该群系是否在相应结构的群系标签内。内置标签位于 `data/sect/tags/worldgen/biome/has_structure/`。[内置群系标签](https://github.com/IAFEnvoy/Sect-Structure/tree/master/src/main/resources/data/sect/tags/worldgen/biome/has_structure)

## 聚落与地名

- 通过 `data/sect/worldgen/structure_set/county.json` 的 `placement.county_to_sect_ratio` 调整县城目标数量。内置目标为每座宗门对应 `2.5` 座县城，最终数量还取决于地形和结构避让。[县城结构集](https://github.com/IAFEnvoy/Sect-Structure/blob/master/src/main/resources/data/sect/worldgen/structure_set/county.json)

### 命名数据包 {#naming-data-packs}

Sect 1.0.1 使用 [Saturn 命名词池](../../library/saturn/data/naming.md)。例如，给宗门增加一个后缀“楼”，无需复制整份内置词池。将以下四个文件放入同一个数据包：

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

标签文件放在 `sect` 命名空间，词池和词条放在自己的命名空间。其他内置标签包括 `#sect:continent`、`#sect:counties`、`#sect:villages` 和 `#sect:domains/temperate` 等。新增词池后重开世界或重启服务端。已预留的宗门名保留原词条和编号；修改译文仍会改变显示文本。

### 县道材料 {#county-road-materials}

- 可按气候为道路、木桥和码头设置材料风格。[县道材料风格](https://github.com/IAFEnvoy/Sect-Structure/blob/master/docs/sect-city-road-design.md#材料风格数据包)

[返回快速入门](./index.md)。
