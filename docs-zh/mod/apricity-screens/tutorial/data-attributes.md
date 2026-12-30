---
title: 特殊 data 属性速查
description: 按节点查找原版按钮、页面事件、绑定、滚动、弹窗和容器属性。
slug: /mod/apricity-screens/data-attributes
sidebar_position: 6
---

适用于 Minecraft 26.1.2 的 Apricity Screens 1.0-beta.4。原版已有按钮用 `data-action` 定位，资源包自己创建的按钮用 `data-click`。不要把两者放在同一个节点。普通网页链接直接用 `<a href>`。

把以下内容放入[独立页面](../json/screens.md)的 HTML。输入文字后，按钮才会启用。用鼠标或键盘打开弹窗，按 Esc 关闭。

~~~html
<html><body>
  <input id="query" data-input="set(query,$input)" data-bind-value="var:query">
  <button id="review" data-enabled="var:query" data-click="popup(preview)">预览</button>
  <div id="preview" data-popup="modal" data-display="flex" style="display:none">
    <span data-bind="var:query"></span>
    <button data-click="dismiss()">关闭</button>
  </div>
</body></html>
~~~

条件的短写将空字符串、`0` 和 `false` 视为假。只有点击、右击、双击和键盘激活提供手势权限，延迟后失效。更多参数见[动作与数据](./interaction.md)、[容器布局](./containers.md)及[模板和列表](./composition.md)。

## 事件与生命周期

| 属性 | 写在哪里、何时生效 |
| --- | --- |
| `data-action` | 原版控件占位。用翻译键、从 0 开始的 #序号、edit 或 image。`menu.example@2` 匹配第二个同名控件，序号优先。不会创建按钮。 |
| `data-native-state` | 完整替换标题按钮上预设 normal。框架写回 normal、selected 或 disabled，供 CSS 选择。省略时由框架着色。 |
| `data-click` · `data-right` · `data-double` | 分别为左键按下、右键按下、双击的第二次按下。双击前已执行第一次单击。 |
| `data-press` · `data-release` | 任意鼠标键按下和松开。松开发给仍可操作的原按下节点。两者都不授予外链权限。 |
| `data-enter` · `data-leave` | 指针进入或离开监听节点。跨同一监听节点的子元素不重复触发。 |
| `data-activate` | 键盘 Enter、数字区 Enter 或空格激活。缺省回退到 `data-click`，编辑中的表单保留按键。 |
| `data-focus` · `data-blur` | AUI 节点获得或失去焦点。用 `tabindex` 控制顺序，-1 排除常规 Tab 遍历。 |
| `data-input` · `data-change` | 输入事件用 `set(query,$input)`。复选框变化用 `set(flag,$checked)`。有 `data-observe` 时 change 改为监听绑定值。 |
| `data-observe` | 绑定键。首次采样建立基准，之后值变化触发同节点的 `data-change`，每页最多 64 个。 |
| `data-open` · `data-loaded` | body 上的动作。open 每次逻辑访问一次，loaded 每次挂载且加载遮罩消失后一次。定义的 `on_open` 优先。 |
| `data-suspend` · `data-resume` · `data-close` | body 暂时卸载、返回和最终退出。挂起与退出只做即时状态清理。`on_close` 覆盖 close，延迟动作不跨文档。 |
| `data-tab` · `data-resize` | body 上的 tab 动作切换通知和 GUI 尺寸变化通知。前者不表示按下 Tab 键。 |
| `data-tick` · `data-interval-ms` | body 定时动作与毫秒间隔。默认 1000，范围 50–10000。只在页面更新时检查，不保证精确定时。 |

## 绑定与条件

| 属性 | 写在哪里、何时生效 |
| --- | --- |
| `data-bind` · `data-default` | 绑定键或 JSON 表达式，空文本时使用默认值。写入节点文本，避免放在带子控件的父节点上。 |
| `data-bind-src` | 只给 texture 绑定本地纹理 ID。不是网页图片地址。 |
| `data-bind-value` | input、textarea 或 select 的值键。聚焦编辑时暂停覆盖，排除密码，最多 2048 字符。 |
| `data-bind-checked` | input 的布尔绑定。写回变量还需要配置事件。 |
| `data-bind-progress` | 填充子节点的宽度绑定。数值除以 max 后限制到 0–100%，max 默认 100，须大于零。 |
| `data-if` · `data-enabled` | 条件表达式。前者控制显示，后者限制交互，不能解除原版禁用状态。在弹窗上 if 限制打开。 |
| `data-class-if` · `data-class` | 满足条件时添加指定类，不满足时移除。类名默认 active。 |
| `data-watch` | body 上逗号分隔的提供者 ID，最多 16 个。收到失效通知后请求重编页面。 |
| `data-watch-list` | body 上逗号分隔的局部列表名，如 team。列表内容改变后重编模板。与 Java 提供者 ID 分开。 |
| `data-layout` · `data-layout-enabled` | 命名节点组。任一成员指定 `false` 则整组初始隐藏。用 `toggle_layout(notes)` 切换 notes。不要在组节点上同时声明弹窗或 `data-if`。 |
| `data-popup` · `data-display` | 带 id 的节点。panel 是非模态，其余值为模态。初始隐藏，最多八层。display 指定重新显示的 CSS 布局，如 flex。 |
| `data-draggable` | 存在即允许拖动，值 `false` 也算存在。移动会改写行内 transform。 |
| `data-tooltip` | 翻译键，缺省使用 title。依赖原有页面提示通道，模态状态下该通道不绘制。 |

