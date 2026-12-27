---
title: "Java API"
sidebar_position: 1
---

以下示例适用于 Java 25、Minecraft 26.1.2 和 NeoForge。若本机已发布 NPCOverhaul 到 Maven Local，在开发项目中添加以下依赖。

```groovy
repositories { mavenLocal() }
dependencies { implementation "com.iafenvoy.npc:NPCOverhaul:1.2.0" }
```

在服务器线程中通过当前的 MinecraftServer 取得运行时。后续示例用 `rt` 指代它。

```java
var rt = com.iafenvoy.npc.runtime.NpcRuntime.getOrCreate(server);
```

- [创建与恢复人物](./people.md)
- [任务、时钟与战斗](./tasks.md)
- [确认玩家看到了哪些信息](./knowledge.md)
- [交付、对账与回档](./transactions.md)

服务端关闭时释放监听句柄。重新进入世界后重新取得运行时并注册服务。跨存档只保存稳定键，避免复用实体、注册表引用或事务票据。
