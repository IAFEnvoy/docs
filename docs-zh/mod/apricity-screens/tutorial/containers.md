---
title: 容器布局
description: 移动熔炉槽位、设置网格样式并显示实时进度。
slug: /mod/apricity-screens/containers
sidebar_position: 3
---

打开[示例资源包](../index.md)中的 `assets/example/apricity_screens/pages/furnace.html`。对应规则使用 `minecraft:furnace`、`replace` 和 `full_override: true`。将输出槽的 `left:132px` 改成 `left:144px`，按 `F3+T` 重载后取出成品。位置变了，菜单中的槽位编号仍是 `2`。

![带燃料条和烧炼百分比的熔炉](../furnace.webp)

## 面板与槽位

带 `data-container` 的元素决定面板位置、大小和 CSS 背景。省略时保留原面板尺寸，用 `data-panel` 指定底色。`data-labels="html"` 接管基础标签，铁砧仍保留费用提示。

```html title="assets/example/apricity_screens/pages/furnace.html"
<!DOCTYPE html>
<html><head><meta name="aui-viewport" content="mode=gui">
<style>
body {margin:0; width:100vw; height:100vh; color:#effdf9; font-size:9px;}
.panel {position:absolute;left:25vw;top:10vh;width:188px;height:181px;background-color:#382f32;}
.label {position:absolute;left:8px;top:4px;width:168px;height:10px;color:#a3e2d3;}
slot, slot-grid {display:block;position:absolute;width:16px;height:16px;}
</style></head>
<body data-slot-origin="panel" data-labels="html" data-slot="#394f59" data-border="#66828e">
<div class="panel" data-container="true">
<div class="label" data-bind="screen:title">Title</div>
<div class="label" style="top:72px" data-bind="container:inventory">Inventory</div>
<div data-meter="furnace:progress" data-track="#705449" data-fill="#ffbe69" style="position:absolute;left:74px;top:38px;width:48px;height:7px"></div>
<div data-meter="furnace:fuel" data-direction="up" data-fill="#f2764f" style="position:absolute;left:63px;top:22px;width:5px;height:40px"></div>
<div data-bind="furnace:progress" style="position:absolute;left:81px;top:49px;width:37px;height:12px">0%</div>
</div>
<slot index="0" style="left:44px;top:17px"></slot>
<slot index="1" style="left:44px;top:53px"></slot>
<slot index="2" style="left:132px;top:35px"></slot>
<slot-grid start="30" count="9" data-slot="#265462" data-border="#73cbb9" columns="9" style="left:8px;top:84px"></slot-grid>
<slot-grid start="3" count="27" columns="9" style="left:8px;top:106px"></slot-grid>
</body></html>
```

设置 `data-slot-origin="panel"` 后，槽位坐标相对面板左上角计算。请把标记放在**面板元素外部**，避免叠加两次偏移。省略该属性时以界面视口为原点。`mode=gui` 使用游戏 GUI 单位，而非显示器物理像素。

|菜单|特殊槽位|主物品栏|快捷栏|
|---|---|---|---|
|生存背包|结果 `0`、合成 `1–4`、盔甲 `5–8`、副手 `45`|`9–35`|`36–44`|
|熔炉、高炉、烟熏炉|输入 `0`、燃料 `1`、输出 `2`|`3–29`|`30–38`|

- `slot` 使用菜单编号 `index`。`slot-grid` 从 `start` 开始，先向右再向下排列 `count` 个槽位。`columns` 默认为 `9`，`pitch-x` 与 `pitch-y` 默认为 `18`，范围为 `18–4096`。
- 每个 16 × 16 的槽位必须位于面板内。任意两个槽位的起点至少在一个方向上相距 18 个单位。未映射的槽位保留原偏移，不要重复映射。
- 在 `body` 上设置 `data-slot` 和 `data-border`，再按单槽或网格覆盖。颜色使用 `#RRGGBB` 或 `#AARRGGBB`。

## 文字与进度条

`data-bind` 每秒最多刷新二十次文字。可以绑定 `screen:title`（标题）、`container:inventory`（物品栏译名）、`container:slots`（槽位总数）、`container:rows`（箱子等储物界面的行数）、`furnace:progress`（烧炼百分比）、`brewing:ticks`（剩余酿造刻）、`brewing:fuel`（燃料余量）或 `anvil:cost`（铁砧费用）。

`data-meter` 支持 `furnace:progress`、`furnace:fuel`、`brewing:progress`、`brewing:fuel`。在元素上用 `data-track` 与 `data-fill` 设置底色和填充色。默认向右填充，`data-direction="up"` 改为向上填充。

附魔台需从面板内 `(60, 14)` 起为三个选项预留 108 × 57 的区域。铁砧使用 `data-action="edit"` 定位重命名输入框。

按属性名查阅[特殊 data 属性速查](./data-attributes.md)。