## 滚动和过渡

| 属性 | 写在哪里、何时生效 |
| --- | --- |
| `data-scroll` · `data-axis` | 滚动区域唯一名称和方向。x 为水平，默认垂直。CSS 仍需限定尺寸并设置 overflow。 |
| `data-auto-scroll` · `data-pause-hover` · `data-loop` | 每秒文档单位，负数反向。悬停暂停和循环分别填 `true`。手动操作暂停三秒。减少动态效果时停用自动滚动。 |
| `data-threshold` · `data-at-scroll` | 进度由低向高越过阈值时执行动作，范围 0–1，默认 1。首次样本不触发。 |
| `data-edge-fade` · `data-edge-size` | 垂直区域边缘纯色淡化。颜色 `#RRGGBB`，默认高度 12 GUI 单位，最多可见高度的三分之一。 |
| `data-screen-ready` · `data-loading-background` | 在 body 写 `false` 等待加载遮罩结束。可提供本地背景纹理 ID 等待图片就绪，最长约三秒。就绪时写回 `true`。 |
| `data-closing` | 框架在延迟退出开始时写到 body 的 `true` 标记。配合定义中的 `exit_ms` 和 CSS 选择器使用。 |
| `data-animation-group` | CSS 动画组名，用 `pause_animation(intro)` 等动作控制。reset_animation 仅移除播放状态覆盖。 |
| `data-stagger` · `data-parallax` | 父节点的子动画间隔为 0–5000 毫秒，累计最多 30000。视差位移幅度限制为 −256 至 256。 |
| `data-splashes` | 用竖线分隔标语，挂载时随机选取一段替换节点文本。 |

## 原版容器

| 属性 | 写在哪里、何时生效 |
| --- | --- |
| `data-container` | 面板几何标记，使用首个匹配节点。槽位仍由原版菜单管理。 |
| `data-slot-origin` · `data-labels` | body 上用 panel 将槽位坐标解释为相对面板，默认按 GUI 定位。labels 设为 html 时由页面提供文字。 |
| `data-panel` · `data-slot` · `data-border` | body 的面板色、槽位填充色、槽位边框色。slot 和 slot-grid 可覆盖后两项。颜色为 `#RRGGBB` 或 `#AARRGGBB`。 |
| `data-track` · `data-fuel` · `data-progress` | body 上的默认轨道色、燃料色和进度色。自定义仪表可单独设置轨道色。 |
| `data-meter` · `data-fill` · `data-direction` | 适配器仪表的唯一键，如 `furnace:progress`、`furnace:fuel`、`brewing:progress` 或 `brewing:fuel`。填充色和方向可选，up 从下向上，默认向右。 |

## 已有资源与预览

| 属性 | 写在哪里、何时生效 |
| --- | --- |
| `data-avatar` · `data-mod-icon` | 头像容器用 player，最多 32 个，无世界时可回退默认皮肤。texture 的模组图标值填模组 ID。 |
| `data-slides` · `data-interval` · `data-random` · `data-fade` | img 或 texture 上用逗号分隔最多 64 个本地路径或纹理 ID。间隔默认 5000 毫秒，正值至少 250，非正值关闭切换。random 设 `true` 随机，淡变毫秒数最多为间隔一半。 |
| `data-fallback` | img 使用本地图片路径，texture 使用本地资源 ID，模型预览使用占位文字。 |
| `data-item` · `data-count` · `data-glint` | 物品 ID、数量 1–99 和 `true` 强制光效。无世界时只查平面 PNG。仅展示。 |
| `data-components` | 物品预览 JSON 对象，最多 4096 字符。仅支持 minecraft 命名空间的 damage、dyed_color、enchantment_glint_override、custom_model_data、enchantments。 |
| `data-entity` · `data-scale` | 原版生物 ID 或 `minecraft:player`。预览比例 0.01–8，默认 1。没有世界时使用占位。 |
| `data-yaw` · `data-pitch` · `data-spin` · `data-follow` | 左右角、俯仰角、每秒旋转角度。俯仰限制 ±90°。follow 为 `true` 时优先跟随鼠标。 |

## 保留属性

| 属性 | 写在哪里、何时生效 |
| --- | --- |
| `data-as-link` · `data-as-origin` | 编译器内部属性。分别保存转换后的 `href` 目标和开发模式的来源提示。作者应写 `href` 并用类名设置样式。 |
