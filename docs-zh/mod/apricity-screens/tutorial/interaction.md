---
title: 动作与数据
description: 将交互事件连接到页面状态、模型预览与游戏声音事件。
slug: /mod/apricity-screens/interaction
sidebar_position: 5
---

在[独立界面](../json/screens.md)中使用下列属性。原版控件映射保留在单独的 `data-action` 节点。单个动作用 `name(value)`，多个动作可把 JSON 数组放在单引号内。

```html
<div data-click='[{"action":"set","value":"seen,true"},{"action":"sound","value":"minecraft:ui.button.click","if":"var:seen","delay_ms":100,"on_error":"continue"}]'>OK</div>
<div data-if='{"and":["world:exists",{"not":"game:paused"},{"or":["player:mode=creative","player:level>=5"]}]}'>
  <div data-bind="player:position" data-default="—"> </div>
</div>
<input data-input="set(search,$input)">
<div data-click="refresh()">Search</div>
```

## 事件与生命周期

- `data-click`、`data-right`、`data-double` 与键盘激活 `data-activate` 属于用户主动操作。未指定键盘动作时，回车或空格使用 `data-click`。
- `data-enter`、`data-leave`、`data-press`、`data-release`、`data-focus`、`data-blur`、`data-input` 分别处理悬停、离开、按下、松开、焦点和输入事件。用 `tabindex` 安排顺序。
- 将 `data-open`、`data-loaded`、`data-close`、`data-tab` 放在 `body` 上。打开动作只初始化一次。每次挂载后，加载遮罩消失时执行加载完成动作。在访问最终结束时执行关闭动作。打开受控子页和重建文档只会挂起此次访问。界面定义中的动作优先于对应的页面属性。
- `if` 限制单步动作。`delay_ms` 将本步及后续动作推迟最多 60 秒，延迟后失去用户主动操作授权。失败默认停止序列，`on_error` 设为 `continue` 后继续。单次最多 32 步。文档释放时取消待执行动作。关闭时仅使用变量写入和停止音频。

## 动作参考

| 动作 | 效果 |
| --- | --- |
| `open_screen(example:notice,edition=Spring)` | 打开资源界面、已注册工厂、`minecraft:options`、`minecraft:language` 或无世界状态下的 `minecraft:worlds` |
| `back()`、`close()`、`root()` | 返回上级、关闭当前界面或退出导航链 |
| `open_url(https://example.org)`、`copy(text)` | 通过原版确认页打开 HTTPS 链接或写入剪贴板。与导航、刷新一样，需要用户主动触发。 |
| `popup(id)`、`dismiss()` | 打开浮层或关闭最上层 |
| `set(key,value)`、`toggle(key)`、`add(key,1)`、`multiply(key,2)` | 写入标量、取反、加法或乘法 |
| `tab(news)`、`toggle_visible(id)` | 修改 `screen:tab` 或切换显隐 |
| `update()`、`refresh()`、`reset()` | 刷新绑定缓存、重新编译页面、恢复局部默认值 |
| `scroll_to(people,0,40)`、`scroll_element(id)` | 指定滚动区域的横纵偏移或滚动到元素 |
| `animate(id,pulse)` | 切换 CSS 类 |
| `sound(id)`、`stop_sound(id)` | 播放或停止页面音效 |
| `music(id)`、`pause()`、`resume()`、`previous()`、`next()`、`stop_music()` | 控制页面播放列表 |

`var:seen` 表示局部变量，`session:seen` 在导航链中共享，`pref:seen` 保存到客户端。写入时省略前缀表示局部变量。会话与偏好按页面命名空间隔离。偏好统一写入 `config/apricity_screens-preferences.json`，最多 512 条，每条值最多 256 个字符。变更在 100 刻内合并写入。不要存储敏感信息。

## 条件与绑定

`data-if` 控制显示，`data-enabled` 控制激活，`data-class-if` 切换 `data-class` 指定的类，默认为 `active`。用 `data-bind` 读取文本，`data-default` 提供空值回退。`data-bind-src` 仅用于 `<texture>` 的本地图片资源 ID。

```html
<div data-if='{"mod":"neoforge","range":"[26.1.2,)"}'>NeoForge</div>
<div data-class-if='{"bind":"var:name","op":"starts_with","value":"A","default":""}'
     data-class="selected">A</div>
```

