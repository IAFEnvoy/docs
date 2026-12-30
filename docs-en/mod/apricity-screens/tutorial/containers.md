---
title: Container layouts
description: Move a furnace slot, style a grid and display live progress.
slug: /mod/apricity-screens/containers
sidebar_position: 3
---

Open `assets/example/apricity_screens/pages/furnace.html` in the [sample pack](../index.md). Its rule uses `minecraft:furnace`, `replace` and `full_override: true`. Move the output from `left:132px` to `left:144px`, reload with `F3+T` and take out a finished item. The menu still uses slot `2`.

![Furnace with the fuel gauge and smelting percentage](../furnace.webp)

## Panel and slots

The `data-container` element defines the panel rectangle and CSS background. Without it, the screen retains its dimensions and uses `data-panel` for the fill. `data-labels="html"` replaces basic labels. Anvils keep the cost line.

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

With `data-slot-origin="panel"`, slot positions are offsets from the panel. Keep markers **outside the panel element** to avoid adding its offset twice. Otherwise coordinates start at the GUI viewport. Use `mode=gui` for Minecraft GUI units, not physical pixels.

|Menu|Special slots|Storage|Hotbar|
|---|---|---|---|
|Survival|Result `0`, crafting `1–4`, armor `5–8`, offhand `45`|`9–35`|`36–44`|
|Furnace family|Input `0`, fuel `1`, output `2`|`3–29`|`30–38`|

- `slot` takes a menu `index`. `slot-grid` starts at `start` and fills `count` slots left to right, then down. Default `columns`: `9`. `pitch-x` and `pitch-y` default to `18` and accept `18–4096`.
- Keep each 16 × 16 slot inside the panel. Leave 18 units between origins on at least one axis. Unmapped slots retain their original offsets. Do not map a slot twice.
- Set `data-slot` and `data-border` on `body`, then override them per slot or grid. Use `#RRGGBB` or `#AARRGGBB`.

## Text and meters

`data-bind` refreshes text at most twenty times per second. Bind `screen:title`, `container:inventory`, `container:slots`, `container:rows` (row-based storage), `furnace:progress` (percentage), `brewing:ticks`, `brewing:fuel` or `anvil:cost`.

`data-meter` accepts `furnace:progress`, `furnace:fuel`, `brewing:progress` and `brewing:fuel`. Set `data-track` and `data-fill` on the element. Bars fill rightward unless `data-direction="up"` is present.

On an enchanting table, reserve 108 × 57 units starting at panel offset `(60, 14)` for the three choices. On an anvil, use `data-action="edit"` to position the rename field.

Find individual fields in the [data attribute reference](./data-attributes.md).
