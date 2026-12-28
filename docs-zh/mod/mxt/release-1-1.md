---
title: 1.1 更新与升级
description: 从 1.0.4 升级，核对前置与通用御空、无实体境界链的接入范围。
---

## 1.1 更新日志

- 修复缓降期间客户端卡顿导致的误判。服务端收到有效位置更新后才检查下降距离。
- [通用御空](./java/free-flight.md)向其他模组开放生物的资格、速度、高度、费用和降落规则。玩家继续使用原版飞行输入，NPC 的移动由导航方控制。
- [无实体修炼](./java/cultivation-chain.md)按累计经验定位大境界和小境界，支持静态突破门槛评估。可以直接查询服务器注册表，无需创建临时实体。
- 更新 Saturn 依赖。NPCOverhaul 联调目标为 `1.0-beta.1`，只在需要相应集成时安装。
- 飞剑与雷云兼容旧版字符串 UUID。长按绑定在重载时整体替换，秘境编辑器不再预填测试 ID。

## 从 1.0.4 升级

**Java 接口变更**　已移除 `FlightAltitude.ceiling(ServerPlayer, …)`。自定义限高策略请[迁移到 LivingEntity](./java/free-flight.md#flight-altitude)并重新编译。仅使用内置限高策略的数据包无需修改。

1. 备份世界、配置和数据包。在测试副本中同步更换两端的 MXT 与 Saturn，删除重复版本。使用 Minecraft 26.1.2、NeoForge 26.1.2.130 或更高的同分支构建和 Java 25，另装 Jupiter、ApricityUI。见[安装](./installation.md)。
2. Saturn 最低版本为 `1.7.0`。开发项目启用 CurseMaven 后使用下方依赖。检查其他附属的 Saturn 版本范围，重新编译直接引用旧接口的扩展。
3. 冷启动测试世界，核对境界链、资源余额和境界授予的能力。按[赋予飞行能力](./tutorial/enable-player-flight.md)测试起飞及扣费。重进世界后再次检查，避免复用上一次加载的注册表对象。

```groovy
implementation "curse.maven:saturn-lib-1767455:10675056"
```

仅在开发 NPCOverhaul 联动时加入下方依赖。MXT 本身可在不安装 NPCOverhaul 时启动。

```groovy
compileOnly "curse.maven:npc-overhaul-1911550:10670532"
```

## 限制与后续工作

无实体模拟仅适用于固定经验门槛。动态公式、实体条件与天劫需要实际上下文。NPC 导航适配由接入方提供。后续移植需分别验证 1.21.1 和 1.20.1 的加载器及依赖，当前 Jar 仅适用于 26.1.2。
