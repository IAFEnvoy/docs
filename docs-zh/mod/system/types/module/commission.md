---
title: 固定委托
sidebar_position: 39
---

在系统界面输入 `/commissions`，从任务卡接取。无需 FTB Quests 或 AI。提交只预览背包材料，两分钟内确认才会整批扣除。交付完成后手动领取到系统空间。

## 模块定义

`commissions` 可写 ID、标签或混合数组。多个配置的目录取并集，容量取最高值。`capacity` 范围为 1 至 128，省略时为 16。待领取和结果未知也占容量。

```json title="data/example/system/system_module/commission.json"
{
  "server": {
    "type": "system:commission",
    "commissions": "#system:default",
    "capacity": 4,
    "overpowered": true
  },
  "client": "system:commission"
}
```

## 条款与恢复

接取时锁定材料、报酬、次数限制与条款。交付前仍检查当前权限、条件和活动窗口。迁移时保留未完成订单的定义。每日石料普通需要 64 个圆石，超模需要 16 个，均奖励 2 系统币，每日共享一次。

可选 `terms` 的 `cooldown_seconds` 从交付完成开始，`deadline_seconds` 从接取开始。均默认 0 表示无限制，最大 31536000。超模可分别替换 `overpowered_costs`、`overpowered_reward`、`overpowered_terms` 和非终生周期的 `overpowered_limit`。设置 `overpowered_only: true` 可限制新接取。

## 单次自动交付

超模玩家接取后在游戏聊天中执行 `/system commission auto system:daily_stone first_row`，撤销用 `/system commission auto system:daily_stone off`。每 100 游戏刻检查一份在线授权，只从系统空间手动区首行扣除普通物品，跳过容器和收纳袋。遵循循环作业过滤和跨格预留。切换、暂停或恢复玩家模式后须重新授权。领奖仍需手动操作。

服务器策略临时禁用增强时，已有授权暂停执行，恢复策略后仍可能继续。策略变更会使旧的待接取卡和手动支付报价失效。要永久撤销本次授权，请使用 `off`。

若手动交付被中断，管理员用 `/system commission list <玩家>` 核对背包和记录。仅在确认实际消耗后执行 `/system commission resolve <玩家> <履约ID> consumed <原因>`，确认未扣时改用 `not_consumed`。结果未知时不要重复提交。
