---
title: 适配其他模组
description: 选择通用适配器，或在客户端注册自定义进度条。
slug: /mod/apricity-screens/adapters
sidebar_position: 2
---

## 资源包作者

打开机器界面，按 [F8](../tutorial/debug.md) 查看完整类名，用它替换下例中的 `target`。参考[容器示例](../tutorial/containers.md)编写 `assets/example/apricity_screens/pages/machine.html`，槽位编号以实际机器为准。

```json title="assets/example/apricity_screens/rules/machine.json"
{
  "target": "com.example.machine.client.MachineScreen",
  "mode": "replace",
  "full_override": true,
  "adapter": "apricity_screens:container",
  "page": "example:machine"
}
```

- `auto` 优先选择为精确类注册的适配器。明确填写类名或对应别名时也可回退到通用适配。宽泛的 `minecraft:container` 规则不会自动接管未知类。
- `generic` 按类型选择。`apricity_screens:screen` 用于非容器界面，保留原生控件。`apricity_screens:container` 要求界面继承 `AbstractContainerScreen`，保留容器内容和自定义前景绘制。
- 适配器 ID 不存在或类型不符时跳过该规则。如果模组用固定坐标判断点击，建议改用 `decorate`。菜单运行时替换槽位或重新排序会触发原生布局回退。

## 客户端开发接口

在客户端线程上、界面打开前注册。以下示例假定你的 `MachineScreen` 是容器，菜单提供返回 0 到 1 之间浮点数的 `energyFraction()`。界面别名与适配器 ID 用途不同。

```java
import com.iafenvoy.apricityscreens.api.ScreenAdapters;
import com.iafenvoy.apricityscreens.api.ScreenBindings;
import net.minecraft.resources.Identifier;

// Inside the client registration method:
ScreenBindings.target(Identifier.parse("example:machine"), MachineScreen.class);
ScreenAdapters.register(Identifier.parse("example:energy"), MachineScreen.class,
    (screen, graphics, mouseX, mouseY, tick, meters) ->
        meters.bar("example:energy", screen.getMenu().energyFraction(),
            screen.getLeftPos() + 12, screen.getTopPos() + 10, 6, 48, true));
```

将 `target` 改为 `example:machine`，`adapter` 改为 `example:energy`。同一类首次注册的适配器用于自动匹配，其他适配器需指定 ID。绘制回调在 HTML 之后、原生内容之前运行。不要保存界面或当前帧对象。

只有容器支持进度条。最后五个参数给出默认 GUI 坐标、大小和是否向上填充。在 HTML 中可用带尺寸的元素覆盖：

```html
<div data-meter="example:energy" data-fill="#64ccff" data-direction="up"
     style="position:absolute;left:20px;top:30px;width:8px;height:60px"></div>
```

需要扩展 `data-bind` 时，使用 `ScreenBindings.text(id, provider)`。提供器接收 `Screen` 并返回字符串，读取特定菜单前应先检查类型。

## 自绘非容器界面

模组需要自行绘制控件时，可调用 `ScreenAdapters.registerFull(id, screenClass, accepts, renderer)`。在 `replace` 规则里显式填写该 `adapter` ID，并启用 `full_override: true`。自动匹配不会选中这种渲染器。若判定函数拒绝当前界面，路由会跳过该规则。控件由渲染器负责绘制。
