---
title: 数据包配置
description: 创建星系、绑定维度并配置模拟与天空渲染。
sidebar_position: 2
---

用数据包定义天体、背景和维度的观测位置。以下示例适用于 Minecraft 26.1.2，使用 Stellar 自带的贴图。

## 创建一个固定天空

在世界的 `datapacks/` 下创建 `stellar-example/`，按代码块中的相对路径保存三个文件。

```json title="pack.mcmeta"
{
  "pack": {
    "description": "Example Stellar sky",
    "min_format": [101, 1],
    "max_format": [101, 1]
  }
}
```

```json title="data/example/stellar/systems/beacon.json"
{
  "schema": 2,
  "mode": "orbit",
  "bodies": [
    {
      "id": "beacon",
      "locked": true,
      "azDeg": 0,
      "altDeg": 30,
      "widthDeg": 5,
      "renderer": { "type": "stellar:planet", "texture": "stellar:red" }
    }
  ],
  "background": {
    "seed": 10842,
    "processors": [{ "type": "stellar:random_stars", "count": 4800 }]
  }
}
```

```json title="data/example/stellar/profiles/beacon.json"
{
  "schema": 1,
  "dimensions": {
    "minecraft:overworld": { "system": "example:beacon" }
  }
}
```

执行 `/reload`，再执行 `/stellar profile set example:beacon`。天体出现在正北方、高度角 30° 的位置。`data/example/stellar/systems/beacon.json` 的星系 ID 是 `example:beacon`，配置 ID 按 `profiles/` 下的文件名独立确定。

每个 `dimensions` 键是一个维度 ID。多个维度引用同一个系统时共享模拟状态。有运动天体的系统要求 `body` 指向一个可运动天体，观测点位于该天体的赤道。只有锁定天体时省略 `body`。若要更改默认配置，可在数据包中覆盖 `data/stellar/stellar/startup.json`，例如 `{"schema":1,"defaultProfile":"example:beacon"}`。

`/reload` 更新可选配置目录。要立即应用修改，请重新执行 `profile set` 或 `profile reset`。世界会保存配置选择和匹配物理参数的模拟状态。旧版存档格式不会自动迁移。

## 星系和天体

| 配置项 | 类型与用途 |
| --- | --- |
| `schema`、`mode`、`bodies` | 必填，分别为整数 `2`、模式字符串和天体数组 |
| `secondsPerTick` | 有运动天体时必填，正数，每个游戏刻推进的模拟秒数 |
| `id`、`renderer` | 每个天体必填，分别为星系内唯一的字符串 ID 和渲染配置对象 |
| `locked` | 布尔值，默认 `false`。设为 `true` 时用 `azDeg`、`altDeg`、`widthDeg` 固定在天空中，角度单位为度。`widthDeg` 必须大于 0 且不超过 170 |
| `radius`、`visualScale` | 运动天体需要正半径，单位为米。`visualScale` 是可选的角尺寸倍率，省略或设为 `0` 时使用 `1` 倍 |
| `spin` | 可选对象。`period` 为自转周期（秒），`phaseDeg` 默认为 `0`。轨道模式可用 `relativeTo` 参考另一颗运动天体 |

`orbit` 模式需要一个 `origin: true` 的中心天体。其余运动天体用 `orbit` 指定 `parent`（父天体 ID）、`a`（半长轴，米）和 `period`（周期，秒）。可选 `e`（偏心率，`0 ≤ e < 1`）、`i`、`longitudeOfAscendingNode`、`argumentOfPeriapsis`、`M0`，默认均为 `0`，角度以度计。

`gravity` 模式用速度 Verlet 积分。运动天体需要 `mass`（千克）和三元素数组 `p`（初始位置，米）、`v`（初始速度，米每秒）。星系需要正的 `step`（积分步长，秒）和 `epsilon`（软化距离，米）。`collisions` 默认 `false`，允许天体穿过彼此。开启后接触保护可能暂停模拟，当前没有碰撞响应。可选 `relativity` 对象支持 `model: "schwarzschild_1pn"`、`sources`（1 至 16 个运动天体 ID）和 `strength`（默认 `1`）。

| `solver` 字段 | 用途 |
| --- | --- |
| `type` | `direct` 逐对计算（省略 `solver` 时的默认方式），`barnes_hut` 使用八叉树近似，`auto` 按数量选择 |
| `minBodies` | `auto` 必填，达到这个运动天体数时启用八叉树 |
| `theta`、`leafCapacity`、`maxDepth` | 八叉树调节项，默认分别为 `0.5`、`8`、`24` |

## 渲染、光照与背景

| `renderer.type` | 专用字段 |
| --- | --- |
| `stellar:planet` | `texture` 必填。可选 `equator`（含角度 `tiltDeg`、`nodeDeg`）或 `ringOrbit`（绕此行星公转的卫星 ID） |
| `stellar:satellite`、`stellar:corona` | `texture` 必填 |
| `stellar:moon` | `texture` 和 `phaseLight` 必填，`phaseLight` 指向另一颗运动天体。满月使用基本贴图，其余用 `_phase_1` 至 `_phase_15` 后缀 |
| `stellar:black_hole` | 可选 `rotationSpeed`、`diskTilt`（度）、`lensingStrength`，默认分别为 `0.5`、`15`、`1` |

`texture: "example:rock"` 对应资源包中的 `assets/example/textures/sky/rock.png`。各类型都可用 `color`（例如 `"#FFD17B"`）和 `intensity`（`0` 至 `4`，默认 `0.8`）配置颜色和渲染亮度。

在天体上设置 `daylight: {}` 即可将其作为发光源。可选 `brightness`（`0` 至 `1`，默认 `1`）控制世界光照和望远镜曝光，`heat`（非负，默认 `1`）控制 API 的相对受热量。可运动光源可设置 `maxDistance` 和 `fadeStart`，单位为米。光照从 `fadeStart` 平滑衰减，到 `maxDistance` 归零。`fadeStart` 默认为 `maxDistance` 的 `80%`。

`background` 省略时没有装饰背景。`seed` 是服务端同步给客户端的整数种子，默认 `0`。`processors` 按配置顺序使用全名 ID。最多 8 层。静态处理器合计最多生成 32,000 个点，星表图层另有自己的上限。

| 背景类型 | 参数及默认值 |
| --- | --- |
| `stellar:random_stars` | `count: 4000`，`brightness: 1` |
| `stellar:milky_way` | `count: 9000`，`brightness: 1`，`tiltDeg: 60`，`widthDeg: 7` |
| `stellar:star_catalog` | `brightness: 1` |

`brightness` 可设为 `0` 至 `2`。如需增加处理器或渲染类型，参见[开发 API](./api.md)。

### 星表背景 {#star-catalog}

内置太阳系默认启用 `stellar:star_catalog`。在自定义星系中，可如下配置：

```json
{
  "background": {
    "processors": [{ "type": "stellar:star_catalog", "brightness": 1 }]
  }
}
```

服务端同步处理器配置，客户端从 `config/stellar/stars/` 读取文件。`seed` 不影响星表中的恒星位置。处理器支持 Stellarium Hipparcos/Gaia DR3 二进制星表的记录类型 `0`、`1`、`2`，主版本 `0`，历元 `JD 2457389`。它按视星等选取最多 32,000 条最亮记录，以星表历元的方向和色指数绘制。图层只绘制恒星点，也可以和其他背景处理器组合。添加文件的步骤见[星表恒星](./usage.md#star-catalog)。
