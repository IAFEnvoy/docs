---
title: 天衍
description: 安装天衍，为新世界选择时间线并验证第一条事件。
sidebar_position: 1
---

import useBaseUrl from '@docusaurus/useBaseUrl';

天衍（Causality）让数据包为世界编写前史，并根据玩家行动、时间和已发生的事件决定后续结果。比如，一场比赛可以因风暴取消，也可以延期后再决出胜负。**内置时间线 `causality:default` 是空白方案**。如果只安装模组，不会自动举办比赛或生成故事。

## 安装

本文对应天衍 1.0.0。服务端与每位玩家的客户端都需要以下组件：

|组件|版本|
|---|---|
|Minecraft|26.1.2|
|NeoForge|26.1.2.130 或更新的兼容版本|
|[Jupiter](../../library/jupiter/install.md)|2.4.3 或以上|
|[Saturn](../../library/saturn/install.md)|1.6.1 或以上|

仅使用 `sect:atlas` 地理方案时需要 [Sect 联动](./geography.md)。不需要回档模组。

## 第一次进入世界

<a href={useBaseUrl('/resources/causality/first-visit-26.1.2.zip')} download data-no-link-preview>下载「首次到访」数据包</a>

1. 创建新世界，在数据包界面导入并启用 ZIP，无需解压。
2. 回到「游戏」页，滚动到设置列表底部，点击「时间线」切换到 `example:tutorial`。如要导出事件图，建档时允许使用命令。
3. 进入世界，执行 `/causality status` 确认时间线。首次进入时，规则为当前玩家记下一次到访。它不会发物品或弹出消息。
4. 用管理员权限执行 `/causality export`，在[事件图](./administration.md)中搜索 `mark_first_visit`。退出并重进同一存档，同一玩家不会再次触发该规则。

## 试用更多时间线

<a href={useBaseUrl('/resources/causality/tutorial-26.1.2.zip')} download data-no-link-preview>下载完整示例数据包</a>

完整包已含首次到访，两个 ZIP 任选其一。以下示例各用一个新世界；界面只显示 ID 也能正常使用。部分示例文本为中文。

|想验证的内容|选择时间线|进入世界后|
|---|---|---|
|无需其他玩家的比赛|`example:festival`|等 1200 逻辑刻，或由管理员提前发送 `example:storm` [取消比赛](./events.md)|
|报名、领奖、购书|`example:cup`|阅读[玩家指令](./players.md)|
|前史因果链|`example:hundred`|直接导出，查看入世前十年的记录|
|周期炼丹|`example:retreat`|[推进时间](./calendar.md)并查看开炉事件|
|山门兴亡|`example:lineage`|安装 Sect 后[查询遗址](./geography.md)|

专服请先[配置新世界](./administration.md)。想编写自己的时间线，从[第一个数据包](./datapacks.md)开始。
