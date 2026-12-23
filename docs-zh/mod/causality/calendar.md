---
title: 历法与跳时
description: 配置逻辑时间、历法和纪元，并验证周期规则在跳时期间的行为。
sidebar_position: 5
---

## 推进时间线

选择[示例](./index.md) `example:retreat`。先用 `/causality time` 记下日期，再由管理员执行 `/causality skip 2y`。完成后导出事件图，搜索 `gather`、`refine` 和 `open`。规则每月采药，年末有十二份药材才会封炉，三天后开炉。若刚封炉，可再推进 `3d`。

:::warning
跳时推进**全服共用的天衍时间线**，不会加速原版昼夜、作物或其他模组。玩家仍可行动。进度条表示已推进的逻辑时间，不是剩余现实时间。`/causality skip cancel` 只停止后续推进，不撤销已结算事件。
:::

## 一年有多长

`profile.calendar` 选择日期规则，`profile.simulation` 决定时间流速。下面两个文件来自同一示例。

```json title="data/example/causality/calendar/retreat.json"
{
  "system": {
    "type": "causality:fixed",
    "ticks_per_day": 20,
    "days_per_month": 30,
    "months_per_year": 12
  },
  "epoch": {
    "month": 1,
    "day": 1
  },
  "eras": [
    {
      "id": "initial",
      "name": "初始",
      "start_year": -999
    }
  ]
}
```

```json title="data/example/causality/simulation/accelerated.json"
{
  "provider": "causality:dimension",
  "region_chunks": 16,
  "sample_ticks": 20,
  "world_ticks": 0,
  "time_scale": {
    "rate": 3,
    "divisor": 2
  }
}
```

示例一年为 `20 × 30 × 12 = 7200` 逻辑刻。`rate: 3`、`divisor: 2` 表示每两个正常运行的服务器刻推进三个逻辑刻。`world_ticks: 0` 关闭周期性的 `causality:world_tick` 信号，不会停表。

`skip`、预约延时、前史 `before` 与周期 `every` 可用正整数逻辑刻或单一单位，例如 `20t`、`3d`、`6mo`、`1y`。不能写成 `1y6mo`。世界与对象规则的 `every` 从入世时刻对齐。跳时处理周期与到期任务，不新增现场采样。

## 月末与改元

- `example:gregorian`：从闰年 1 月 31 日起，连续两次跳 `1mo` 依次落在 2 月 29 日、3 月 29 日；以入世为锚的月度事件仍落在 3 月 31 日。
- `eras` 指定纪元起始年。`example:cycle` 还用 `reform.names` 引用 `data/example/saturn/name_pool/dynasties.json`。`min_years` 默认 3000 整年，是允许改元的最短间隔，不是定时改元。省略 `reform` 关闭动态改元。改元不改变已有事件的逻辑刻。
