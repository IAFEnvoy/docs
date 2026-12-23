---
title: 因果图查看器
description: 在浏览器本地查看天衍导出的事件图，并追溯事件的前因与后果。
sidebar_position: 9
hide_table_of_contents: true
---

import CausalityViewerWidget from '@site/src/components/CausalityViewerWidget';

将 [`/causality export` 导出的 `events-*.json`](./administration.md) 拖入下方工具，或用「打开 JSON 文件」选择。文件只在浏览器本地读取，不会上传。

<CausalityViewerWidget />

使用 `#事件号` 查找事件、使用 `@对象号` 查找参与对象。点模式按逻辑刻等比例展开，卡片模式优先保证可读性。图过密时可调低每页节点上限。

界面语言默认跟随文档站，可在工具内手动切换。图中原始史料不会自动翻译；如果导出包含名称和历法的语言版本，可另用「历史名称语言」选择。

**离线使用：** 双击导出目录中的 `viewer.html`，或从模组 JAR 根目录提取 `causality-viewer.html` 后打开。两者均为自包含的中英文 HTML，无需联网。
