---
title: 规则搜索与语言
description: 通过忽略大小写的补全搜索规则，并设置控制台输出语言。
sidebar_position: 1
---

## 用部分名称查找规则

在 `/carpet ` 后输入规则 ID 的任意一段，再按 Tab。例如输入 `/carpet STONE`，可以选择 `chainStone` 或 `renewableBlackstone`。补全忽略大小写，并插入保留原有大小写的完整规则 ID。手动输入命令时使用这个完整 ID。

`/carpet setDefault` 和 `/carpet removeDefault` 的规则名使用同样的补全方式。即使菜单显示译名，也请用规则 ID 搜索。

## 选择输出语言

Carpet 中有翻译的规则名称、描述、分类和命令消息会跟随执行命令的玩家所选的 Minecraft 语言。设置了不同语言的玩家查询同一条规则时，可以看到不同的文本。

- **玩家**在 Minecraft 的**选项 → 语言**中选择语言。
- **服务端控制台、RCON 和命令方块**使用 Carpet 的 `language` 规则，默认为 `en_us`。例如在服务端控制台输入 `carpet setDefault language zh_cn`，可以使用简体中文并在重启后保留设置。

随附英语（`en_us`）、法语（`fr_fr`）、阿根廷西班牙语（`es_ar`）、巴西葡萄牙语（`pt_br`）、简体中文（`zh_cn`）和繁体中文（`zh_tw`）。缺少译文时可回退到英文。命令、规则 ID 和选项值保留原有拼写。
