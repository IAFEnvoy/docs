---
title: 共享天空盒与页面过渡
slug: /mod/apricity-screens/panorama
sidebar_position: 2
---

import useBaseUrl from '@docusaurus/useBaseUrl';

<a href={useBaseUrl('/resources/apricity-screens/panorama-26.1.2.zip')} download data-no-link-preview>下载示例资源包</a>

启用资源包，从主菜单打开选项。两页共用同一片双色天际线。若只想换天空盒，解压后仅保留 `pack.mcmeta` 和以下两个文件。

```json title="assets/example/apricity_screens/rules/panorama.json"
{
  "target": "*",
  "mode": "panorama",
  "page": "example:sky",
  "priority": -100
}
```

```html title="assets/example/apricity_screens/pages/sky.html"
<!DOCTYPE html>
<html><head><meta name="aui-viewport" content="mode=gui">
<style>
body { margin:0; width:100vw; height:100vh; background-color:#126060; }
.horizon { position:absolute; top:65vh; width:100vw; height:35vh; background-color:#072442; }
</style></head><body><div class="horizon"></div></body></html>
```

当界面调用 `Screen.extractPanorama` 时，不透明页面替换六面天空盒和渐变层，保留原版模糊、标志与控件。背景忽略控件绑定。可改用 `minecraft:title` 或完整类名限制范围。

## 分开制作前景

去掉[主菜单页面](./theme.md)中 body 的背景色。前景默认优先级为 0，高于天空盒的 −100。

```json title="assets/example/apricity_screens/rules/title.json"
{
  "target": "minecraft:title",
  "mode": "replace",
  "full_override": true,
  "shared_panorama": true,
  "page": "example:title"
}
```

```json title="assets/example/apricity_screens/rules/options.json"
{
  "target": "net.minecraft.client.gui.screens.options.OptionsScreen",
  "mode": "replace",
  "adapter": "generic",
  "full_override": true,
  "shared_panorama": true,
  "page": "example:settings"
}
```

```html title="assets/example/apricity_screens/pages/settings.html"
<!DOCTYPE html>
<html><head><meta name="aui-viewport" content="mode=gui">
<style>body {margin:0;width:100vw;height:100vh;}
.done {position:absolute;left:30vw;top:88vh;width:40vw;height:20px;}</style>
</head><body><div class="done" data-action="gui.done"></div></body></html>
```

通用适配器在这里仅移动“完成”按钮。`replace` 生效后，`shared_panorama` 在下层绘制优先级最高的匹配天空盒，层间无模糊。匹配失败时恢复原界面。直接切换共用同一条天空盒规则的页面时，背景动画可以延续。调整窗口、重载资源或离开这组页面可能使动画重置。

## 加载结束后淡入按钮

在 `config/apricity_screens-client.toml` 设置 `fadeStartupOverlay = true`，让 ApricityUI 启动画面淡出。默认关闭，与 `overlay` 规则独立。在主菜单页面加入以下样式和属性。

```html
<style>
.item { opacity:0; transition:opacity 400ms; }
body[data-screen-ready="true"] .item { opacity:1; }
.item[data-native-state="selected"] { color:#a7f3d0; }
.item[data-native-state="disabled"] { color:#849291; }
</style>
<body data-screen-ready="false">
  <div class="item" data-action="menu.options" data-native-state="normal"> </div>
  <!-- Keep the other title actions here. -->
</body>
```

遮罩关闭后，body 的就绪值变为 `true`。可给 body 添加 `data-loading-background="example:textures/gui/cover.png"` 并提供贴图。它会铺满窗口，等待前后景图片连续两帧就绪。三秒上限仅用于图片等待。主菜单按钮添加 `data-native-state` 后可自行控制颜色，状态包括 `normal`、`selected`（悬停或聚焦）和 `disabled`。

## 语言与配色 {#styles}

将以下字段加入规则。`{{language}}` 优先取当前语言映射值，其次取 `default`，最后使用游戏语言代码。变体名须符合 `[a-z0-9_-]+`。

```json
{
  "language_variants": {"zh_cn": "han", "default": "latin"},
  "palette": "example:dusk"
}
```

在客户端模组中注册配色。

```java
ScreenStyles.register(Identifier.parse("example:dusk"),
    () -> new ScreenStyles.Palette("dusk", Identifier.parse("example:styles/dusk.css")));
```

在内联样式的默认配色之后写入 `/* @palette */`。模组按优先级读取首个可用的本地 `assets/example/styles/dusk.css`，从前 64 KiB 提取 `--accent: #89DCCB;` 这类颜色变量并写入 `body`。`{{variant}}` 替换为 `dusk`，缺少提供器时取 `default`。
