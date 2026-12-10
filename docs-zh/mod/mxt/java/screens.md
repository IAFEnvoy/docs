---
title: 客户端界面
---

# 客户端界面

<span id="客户端界面" />

客户端界面统一放在 `com.iafenvoy.mxt.screen` 下：容器**菜单**在 `screen.menu`、它们的**界面**在 `screen.gui`，纯客户端信息界面在 `screen.information`，物品选择器在 `screen.picker`，方向性选择（12 扇轮盘）在 `screen.wheel`，HUD 元素在 `screen.hud`（框架）、`screen.resourcebar`（资源条）与 `screen.wheel`（轮盘格）。新增界面优先复用现成的 `Screen` 基类和原版组件，不要自己造滚动和文本输入。

## 可拖动 HUD 框架 `screen.hud` {#可拖动-hud-框架-screen-hud}

模块自己画的 HUD 元素要让玩家能拖动并存档，就接上这套框架。框架只做四件事：**登记元素**、**每帧画它们**、**给编辑器提供命中与占位框**、**把位置写进客户端配置**。

**元素不自己算屏幕坐标，也不自己决定画在哪。** 子区域（例如资源条两列）只负责"提供对象"：把这一帧要显示的东西描述成一组 `RenderBlock`（各自的宽高 + 一个画法），由框架唯一的渲染器 `HudRenderer` 竖着堆进元素矩形——**垂直位置只有这一处算法**，块按自己的高度顺序叠，容器尺寸与内容排布因此永远是同一个数字；要留空隙就用 `RenderBlock.spacer`，不要把它加进某一条的高度。整块自绘的元素走另一条口子：`renderBlocks()` 返回空列表，框架改成调 `render()`。

```java
public final class MyBar extends AbstractHudEntry {
    public MyBar() {
        // 布局键：同时是配置里的存储键与重复登记的检查依据，一个元素一个，跨版本别改
        super("my_bar", WIDTH, HEIGHT);
    }

    @Override public String displayName() { return Component.translatable("hud.mxt.my_bar").getString(); }
    @Override public int layoutWidth() { return WIDTH; }
    @Override public int layoutHeight() { return HEIGHT; }
    @Override public int defaultOffsetX() { return 4; }
    @Override public int defaultOffsetY() { return 4; }

    // 只描述：一块底、一行数值；位置由框架决定
    @Override
    public List<RenderBlock> renderBlocks() {
        return List.of(
                RenderBlock.fill(WIDTH, 6, 0xFF10131D),
                RenderBlock.label(Component.literal("42 / 100"), 0xFFFFFFFF));
    }
}

// 在客户端初始化（FMLClientSetupEvent）里登记一次；返回的就是这个实例，可以直接留引用
MyBar bar = HudManager.register(new MyBar());
```

要点：