空字符串、`0` 和 `false` 视为假，前缀 `!` 表示取反。字符串比较使用 `=`、`==`、`!=`，数值比较使用 `<`、`<=`、`>`、`>=`。JSON 的 `op` 还接受 `contains`、`starts_with` 和 `ends_with`。用 `and` 组合上下界。模组版本使用 Maven 范围。

- `game:version`, `game:loader`, `game:loader_version`, `game:mods`, `game:mod_list`, `game:language`, `game:packs`, `game:scale`, `game:width`, `game:height`, `game:fps`, `game:paused`
- `player:exists`, `player:name`, `player:avatar`, `player:mode`, `player:health`, `player:hunger`, `player:level`, `player:position`, `player:biome`
- `world:exists`, `world:singleplayer`, `world:multiplayer`, `world:server`, `world:dimension`, `world:time`
- `screen:title`, `screen:page`, `screen:current`, `screen:parent`, `screen:tab`, `screen:width`, `screen:height`
- `music:track`, `music:index`, `music:state`, `scroll:id`, `bottom:id`, `visible:id`, `empty:game:mod_list`
- `mod:loaded/id`, `mod:name/id`, `mod:version/id`, `mod:authors/id`, `mod:description/id`, `mod:icon/id`, `mod:homepage/id`

将 `id` 替换为实际标识符。窗口尺寸使用物理像素，界面尺寸使用 GUI 单位。玩家头像绑定指向皮肤贴图。模组图标可能是加载器内的相对路径，注意处理缺失值。另见[容器绑定](./containers.md)与[自定义提供者](../java/extensions.md)。

## 面板与滚动

```html
<div data-click="popup(help)">?</div>
<div id="help" data-popup="modal" data-draggable="true"
     style="position:absolute;left:25vw;top:30vh;width:50vw;height:40vh;background-color:#274d4e">
  <div data-click="dismiss()">OK</div>
</div>
<div data-scroll="people" data-auto-scroll="12" data-loop="true" data-pause-hover="true"
     data-threshold="0.8" data-at-scroll="set(read,true)" style="height:60vh;overflow-y:auto">
  <as-markdown src="fieldnotes:guide"/>
</div>
```

非模态浮层使用 `data-popup="panel"`。用 `data-display="flex"` 恢复弹性布局。滚动区域名称保持唯一。速度单位为像素每秒，负数反向滚动，横向滚动使用 `data-axis="x"` 和横向溢出样式。滚轮与键盘输入暂时接管滚动。用 `set(paused,true)` 暂停，`set(paused,false)` 恢复。支持 Home、End、Page Up、Page Down 和方向键。

## 展示与音频

```html
<div style="width:24px;height:24px" data-item="minecraft:diamond"
     data-count="3" data-glint="true"></div>
<div style="width:96px;height:72px" data-entity="minecraft:pig"
     data-spin="15" data-scale="1" data-fallback="—"></div>
<div data-click='{"action":"music","value":"minecraft:music.menu,minecraft:music.creative","loop":true,"volume":0.6,"fade_ms":800}'>Play</div>
```

物品仅用于展示。`data-tooltip` 指定提示文字翻译键。进入世界后，`data-components` 可传入包含 `minecraft:damage`、`minecraft:dyed_color`、`minecraft:enchantment_glint_override`、`minecraft:custom_model_data` 或 `minecraft:enchantments` 的 JSON 对象。模型可使用 `minecraft:player` 或原版生物。拖动旋转，也可设置 `data-yaw` 和 `data-pitch`，或使用 `data-follow="true"` 跟随鼠标。无世界时提供备用文字。

播放列表最多包含 32 个声音事件 ID。`volume` 范围 0 到 1，`fade_ms` 范围 0 到 10,000，`random` 和 `loop` 接受布尔值。相同命名空间的相邻页面在相同播放列表上开启 `shared` 可交接音乐。仍遵循游戏音量设置。Fieldnotes 不附带音频。

无世界时物品预览可使用 `textures/item/<path>.png` 作为备用贴图。部分物品没有这种贴图。

## 本地图片与动效

```html
<div data-avatar="player" style="width:24px;height:24px;border-radius:12px"></div>
<texture data-mod-icon="neoforge" style="width:18px;height:18px"></texture>
<img src="/fieldnotes/rowan.png" style="width:28px;height:28px;object-fit:contain"
     data-slides="/fieldnotes/rowan.png,/fieldnotes/moss.png" data-interval="5000"
     data-fade="300" data-random="true" data-fallback="/fieldnotes/fern.png">
```

