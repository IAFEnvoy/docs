---
title: 制作第一个主题
description: 将原版主菜单按钮绑定到 HTML 页面。
slug: /mod/apricity-screens/theme
sidebar_position: 1
---

把[示例资源包](../index.md)解压到 `resourcepacks` 下的新文件夹，确保 `pack.mcmeta` 位于该文件夹根目录。停用 ZIP 版本，在文件夹内新增以下两个 UTF-8 文件。

## 匹配主菜单

```json title="assets/example/apricity_screens/rules/title.json"
{
  "target": "minecraft:title",
  "mode": "replace",
  "page": "example:title",
  "full_override": true
}
```

`example:title` 指向下方的 HTML 文件。规则和页面必须来自同一个资源包。

## 放置按钮

```html title="assets/example/apricity_screens/pages/title.html"
<!DOCTYPE html>
<html><head><meta name="aui-viewport" content="mode=gui">
<style>
body {margin:0; width:100vw; height:100vh; color:#effdf9; background-color:#112830;}
.name {position:absolute;left:6vw;top:26vh;width:46vw;font-size:15px;}
.sub {position:absolute;left:6vw;top:52vh;width:46vw;font-size:8px;color:#81d7bf;}
.item {position:absolute;left:56vw;width:38vw;height:9vh;display:flex;justify-content:center;align-items:center;background-color:#214349;font-size:10px;text-align:center;}
</style></head>
<body>
<div class="name">Apricity Screens</div><div class="sub">HTML / NATIVE ACTIONS</div>
<div class="item" style="top:12vh" data-action="menu.singleplayer"> </div>
<div class="item" style="top:23vh" data-action="menu.multiplayer"> </div>
<div class="item" style="top:34vh" data-action="fml.menu.mods"> </div>
<div class="item" style="top:45vh" data-action="menu.options"> </div>
<div class="item" style="top:56vh" data-action="menu.quit"> </div>
</body></html>
```

启用文件夹版资源包并回到主菜单，点击“选项”再返回。要把按钮列向左移，将 `left:56vw` 改为 `left:50vw`，再按 `F3+T` 重载。

`data-action` 定位已有控件。主菜单适配器读取本地化文字，点击时仍执行原操作。**完整接管主菜单时，未映射的按钮会隐藏。** 请保留玩家需要的入口。原界面没有某个按钮时，写一个键也不会创建它。

优先使用翻译键。`#0` 表示第一个控件，`image` 匹配图片按钮，`edit` 匹配输入框。编号优先于其他键。如果多个控件使用同一个键，请用 [F8](./debug.md) 查看编号。不要在 HTML 中重复声明相同的动作键。

使用内联 CSS 或[本地样式表](./composition.md)。加载器拒绝脚本、外链样式表、内嵌框架、`@import` 和 `aui-mouse-events`。每份规则或页面上限为 512 KiB。加载器跳过服务器资源包，请只使用可信的本地资源包。

[让多个菜单共用天空盒背景](./panorama.md)。删去 `title.html` 中 `body` 的纯色背景，即可露出下层景色。

按属性名查阅[特殊 data 属性速查](./data-attributes.md)。
