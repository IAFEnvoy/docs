---
title: "状态机编辑器"
sidebar_position: 6
hide_table_of_contents: true
sidebar_label: NPC Studio 在线编辑器
---

import NpcStudio from '@site/src/components/NpcStudio';

直接在下方编辑状态机，或在新窗口中使用完整画布。文件在浏览器本地处理，不会同步到服务器。离开页面前请保存工程。

<NpcStudio openLabel="在新窗口打开编辑器" fullLabel="全屏编辑" />

## 游戏内工作流

1. 使用服务器所有者权限执行 `/npc editor`。切到数据包模板，选择[示例状态机](./datapack/json/state_machine.md)，复制到 `example:east`。只有模板已装入世界时才会出现。
2. 选择源节点、连接操作和目标节点。选中连线后设置事件、优先级或延迟，再应用属性。菱形标记初始状态。
3. 中键平移，使用加减按钮缩放。按住 Shift 调整选择。`Ctrl+Z` 和 `Ctrl+Y` 撤销与重做，`Ctrl+S` 提交。版本冲突时先复制整图 JSON，再重新打开。
4. 执行 `/npc machine example:east bind <npc>`，将占位符替换为选中单个已加载 NPC 的实体选择器。用 `/npc machine example:east show` 核对。

## 离线工作流

[下载离线编辑器](/resources/npco/npco-studio.zip)，解压后打开 `index.html`，保留同目录脚本。用 `.studio.json` 保存布局，用普通 JSON 导出数据包内容。放到 `data/example/npco/state_machine/east.json` 后重开世界。离线编辑器不能绑定当前实体或提交世界版本。
