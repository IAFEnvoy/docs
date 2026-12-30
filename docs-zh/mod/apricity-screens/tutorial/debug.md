---
title: 调试与恢复
description: 查看槽位编号、排查规则未生效的原因或关闭异常主题。
slug: /mod/apricity-screens/debug
sidebar_position: 7
---

## 检查当前界面

打开界面后按 `F8`。顶部显示类名，以及当前选中的适配器与规则（如有）。黄色数字是菜单槽位编号，蓝色数字是控件编号。悬停在槽位上可对比面板坐标与 GUI 坐标；悬停在控件上可查看绑定键与尺寸。再按一次 `F8` 关闭。

![F8 显示箱子界面中的槽位编号](../inspector.webp)

## 为什么没有生效？

1. 若显示 `native`，先检查目标类名、页面路径和[规则优先级](../json/rules.md)，收起配方书，并确认 ZIP 根目录有 `pack.mcmeta`。
2. 在 `logs/latest.log` 搜索 `Skipping theme` 或 `retaining native screen`。检查重复编号、槽位重叠、元素尺寸为零或按钮超出视口等问题。分别检查窗口与全屏布局。
3. 修正资源包后按 `F3+T`。运行时失败的主题会被跳过，直到资源重载。

## 恢复原版界面

编辑 `config/apricity_screens-client.toml` 前请先关闭游戏。两个选项默认均为 `true`。

- `allowFullOverride = false` 跳过完整替换，较低优先级的装饰规则仍可生效。
- `enabled = false` 关闭全部主题及调试工具。

如果主菜单按钮无法操作，在启动器的 JVM 参数中加入 `-Dapricity_screens.disabled=true`，启动游戏后停用有问题的资源包。再次测试前移除该参数。

在独立界面中按 `Shift+Esc` 可退出导航链。按 `F8` 查看页面 ID、资源包、导航路径、加载时间、元素数量、命中元素及上级、焦点和最近的动作、条件或绑定。需要额外诊断信息时可在客户端配置中设置 `developerMode = true`。
