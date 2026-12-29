---
title: "安装与开始"
sidebar_position: 1
---

使用 Minecraft 26.1.2、Java 25 和 NeoForge 26.1.2.130 或更高版本。将 System 1.0、Saturn 1.7.0 和 ApricityUI 1.3.3 的对应 JAR 放入客户端和服务端的 `mods` 目录。System 已内嵌 Assistant Core 1.0、Evaluate 1.0-beta.3 和 CommonMark 0.32.0。

绑定后在 Minecraft 聊天栏输入 `/system`，在助手中选择**离线**模式，输入 `/space` 查看系统空间或 `/jobs` 浏览在线作业。无需 AI 或 API Key。原生任务由数据包或外部来源提供，首次体验可按[任务教程](./native-quests.md)添加示例。

FTB 任务功能需要 FTB Quests、FTB Library 和 FTB Teams。Simple Voice Chat 是可选录音后端，未安装时系统仍可用文字操作。语音合成与识别均为可选功能。

## 初次绑定

管理员在原版聊天栏执行：

```mcfunction
/system grant system:default
/system grant system:default Steve
```

系统 ID 从当前世界的数据包注册表读取并补全。每位玩家目前最多绑定一个系统；绑定另一系统前应先撤销旧绑定。新绑定按“绑定消息 → 新手礼包 → 当前可执行任务”的顺序展示可用提示，重新登录只恢复已有状态。

在助手输入框中使用 `/settings` 打开设置。游戏按键设置中可以为系统界面分配快捷键，默认未绑定。

## 文字、语音与 AI

输入框为单行，Enter 发送。先使用 `/help` 查看当前系统启用的功能与补全。发送框左侧可切换离线、标准、扩展、自由模式；服务端要求密钥但未配置时，只允许离线模式。本地命令和本地匹配不需要模型密钥。

远程联机时由服务器管理员配置文字模型。个人语音识别和播报使用客户端凭据。请勿公开分享 `config/system/system-api.json`，手动填写的凭据会以明文保存。

后续阅读：[使用与配置](./guides/usage.md)、[AI 模式与权限](./guides/ai-modes.md)、[语音设置](./guides/tts.md)。

## 从 1.0-beta.7 或 1.0-beta.8 升级

1. 停服，一起备份完整世界、玩家档案、配置、数据包和外部账本，保留世界内的 `system/quest-intents`。
2. 在副本中同步更新两端，保留在途作业、已接取任务及模块的定义 ID。不要通过撤销绑定进行升级，这会清空玩家业务记录。
3. 检查签到、已领与待领奖励、队列和[超模权限](./overpowered.md)，重新获取报价。若联机时提示协议不符，核对双方 System 版本并移走旧 JAR。
4. 背包、任务和第三方账本各自保存。到账不明确时用 `/system receipt`、`/system activity` 核实，避免直接补发。必要时恢复同一时间点的整组备份。
