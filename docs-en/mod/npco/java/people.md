---
title: "People and entities"
sidebar_position: 2
---

Install the [guide sample](../tutorial/index.md), load the target area in the Overworld and check for a safe landing. This example uses `com.iafenvoy.npc.api.instance.People`.

```java
var people = rt.people;
var request = People.Request.logical("example:guide_1", 1001L,
        Identifier.parse("example:guide"), Level.OVERWORLD, new Vec3(8.5, 65, 8.5));
var person = people.create(request);
if (person.phase() == People.Phase.REGISTERED) people.materialize(person.id());
```

`example:guide` selects the [actor template](../datapack/json/actor.md). Persist `example:guide_1` for relationships with this individual. Entity UUIDs can change after materialization.

## Recovery and migration

Read the current state with `people.get`. Use `sleep` and `materialize` for ledger people. Ordinary chunk entities save with their chunk. For background scheduling, use ledger people and let `migrateAsync` validate the snapshot. Wait if the destination is unloaded and replan if the snapshot is stale.
