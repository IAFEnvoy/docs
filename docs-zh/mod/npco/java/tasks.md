---
title: "任务与战斗"
sidebar_position: 4
---

使用 `com.iafenvoy.npc.api.task` 下的 `Tasks` 和 `TaskRequest`。由接入方提供单调时钟、任务 ID 和人物 ID。

```java
var source = Identifier.parse("example:town");
var handle = Tasks.clock(rt, source, clock::now);
Tasks.submit(rt, new TaskRequest(jobId, personId, source, 10, 0, -1,
    TaskRequest.Conflict.QUEUE, TaskRequest.Interruption.RESUME,
    TaskRequest.Offline.SCHEDULE, List.of(
        TaskRequest.Step.phase(Identifier.parse("example:work"), 600),
        TaskRequest.Step.phase(Identifier.parse("example:rest"), 200)), source));
```

阶段名是业务标签。示例经过 600 个外部时间单位后从工作切换为休息。重启后重新挂载时钟。用 `Tasks.get` 检查阶段，`pause`、`resume` 和 `cancel` 控制执行。

## 外部接管

`Offline.EXTERNAL` 任务用 `Tasks.claim` 领取 600 游戏刻租约，`report` 提交递增进度，`release` 归还。重启后重新领取。奖励使用[独立订单](./transactions.md)。

## 战斗结算

用 `rt.combat.engage` 和 `end` 标记过程，`settle` 提交结果。外部非致死结果用 `delegate`，重试必须沿用原订单和快照。实体死亡由实体流程处理。`rt.people.offlineDeath(snapshot)` 会拒绝活跃实体。
