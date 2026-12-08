---
title: "FTB 任务分类"
sidebar_position: 10
---

`system:ftb_quest_role` 按任务或章节覆盖 System 对 FTB Quests 的自动分类。条目可在未安装 FTB Quests 时加载，分类仅在 FTB 兼容启用时使用。

## JSON 字段

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `role` | 枚举 | 是 | — | `normal` 普通任务、`guide` 说明书、`starter_gift` 新手礼包、`excluded` 从 System 的 FTB 入口排除。 |
| `quests` | 十六进制字符串数组 | 否 | `[]` | 按任务 ID 选择，最多 4096 项。 |
| `chapters` | 十六进制字符串数组 | 否 | `[]` | 按章节 ID 选择，最多 4096 项。 |
| `order` | 整数 | 否 | `0` | 同一级别命中多个条目时，取值最高的条目。同值取资源 ID 排序最靠前的条目。 |

`quests` 和 `chapters` 至少填写一个 ID。每个 ID 为 1～16 位十六进制字符，无 `0x` 前缀。任务级规则优先于章节级规则。

## 示例

```json title="data/example/system/ftb_quest_role/tutorials.json"
{
  "role": "guide",
  "chapters": ["5A71080000000000"],
  "order": 20
}
```

```json title="data/example/system/ftb_quest_role/first_delivery.json"
{
  "role": "normal",
  "quests": ["5A71080001000000"]
}
```

用自己的章节和任务 ID 替换示例，第二条可将说明书章节中的指定任务归为普通任务。未命中的任务继续自动分类。显式礼包仍须满足安全条件，需要至少一个勾选任务、不可重复、至少一项有效物品奖励，奖励仅限允许显示的物品或经验。条件不符时按普通任务处理。说明书和礼包继续遵守 FTB 原生可见性、正文解锁与领奖规则。详见 [FTB 说明书索引](../guides/quest-guides.md)。
