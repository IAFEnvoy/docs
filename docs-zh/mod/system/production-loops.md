---
title: 生产托管
sidebar_position: 4
---

生产托管可以让系统按同一配方连续开工作业。你可以指定批数，也可以让它在每日额度内持续生产。开始前请管理员为你开启[超模模式](./overpowered.md)，再把原料放入系统空间。以下命令在 Minecraft 聊天栏中输入。

## 首次生产

默认面包作业每批消耗 6 个小麦并产出 2 个面包。将 14 个普通小麦放入系统空间手动存放区前九格。以下示例保留 2 个小麦，授权两批，共产出 4 个面包。数据包可以改变成本，先检查预览。

```text
/system loop preview system:bake_bread
/system loop allow minecraft:wheat
/system loop reserve 2
/system loop auto_store true
/system loop start system:bake_bread 2
/system loop status
```

## 暂停、取消与补料

`/system loop pause` 暂停后续批次，`resume` 恢复，`cancel` 取消循环。已投入的作业仍在作业列表中。批次数 0 表示持续生产，仍受每日额度限制。黑名单 `deny` 优先于 `allow`，`reset_filter` 清空名单。仓满或缺料时查 `status`，腾出容量或补料后再恢复。仅支持物品费用，容器和带改动物品组件的材料不参与。系统空间的交付权益还需按其类型领取。

作业托管的材料策略按物品 ID 跨首行拆栈预留，黑白名单各限 32 项。用设置页的详情刷新当前批次、暂停原因和今日自动入库批数。上线汇总只统计实际抵扣的世界时间，关服期间没有世界刻。

## 数据包

作业模块的 `server` 中，`daily_batches` 未配置时为 0，内置实例为 64，按 UTC 结算。`overpowered_speed` 为速度倍率，`loop_cost_percent` 为成本百分比。离线进度取决于世界经过的刻数和配方 `offline_seconds`，`offline_batches` 默认 0，控制额外批次上限。