- **位置是「窗口锚点 + 像素偏移」存的**：`config/mxt/mxt-hud.json` 的根是一个 `version` 加一张 `layout` 表，每一项是一个对象——`{"anchor": {"horizontal": "center", "vertical": "bottom"}, "offset_x": -55, "offset_y": -47, "visible": true}`。锚点是窗口的八个点之一（四角 + 上下左右四个边中点，JSON 里写成两个轴的对象，而不是一个拼好的字符串），偏移是**从那个窗口点到元素自己同名点的像素距离**，所以换分辨率、换 GUI 缩放后布局不会漂，拖动也不会被比例取整消耗一像素。显示的像素每次读取都夹进窗口，元素不可能被拖到看不见的地方；夹取不改写存档，窗口缩小时贴边、还原后回到原处。`version` 是 `3`：旧版那种 `hud.layout_v2` 的 `x,y,visible` 字符串不再被读，那批布局退回默认位置。
- **HUD 布局不进配置框架**：它是模组自己的一个 JSON 文件（`config/mxt/mxt-hud.json`，由 `HudLayoutFile` 读写），一行一个元素的对象，编辑器拖动一步就写一次；其余配置仍然统一收进 `config/mxt/`（`mxt-client.json`、`mxt-server.json`）。
- **锚点 `HudAnchor`** 是窗口的八个点（四角 + 四个边中点），它同时管两件事：偏移**从哪个窗口点量起**，以及**尺寸变化时元素的哪个点不动**。默认是左上角；会往上长的东西（一列资源条）用 `CENTER_BOTTOM`（下边中点），轮盘格用 `LEFT_CENTER`（左边中点）。玩家把元素拖到某个锚点方框上就**自动绑定**到它：绑定不移动元素，只把偏移按新锚点重算，所以拖过锚点的瞬间不会跳，之后窗口变化时它跟着那个点走。
- **改动即存档**：拖动、方向键微调、显隐切换都会立刻写布局文件。没有"关界面时统一保存"，所以崩了也不会丢布局；反过来，手动改 JSON 之后要重开客户端才生效（元素只在构造时读一次）。
- **位置只有一个来源**：存档里有这个布局键就用键里的锚点与像素偏移（窗口变化时不需要重算：两个数都是绝对的），没有就用元素自己给的默认（`defaultAnchor()` + `defaultOffsetX()` / `defaultOffsetY()`，每帧重算，所以跟着窗口走）。`resetToDefault()` 会把键**从存档里删掉**——复位必须跨重启有效，否则看起来就像"布局没保存"。（这里曾经多存了一个布尔标志表示"当前用的是存档位置"，它初值是 `false`、只有拖动才置真，于是文件里的位置永远读不到：每次重启都退回默认。删掉那个标志、只留"键在不在"这一个事实，问题就没了。）
- **`moveableEntries()` 收的是所有 `moveable()` 的元素，隐藏的也在内**：编辑器要把隐藏的也画成半透明、并用它右上角的勾选框把它收回来，在这里过滤掉就再也点不到了。自己算位置、不该被拖的元素（例如居中的快捷栏）重写 `moveable() { return false; }` 即可，它依然会被框架画；这类元素若连尺寸都由世界状态决定，还要重写 `refreshPlacement()` 并调用基类的 `placeAtDefault()` 把默认位置应用上去——**只算尺寸不落位置的话，锚点会一直停在 `(0,0)`**，元素画在窗口左上角。
- **尺寸由元素自己决定**：宽度随内容变化的元素在变化时调用 `setSize(w, h)`。空元素也要给非零尺寸，否则编辑器里看不到。
- **元素要在客户端初始化时登记**，不要等第一帧渲染：框架的 GUI 层只在世界里绘制，否则玩家在主菜单打开编辑器时会看到一片空白。
- **编辑界面**由 `HudManager.openEditor()` 打开（按键 `key.saturn.hud_layout`，默认右 Shift，或客户端命令 `/hud open`）。里面左键拖动、**把元素拖到窗口边上的八个锚点方框上即自动绑定、并画一条从锚点到它的连接线**（线只画选中/正在拖的那一个，八个方框常显）、**元素右上角框内的勾选框切换显隐**（隐藏的元素在编辑器里半透明、勾选框本身不透明）、方向键 1 像素（按住修饰键 10 像素）微调、`Esc` 放弃当前选中、点空白处取消选中；**选中在松开鼠标后保留**。**还没有缩放**：这一版只做移动与绑定，KronHUD 那种拖角缩放与吸附参考线都没移植。
- 编辑器里元素**照常真实绘制**，编辑器只额外画半透明矩形与名字标签，所以拖的时候看到的就是实际效果。
- 诊断用客户端命令 `/hud`：打出每个元素的布局键、**绑定的锚点**、位置、尺寸、当前块数与可见/可拖状态。"一个元素都没登记"和"登记了但这一帧没有内容"在界面上长得一样，只有它能分开。

当前**已接入的元素**是五个：资源条四个——两列可拖的（`resource_bars.left` / `resource_bars.right`）+ 两条不可拖的固定行（`resource_bars.target` / `resource_bars.boss`）——加上轮盘的「轮盘格」（`wheel.selection`，`screen/wheel/WheelSelectionEntry`：它 `renderBlocks()` 返回空、自己 `render()` 画**永远 4 列、行数随页数向下长的格子**（每格 22px，一页 12 格 = 三行；块宽固定 94、高按内容算，格子号 = 编号读序，**编号此刻代表的那一格换金色边框贴图**；**冷却中的格子按原版物品冷却那样压一层白幕**——盖住图标的剩余比例、随时间从上往下退（剩余读条目的 `cooldownTicks`、全长读 `cooldownLength`），其它原因不可用时才压暗），是"整块自己画"那条口子的第一个范例，也是"尺寸随内容变"的第一个范例（`layoutWidth` / `layoutHeight` 每帧算，`refreshPlacement` 里 `setSize` 回报，长出去会被夹回窗口）；默认位置在窗口左边、竖直居中；**画的是整张轮盘的一览**（每一页的每一格）；**不写任何文字标签**）。资源条那四个的做法可以当范例：`ResourceBarOverlay.column(anchor)`／`row(target, layout)` 只回答"哪些条、什么顺序"，条目用 `ResourceBarEntry.blocksWithGaps(...)` 把每条包成块并在条之间插 `spacer`。**位置在数据包那边没有字段**——`resource.bars` 的 `anchor` 只决定落进哪一列，列摆在哪是玩家自己的设置在客户端配置里；两条固定行钉在准心实体上、位置每帧现算、永不入档。资源条自己的 `mxt:resource_bars` GUI 层已经删掉，全部走框架该层。框架本身的取舍见仓库里的 `research/026_可拖动HUD框架设计.md`，轮盘格这次的改动见 `research/027_轮盘选择系统设计.md` §8 与 `research/031_多轮盘与轮盘来源设计.md` §10.4。

