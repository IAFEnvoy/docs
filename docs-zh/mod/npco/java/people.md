---
title: "人物与实体"
sidebar_position: 2
---

安装[向导示例](../tutorial/index.md)后，在主世界加载目标区域，确保坐标附近有安全落点。这里使用 `com.iafenvoy.npc.api.instance.People`。

```java
var people = rt.people;
var request = People.Request.logical("example:guide_1", 1001L,
        Identifier.parse("example:guide"), Level.OVERWORLD, new Vec3(8.5, 65, 8.5));
var person = people.create(request);
if (person.phase() == People.Phase.REGISTERED) people.materialize(person.id());
```

`example:guide` 选择[角色模板](../datapack/json/actor.md)，`example:guide_1` 标识这一位人物。业务关系应保存后者。重新实体化后实体 UUID 可能变化。

## 恢复和迁移

通过 `people.get` 读取最新状态。账本人物用 `sleep` 离线化，再用 `materialize` 恢复。普通区块实体随区块保存。需要后台调度时使用账本人物，并让 `migrateAsync` 校验快照。目标未加载时保留原人物并等待，快照过期时重新规划。
