---
title: Stellar
description: 安装 Stellar 并选择内置宇宙。
sidebar_position: 0
---

Stellar（模组 ID `stellar`）用模拟宇宙替换 Minecraft 的天空。默认配置下，主世界从地球观测，末地从月球观测，两个维度共享同一个太阳系。

## 安装

| 项目 | 本指南适用版本 |
| --- | --- |
| Stellar | `1.0-beta.1`，网络协议 `17` |
| Minecraft | `26.1.2` |
| NeoForge | `26.1.2.130` 或适用于该 Minecraft 版本的更高版本 |
| Java | `25` |

将 Stellar 的 JAR 放入实例的 `mods` 目录。多人游戏需要在服务端和各客户端安装相同版本。启动后即可在主世界观测默认太阳系。

## 内置配置

| 配置 ID | 内容 |
| --- | --- |
| `stellar:solar` | 默认太阳系，包含太阳、八颗行星、冥王星和卫星，背景绘制 Stellarium 星表中的 5,046 颗恒星 |
| `stellar:triple` | 从行星上观测互相施加引力的三颗恒星 |
| `stellar:black_hole` | 带动态吸积盘和引力透镜的黑洞 |
| `stellar:ring` | 中心天体和 48 颗卫星，采用 Barnes–Hut 求解器 |
| `stellar:fixed` | 一个固定在天空中的红色天体 |

- [观测与指令](./usage.md)介绍望远镜、星图和切换配置的方法。
- [数据包配置](./datapack.md)介绍如何创建星系并为维度选择观测天体。
- [开发 API](./api.md)介绍光照、受热数据和渲染扩展。