模组图标缺失时使用原有的 `src`。无世界时玩家头像使用默认皮肤。图片切换时间单位为毫秒。随机模式下设置 `data-interval="0"` 只选一张图。用 `data-splashes="一|二"` 随机选择标语，`data-parallax="6"` 按鼠标位置移动，幅度单位为像素。`data-stagger="60"` 让相邻子元素的动画依次延迟 60 毫秒。

使用 `cancel_pending()` 取消待执行的延迟动作。若需要在 Java 发布新值后重新编译列表，在页面 body 上添加 `data-watch="survey:routes"`。最多监听 16 个提供者 ID，用逗号分隔。优先选择[事件驱动的数据](../java/extensions.md)。

## HTML 链接与受控导航

~~~html
<a href="https://example.org">网站</a>
<a href="#credits">跳转到鸣谢</a>
<a href="screen:fieldnotes:contributors">贡献者</a>
<a href="action:back">返回</a>
~~~

每个链接只设置一个目标。不要同时设置 `href` 与 `data-action`、`data-click` 或 `data-activate`。编译器会在创建 AUI 文档前转换属性，样式请使用 `a` 或类选择器。外链须由用户主动激活、使用无凭据且有主机名的 HTTPS 地址，并经 Minecraft 原版确认。锚点目标放在可滚动区域内。还可使用 `action:root` 和 `action:close`。

新增原版入口包括 `minecraft:accessibility`、`minecraft:sound`、`minecraft:multiplayer`。多人入口要求当前没有世界、账户有相应权限，并保留原版警告设置。存档和服务器由玩家在原版选择页操作。导航成功后结束来源动作序列。请求被拒且来源页面仍有效时，可用 `on_error: "continue"` 执行剩余步骤。

## 动态控件

~~~html
<body data-tick="add(seconds,1)" data-interval-ms="1000">
  <section data-layout="notes">
    <input id="query" data-input="set(search,$input)">
    <span data-bind="var:search"></span>
  </section>
  <button data-click="toggle_layout(notes)">笔记</button>
  <button data-click="set_input(query,Apple)">填写</button>
  <button data-click="focus(query)">聚焦</button>
  <button data-click="toast(已保存)">提示</button>
</body>
~~~

- 使用 `data-layout` 分组，通过 `enable_layout`、`disable_layout`、`toggle_layout` 操作，用 `layout:notes` 查询。设置 `data-layout-enabled="false"` 可默认隐藏。弹窗和条件节点应放在分组内，不要给同一个节点分配这两种职责。
- 普通节点支持 `show(id)`、`hide(id)`、`add_class(id,token)`、`remove_class` 和 `toggle_class`。视觉效果由 CSS 控制。`set_input` 只更新非密码 DOM 表单值，不模拟键盘输入。
- `refresh(id)` 重新取样指定子树已有的绑定和条件。`refresh()` 重新编译模板和列表。`reset()` 同时恢复已跟踪的表单和滚动位置。
- 将 `data-observe="player:level"` 与 `data-change="set(changed,true)"` 配合使用，第一次采样只建立基准。每页最多 64 个观察节点。正文定时器间隔为 50 至 10000 毫秒，默认 1000 毫秒。这两类事件均无用户手势权限。提示需要主动操作，最多 120 个字符，每秒最多一次。
- 同名原版控件用 `data-action="menu.example@2"` 定位第二个。零起始的 `#序号` 优先，裸键只匹配第一个。通过稳定的 DOM ID 和 `tabindex` 管理焦点。`disabled` 和 `data-enabled` 可以限制激活，不能解除原版限制。
- 规则可填写 `"requires": "world:exists"` 或结构化条件。选择规则时跳过条件不满足的候选，实时变化用 `data-if`。
- 开发模式下 F8 显示展开组件和列表行的来源提示。Ctrl+F8 从当前资源管理器重读活动页面及引用，编译失败时保留旧文档。规则、定义、压缩包内容或资源包顺序变化请用 F3+T。完整重载会使旧访问失效。

## 绑定键和表达式

在字段前加上对应前缀，例如 `player:health_percent`。世界或玩家不存在时用 `data-default` 提供占位。

