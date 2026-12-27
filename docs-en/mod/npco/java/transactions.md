---
title: "Delivery and reconciliation"
sidebar_position: 5
---

Use `com.iafenvoy.npc.api.instance.Operations` to separate debits from rewards. Persist the order ID first. Implement `external.applyOnce` in your store to apply a key once and return verifiable proof.

```java
var rt = NpcRuntime.getOrCreate(server);
var ledger = Operations.get(rt);
var ticket = ledger.prepare(orderId, personId, "example:trade", List.of("debit","reward"));
var result = ledger.execute(ticket, (key, step) ->
    new Operations.Receipt(key, external.applyOnce(key, step)));
```

Execute one step per call. On `READY`, obtain the next ticket with `ledger.review(orderId)`. Keep the person, source and steps fixed. Deduplicate by world, order and step. World saves and the external database commit independently.

## Frozen orders

1. Inspect `/npc audit <id>`. On exceptions or uncertain results, verify the original key with the external store.
2. Review the ticket and call `ledger.resolve(ticket, resolution, proof)`. Use `CONFIRM_APPLIED` for a verified effect. Only after confirming absence use `CONFIRM_NOT_APPLIED` and retry the original key with a fresh ticket.
3. `CANCEL` stops future steps. Refund completed debits separately.

After restoring a backup, call `Operations.get(rt).fork()` before login, switch the external branch and reconcile frozen orders. Ordinary restarts do not require a fork.
