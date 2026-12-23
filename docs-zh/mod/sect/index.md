---
title: Sect
description: 进入灵域，寻找宗门、县城与连接聚落的道路。
sidebar_position: 1
---

Sect 添加了灵域（`sect:cultivation`）。大陆之间隔着海洋，山脉和河流分隔不同界域。宗门、外围分区及县城在使用 `sect:cultivation_realm` 生成器的维度自然生成。主世界沿用原版结构生成，旧存档里已经落地的建筑可继续使用。

![依山而建的宗门](./assets/sect.webp)

## 安装并进入灵域

1. 使用 **Minecraft 26.1.2** 和 **NeoForge 26.1.2.129 或更新版本**。客户端与服务端都要安装 **Sect 1.0.1** 和对应的 [Saturn 1.6.1](../../library/saturn/install.md)。Sect 已内置群青（Ultramarine），未内置 Saturn。
2. 创建世界时开启**生成结构**。专用服务器使用 `generate-structures=true`。
3. 用具备原版 `/tp` 权限的玩家执行下方命令。联机时，管理员可用 `/sect tp sect:cultivation <玩家>` 将指定玩家送入灵域。

```text
/sect tp sect:cultivation
```

命令在当前 X/Z 坐标附近寻找安全落脚点。若这些坐标落在海上，会搜索附近大陆。

## 寻找聚落

小型宗门以园林广场为中心。中型宗门用街巷串起院落。大型和超大型宗门向多个分区展开，可以沿路探索演武场、藏经楼、丹房和藏珍库等设施。

县城设有城门、街道和市集。县道随地形布设桥梁、盘山路、临崖栈道和码头，附近的原版村庄也可能接入县道路网。

在灵域执行以下命令：

| 命令 | 用途 |
| --- | --- |
| `/locate structure #sect:sect` | 定位宗门或外围分区。 |
| `/locate structure sect:large` | 定位大型宗门主入口。将结构 ID 换为 `sect:enormous` 可定位超大型宗门主入口。 |
| `/locate structure sect:county` | 定位县城。 |
| `/sect search sect <名称>` | 按名称搜索当前大陆的宗门。 |
| `/sect search continent <名称>` | 按名称搜索附近的大陆。 |

搜索命令支持已安装命名语言中的名称片段。点击结果坐标可将传送命令填入聊天框，执行传送仍需要对应权限。

[查看舆图与指南针用法](./navigation.md)，或[用数据包配置灵域生成](./datapacks.md)。
