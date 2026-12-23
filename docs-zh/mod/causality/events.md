---
title: 事件、条件与预约
description: 用一场可延期或取消的比赛理解信号、事实与预约。
sidebar_position: 4
---

## 比较三种结果

启用[完整示例包](./index.md)，新建 `example:festival` 世界。规则在 `data/example/causality/event/games.json`。首名玩家进入后开始计时。管理员可在三个新档中分别测试，或只选择一种操作。

|截止前的操作|如何验证|
|---|---|
|不操作|1200 逻辑刻后查看 `example:finish` 及其结算结果|
|`/causality signal example:delay`|同名预约被替换，允许延期一次|
|`/causality signal example:storm`|取消预约，阶段改为 `cancelled`，不再结算胜者|

用 `/causality export` 比较[事件图](./administration.md)。取消影响尚未到期的任务，不删除已经写入的事件。

## 读懂一条规则

以下为 `games.json` 中的效果片段，放在规则的 `then` 数组内。

```json
{
  "type": "causality:schedule",
  "key": "deadline",
  "delay": 1200,
  "signal": "example:finish"
}
```

`key` 指定预约名，`delay` 指定延时，`signal` 指定到期信号。字段顺序不限。同一主体、同一事件定义内，重复预约同名任务会覆盖原任务。到期信号须有相应规则处理。

- `scope.kind` 指定主体。例如 `world` 共用比分，`player` 分别记录每名玩家的到访。不同事件定义中的同名事实也彼此独立。
- `on` 监听信号。`causality:world_ready` 只在初始化时触发，`causality:player_ready` 每次登录触发。周期任务见[历法](./calendar.md)。
- `when` 过滤条件。`causality:fact` 检查相等，`causality:ge` 比较下限。`then` 按顺序执行，`causality:set` 赋值，`causality:add` 增减数值，`causality:emit` 发送信号。

## 多地同时举办同一系列活动

若要分别保留参赛者、名次与领奖记录，使用 `causality:instance`。`series` 标识系列，`key` 区分同一系列的并行场次，`edition` 区分届次。处理到期事件时用 `key: "$due"` 指向实际到期的场次，不能直接取最新开赛的一届。逐人领奖与全届领取不要混用。
