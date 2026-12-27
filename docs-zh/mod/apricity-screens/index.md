---
title: Apricity Screens
description: 使用示例资源包改变背包与熔炉布局。
sidebar_position: 1
---

import useBaseUrl from '@docusaurus/useBaseUrl';

Apricity Screens 允许客户端资源包调整按钮、面板和物品槽位。**模组本身不附带主题。** 没有匹配规则的界面保持原样。

## 适用版本

本文对应 Minecraft **26.1.2** 上的 Apricity Screens **1.0-beta.2**。客户端需要 NeoForge **26.1.2.130** 或更高的兼容版本，以及 ApricityUI **1.3.3-fix.1** 或更高版本。主题不会修改服务端的物品栏数据。

## 试用示例

<a href={useBaseUrl('/resources/apricity-screens/workbench-26.1.2.zip')} download data-no-link-preview>下载背包与熔炉示例资源包</a>

1. 将 ZIP 放在实例的 `resourcepacks` 目录，在**选项 → 资源包**中启用。
2. 打开生存背包并收起配方书。带亮色边框的快捷栏应在**三排储物槽上方**。试着移动一件物品。
3. 在熔炉中放入燃料和粗铁，观察竖向燃料条与烧炼百分比。展开配方书时暂时恢复原版布局，收起后重新应用主题。

![快捷栏移到储物槽上方的生存背包](./inventory.webp)

示例只修改这两个界面。主菜单与创造模式物品栏保持原样。

## 接下来做什么

- [让多个菜单共用天空盒背景](./panorama.md)
- [制作主菜单主题](./theme.md)，或查阅[规则与界面目标](./rules.md)。
- [调整槽位与进度条](./containers.md)，或[适配其他模组](./adapters.md)。
- [检查当前界面或恢复原版布局](./debug.md)。
