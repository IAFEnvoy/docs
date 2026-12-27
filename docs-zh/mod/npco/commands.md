---
title: "管理命令"
sidebar_position: 9
---

以下命令需要游戏管理员权限。编辑器和状态机命令另需服务器所有者权限。在测试世界执行会创建或迁移数据的操作。

| 命令 | 用途 |
| --- | --- |
| `/npc info example:guide` | 查看角色配置 |
| `/npc summon example:guide` | 在当前位置创建实例 |
| `/npc content` · `/npc diagnostics` | 查看内容汇总和诊断 |
| `/npc instances` | 查找实例键 |
| `/npc lesson status @s` | 查看自己的课程进度 |
| `/npc perf entities` · `/npc perf behavior` · `/npc perf pathfinding` | 分别查看实体、行为与寻路 |
| `/npc config reload` | 重读运行配置 |
| `/npc audit <key>` · `/npc audit_export <key>` | 核对人物或订单，导出至服务器 npco-exports |

导出文件可能含有内部回执，请勿公开分享。涉及冻结订单时先阅读[事务核对](./java/transactions.md)。
