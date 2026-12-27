---
title: "Disclosure and revocation"
sidebar_position: 3
---

To populate a player journal, listen to `com.iafenvoy.npc.api.knowledge.Disclosure`. A conversation can end after retrieval, authorization or server delivery. Write only after the client acknowledges display.

```java
var handle = rt.disclosure.listen(event -> {
    if (event.stage() != Disclosure.Stage.DISPLAYED) return;
    for (var item : event.items()) {
        if (!item.retain()) continue;
        var id = event.player() + "/" + event.answer() + "/" + item.key();
        journal.recordOnce(id, event.npc(), item.entry(), item.fields());
    }
});
```

Implement `journal.recordOnce` in your mod and scope it by world and branch. This example deduplicates per answer. To merge separate answers, also compare player, source, fact and version.

- `SENT` indicates delivery only. Trace a display with `session`, `answer`, `revision` and `tick`.
- Read only the fields in `fields`. Check `share` before retelling. Link corrections with `corrects` and retain `source`, `kind` and `confidence`.
- Use `rt.disclosure.policy` to check the definition, node and field. Live providers must enforce access independently. On revocation call `rt.knowledge.sourceChanged(source)` and update existing journal records separately.