## 轮盘选择系统 `screen.wheel` {#轮盘选择系统-screen-wheel}

轮盘与配置界面由 Saturn 的原版 Screen 提供，不依赖 AUI。主盘12格与主手、副手、扩展装备和契约派生页共用分页、选中编号、输入和 HUD；MiXianTu 注册灵气与契约条目，并追加业务 tooltip。

配置界面为一个可滚动候选网格，下方12格保留颜色条，窄窗口可换行。服务端统一校验来源及条目存在性；能力继续复用激活管线。扩展方式见[轮盘条目](./wheel.md)，玩家操作见[按键与轮盘](../player-guide/keys-and-wheel.md)。

## 法器储物窗口 `MxtMenus.ARTIFACT_STORAGE` {#法器储物窗口-mxtmenus-artifact-storage}

轮盘上「储物」那一格按下去打开的就是它（见 `research/032_法器开关与轮盘接线设计.md`，由 `AbilityActivationService` 统一进入）：**没有自己的菜单类，也没有自己的界面类**——它就是原版箱子那一套，注册的是 `ChestMenu`，客户端注册的是 `ContainerScreen`（`generic_54.png` 那张贴图本来就画 1..6 行），所以宽度固定 176、行数由 `getRowCount()` 决定，标题由开窗包带过去（`screen.mxt.artifact_storage` = 「储物 · 法器名」）。行数走 `IMenuTypeExtension` 的附加数据（服务端写 `capacity / 9`），客户端据此重建一个同样大小的 `SimpleContainer` 镜像，格子内容照常走菜单同步。

内容那一侧是 `runtime/artifact/ArtifactStorageContainer`（`SimpleContainer` 子类）：开窗时从承载物的 `saturn:storage` 组件读进来——内容是其中按**这条储物技能自己的 id** 寻址的一条 `mxt:container` 记录（组件 `mxt:artifact_storage` 已删除），之后**每一次改动都在 `setChanged()` 里整份写回**（`ArtifactStorageService#replace`，一次组件更新而不是每格一次）。它**故意不持有那个物品堆**——法器的位置是会变的，往一个没人拿着的栈里写就是物品消失的经典成因：所以每次读写都按"这件法器还在不在玩家身上"重新解析（`ArtifactService#carried` 扫双手、背包与 Curios），`stillValid` 一旦为假，服务端每刻的菜单检查会把窗口关掉。储物格数由定义给出：**按 9 向上取整、最多 6 行（54 格）**，容量与窗口永远是同一个数。

## 其余容器界面 {#其余容器界面}

灵气工作台、经济组（交易站顾客与店主两页、兑换站、支票台、玩家交易）与人物信息是同一套：面板、文字、选择格与数值尺都由页面画（`assets/apricityui/apricity/mxt/spirit_crafting/`、`assets/apricityui/apricity/mxt/economy/`、`assets/apricityui/apricity/mxt/information/`，共用 `assets/apricityui/apricity/mxt/common/theme.css`），槽位由 ApricityUI 绑到菜单槽位上，页面里的 `<slot>` 放在"凹面格"的位置上（物品画在格里的 +1 处，偏移来自 ApricityUI `global.css` 里的 `slot > item`）。这些页面随模组打包、直接从资源包读，游戏目录里不写任何东西。玩家交易的界面可以在**开发环境**里一个人验收：`/trade` 的目标写自己就直接开一场自己对自己的交易（一个人占两侧、按一次确认即算双方确认），正式环境仍然拒绝。

这几页要自己改时记住三条：**面板不要写 `border`**（页面的定位基准是面板的内容盒，加了边框，页面里每个坐标都会整体偏一点，边框用 `box-shadow: inset` 画）；**别用 `overflow: hidden` 裁内容**（游戏里会画出一块暗色方块）；页面里容器要带 `primary="true"`，否则重复生成的槽位不会展开、槽位序号也不会归一化。人物信息的面板会随窗口缩放，所以它的位置与尺寸不是写死的，而是每次开界面按窗口算出来的；它左上角的两个页签（**人物信息**与**习得功法**）在两页之间切换，两页共用同一块面板，面板上没有单独那行标题。

