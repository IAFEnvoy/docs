---
title: Carpet (NeoForge)
description: Carpet (NeoForge) 的 JavaScript 脚本、规则搜索补全、按玩家语言翻译和数据包标签。
sidebar_position: 0
---

本文介绍 Carpet (NeoForge) 的安装方法和这个移植版新增的功能。

| 组件 | 本文适用版本 |
| --- | --- |
| Carpet (NeoForge) | `1.0-beta.2` |
| Minecraft | `26.1.2` |
| NeoForge | `26.1.2.129` 或同属 Minecraft `26.1.2` 的更新版本 |
| Java | `25` |

将 Carpet JAR 放进专用服务器的 `mods/` 目录，或放进运行单人世界的 NeoForge 实例的 `mods/` 目录。下载见 [Carpet (NeoForge) 发布页](https://github.com/IAFEnvoy/Carpet-NeoForge/releases)。

需要 JavaScript 和 `/script` 时，在同一个实例安装可选依赖 Rhino。Carpet JAR 已内置 Server I18n API。

## 移植版新增内容

- [JavaScript 脚本](/docs/mod/carpet-neoforge/javascript)介绍 Rhino 安装、应用文件、命令参数、事件回调、库和 Scarpet 迁移。
- [规则搜索与语言](/docs/mod/carpet-neoforge/rule-search-and-language)介绍规则名的子串补全，以及 Carpet 如何选择命令输出的语言。
- [规则数据包标签](/docs/mod/carpet-neoforge/rule-tags)列出受支持的标签，并演示如何加入兼容的原版或模组方块、物品。

沿用的规则、命令和日志功能见 [Fabric Carpet Wiki](https://github.com/gnembon/fabric-carpet/wiki)。
