---
title: 服务器配置与事件图
description: 设置专服时间线，导出因果图，检查内容更新和失败的预约。
sidebar_position: 8
---

## 设置新世界

首次启动专服前，将[完整示例包](./index.md)放入目标世界的 `datapacks/`。在 `config/causality-server.json` 中设置 `content`，保留其他已有配置。以下示例选择河港十年前史：

```json title="config/causality-server.json"
{
  "content": {
    "profile": "example:hundred",
    "updatePolicy": "compatible"
  }
}
```

`profile` 默认 `causality:default`。配置只决定专服新档的初始方案与单人建档的默认选项。建档界面的选择不会改写配置；修改默认值也不会切换旧档。进入世界后用 `/causality status` 核对。

## 导出并追溯一条事件

1. 使用管理员权限执行 `/causality export`，或在服务端控制台输入 `causality export`。等待写入完成。
2. 在服务端工作目录 `causality-exports/` 中找到 `events-yyyyMMdd-HHmmss.json`。同秒导出的文件名会追加序号，所有导出共用一份 `viewer.html`。专服可把本次导出的 JSON 复制到本机，用[在线因果图查看器](./viewer.md)打开；离线使用时再复制 `viewer.html`。
3. 将 JSON 文件拖入查看器（在线页面或本地 `viewer.html` 均可）。搜索 `#5` 定位事件，或用 `@` 加对象号查找对象。绿色连线表示触发，紫色指向所读事实的写入来源，橙色表示待执行预约。
4. 点模式按实际时间间隔排布，卡片模式优先展示详情。默认每页 750 个节点；图过密时可调低上限或筛选前史。图中没有尚未触发的全部可能分支。

:::warning
导出包含未公开的事件、玩家 UUID、署名和效果。请勿把原始导出放到公共下载目录。
:::

## 诊断与恢复

以下指令均以 `/causality` 开头，需要管理员权限。

|子命令|用途|
|---|---|
|`validate`|核对当前定义，显示逻辑刻、事件数、待执行与失败数量|
|`trace <id>`|按事件序号追溯来源|
|`preview <seed>`|用独立账本预览初始化的前 32 条记录。涉及 Sect 山门的方案需匹配生成器与种子|
|`failed list [after]`、`failed inspect <id>`|每页最多 20 条，查原预约、失败原因和重试次数|
|`failed retry <id>`|排除原因后在当前时刻重试一次，不回拨时间。跳时中或任务已替换时不可重试|
|`failed discard <id>`|仅丢弃失败记录，不会自动退款、撤销比赛或删除历史|

## 更新数据包

停服并备份世界、旧数据包和模组，在副本中替换并重开。`compatible` 允许通过结构检查的变更，不重算既往历史；未来结果可能变化。`strict` 要求内容指纹完全一致。若被拒绝，恢复旧包和备份，不要删除账本或改写指纹。

`config/causality-common.json` 中的 `scheduler.softBudgetUs` 默认 1000 微秒，`scheduler.maxWorkUnitsPerTick` 默认 128。前者是软预算，不保证每刻耗时。长跳缓慢时先检查高频周期和预约数量；提高每刻工作量可能影响服务器响应。
