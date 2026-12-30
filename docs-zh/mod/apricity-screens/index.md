---
title: Apricity Screens
description: 使用示例资源包改变背包与熔炉布局。
sidebar_position: 1
---

import useBaseUrl from '@docusaurus/useBaseUrl';

Apricity Screens 允许客户端资源包调整按钮、面板和物品槽位。**模组本身不附带主题。** 没有匹配规则的界面保持原样。

## 适用版本

本文对应 Minecraft **26.1.2** 上的 Apricity Screens **1.0-beta.4**。客户端需要 NeoForge **26.1.2.130** 或更高的兼容版本，以及 ApricityUI **1.3.3-fix.1** 或更高版本。主题不会修改服务端的物品栏数据。

## 试用容器示例

<a href={useBaseUrl('/resources/apricity-screens/workbench-26.1.2.zip')} download data-no-link-preview>下载背包与熔炉示例资源包</a>

1. 将 ZIP 放在实例的 `resourcepacks` 目录，在**选项 → 资源包**中启用。
2. 打开生存背包并收起配方书。带亮色边框的快捷栏应在**三排储物槽上方**。试着移动一件物品。
3. 在熔炉中放入燃料和粗铁，观察竖向燃料条与烧炼百分比。展开配方书时暂时恢复原版布局，收起后重新应用主题。

![快捷栏移到储物槽上方的生存背包](./inventory.webp)

示例只修改这两个界面。主菜单与创造模式物品栏保持原样。

## 接下来做什么

### 教程

从[制作第一个主题](./tutorial/theme.md)开始，学习[共享天空盒](./tutorial/panorama.md)和[调整槽位](./tutorial/containers.md)。制作内容页时，先[组合组件和列表](./tutorial/composition.md)，再[添加交互](./tutorial/interaction.md)。遇到问题时可查阅[特殊 data 属性](./tutorial/data-attributes.md)和 [F8 调试指南](./tutorial/debug.md)。

### JSON 数据格式

要修改已有界面，请查阅[规则与界面目标](./json/rules.md)。要从快捷键打开新页面，请查看[独立界面定义与 Fieldnotes 示例](./json/screens.md)。要让作者只改名单就能更新页面，请参考[列表数据](./json/lists.md)。

### Java API

为页面[注册数据源和扩展](./java/extensions.md)，或为[第三方界面编写适配器](./java/adapters.md)。
