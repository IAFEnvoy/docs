---
title: "交付与对账"
sidebar_position: 5
---

用 `com.iafenvoy.npc.api.instance.Operations` 将扣款和发奖分开。调用前先持久化订单号。示例中 `external.applyOnce` 由外部存储按键执行一次并返回可查证的凭据。

```java
var rt = NpcRuntime.getOrCreate(server);
var ledger = Operations.get(rt);
var ticket = ledger.prepare(orderId, personId, "example:trade", List.of("debit","reward"));
var result = ledger.execute(ticket, (key, step) ->
    new Operations.Receipt(key, external.applyOnce(key, step)));
```

每次执行一步。若返回 `READY`，用 `ledger.review(orderId)` 取得下一步票据。同一订单保持人物、来源和步骤不变。外部系统按世界、订单和步骤去重。世界存档与外部数据库独立写入。

## 冻结订单

1. 用 `/npc audit <id>` 查看原因。遇到异常或未知结果，先向外部系统核对原键。
2. 取得核对票据后调用 `ledger.resolve(ticket, resolution, proof)`。已执行选 `CONFIRM_APPLIED`。确认未执行才选 `CONFIRM_NOT_APPLIED`，再取新票据重试原键。
3. `CANCEL` 停止后续步骤。已完成的扣款需要单独退款。

恢复备份后，在开放登录前调用 `Operations.get(rt).fork()`，切换外部分支并核对冻结订单。正常重启无需切换分支。