| 前缀 | 字段 |
| --- | --- |
| `game:` | `version loader loader_version mods mod_list packs pack_ids language fps scale width height fullscreen focused paused` |
| `memory:` | `used max percent` 对应 JVM 堆用量、上限（MiB）及整数占比 |
| `clock:` | `year month day hour hour12 minute second unix_ms` 对应本地日期时间或 Unix 毫秒 |
| `world:` | `exists singleplayer multiplayer server hardcore difficulty dimension dimension_name time daytime hour hour12 minute raining thundering clear snowing` |
| `player:` | `exists name avatar mode level hunger health position biome biome_name x y z direction hotbar max_health health_percent absorption saturation hunger_percent armor armor_percent experience experience_percent oxygen max_oxygen oxygen_percent sprinting sneaking swimming gliding using_item effect_count effects` |
| `screen:` | `id current title menu_title width height parent page tab rule loading` |


`input:query` 读取页面表单值，排除密码。使用 `hover:card`、`focus:card`、`enabled:card`、`visible:card` 检查节点。`native:active/#0` 查询原生控件，可将 `active` 替换为 `label`、`focus`、`hover`。`element:width/card` 支持 `x y width height scroll_x scroll_y percent_x percent_y content_width content_height`。

使用 `slot:selected/id` 查询主手物品。槽位可替换为 `hovered`、`offhand`、`carried` 或玩家物品栏序号。字段包括 `present count id name max damage remaining percent`。`inventory:count/minecraft/apple` 统计数量。`effect:minecraft/speed` 检查效果，`tag:item/minecraft/diamond/in/c/gems` 检查标签。按键、翻译和模组数据示例为 `keybind:key.jump`、`local:menu.singleplayer` 和 `mod:name/neoforge`。

~~~html
<span data-bind='{"op":"concat","args":["HP ",{"bind":"player:health"}]}'></span>
<span data-if='{"bind":"var:score","type":"number","op":">=","value_bind":"var:goal"}'>完成</span>
<span data-if='{"type":"list","bind":"game:pack_ids","op":"contains","value":"file/demo.zip"}'>已启用</span>
<button data-click='compute(total,{"op":"multiply","args":[3,4]})'>计算</button>
~~~

表达式支持 `get field size index_of contains list_contains join concat trim lower upper local substring truncate default add subtract multiply divide mod min max round decimal`。字符串按 Unicode 码点索引。变量动作另有 `unset`、`subtract`、`divide`。条件可指定 `string number boolean list`，用 `value_bind` 引用另一个标量。

~~~html
<body data-watch-list="team">
  <button data-click='list_set(team,["Alice","Bob"])'>初始化</button>
  <button data-click='list_insert(team,0,"Ada")'>插入</button>
  <button data-click='list_replace(team,0,"Sam")'>替换</button>
  <button data-click="list_remove(team,0)">移除</button>
  <button data-click="list_clear(team)">清空</button>
  <as-list bind="list:team"><div>{{item}}</div></as-list>
</body>
~~~

页面局部列表最多 256 项，序列化后最多 8192 个字符，单步参数最多 2048 个字符。使用 `data-watch-list` 时，变更会请求重建页面。大型列表使用分页 JSON 或 Java 提供者。

## 表单值与配色

输入框、下拉框和多行文本可使用 `data-bind-value`，聚焦编辑期间保留当前输入。复选框用 `data-bind-checked` 读取状态，用 `set(name,$checked)` 写回布尔值。不指定 `data-observe` 时，普通表单的 `data-change` 接收 AUI 的 change 事件。进度条的填充子元素用 `data-bind-progress` 控制 CSS 宽度，取值从零到 `max`，默认上限 100。未设置 `data-tooltip` 时使用 `title` 作为提示。

~~~html
<input type="checkbox" data-bind-checked="var:compact" data-change="set(compact,$checked)">
<input id="search" data-bind-value="var:query" data-input="set(query,$input)">
<div style="width:120px"><div data-bind-progress="player:health_percent" max="100" style="height:4px;background:#348158"></div></div>
~~~

设置 `"palette": "example:paper"`，在 `assets/example/apricity_screens/palettes/paper.css` 的 CSS 规则中写入 `--ink: #173943;`，页面样式块内放置 `/* @palette */`。Java 注册的配色优先，只导入六位十六进制颜色声明。

按属性名查阅[特殊 data 属性速查](./data-attributes.md)。
