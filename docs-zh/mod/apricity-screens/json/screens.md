---
title: 独立界面
description: 从按钮或功能键打开 HTML 页面，并为旧主题添加入口。
slug: /mod/apricity-screens/screens
sidebar_position: 2
---

import useBaseUrl from '@docusaurus/useBaseUrl';

适用于 Minecraft 26.1.2 的 Apricity Screens 1.0-beta.4。客户端资源包可以直接打开独立界面，无需新增 Java 类。ZIP 根目录应包含 `pack.mcmeta` 与 `assets`。

## 试用 Fieldnotes

<a href={useBaseUrl('/resources/apricity-screens/Fieldnotes-1.0-beta.4.zip')} download data-no-link-preview>下载 Fieldnotes 示例资源包</a>

将资源包置于其他主菜单主题上方。点击**手记**或按 `F6`。依次进入**新手指南 → 关于 → 贡献者**，将鼠标移到头像上暂停滚动，点击**纯色**切换独立背景。按 Esc 原路返回。进入世界后打开**展品**可请求渲染模型。在播放器内点击播放才会启动音乐。示例使用原创插画、虚构人名和保留的示例地址。

## 添加页面

解压 ZIP 到单独的资源包目录，停用 ZIP 副本。在 `assets/example/apricity_screens/` 下创建这两个文件。

```json title="screens/notice.json"
{
  "title": "screen.example.notice",
  "page": "example:notice",
  "background": "vanilla",
  "hotkey": 296,
  "parameters": {"edition": "春季"}
}
```

```html title="pages/notice.html"
<!DOCTYPE html>
<html><head><meta name="aui-viewport" content="mode=gui">
<style>
body { margin:0; width:100vw; height:100vh; background-color:#14282e; color:#fff; }
.line { position:absolute; left:25vw; width:50vw; height:22px; text-align:center; }
.return { cursor:pointer; user-select:none; background-color:#315857; }
</style></head><body>
<div class="line" style="top:30vh">{{edition}}考察</div>
<div class="line return" style="top:55vh" data-click="back()">返回</div>
</body></html>
```

在命名空间的语言文件中补充标题。

```json title="assets/example/lang/zh_cn.json"
{"screen.example.notice":"考察记录"}
```

启用解压后的资源包，按 `F3+T` 重载，在主菜单按 `F7` 试用。要在[主菜单主题](../tutorial/theme.md)添加入口，把下面的元素放到页面 `body` 的空白区域。

```html
<div style="position:absolute;left:4vw;top:80vh;width:80px;height:20px;cursor:pointer"
     data-click="open_screen(example:notice)">考察</div>
```

## 定义字段

`screens/notice.json` 对应界面 ID `example:notice`。多个界面可以共用同一份 HTML。

| 字段 | 类型与默认值 | 用途 |
| --- | --- | --- |
| `page` | 必填资源 ID | `pages/` 下的 HTML |
| `title` | 字符串，默认界面 ID | Minecraft 翻译键 |
| `background` | 字符串，默认 `transparent` | 可选 `vanilla`、`shared`、`transparent`。独立背景用页面自身的 CSS 绘制。 |
| `shared_panorama` | 布尔值，默认 false | 省略 `background` 时启用 `shared`。需提供[全景规则](../tutorial/panorama.md)。 |
| `pause_game` | 布尔值，默认 true | 请求暂停单人游戏 |
| `close_on_escape` | 布尔值，默认 true | 关闭该选项时需提供可操作的返回入口 |
| `hotkey` | 整数，默认 −1 | GLFW F1–F25，保留 F8。需开启 allowFullOverride。可在游戏内、标题页、暂停菜单及独立界面使用。 |
| `requires` | 字符串，默认空 | [入口条件](../tutorial/interaction.md) |
| `parameters` | 对象，默认空 | 标量字符串默认值，调用方可覆盖 |
| `language_variants`、`palette` | 可选映射与资源 ID | [语言映射与配色](../tutorial/panorama.md#styles) |
| `on_open`、`on_close` | 可选动作 | 打开与关闭时执行 |
| `exit_ms` | 整数，默认 0 | 为 CSS 退出过渡预留时间，最多 2,000 毫秒 |

使用 `body[data-closing="true"]` 定义退出样式，配合相同时长的 CSS 过渡。在 `config/apricity_screens-client.toml` 中设置 `reduceMotion = true` 可跳过退出延迟和自动滚动。

## 从 beta.3 升级

现有界面继续使用 `rules/`，原版控件保留 `data-action`，文本保留 `data-bind`。仅为独立界面添加 `screens/`。把新交互放到单独的 `data-click` 元素上。容器控件和槽位保留在原主题内，先关闭容器再打开独立界面。避免重复打开上级界面，导航深度不要超过 16 层。

检查旧页面中是否有重复 ID、脚本处理器、不支持的链接协议和外部图片链接。改用本地图片、[组件](../tutorial/composition.md)和用户主动触发的 `open_url`。资源重载后旧页面定义失效，需要保留的选择写入偏好设置。若无法使用主菜单，请参考[紧急恢复](../tutorial/debug.md)。

## 共享定义与原版目标

在规则或独立界面中使用 `"extends": "example:base"`，父定义在同类资源目录中解析，可以跨命名空间。标记 `"abstract": true` 的基础定义不会成为入口。子字段优先，`parameters` 和 `language_variants` 按键合并，数组整体覆盖。`hotkey` 和 `abstract` 不继承。循环引用或超过 16 层的链会被拒绝。

~~~json
{
  "extends": "example:base",
  "title": "screen.example.guide",
  "parameters": {"chapter": "overview"}
}
~~~

父文件 `assets/example/apricity_screens/screens/base.json` 可填写 `{"abstract":true,"page":"example:guide","background":"shared"}`。打开子页面之前先准备引用的 HTML 文件。

还可用 `minecraft:` 前缀打开 `controls keybinds mouse chat_options fonts skin video credits resource_packs`。进入世界且有玩家时可打开 `stats`、`advancements`。更换资源包沿用原版选择流程，可能使当前访问失效。

除了这些目标，规则还支持 `death connect create_world edit_world progress creative crafting beacon cartography grindstone loom smithing stonecutter hopper dispenser merchant crafter horse lectern`。匹配已有界面不授权直接创建它或接管库存逻辑。缺少适配器时优先使用装饰模式。

在正文上使用 `data-suspend`、`data-resume`、`data-resize` 响应挂起、返回与 GUI 尺寸变化。挂起时可立即修改状态。`screen:resource_progress` 在原版资源加载遮罩存在时读取最近采样的百分比。Java 侧可关闭 `LoadingProgress.watchResources` 返回的订阅。

用 `data-animation-group="intro"` 对 CSS 动画分组。`pause_animation(intro)`、`resume_animation(intro)`、`toggle_animation(intro)` 修改 AUI 播放状态，`reset_animation(intro)` 移除行内覆盖，不会跳到第零帧。用 `animation_paused:intro` 读取组内首个元素的状态。

资源包可使用被动 HTML、本地资源元素和显式注册的 `asx-` 扩展。原始 AUI 模型节点、文件选择控件、主动执行内容和未知标签会被拒绝。自定义样式建议用标准 HTML 包装元素。为兼容旧包，原有页面媒体动作仍可使用。
