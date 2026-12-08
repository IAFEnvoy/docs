---
title: "成就触发工作流"
sidebar_position: 7
---

文件：`config/system/system-advancements.json`。作用侧：**服务端**。缺失文件由 JAR 内的同名 defaults 文件复制后读取。

整合包可改用[数据包成就触发规则](../data/advancement-rule.md)。数据包条目与配置规则同 ID 时优先，迁移时沿用原规则 ID 和成就 ID 可保留去重记录。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `rules` | 数组 | 否 | `[]` | 将 Minecraft 成就 ID 绑定到 Agent 动作。 |

## rules 条目

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | 资源 ID | 是 | — | 规则稳定标识。 |
| `advancementId` | 资源 ID | 是 | — | 要监听完成的原版 / 模组进度 ID。 |
| `action` | AgentAction 对象 | 是 | — | 由 `moduleId` 选择接受事件调用的工作流，其余字段由该动作定义。 |

默认规则为空。配置文件继续使用 `advancementId`，数据包规则使用 Saturn 的 `trigger` 字段。

## 随附默认文件

```json title="config/system/system-advancements.json"
{
  "rules": []
}
```