MiXianTu 与三个工作站附属的 AUI 页面共用布局，提供宣纸朱砂、青玉竹简和玄墨鎏金三套主题。客户端配置选择主题，关闭并重新打开页面生效，操作说明见[界面外观](../player-guide/appearance.md)。`common/theme.css` 维护控件、布局和装饰层，通过相对 `@import` 引入 `common/themes/` 的三份变量文件；`body[data-mxt-theme]` 选择同名颜色、材质与图片变量。新增页面复用共用主题，不复制调色板。各主题保留 18px 槽位和 9px Minecraft 位图字体，描边和纹理不参与盒模型，不改变槽位与点击坐标。普通文字由 `div` 等 DOM 容器承载，CSS 控制字体、对齐和语义色。Canvas 仅绘制图表与几何，提交绘制任务前从页面样式读取颜色。

面板四角使用统一回纹，各页面在留白处添加主题纹样：人物页使用云纹与玉璧，灵气工作台使用阵纹，经济页面使用钱纹与契结，炼丹页面使用丹炉与草叶，锻造页面使用锤砧，画符页面使用符笔。裂隙编辑器的分组标题带平面方位纹，耗时监测页使用计时刻度纹。随主题变色的装饰共用 `common/ornaments/` 中的内联 SVG 图形。页面可用 `<div class="mxt-ornament" data-mxt-ornament="landscape"></div>` 添加绝对定位的装饰，属性值使用不带扩展名的文件名。面板会自动添加共用角纹。页面专属静态背景可以使用外链 SVG。装饰节点不参与鼠标命中。

人物面板的预览区域与装备格采用木牌式框线，修炼信息、基础信息和功法列表通过朱砂标题与淡墨分隔线区分，属性标签使用墨灰色。左侧四格仍用于展示装备。数据驱动文字保留色相，根据当前主题背景调整明度以保证对比度；物品颜色、画符配方颜色、世界特效与原版提示框保留各自的显示规则。页面使用位图字体，避免系统字体缺失或替换字体后与原版文字测宽不一致。

槽位网格必须显式声明轨道，例如三列使用 `grid-template-columns: repeat(3,18px)`，单列使用 `18px`。裸数字 `grid-template-columns: 3` 不是有效的列数声明，会导致槽位排列异常；也不要依赖容器自动推断列数。检查布局时应展开 `repeat` 与 `size` 生成的所有槽位，并核对实际行列、快捷栏间隔和面板边界。

阵法 `/formation show` 使用内置的 Ponder 界面预览服务端解析的结构。播放、重播、关键帧、视角控制与方块识别由 Ponder 提供，不经过 AUI 页面。客户端无需提供与服务端相同的结构模板资源。

## 物品选择器 {#物品选择器}

选择器**不在本模组里**：界面、`/picker` 命令、开屏包与目录读取都由 **Picker** 模组提供（本模组通过 `jarJar` 内置它）。本模组只登记「哪张注册表对应哪些行」，也就是 `data/PickerCategories`，在模组构造时登记一次。`minecraft:item` 与 `minecraft:block` 两个分类是 Picker 自己的内置内容，本模组不再登记它们。

一行是 `PickerRow(堆, 名字列表)`：**要画的堆**，加上**这一行能被哪些名字搜到**。堆本身保持原样，**不往物品上写任何东西**（没有自定义名称、没有后缀）——同一件替身物品代表好几个定义时靠搜索区分，不靠名字上的标记。

- 物品/方块注册表的条目本身就是物品，堆上已经写着它叫什么，于是名字就是「它显示的名字 + 它的注册 id」；
- 数据驱动定义没有自己的物品，堆上根本看不出它代表谁，于是名字由 `DefinitionText` 从它的 `Holder` / `ResourceKey` 生成翻译键得到——`mxt:fire` 在 `mxt:aura` 里就查 `mxt.aura.mxt.fire`——再补上它的 id。定义里**没有 `name` / `description` 字段**，名字与描述永远按注册 id 现算（描述就是名字键再加 `.description`）；
- 标签匹配展开出来的行，名字里既有那个物品自己的名字，也有它所属定义的名字和 id。

用列表而不是单个名字，是因为一行可以有好几种叫法：一个定义的定义名与 id 都该能被搜到。

分类就是一张注册表，`/picker <分类 id>` 可以只列出某一个（如 `/picker mxt:aura`、`/picker mxt:artifact`、`/picker mxt:currency`、`/picker mxt:item_binding`），不写则给出全部已登记分类。分类顺序就是登记顺序：Picker 自己的两个内置分类在最前，随后是本模组登记的那些；每个类目里的行序就是该注册表自己的顺序。

别的模组要读同一批行（例如拼自己的创造栏），用 Picker 的 `PickerContents`：每条查询都要求调用方自己传注册表访问器（`itemsOf(Provider, key)`），`itemsOf*` 一个定义一行、不去重，`stacksOf*` 按原版创造栏规则（同物品同组件算同一件）去重且每份都是拷贝。
