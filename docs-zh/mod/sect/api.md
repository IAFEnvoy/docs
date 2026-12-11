---
title: Sect API
description: 在服务端通过 Java 查询宗门名称和大陆编号。
sidebar_position: 5
---

在服务端线程调用 `com.iafenvoy.mxt.sect.api.SectApi`，传入使用灵域生成器的 `ServerLevel`。以下查询无需加载区块。

| 方法 | 返回值 |
| --- | --- |
| `continentAt(level, x, z)` | 该坐标在大陆、离岸岛或近海时返回所属大陆。远离陆地的海域返回空值。 |
| `plateAt(level, x, z)` | 该坐标所属板块对应的大陆 ID，深海坐标也可查询。 |
| `sects(level, continent)` | 一个异步结果，提供该大陆主宗门的不可变列表。大陆 ID 未知或属于其他维度时返回空列表。 |

```java
SectApi.continentAt(level, x, z).ifPresent(continent ->
        SectApi.sects(level, continent).thenAccept(sites -> {
            for (var site : sites) {
                if (site.status() != SectInfo.Status.GENERATED) continue;
                String displayName = site.name().localized("zh_cn");
                // 在你的模组里使用宗门名称。
            }
        }));
```

首次查询可能在后台勘测大陆。使用回调读取结果并处理异常完成，避免阻塞服务端线程。每条 `SectInfo` 提供宗门档次、坐标、本地化名称和生成状态。`PLANNED` 条目可能在探索区块后移动或消失。需要在存档内引用同一座宗门时，使用由结构 ID 和起点区块组成的 `id()`。

[Java API 源码和使用说明](https://github.com/IAFEnvoy/Sect-Structure/blob/master/docs/sect-api.md)。
