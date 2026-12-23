---
title: 区域模拟与 Sect 联动
description: 选择区域来源，区分山门归属与结构生成状态。
sidebar_position: 7
---

## 选择区域来源

|`simulation.provider`|划分方式|
|---|---|
|`causality:dimension`|按 `region_chunks` 边长划分方格，默认 32 区块|
|`causality:whole_dimension`|整个维度作为一个区域|
|`sect:atlas`|读取 Sect 的大陆和界域，需要 Sect 1.1 或以上|

安装 Sect 不会替换已有的方格方案。使用[示例包](./index.md)中的 `example:atlas` 观察大陆、界域与玩家附近的活动。`sample_ticks` 控制采样间隔，`local_radius` 以区块计，范围 0～8；0 表示玩家所在区块。只采样已有区块，不为此生成远方地形。

```json title="data/example/causality/simulation/atlas.json"
{
  "provider": "sect:atlas",
  "language": "zh_cn",
  "sample_ticks": 100,
  "world_ticks": 0,
  "local_radius": 0
}
```

## 寻找废弃山门

1. 启用结构生成，选择 `example:lineage` 新建世界。进入使用 [Sect 生成器](../sect/world-generation.md)的维度。
2. 管理员使用 `/causality geo sects` 查询当前位置的 Sect 目录，使用 `/causality geo sites ruin` 从历史记录中筛选废址。
3. 优先找同时标有 `RUIN` 和 `PLANNED` 的结果，再到所列维度与坐标查看首次生成的外观。

`/causality geo sites` 默认列出全部结果，也可追加一个筛选词：

|筛选词|含义|
|---|---|
|`all`、`occupied`|全部，或原宗门仍持有|
|`ruin`、`succession`|末任已灭且无人继承，或由新宗门接手|
|`virtual`|独立存在但没有实体山门的势力|
|`planned`、`generated`|按物理生成状态筛选，不说明宗门是否存续|

**宗门灭亡不会拆除已经生成的建筑。** `RUIN` 和 `GENERATED` 同时出现时，旧山门仍可能完整保留。
