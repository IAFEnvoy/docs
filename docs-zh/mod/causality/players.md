---
title: 玩家指令与史书
description: 查看时间线、设置史名、报名比赛、购买和借阅史书。
sidebar_position: 2
---

## 查看当前世界

```mcfunction
/causality status
/causality time
/causality name set 沈舟
/causality name
/causality name reset
```

`status` 显示当前时间线和自己的规则记录数，不是全服事件总量。`time` 查询当前历法日期。启用史名的时间线允许用 `name set` 设置署名，默认上限 16 个字符；`reset` 恢复方案的默认署名。史名不修改账号名，也不会改写已经提交的史书文字。

## 参加河港杯

在[完整示例包](./index.md)中选择 `example:cup`。以下是三个不同阶段的操作，不要依次全部执行。

|指令|时机与效果|
|---|---|
|`/causality choose example:enter`|开放报名时参赛|
|`/causality choose example:leave`|开赛前退赛|
|`/causality choose example:claim`|三轮结束后，冠军领取一枚金锭|

报名期为 1200 逻辑刻。不足四人时延期一次，仍不足则取消。`example:paid` 改为托管两枚普通绿宝石，退赛或取消后用 `/causality refund` 领取退款。单人测试可换用不需要真人报名的 `example:festival`。

## 购买、借阅与归还

1. 用 `/causality book` 查看作者、价格和借期。若没有此指令，先确认当前方案是否启用了史书。
2. 在河港杯用 `/causality book buy` 支付两枚普通绿宝石购买主作者第一卷，或用 `/causality book buy example:boatman 1` 指定作者。没有匹配材料时不扣款。
3. 也可持有普通书，执行 `/causality book borrow`。手持借阅本对空使用即可阅读。借期跟随物品；到期后仍可主手持书执行 `/causality book return` 换回普通书。

史书只显示作者公开的材料。制作自己的史书物品见[史书索引](./books.md)。
