---
title: "常见问题"
sidebar_position: 10
---

## 修改 JSON 后没有变化

检查压缩包根目录是否直接包含 `pack.mcmeta` 与 `data`。用 `/datapack list enabled` 确认启用，重启服务器后核对 `/npc info` 和 `/npc diagnostics`。已保存的初始化抽样不会因模板修改而重抽。

## 为什么同一角色出现两次？

手动召唤、定点放置和课程投影可以引用相同角色。先用 `/npc instances` 核对真实实例，再用 `/npc lesson status @s` 检查私人投影。

## 为什么能聊天却不能提问？

检查对话的 `input.mode` 是否为 `knowledge`、角色是否挂载知识库、当前语言是否有问句和回答。追问需要可见的目标条目。先用[离线示例包](/resources/npco/npco-knowledge.zip)测试。

## 迁移没有完成怎么办？

检查目标区块是否加载，落点是否可用。用 `/npc audit` 查看任务原因。快照过期时读取最新人物状态重新规划，外部付款结果不明时先核对原订单。
