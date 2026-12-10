---
title: 万物通灵
description: 在 Minecraft 唤醒工具、武器和机器，通过聊天向伙伴下达指令。
sidebar_position: 0
---

万物通灵可以唤醒你的工具、武器和机器，让它们成为伙伴。给伙伴取个名字，就能在 Minecraft 聊天栏里点名，让它去挖矿、取料或照看工坊。

- **随身飞行和战斗。** 手持自己的通灵工具时按 **Q**，它会飞到身旁悬停。你也可以让它自由飞行，或召回背上。通灵剑能协击、护主，还能带回自己击杀生物后的掉落物。
- **指挥工具和机器干活。** 让镐去挖方块，向箱子索取物资，或在聊天栏指挥钟敲响。熔炉可以自行取料、补充燃料，还能持续检查附近的木桶，把新放入的粗铁烧成铁锭后放回来源木桶。
- **工作与成长。** 飞行和工作会消耗蓝量，蓝量随时间恢复。部分任务会奖励经验，升级能提高蓝量上限和恢复速度。

## 安装

| 项目 | 版本 |
| --- | --- |
| Minecraft | 26.1.2 |
| NeoForge | 26.1.2.129 或更新的 26.1.2 构建 |
| 万物通灵 | 1.0-beta.2（当前源码构建） |
| Saturn | 适用于 Minecraft 26.1.2 的 1.6-beta.1 |
| Jupiter | 2.4.2 或更新版本 |
| Java | 25 |
| KubeJS | 可选，用于编写脚本。项目构建使用 26.1.2-8.0.8。 |
| Jade | 可选，用于显示伙伴名称和蓝量条。 |

在客户端和服务端的 `mods/` 中安装万物通灵、Saturn 和 Jupiter。万物通灵已内置 Assistant Core。安装 Jade 后，看向飞行伙伴或通灵方块，即可在提示框查看名字和蓝量。

## 快速上手

管理员手持支持通灵的物品，执行 `/psychic awaken`，或看向支持通灵的方块，执行 `/psychic awaken block`。只有主人可以给伙伴下令。整合包可以通过 Saturn 配置自己的生存模式唤醒规则。

看向矿石发 `!挖这块`，随身队伍会选一位伙伴接单。**伙伴协同是实验性功能。** 按 **G** 可以打开当前选中伙伴的轮盘。内置指令支持离线使用，服务端也可以为自由聊天和未匹配的指令配置 AI 模型。

- 唤醒第一个伙伴并试用内置指令。[玩家指南](./play.md)
- 了解任务如何启动和执行。[任务概念](./concepts.md)
- 查询默认任务、指令和蓝量消耗。[内置行为](./behaviors.md)
- 配置名称识别、本地路由和 AI 回退。[聊天配置](./chat.md)
- 用数据包、资源包或 Java 添加伙伴和任务。[扩展指南](./extensions.md)
- 在服务端脚本中编写任务回调和自定义路由槽位。[KubeJS 集成](./kubejs.md)

## 从源码构建

克隆源码时使用 `--recurse-submodules`，已有源码可运行 `git submodule update --init --recursive`。使用 Java 25 运行 `./gradlew build`，Gradle 默认从 CurseMaven 下载 `curse.maven:saturn-lib-1767455:10183540`。构建产物位于 `build/libs/`，在游戏中使用时，客户端和服务端都要安装对应的 Saturn JAR。

联调 Saturn 源码时，可以在包含独立轮盘 API 的 Saturn 26.1.2 源码中执行 `./gradlew publishToMavenLocal`，再在万物通灵源码中运行 `./gradlew build -Psaturn_local_version=1.6-beta.1`。如果本地构件使用其他版本号，将参数值改为实际版本。

可以用 `./gradlew runTestClient` 或 `./gradlew runTestServer` 加载独立的 `psychic_test` 测试模组及其示例数据包。

[Assistant Core](../../library/assistant-core/index.md) · [Saturn](../../library/saturn/index.md) · [Jupiter](../../library/jupiter/index.md)
