---
title: "Tasks and combat"
sidebar_position: 4
---

Use `Tasks` and `TaskRequest` from `com.iafenvoy.npc.api.task`. Supply a monotonic clock, a job ID and a person ID.

```java
var source = Identifier.parse("example:town");
var handle = Tasks.clock(rt, source, clock::now);
Tasks.submit(rt, new TaskRequest(jobId, personId, source, 10, 0, -1,
    TaskRequest.Conflict.QUEUE, TaskRequest.Interruption.RESUME,
    TaskRequest.Offline.SCHEDULE, List.of(
        TaskRequest.Step.phase(Identifier.parse("example:work"), 600),
        TaskRequest.Step.phase(Identifier.parse("example:rest"), 200)), source));
```

Phase names are application labels. After 600 external clock units the example changes from work to rest. Register the clock again on restart. Inspect with `Tasks.get` and control execution with `pause`, `resume` and `cancel`.

## External control

For `Offline.EXTERNAL`, acquire a 600-tick lease with `Tasks.claim`, submit progress with `report` and return control with `release`. Reclaim after restart. Use [separate orders](./transactions.md) for rewards.

## Combat settlement

Track combat with `rt.combat.engage` and `end`, then commit results with `settle`. Use `delegate` for external nonlethal outcomes and reuse the original order and snapshot on retries. Live deaths follow the entity lifecycle. `rt.people.offlineDeath(snapshot)` rejects active entities.
