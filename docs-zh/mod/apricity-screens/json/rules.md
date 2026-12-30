---
title: 规则与界面目标
description: 确定多份主题之间的生效顺序。
slug: /mod/apricity-screens/rules
sidebar_position: 1
---

规则放在 `assets/<namespace>/apricity_screens/rules/*.json`。每个界面选取一条主规则，替换页面还可以加载[共享天空盒](../tutorial/panorama.md)。先比较 `priority`，数值大者优先；再比较资源包优先级，最后按规则 ID 升序选择。不符合条件的规则会跳过。选中后若布局失败，则恢复原界面。

|字段|类型与默认值|作用|
|---|---|---|
|`target`|字符串，必填|别名或精确的 Java 完整类名|
|`mode`|字符串，必填|绘制阶段|
|`page`|资源 ID，必填|`example:ui/home` 对应 `assets/example/apricity_screens/pages/ui/home.html`|
|`priority`|整数，`0`|数值越大越优先|
|`enabled`|布尔值，`true`|设为 `false` 跳过该规则|
|`full_override`|布尔值，`false`|仅 `replace` 可以设为 `true`|
|`adapter`|字符串，`auto`|[适配器选择](../java/adapters.md)|
|`shared_panorama`|布尔值，`false`|在替换页面下绘制匹配的天空盒|
|`language_variants`|映射，`{}`|将游戏语言代码映射为页面变体|
|`palette`|可选资源 ID|[客户端配色提供器](../tutorial/panorama.md#styles)|

## 绘制模式

- `panorama` 替换原版六面天空盒及渐变层。仅此模式支持 `target: "*"`。
- `background`：在原背景之后、控件之前绘制。
- `decorate`：保留原界面并绘制前景装饰。
- `overlay`：在普通界面绘制后叠加内容，不接管游戏启动或资源重载画面。
- `replace`：`full_override` 为 `false` 时，主菜单保留原生控件，其他界面按 `decorate` 处理。为 `true` 时由适配器接管。

## 内置目标

以下名称均需加 `minecraft:` 前缀。例如 `minecraft:storage` 同时匹配箱子与木桶。

- `title`, `pause`, `level_loading`
- `inventory`, `chest`, `barrel`, `storage`, `shulker_box`
- `furnace`, `blast_furnace`, `smoker`, `anvil`, `brewing_stand`, `enchanting_table`
- `container`：所有 `AbstractContainerScreen` 实例。不要把同一个固定网格套到所有菜单上。

箱子与木桶共用界面类。重命名后的木桶可能没有 `container.barrel` 翻译键，因而匹配 `chest`。确认、断开连接和警告界面只接受天空盒规则。
