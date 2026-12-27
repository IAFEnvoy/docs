---
title: "Java API"
sidebar_position: 1
---

These examples target Java 25, Minecraft 26.1.2 and NeoForge. If NPCOverhaul has been published to your local Maven repository, add this dependency.

```groovy
repositories { mavenLocal() }
dependencies { implementation "com.iafenvoy.npc:NPCOverhaul:1.2.0" }
```

On the server thread, obtain the runtime from the current MinecraftServer. The following guides call it `rt`.

```java
var rt = com.iafenvoy.npc.runtime.NpcRuntime.getOrCreate(server);
```

- [Create and restore people](./people.md)
- [Tasks, clocks and combat](./tasks.md)
- [Track information displayed to players](./knowledge.md)
- [Delivery, reconciliation and rollback](./transactions.md)

Close listener handles on server shutdown. Reacquire the runtime and register services when opening a world. Persist stable keys and discard entities, registry references and tickets between worlds.
