---
title: Java 公开 API
description: 别的模组可以直接调用的运行时入口：读数据包注册表、定义显示名、物品目录与创造栏、灵气与资源、修炼与突破、技能、伤害、阵法、敌我识别与货币。
---

# Java 公开 API

<span id="java-公开-api" />

本页列出供其他模组调用的运行时入口，包括注册表查询、灵气计算、技能执行与物品定义解析。定义、条件、行为和消耗等可由数据包表达的内容无需使用 Java。

参见[通用御空与 NPCOverhaul 适配](./free-flight.md)和[无实体修炼模拟](./cultivation-chain.md)。

使用 API 时应遵循以下约定：

- **这些入口留在各自的模块包里**（`registry`、`util`、`runtime/*`、`data`），只有**要实现**的接口在 `com.iafenvoy.mxt.api`，见[接口](./interfaces/index.md)。
- **服务端权威**：扣费、修炼、技能、伤害、阵法结算都只在服务端做，客户端只渲染与发请求。哪些入口在客户端会失效，集中在[服务端与客户端的边界](#boundary)。
- 想知道某条线**为什么**长这样（而不是"有哪些方法"），看技术页：[灵气计算](../technical/aura.md)、[伤害系统](../technical/damage.md)、[敌我识别系统](../technical/identification.md)。

## 先按"要做什么"找入口 {#pick}

| 功能 | 入口 | 所属包 |
| --- | --- | --- |
| 读一张数据包注册表里的定义 | [`MxtDatapackRegistries`](#mxtdatapackregistries) | `registry` |
| 把定义翻成显示名 | [`DefinitionText`](#definitiontext) | `util` |
| 拼一行提示框数值 | [`TooltipText`](#tooltiptext) | `util` |
| 求一个数据包数值 | [`NumberProvider`](#numberprovider) | Saturn `util.formula` |
| 判断"这件物品算不算该定义" | [`ItemMatcher`](#itemmatcher) | Saturn `util.matcher` |
| 查询物品品质、让自己的定义参与定档 | [`QualityService` / `QualityProvider`](#qualityservice) | `runtime.item` / `api` |
| 问某个坐标有多少灵气 | [`AuraService`](#auraservice) | `runtime.world` |
| 读写实体身上的一条数值 | [`ResourceService`](#resourceservice) | Saturn `runtime.resource` |
| 加修炼进度、突破、设置境界 | [`CultivationService`](#cultivationservice) | `runtime.cultivation` |
| 读写一个生物的寿元、让它转世 | [`LifespanApi`](#lifespanservice) | Reincarnation `api` |
| 执行一个技能、受理一次按键 | [`AbilityService`](#abilityservice) | Saturn `runtime.ability` |
| 自己造成一次伤害 | [`DamageCalculationService`](#damagecalculationservice) | `runtime.damage` |
| 给阵法加一种功能模块 | [`FormationActionType`](#formationactiontype) | `data.formation` |
| 问"这一下会不会被阵法拦下" | [`FormationProtection`](#formationprotection) | `runtime.formation` |
| 问"它算不算我的人" | [`FriendService`](#friendservice) | `runtime.friend` |
| 算一件物品的货币价值 | [`CurrencyValueService`](#currencyvalueservice) | `runtime.economy` |
| 添加一种运行期长按用途 | [`ItemUseCycle` / `ItemUseCycles`](#itemusecycles) | Saturn `api` / `runtime.hold` |

## 附属模组扩展入口 {#extensions}

以下事件订阅 NeoForge 游戏事件总线。示例中的 `applyEffect` 由附属实现。

```java
@SubscribeEvent
public static void terminal(TerminalCultivationEvent event) {
    if (event.realm.is(ResourceKey.create(MxtResourceKeys.REALM_STAGE, Identifier.parse("example:peak"))))
        event.offer(1200);
}

@SubscribeEvent
public static void pulse(FormationEvent.TickEffects event) {
    if (!event.due(Identifier.parse("example:circle"), 40)) return;
    applyEffect(event.getLevel(), event.getController());
}
```

### 加速修炼 {#cultivation-advance}

在逻辑服务端线程调用。每名玩家的逻辑时间从 0 开始，在线和离线的正常修炼每处理一刻都前进 1。加速额外推进修炼，不修改世界时间。传入的两个 ID 均为 UUID。

```java
import com.iafenvoy.mxt.runtime.cultivation.CultivationAdvance;
import com.iafenvoy.mxt.runtime.cultivation.CultivationAdvance.Request;
```

```java
var state = CultivationAdvance.query(server, memberId).orElseThrow();
long from = state.cursor();
var request = new Request(operationId, memberId, from, Math.addExact(from, 200L));
var preview = CultivationAdvance.preview(server, request);
if (preview.advanced() > 0) {
    var result = CultivationAdvance.settle(server, request);
    long actualTicks = result.advanced();
}
```

- `query` 在玩家不在线且没有离线会话时返回空。状态包含是否在线、是否修炼、修炼方式、雷劫状态、各路线的当前境界、从 0 开始的小境序号、下一境、突破阈值、剩余容量、阻塞原因和资源余额。
- 请求使用成员逻辑时间的左闭右开区间。预览不占用时间，不产生回执。结算按当前状态重新计算，只有 `from == cursor` 才能开始。普通修炼已推进时会返回 `STALE_INTERVAL`，起点超前返回 `GAP`。
- **首次结算前保存整个请求**。重启后用 `CultivationAdvance.receipt(server, request)` 查询，或重放原请求。操作 UUID、成员 UUID、起止时间全部相同才视作重试。重试直接返回原回执，包括零推进的业务中断。请勿重新读取游标拼装重试。多人共用操作 UUID 时按成员独立结算。
- 用 `CultivationAdvance.lastApplied(server, memberId)` 核对实际落档。仅在 `receipt.advanced() > 0` 时比较标记的 `operation()`、`member()` 和 `end()` 与请求的两个 UUID 和 `receipt.end()`。部分推进取实际终点。标记随离线会话保存，在 Resume 前复制到玩家。普通逐刻修炼、预览和重放不改标记。旧档或无可读会话及在线玩家时可能为空。后续成功推进会覆盖标记，缺失或不匹配时请核查存档，勿自动补发。
- `advanced()` 是实际推进刻数，`end()` 是首个未结算刻。按灵气 ID 读取 `progress()` 修为变化，按资源 ID 读取 `resources()` 净变化与 `fees()` 实付费用。净变化已扣费，不要二次扣除。只按最终回执处理外部消耗。
- `stop()` 标记首个中断原因。资源不足时整刻回退，遇到突破或雷劫不自动处理。每次调用最多模拟 4096 刻，遇到 `BATCH_LIMIT` 可从回执终点继续。环境与属性按调用时的快照计算，不推进世界、实体或其他系统的计时器。
- 只自动支付 Saturn 资源费用。需要现场公共灵气分配时返回 `SHARED_POOL`。物品费用、非空动作或外部选择返回 `CHOICE`，不使用手持物、背包或悬浮物品。监听 `CultivationAdvanceEvent` 可按 `event.getCultivator().playerId()` 和 `event.getLogicalTick()` 取消当前刻。预览也触发该事件，监听器和自定义条件应只读且可重复计算。

### 终境修炼

`TerminalCultivationEvent` 只对已验证链上没有后继的境界发出。按事件优先级取第一个有限正数，未提供上限时停止积累。监听器可读取 `aura`、`realm`、`cultivation`、`context`，两端应给出一致结果，勿在事件内回调修为查询或修改附件。剩余空间、修为写入、小境界切分和突破预览使用该上限。没有新的突破目标，无实体静态快照不执行动态扩展。

### 阵法与材料

`FormationEvent.Activate` 是可取消的预检。`Activated` 在付费、入表和记录激活时间之后、开阵动作之前发出。`TickEffects` 每 10 刻检查一次，`due(id, ticks)` 从激活时刻算起，在一个周期过去后的首个节拍命中，周期至少 10 刻。卸载期间不补发，重载已有阵法不会再发 `Activated`。通过 `is(id)`、`activatedAt()`、`ageTicks()` 和 `Deactivate.getReason()` 筛选；预检时尚未记录激活时间。

精确周期可在初始化时注册一次，返回的 `Runnable` 调用 `run()` 即可退订。默认从激活后第一个完整周期起算，周期支持 1 至 24000 刻。第四参数重载的第三个参数可传 `FormationIntervals.Origin.WORLD`。回调在服务端线程执行，卸载期间不补发。

```java
Runnable unsubscribe = FormationEvents.register(Identifier.parse("example:circle"), 5,
        event -> applyEffect(event.getLevel(), event.getController()));
```

服务端调用 `FormationWorldService.activateWithMaterials(level, pos, id, definition, resources, formula, owner, inventory, materials)`。传入可直接写入的自有 `Container` 和 `List<ItemStack>`，按物品及组件精确匹配，数量可跨槽，重复要求累计。仅支持 Saturn 可精确支付的资源费用。预检失败或取消不扣材料，最终扣费失败恢复已改槽位。成功通知及开阵动作在提交后执行，外部副作用不在回滚范围内。

### 自定义符笔

单件物品实现 `TalismanBrush`。默认沿用内置组件和颜料标签。可覆盖 `accepts`、`perPortion` 和 `capacity`。自定义存储同时实现 `pigment` 和 `setPigment`，保证复制与同步。直接实现接口时由物品接入 `BrushPigmentService.dipFromSlot` 或 `dipFromCarried`；继承 `TalismanBrushItem` 可沿用点击交互。

### 功法互斥

服务端监听 `TechniqueActivationEvent` 并调用 `setCanceled(true)` 可阻止付款及切换或施放。`getAbility()` 为空表示主修切换。技能施放按 Saturn 已授来源匹配，多个已学功法共同授予同一技能时只发布一次，`getTechniques()` 返回全部匹配项。取消会阻止该次技能使用，即使还有其他来源。

### 持续消耗

`OngoingConsumption.query(entity)` 在服务端按需报价，涵盖修炼、御空和持续施法。通过 `CollectConsumptionEvent.add(rate)` 补充外部来源。`rates()` 按定义 ID、目标类型、目标 ID、每期数量和间隔刻列出。`perSecond(Kind.RESOURCE, id)` 按 20 TPS 汇总资源，`Kind.AURA` 单独统计环境灵气。检查 `complete()` 排除报价失败。结果不扣费，不含起飞费、自然恢复或实际分配折扣。阵法另用 `OngoingConsumption.formation(instance, definition, account, formula, supplied)` 查询给定供给和库存下的维护余额。


## 数据定义读取 {#definitions}

### `MxtDatapackRegistries` {#mxtdatapackregistries}

`com.iafenvoy.mxt.registry.MxtDatapackRegistries` 查询本体与附属登记的定义。技能、数值资源和触发器等通用定义由 `SaturnDatapackRegistries` 管理，注册表键取自 `SaturnResourceKeys`。

所有查询均显式传入当前世界的 `HolderLookup.Provider`。服务端使用 `level.registryAccess()`，客户端只能查询已同步的注册表。完整签名与扩展注册示例见[注册表与 Codec](./registries.md)。

定义在世界加载时读取，`/reload` 会重载配方、战利品表、进度、函数和服务端脚本，但数据包注册表定义要重新进入世界或重启专用服务器才会重新读取。详见[加载、同步与调试](../datapack/overview.md)。

### `DefinitionText` {#definitiontext}

包 `com.iafenvoy.mxt.util`。把定义翻成显示名，键是 `<category>.<注册表命名空间>.<定义命名空间>.<路径>`，其中 `category` 就是注册表 id 的 path。

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `name(Holder<?> holder)` / `name(ResourceKey<?> key)` | 取显示名 | **本体内部推荐入口**：类别由注册表自己答（`key.registry()` 的 path），调用方不传类别串 |
| `name(Identifier id, String category)` | 仅有条目 ID 时 | 默认使用 `mxt` 注册表命名空间，不适用于其他命名空间的定义 |
| `description(Holder<?> holder)` / `description(ResourceKey<?> key)` | 取描述 | 键是名字键加 `.description`；**描述只有这一个出口** |
| `minorStage(Holder<?> holder, int index)` / `minorStage(ResourceKey<?> key, int index)` | 取子境界名 | 键是本境界名字键加 `.minor_stage.<下标>`，下标从 `0` 起 |
| `derived(Holder<?> holder, String suffix)` / `derived(ResourceKey<?> key, String suffix)` | 名字键再接一个后缀 | `description` 与 `minorStage` 都走它；别的"属于某个定义的文本"也走它 |
| `category(Identifier registry)` | 取某个注册表的 category | 就是它的 path |
| `key(ResourceKey<?>)` / `key(Identifier registry, Identifier id)` | 由条目 / 注册表+定义生成文本键 | |
| `key(String category, String registryNamespace, Identifier id)` | 底层拼接 | **拼定义键的唯一出口** |
| `resolved(Component text)` | 这段文本是"真文本"还是"没被翻译的裸键" | 读客户端语言文件，属显示层判断 |

要点：**别在别处再拼一套名字键**；定义里**一个文本字段都没有**，名字与描述永远按注册 id 现算，包唯一能给定义配词的办法就是翻译生成的键。键没被翻译时渲染出来就是键本身（不是空串），`resolved(...)` 就是用来判这一点的——**印描述之前一律先过它**。

### `TooltipText` {#tooltiptext}

包 `com.iafenvoy.mxt.util`。提示框里数值与一行的拼法，纯计算、无状态。

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `number(double value)` | 最多两位小数、去掉多余的 0 | 用 `Locale.ROOT`，不受语言环境影响：`3.0` → `3`、`3.50` → `3.5`、`3.456` → `3.46` |
| `signed(double value)` | 带符号的数值 | 非负一律加 `+`（`0` → `+0`） |
| `join(List<? extends Component> parts)` / `join(Component... parts)` | 把若干片段组合为**一行** | 片段之间插的是翻译键 `TooltipText.SEPARATOR`（`tooltip.mxt.separator`），不是字面标点 |

要点：列表标点各语言不同，**别在别处硬编码「、」或「, 」**——凡是 join 过的行都必须经过这里。

### `NumberProvider` {#numberprovider}

包 `com.iafenvoy.saturn.util.formula`。一个"数值"的抽象：JSON 里的常数、exp4j 表达式字符串，或 `saturn:number_provider_type` 里的一种结构化 provider。

| 成员 | 作用 | 备注 |
| --- | --- | --- |
| `double evaluate(FormulaContext context)` | 求值 | 实现必须自己用 `assertFinite` 兜住非有限结果 |
| `MapCodec<? extends NumberProvider> codec()` | 该实现的 `MapCodec` | 新实现要同时在 `saturn:number_provider_type` 里登记，否则带类型的 codec 认不出 |
| `default boolean assertFinite(double value)` | 校验运行期结果是否有限 | 非有限时报一条含 `using 0` 的诊断并返回 `false`；**它本身不改数值**，调用方负责提供默认值 |
| `NumberProvider.CODEC` | 数据包统一入口 | 按 `double` → 表达式字符串 → `{type:...}` 的顺序尝试解码；编码侧固定写回 `{type:...}` |
| `NumberProvider.TYPED_CODEC` | 按 `"type"` 分派 | |

内建类型（`saturn:number_provider_type`）：`constant`（默认）、`expression`、`context_variable`、`sum`、`uniform`、`binomial`、`weighted_list`、`conditional`，以及交给脚本的 `js`。

要点：一个字段只写一种形状即可（数字 / 表达式字符串 / `{type:...}`），**别为某个字段另造数值格式**——`Cost` 之外的一切数值都走它。

### `ItemMatcher` {#itemmatcher}

包 `com.iafenvoy.saturn.util.matcher`。"哪条定义适用于这件物品"的匹配器：`entries()` 里**任意一项命中**即命中（或语义，不是且）。

| 成员 | 作用 | 备注 |
| --- | --- | --- |
| `List<Entry> entries()` | 匹配项列表 | 实现必须给全 |
| `int priority()` | 排序权重 | **没有默认实现**：每个实现返回自己在 JSON 里声明的 `priority`；没有那个字段的匹配器返回 `DEFAULT_PRIORITY` |
| `DEFAULT_PRIORITY` | 定义没写 `priority` 时的值（`0`） | 三个物品条件、消耗 `mxt:item` 与框架内置的两个长按声明没有这个字段，也用它；**档位不按 Entry 类型分** |
| `ORDER` | 唯一的排序比较器（`priority` 降序） | 需要 Holder、不能用 `findAll` 的调用方（`HoldLookup`、`ItemAuraService`）按它自己排，别各写一份 |
| `find(Registry<T> registry, ItemStack stack)` / `find(Stream<T> matchers, ItemStack stack)` | 第一个命中 | 无命中给 `Optional.empty()` |
| `findAll(...)`（注册表版与流版） | 全部命中 | 按 `priority` **降序**排序 |
| `ENTRIES_CODEC` | entry 列表的 Codec | 同时认单个对象与数组两种写法 |

`ItemMatcher.Entry` 的成员：`matches(ItemStack)`、`default boolean itemLevel()`、`codec()`，以及两个 codec 常量 `SHORTCUT_CODEC`（简写：裸物品 id → `item`、物品标签 → `tag`）与 `CODEC`（先试简写，再试带 `type` 的对象）。**Entry 不带优先级**：匹配优先级由定义自己的 `priority` 决定。

Entry 种类（`saturn:item_matcher_entry_type`，默认 `item`）：`item`、`tag`、`wildcard`、`regex`；运行期的模块另外注册了 `spirit_storage`、`herb_tag`、`technique`。

要点：

- `find` 的"第一个"是 `priority` **数值最大**的那个定义，不是注册顺序，也不是"匹配得最具体"的那个，与 `aura_zone`、`element_reaction` 同一个方向；`priority` 相同的才取决于传入流的顺序。
- `priority` 是**认领表自己的字段**（`artifact`、`item`/`weapon`/`pill`/`tool`/`blueprint`/`technique` 六种 binding、`spirit_herb`、`item_aura`、`currency` 与 `default_quality`，默认 `0`，加载期不校验范围），所以"通用定义 + 特地点名定义"共存时由数据包写死谁先；点名的条目**不会**因此更靠前。`ArtifactHold` 直接回读它那件法器的字段；消耗 `mxt:item`、三个物品条件与两个框架内置的长按声明（功法阅读、灌注）没有这个字段，恒为 `DEFAULT_PRIORITY`。
- **`itemLevel()` 是缓存安全的分界线**：它返回 `true` 表示"命中与否只由物品本身决定"，按物品开缓存的调用方**只能**缓存这类项；会读物品堆上的组件 / NBT 的项，以及答案来自另一条定义的项（`mxt:herb_tag` 检查的是哪条 `spirit_herb` 认领这件物品）必须每个堆都问一次。
- 简写只覆盖 `item` 与 `tag`；其它实现走简写编码会抛 `IllegalArgumentException`。

## 物品目录与创造栏 {#picker}

物品选择器是 **Picker 模组**的功能（本模组通过 `jarJar` 内置它）：界面、`/picker` 命令、开屏包与目录读取都在那边，本模组只在启动时登记自己的分类（`data/PickerCategories`）。所以这里没有"本模组的目录 API"——要读这些行，用 Picker 的 `PickerContents`。

分类就是一张注册表：`/picker <分类 id>` 的分类 id 就是注册表 id，`PickerCatalogue.categories()` 按登记顺序给出全部分类，`PickerCatalogue.category(Identifier)` 按 id 找一个。`minecraft:item` 与 `minecraft:block` 是 Picker 自己的内置分类，本模组不再登记它们；本模组登记的分类与行形状见[物品选择器](./screens.md)。

行如何来由该注册表自己的 provider 决定——物品形状的表（`item_aura`、`currency`、`default_quality`、各种 binding…）一行是它认领到的那件物品（`currency` 看 `item`，其余看 `items`），方块形状的表（`block_aura`、`heat_source`）一行是它 `blocks` 认领到的那个方块，行名用条目自己的名字（定义写了 `name` 就读它，否则按 id 推翻译键）。每个类目里的行序就是该注册表自己的顺序。

匹配条目里**只有物品与标签能直接点名物品**，其余条目会拿**每一件已注册物品**试一遍（通配符、正则、整份材料、`mxt:spirit_storage` 这类都能这样出行）；**只有读堆数据的那几种**（`mxt:quality` 的档位、`mxt:technique` 组件、按药性筛的灵草）对裸物品返回 `false`，因此不出行。

创造栏应使用 `PickerContents.stacksOf` 或 `stacksOfMod`。结果按原版 `ItemStackLinkedSet` 规则对相同物品与组件去重，并返回独立副本，避免共享展示物品导致重复插入异常。`itemsOf*` 行视图保留每个定义，不去重。原版创造栏要求 `count == 1`，本体行视图满足此要求。查询必须传入对应侧的 `HolderLookup.Provider`，例如 `BuildCreativeModeTabContentsEvent.getParameters().holders()`，以读取该侧注册表。

```java
// 自己的创造栏：让这个模组贡献过的定义（以及它自己的物品）全进来
@Override
public void buildContents(BuildCreativeModeTabContentsEvent event) {
    if (event.getTabKey() != MY_TAB) return;
    for (ItemStack stack : PickerContents.stacksOfMod(event.getParameters().holders(), "mymod"))
        event.accept(stack);
}
```
## 物品品质 {#quality}

### `QualityService` 与 `QualityProvider` {#qualityservice}

品质查询由 `com.iafenvoy.mxt.runtime.item` 的服务类与 `com.iafenvoy.mxt.api` 的接口提供。`QualityService.find` 按三层解析：物品堆的 `mxt:quality` 组件、所携带定义声明的品质、`mxt:default_quality` 注册表。九类内置定义参与第二层。字段说明见[品质](../datapack/json/quality.md)。

`api/QualityProvider` 是给**定义类型**用的契约：一个定义类型实现它，就是在说"我的物品起步的对应档位归我自己报"。

```java
public interface QualityProvider {
    Optional<Holder<ItemQuality>> defaultQuality();
}
```

**实现它本身什么都不改**——一类定义还要用 `QualityService.carry` **登记一个载体组件**，才算进了第 2 层：

| 重载 | 用在 |
| --- | --- |
| `carry(Supplier<? extends DataComponentType<Holder<T>>> type)` | 组件的值**就是**该定义，直接读 `Holder<T>` |
| `carry(Supplier<? extends DataComponentType<C>> type, Function<C, Optional<Holder<T>>> extract)` | 组件是个 record，定义包在里面，由 `extract` 取出来 |

`T extends QualityProvider`：给一个没实现这个接口的定义类型登记载体**编译不过**。

要点：

- **注册顺序只有一条**：本模组自己的载体在 `QualityService` 类加载时的静态块里登记完，附属模组的载体排在后面。一次查询按登记顺序走完整个列表，先给出答案的那一个赢。
- **载体按注册顺序查询。** 多个 provider 适用于同一物品堆时，采用首个有效结果，不依赖物品组件的遍历顺序。
- **载体仅依赖物品堆。** 两个重载均不提供注册表访问器，因此不能在解析时回查其他注册表。
- **无效引用继续回退。** 载体返回未绑定的 holder 时，该层不提供品质，继续下一层解析。
- **定义类型只是"被问到"的入口**：真正读的是定义自己的 `defaultQuality()`，所以一个类型实现了接口、又登记了载体之后，它的每一条定义都自动参与第 2 层。

`QualityService` 对外的其余入口：

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `find(Provider access, ItemStack stack)` | 该物品堆解析出的档 | 三层顺序的唯一实现；空物品堆返回空值 |
| `set(stack, quality)` / `clear(stack)` | 写 / 移除覆盖组件 | `clear` 之后该物品堆先退回**它携带的定义**该层，再看注册表 `mxt:default_quality` |
| `hasOverride(stack)` | 堆上**有没有**那个组件 | 与"解析出档没有"是两个问题：没写组件也可能从定义或注册表 `mxt:default_quality` 读到档 |
| `canUse(user, stack)` / `check(user, stack)` | "能不能用"的校验 | `check` 给出 `Failure` 枚举；绑定条件、档位自己的 `condition`、丹药次数与冷却都在这里 |
| `modifier(...)` | 取品质的三个修正之一 | 是乘数；缺失、非有限或 ≤ 0 一律按 `DEFAULT_MODIFIER`（`1.0`） |
| `displayName(quality)` | 品质该档位自己的名字，套上它自己的颜色 | **列一个档位时的统一写法**（就是 `coloredName(quality, DefinitionText.name(quality))`）；`/quality get\|set\|upgrade`、灵根 / 体质列表与画符结算都走它 |
| `coloredName(quality, text)` | 给一段**别的**文本套上该档位的 `color` | 品质没写颜色就原样返回 |

使用 `set` 写入单个物品堆的品质覆盖值，不直接修改组件。需要统一的使用拒绝提示时，调用公开方法 `notifyCannotUse`。

## 灵气与资源 {#aura}

**灵气（`aura`）表示身份，资源（`resource`）表示数值。** 字段说明见 [aura](../datapack/json/aura.md)与 [resource](../../../library/saturn/data/resource.md)，坐标查询算法见[灵气计算](../technical/aura.md)。

### `AuraService` {#auraservice}

包 `com.iafenvoy.mxt.runtime.world`。"某坐标的灵气是多少"的**唯一解析器**：biome → dimension → 自定义区域 → 阵法覆写四层依次求解，再把环境池与该区块的可变存量合成最终答案。

坐标查询须在服务端执行。

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `getPositionAura(ServerLevel level, BlockPos pos)` | **坐标最终灵气**：环境池 + 该区块存量 + 周围方块的距离衰减贡献 + 阵法的 `max_bonus` 上限加成 | `/mxt aura query` 就是这个口径；内部会取 / 初始化该区块的灵气附件 |
| `getSensedAura(ServerLevel level, BlockPos pos)` | **环境浓度**：只算环境，**刻意不含区块存量** | 资源条的 `mxt:environment_concentration` 是这个口径；查不到区域定义时给空池，其余字段照带 |

写区块存量：

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `consume(Level level, BlockPos pos, Map<Holder<Aura>, Double> costs)` | 从该区块存量扣一笔灵气，返回扣成功没有 | **全有或全无**：任一项非有限、为负、或存量不足都返回 `false`，并且一点不扣 |
| `change(Level level, BlockPos pos, Map<Holder<Aura>, Double> amounts)` | 直接增减该区块存量（可为负） | 返回 `void`，**失败没有任何信号**（任一值非有限就整笔静默放弃）；**缺失的灵气永远不会被隐式创建** |
| `initialize(Level level, AuraChunkAttachment chunk, Resolved resolved, BlockPos pos)` | 把一层环境池写进区块存量并打上 template 标记 | 服务端写路径 |

结果类型：`AuraResult`包含 `Holder<Aura>` 到 `AuraPool` 的映射，以及规则、来源和 `SourceKind`。

要点：

- **"坐标最终灵气"与"环境浓度"是两个入口**：前者含区块存量，后者不含。两者的池子都**按 `Holder<Aura>` 分开**，而 `aura` 与 `resource` 一对一，所以**没有"给我某个 `resource` 的池子"这种入口**。
- `getPositionAura` 和 `getSensedAura` 返回只读快照，包含的每个池也只读。临时计算可调用池的 `copy()`。区块实际存量通过 `consume` 和 `change` 修改。
- **查询结果在同一 tick 内保持一致。** `AuraQueryCache` 按坐标与游戏刻缓存结果，每 tick 结束时失效。因此 `consume`、`change` 或阵法激活后的同刻查询仍可能返回旧值；需要即时结果时，应使用修改操作的返回值。详见[灵气计算](../technical/aura.md)。
- `supplied` 单独记"这份量里有多少来自脚下的方块发射器"，因为允许消耗脚下地形的消费者（例如抽取环境的阵法）必须先扣掉自己这一份，否则重复计账。
- **优先级是后者胜**：biome < dimension < 自定义区域 < 阵法覆写。dimension 绑定是"替换"biome，不是被 biome 压过——直接读那句英文注释的顺序容易读反。
- 阵法覆写只在有区域 holder 且是服务端时发 `AuraZoneEvent.Override`，被取消就保留低优先层；没有 holder 的覆写静默穿透。
- 客户端通过 `AuraClientState.latest()` 读取服务端最近一次发送的本地玩家采样。它返回 `Optional<Snapshot>`，可从中读取 `source()`、`actual()` 和 `environment()`。首次收包前、切换世界后或断线后返回空 Optional。采样中的映射和池是只读的，`AuraClientState.current()` 提供 HUD 使用的插值状态。

### `ResourceService` {#resourceservice}

`com.iafenvoy.saturn.runtime.resource.ResourceService` 按资源定义的边界执行 `initialize`、`change` 和 `regenerate`。服务端业务传入相应的 `ResourceHolderAttachment` 和公式上下文。使用 `resolveBounds(definition, context)` 可只读查询边界。资源定义、读取和批量扣款见 [Saturn 开发 API](../../../library/saturn/development/api.md) 与[消耗指南](../../../library/saturn/guides/costs.md)。

## 修炼与境界 {#cultivation}

### `CultivationService` {#cultivationservice}

包 `com.iafenvoy.mxt.runtime.cultivation`。纯静态工具类，修炼这条线的算术都在这。

**突破（唯一入口）**：

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `attempt(LivingEntity entity, CultivationAttachment spirit, ResourceHolderAttachment resources, Holder<Aura> aura, FormulaContext context, BooleanSupplier conditionsMet)` | 尝试突破到下一境界 | 这是本类里**唯一做服务端限定**的方法：客户端直接得到 `Failure.SERVER_ONLY`，不写日志 |
| `attempt(..., Identifier auraId, ...)` | 同上，灵气用 id 给出 | 解析不出灵气时给 `NO_NEXT_REALM` |

**进度与小境界**：

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `addProgress(LivingEntity, Holder<Aura>, double amount, FormulaContext)` | 加修为进度 | 返回**实际接受量**；非法 amount 或没有下一境界给 `0.0` |
| `addProgressForChain(...)` | 同上，可传实体或 `CultivationAttachment` | 两个重载 |
| `remainingProgressForChain(CultivationAttachment, Holder<Aura>, FormulaContext)` | 还差多少到下一境界 | |
| `minorStage(Holder<Aura>, CultivationAttachment, FormulaContext)` / `minorStage(RealmStage, double progress, FormulaContext)` | 当前小境界（**从 0 起**） | 分段算术只有这一处，内部有重入守卫；没有 `minor_stages` 或数值非法给 `NaN` |

**只读与管理**：

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `breakthroughStatusForChain(LivingEntity, Holder<Aura>, FormulaContext)` | 突破状态（到了没、条件满足没、是不是自动、进度区间） | 自动突破 tick 与信息面板共用同一个答案 |
| `pendingConditionsForChain(LivingEntity, Holder<Aura>)` | 还差哪些条件 | |
| `setRealm(CultivationAttachment spirit, Identifier target)` | 直接设置境界（管理员用） | 返回是否真的改了；**它没有实体参数，因此没有服务端检查** |

结果类型：`BreakthroughResult(advanced, failure, failedResource, costs)`、`BreakthroughStatus(reached, conditionsMet, automatic, minimumExperience, maximumExperience)`、`enum Failure {DISABLED, WRONG_AURA, NO_NEXT_REALM, INSUFFICIENT_PROGRESS, CONDITIONS, INSUFFICIENT_RESOURCE, INVALID_FORMULA, CANCELLED, SERVER_ONLY}`。

要点：

- **边界不一致**：只有 `attempt` 挡客户端；`addProgress*` / `setRealm` / `minorStage` 都不检查，在客户端调会真的写附件。
- 内容声明的条件在扣费前评估；条件不满足时不消耗资源。
- `INVALID_FORMULA` 同时兼任"一切非资源不足的扣费失败"的归一化出口；`failedResource` 只在扣费阶段资源不足时非空。
- `Failure.DISABLED` 只有脚本桥会产出（`MxtKubeJsApi.tryBreakthrough` 在灵气 id 解析不到时），`attempt` 自己不产出它。
- `Failure.MAX_PROGRESS` 已于 2026-09-25 **删除**（它是一条走不到的分支）：进度上限不可能成为拒绝突破的理由——`threshold()` 要求某一段的 `max_experience ≥ breakthrough_exp`，所以进度被顶在 `max_experience` 时必然已经满足 `progress ≥ breakthrough_exp`，此时只会因条件、代价或取消而失败。内联的 `Failure` 分支若写了它，编译期会报错。

### `CultivationRanks` {#cultivationranks}

包 `com.iafenvoy.mxt.runtime.cultivation`。回答"这个身体在**这条 aura 链**上排第几"，是链序号的唯一出口。

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `realmRank(CultivationAttachment spirit, Holder<Aura> aura)` | 该实体在**这条 aura 链**上的境界序号，**凡人算作 `0`、首境界是 `1`，往上递增** | 当前阶段不在链上给 `-1`；链上没有首境界（或那条首境界没被链走到）也给 `-1`，**不是 `0`**，否则破链的头会排在凡人之上 |

要点：

- 序号**把凡人算进来**，所以凡人不是"首境界"的别名：`0` 与 `1` 是两个不同的数，公式能分辨"还没进任何一个大境界"和"在第一重的开头"。
- 排名只来自那份共享索引（`DatapackCache`）走出来的链：索引里没有该链就给 `-1`——链本身没走通（断链、分叉、成环）与索引还没建立（世界尚未加载，或刚退出世界）都是这一种。
- 凡人那一支**不查索引**：没进过任何大境界是身体自己的事实，与链有没有被索引无关，所以只要这个灵气声明了 `first_realm` 就是 `0`（没声明 `first_realm` 则无处可去，给 `-1`）。
- 链内比较（`DatapackCache.isRealmAtLeast`）用的是**未经这层偏移**的原始下标，两侧同时比较，所以加不加这个 `1` 结论相同。

### `LifespanApi` {#lifespanservice}

寿元和转生方法见[转生 Java API](../../reincarnation/java.md#api)。觅仙途的突破增寿通过[境界阶段定义](../datapack/json/realm_stage.md)配置。

### `AbilityService` {#abilityservice}

`com.iafenvoy.saturn.runtime.ability` 提供 `AbilityService` 与 `AbilityActivationService`。服务端的轮盘和脚本通过后者受理激活，施放、持续动作与消耗由 Saturn 结算。技能类型、授予来源与运行接口见 [Saturn 开发 API](../../../library/saturn/development/api.md) 和[技能类型](../../../library/saturn/types/ability.md)。MiXianTu 的数据包可额外配置[元素亲和](../datapack/json/ability_affinity.md)。

### 暂停闭关与确认恢复

在 NeoForge 游戏事件总线上监听以下事件，用 `event.cultivator.playerId()` 识别玩家。

- 取消 `OfflineCultivationEvent.BeforeTick` 只暂停这一刻的普通离线修炼。该会话不分配灵气、不扣费、不增加收益和游标。冻结期间每刻取消，解除后自然继续。显式加速另由 `CultivationAdvanceEvent` 控制。
- `OfflineCultivationEvent.BeforeResume` 在写入玩家前触发。`event.sessionId` 是会话 UUID，`event.lastApplied` 是待恢复快照的可选加速凭据。此时修炼对象指向在线玩家。
- 取消恢复会保留原会话，停止该成员的普通修炼和新加速。重登和重启都不会自动解除。原有 `Resume` 在实际应用后触发。

在服务端线程确认数据安全后，用 `OfflineCultivationService.deferredSession(server, memberId)` 查找待确认会话。核对编号后调用 `OfflineCultivationService.retryResume(player, sessionId)`。仅当前在线玩家和匹配的会话可重试，重试再次触发恢复前事件。返回 `true` 表示已应用。

## 伤害 {#damage}

### `DamageCalculationService` {#damagecalculationservice}

包 `com.iafenvoy.mxt.runtime.damage`。**这一击的唯一结算管线**：成形在攻击方（`outgoing`），减免在受击方（`incoming`）。两层为什么必须分开、数据包里如何写元素，见[伤害系统](../technical/damage.md)。

**唯一施放入口**：

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `deal(@Nullable Entity attacker, Entity target, double amount, Optional<Holder<DamageType>> damageType, @Nullable FormulaContext context)` | 本模组自己造成伤害时**唯一该调的方法**：自己建 `DamageSource`、判 `mxt:no_bonus` 直通、跑第一层、再交给原版 `hurtServer` | 客户端（目标不在 `ServerLevel`）与非有限 / 非正的金额都返回 `0.0D`；`damageType` 参数不可为 `null`，没有类型就传 `Optional.empty()`；返回的是**成形值**、未经原版减免（护甲、无敌帧），它不是"实际扣了多少血" |

**第一层：攻击方成形（纯计算，不落伤害）**：

| 方法 | 作用 |
| --- | --- |
| `outgoing(@Nullable Entity attacker, Entity target, double amount, @Nullable FormulaContext context, Set<Holder<Element>> elements)` | 基础值 × `damage_multiplier` × `element_modifier` × 自冲突 ×（攻击方 `damage_dealt_multiplier` × 这一击对目标灵根的 `overcomes`） |
| `outgoing(...)`（不传 `elements` 的简写） | 没声明伤害类型时，这一击的元素取攻击者自己的灵根元素 |
| `selfConflictMultiplier(@Nullable Entity attacker)` | 主手物品元素与在效灵根 `conflicting_elements` 相冲时的倍率；每个元素**只乘一次**（多少条灵根冲突都不叠乘） |
| `physiqueMultiplier(@Nullable Entity entity, boolean dealt)` | 在效体质的 `damage_dealt_multiplier`（`dealt=true`）/ `damage_taken_multiplier`（`dealt=false`），多条相乘；一律用**持有者自己的**公式上下文 |
| `masteryMultiplier(@Nullable FormulaContext context)` / `elementMultiplier(@Nullable FormulaContext context)` | 读 `damage_multiplier` / `element_modifier`；缺省与非法值按 `1.0`，**写 `0` 是被尊重的**（不是"没写"）。注意技能施放不再写 `element_modifier`：亲和倍率并进了 `damage_multiplier`，这个入口只给别的调用方显式设值时用 |

**第二层：受击方减免（纯计算）与工具**：

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `incoming(LivingEntity target, Set<Holder<Element>> attacking, double amount)` | × 受击方 `adapted_to` × 受击方 `damage_taken_multiplier` | 主重载；**只有 `DamageEventBridge` 在 `LivingIncomingDamageEvent` 里调它一次**，别自己再调一遍（那等于二次减免） |
| `incoming(LivingEntity target, DamageSource source, double amount)` / `incoming(LivingEntity target, @Nullable Entity attacker, double amount)` | 从伤害来源或攻击者反推元素再减免 | 上面那个主重载的两个简写 |
| `adaptationMultiplier(LivingEntity target, Set<Holder<Element>> attacking)` | 受击方的 `adapted_to` | 被克制是攻击方的便宜，受击侧不再加一次 |
| `overcomeMultiplier(Set<Holder<Element>> attacking, Entity target)` | 攻击方元素对目标灵根的 `overcomes` | 每一对匹配都相乘（两个元素都克制就都算） |
| `attachmentMultiplier(LivingEntity target)` | 受击者携带的**法器**的 `attachment_multiplier` 连乘 | 只缩放这一击留下的**元素附着量**，不影响元素反应的效果 |
| `bypasses(DamageSource source)` | 这个伤害类型在不在 `mxt:no_bonus` 里 | 直通＝不乘任何因子、不留元素，但**原版自己的减免照旧**——它是"不归本模组加成口径管"，不是免疫 |
| `source(Level level, @Nullable Entity attacker, Optional<Holder<DamageType>> damageType)` | 造这一击的 `DamageSource` | **归因在这里定**（玩家 → `playerAttack`、生物 → `mobAttack`、都没有 → `generic`）；调用方自己建 source 会丢击杀归属 |

公开常量：`DAMAGE_MULTIPLIER` 与 `ELEMENT_MODIFIER`（公式上下文里的两个变量名；施放只写前者）、`NO_BONUS`（`TagKey<DamageType>`）。

### `DamageElements` {#damageelements}

包 `com.iafenvoy.mxt.runtime.damage`。回答"**这一击是什么元素**"，并给两层提供**同一次**读取。

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `strike(Level level, Optional<Holder<DamageType>> type, @Nullable Entity attacker)` / `strike(DamageSource source)` | 这一击的元素集合 | **管线与伤害条件共用的唯一规则**：伤害类型被元素认领就是那些元素，没人认领就回落到攻击者灵根 |
| `reading(Level level, ...)` / `reading(DamageSource source)` | 元素 + 来源 + 每个元素会留多少附着量 | 三个字段来自**同一次**注册表查询；减免与元素附着必须共用这一次读取，否则两个数不同步 |
| `of(RegistryAccess access, Holder<DamageType> type)` / `of(DamageSource source)` | **谁认领了这个伤害类型**（不含回落） | 没人认领给**空集**；建索引时读的就是各元素定义自己的 `damage_types` |
| `typeOf(RegistryAccess access, Holder<Element> element)` | 取该元素 `damage_types` 里第一条能解析出来的类型 | 标签形式会展开成第一个匹配元素 |
| `resolveType(RegistryAccess access, List<Either<Holder<Element>, TagKey<Element>>> elements, Optional<Holder<DamageType>> damageType)` | 决定一次声明式打击该以什么类型出行 | 空结果 = 保持它原本的读取（攻击者灵根）；声明失败只警告，**绝不让加载失败** |
| `checkDeclaration(RegistryAccess access, ...)` | 校验声明的元素确实认领了这个类型 | **首次使用时检查**，不在加载期（注册表是并行解码的，加载期检查会让同一个包时过时不过） |

类型：`Strike(elements, attachment, origin)`、`Claim(element, attachment)`，以及 `enum Origin {TYPE, ROOTS}`——`attaches()` 说明这一击会不会在目标身上留下附着，**元素反应只由 TYPE 启动**。

要点：

- 一击的元素**必须能从 `DamageSource` 读出来**：减免层手里只有它。
- 缓存按**伤害类型 `Registry` 实例**开键（元素表与伤害类型表在同一步重载，一个键同时察觉两者）；`/reload` 不换实例，所以缓存不会失效也不该失效，上限 4 张注册表。
- 同一个伤害类型被多个元素认领时**每条认领都相乘**，建索引时会打一条警告。

## 阵法 {#formation}

### `FormationActionType` 与 `MxtFormationActionTypes` {#formationactiontype}

阵法框架（结构、半径、消耗）在 `Formation` 上，"这个阵法干什么"由它的 `actions` 列表决定，而列表里每一项就是一个**功能模块**。

- `FormationActionType`（`com.iafenvoy.mxt.data.formation`）是模块的形状：一个 `codec()`，加一个按 JSON 的 `"type"` 字段分派的 `CODEC`（必须是 `Codec` 而不是 `MapCodec`，因为阵法持有的是模块**列表**），外加四个可选的节拍方法 `activate` / `tick` / `interval` / `inactivate`——激活、每个周期与拆除这三个时刻现在也是模块。
- 分派表 `mxt:formation_action_type` 是**固有注册表**（默认项 `empty`），经 `NewRegistryEvent` 在代码里静态注册，**不在 `MxtDatapackRegistries` 那批数据包注册表里**。
- 于是：**数据包能自由新增 `mxt:formation` 条目（模块组合与参数），但新增不了模块类型**。多加一种模块 = 一条记录 + 一次 `DeferredRegister` 注册，模块自己实现那几个节拍，`data` 包因此可以直接调运行时服务。
- 现在合法 `type` 有 10 个，都登记在 `MxtFormationActionTypes`：`mxt:empty`（`EMPTY`，也是分派表默认项）、`mxt:attack`（`ATTACK`）、`mxt:buff`（`BUFF`）、`mxt:aura`（`AURA`）、`mxt:protection`（`PROTECTION`）、`mxt:particle`（`PARTICLE`）、`mxt:send_message`（`SEND_MESSAGE`）、`mxt:activate`（`ACTIVATE`）、`mxt:tick`（`TICK`）、`mxt:inactivate`（`INACTIVATE`）。
- 注册只经 `MxtFormationActionTypes.REGISTRY` 一次，**别在别处再注册一遍，也别另建第二张阵法模块表**。

### `FormationProtection` {#formationprotection}

包 `com.iafenvoy.mxt.runtime.formation`。"阵法里的护持（ward）禁不禁止这个动作"的**唯一判定点**：破坏、放置、使用、交互、攻击、爆炸、怪物破坏都问同一个问题、拿同一个答案。

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `prevented(ServerLevel level, Action action, @Nullable BlockPos target, @Nullable UUID actorId)` | 这个动作在这个位置 / 这个行为者上是否被拦下 | `true` = 禁止。收的是 **UUID** 而不是玩家或实体：服务端审计在没有在线玩家时也要能跑规则；`actorId == null` 是合法的（爆炸、怪物破坏） |
| `covers(ProtectionFormationAction ward, Action action)` | 这个护持的哪个开关管这个动作 | 与数据包字段一对一（`block_break` → `BREAK`，等等） |
| `hasProtection(Formation definition)` | 该定义里有没有护持模块 | 纯定义查询，不看世界 |
| `delegationHandsOver()` | "委托给领地插件"此刻是否真的让位 | 服务端配置「兼容 → 委派需领地保护」关着，或者领地插件确实在保护 |
| `claimsOnlyRefuses(ServerLevel level, BlockPos controller)` | `claims_only` 模式下这里是否因"没领地"而拒绝 | 没装领地插件时是**失效**（打一条警告）而不是报错——不能因操作员无法满足的原因让阵法放不下去 |
| `foreignClaimRefuses(ServerLevel level, BlockPos controller, @Nullable UUID actorId)` | 护持要立到别人已认领的地上时是否拒绝 | 需要服务端配置「兼容 → 立阵需许可」开着且装了领地插件，否则直接放行；权限本身去问领地插件，**不复刻它的规则**（第二份实现会漂移） |
| `warnIfDelegationFallsBack(Identifier id, Formation definition)` | 激活时提醒"声明说委托给领地插件，没有领地保护，自家标志位仍然生效" | 每个定义只提醒一次 |

`FormationProtection.Action` 是调用方与判定点之间的**唯一词汇表**：`BREAK`、`PLACE`、`INTERACT`、`EXPLOSION`、`MOB_GRIEFING`、`ENTITY_INTERACT`、`ATTACK_ENTITY`、`ITEM_USE`。新增一种动作＝这里加值 + `covers` 加分支 + 数据包标志位，三处必须同改。

要点：

- **判定同时看动作两端**：行为者位置**或**目标位置在半径内，这个护持就适用；目标为空时仍可凭行为者位置拒绝。
- **豁免顺序**：行为者为空不豁免；护持**没有主人时谁都不豁免**；行为者**在归属名单上** → 豁免（名单上的每一位都算阵主）；只有护持声明了 `spare_friends` **且**服务端配置「阵法 → 敌我识别」开着，才会去问 `FriendService.identify(...) == TRUE`（逐位阵主都问一遍）；任何好友源都认不出的实体一律被拦。
- 让位成立时这个护持**完全不管**（跳过，不是降级），触发它的有两条独立路径：模块自己声明 `delegate_to_claims`，或者 `claim_linkage == claims_precedence` 且控制点区块已被认领。
- 领地只按**控制点所在的那个区块**问，这样横跨边界的护持不会被两套规则同时管。
- **别在事件订阅者里再写一套护持判定**。

## 敌我识别 {#friends}

### `FriendService` {#friendservice}

包 `com.iafenvoy.mxt.runtime.friend`。"**这个是不是我的人**"的唯一提问入口：友伤、护持豁免、AI 判断都走它。机制与名单命令见[敌我识别系统](../technical/identification.md)。

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `isFriend(Entity judge, Entity candidate)` | 布尔化的答案 | 只有 `TRUE` 算"是"；`DEFAULT` 与 `FALSE` 都算否 |
| `identify(Entity judge, Entity candidate)` | 三态判定 | 转下面那个 |
| `identify(UUID judgeId, @Nullable Entity judge, Entity candidate)` | 三态判定，**裁判可以离线** | 先发 `FriendEvent.Relation`，没人表态才回落内置好友名单 |
| `builtin(Entity judge, Entity candidate)` / `builtin(UUID judgeId, @Nullable Entity judge, Entity candidate)` | 直接问内置好友名单，**不发事件** | 可以安全地在 `Relation` 监听器里调——这正是"名单 + 我自己追加的"能表达出来的原因 |

要点：

- **不记忆化**：每次调用都会发一次事件，而监听器有权查世界。同一个 tick 里反复问的调用方要自己存答案。
- 内置判定的顺序是：自己永远是自己的人 → 裁判没加载就查 `FriendCache`（离线镜像）→ 裁判不是玩家就是 `FALSE`（只有玩家能有名单）→ 否则读好友附件（用 `getExistingData`，**只读，不创建空附件**）。
- 这个类**自己没有端判定**，事件照发；客户端别指望它给权威答案。

### `FriendEvent` {#friendevent}

包 `com.iafenvoy.mxt.event`。好友系统的识别钩子，**发布在 `NeoForge.EVENT_BUS` 上**（不是模组总线），而且实际被发布的是嵌套的 `FriendEvent.Relation`——订阅要点名它。

| 成员 | 作用 | 备注 |
| --- | --- | --- |
| `Relation(UUID judgeId, @Nullable Entity judge, Entity candidate)` / `Relation(Entity judge, Entity candidate)` | 构造 | 公开构造器，外部可以自己发一条 |
| `getJudgeId()` | 裁判 UUID | **永远有值**——数据存在服务端管理器里的好友源（队伍、阵营）因此在玩家离线时也能作答 |
| `getJudge()` | 裁判实体 | **离线时为空**，这是设计要求而不是错误 |
| `getCandidate()` | 被判定者 | |
| `setResult(TriState)` | 写下本监听器的判断 | `TRUE` = 当成我的人；`FALSE` = 不是，**不管名单如何说**（压过包括玩家自己名单在内的一切来源）；`DEFAULT` = 交回名单 |
| `getResult()` / `isAnswered()` | 读当前结论 / 是否已经有人表态 | `FriendService` 只在 `isAnswered()` 为真时采信事件 |

要点：

- **它不是可取消事件**：要否决就 `setResult(FALSE)`。
- `result` 是**单个可变字段**：后表态的覆盖先表态的，没有聚合、也没有"仅检查一次"的守卫。想表达"在名单基础上再追加"，就在监听器里自己调 `FriendService.builtin(...)` 再合并。
- 别在监听器里再 post 一次 `Relation`（会绕回 `identify`）。

## 货币 {#currency}

### `CurrencyValueService` {#currencyvalueservice}

包 `com.iafenvoy.mxt.runtime.economy`。物品本位货币定义的**服务端读取 API**：只算价值、给兑换报价，**不扣费**——货币不是消耗。格式见 [currency](../datapack/json/currency.md)。

| 方法 | 作用 | 备注 |
| --- | --- | --- |
| `unitValue(Item item)` / `unitValue(ItemStack stack)` | 单件单价 | 需要当前服务端；取不到给 `OptionalLong.empty()`，不抛异常也不写日志 |
| `unitValue(Provider access, ...)`（含带持有者与 `FormulaContext` 的重载） | 显式注册表 / 带持有者版 | **空堆给 `of(0L)`**；只有带 `FormulaContext` 的那个重载把上下文一路传进 `unavailable_when` 判定与品质倍率 |
| `value(ItemStack stack)` / `value(@Nullable Entity holder, ItemStack stack)` | 整堆价值 = 单价 × 数量 | 单价查不到、或相乘越过 `Long.MAX_VALUE` 一律给 empty，**绝不截断夹取** |
| `totalValue(Collection<ItemStack> stacks)` | 一堆堆的总价值 | 任一堆不是货币、或累加溢出 → empty |
| `exchangeOffers(ItemStack input)`（以及注册表版与带持有者版） | 这个输入能换到哪些报价 | 只取**这件物品认领到的（`priority` 最大的）**定义的 `exchanges` 并摊平；选中定义不可用时为空，没有服务端也给空列表 |
| `isExchangeInput(RegistryAccess registryAccess, ItemStack input)` | 这堆能不能放进兑换输入格（**还不看数量够不够**） | 要求认领这件物品的选中定义可用且 `exchanges` 非空 |
| `definition(Provider access, ItemStack stack)` | 只按 matcher 找货币定义 | **不判可用性**——别拿 `isPresent()` 当"能用" |
| `unavailableReason(Provider access, @Nullable Entity holder, ItemStack stack)` | 它为什么不可用 | `holder == null` 时**恒为 empty**（"没有持有者"就问不出原因）；取 `unavailable_when` 里第一条条件为真的条目 |

`ExchangeOffer(output, cost)` 是一条报价：`output()` 返回的是**拷贝**，可以直接改而不污染别的报价。

`CurrencyValue.unavailableWhen` 是一列 `DescribedEntry<ItemCondition>`（形状与绑定表的 `conditions` 同一个）**不是枚举**——"有哪些取值"由数据包的 `unavailable_when` 列表决定，那段 `description` 是给玩家看的可翻译文本而不是错误码。

要点：

- **`empty` 与 `0L` 是两种结论**：`empty` = 不是货币 / 没有服务端 / 溢出 / 找不到定义；`0L` = 是货币，但空堆或当前不可用；兑换那边"没有报价"表现为**空列表**。
- **不带持有者的查询会把任何写了 `unavailable_when` 的定义当成不可用**（内部要求那份列表为空）；要按条件判定就传 holder。
- 货币品质倍率仅使用被计价物品解析出的 `value_multiplier`。乘积小于 `1`、超过 `long` 上限或非有限时，保留原声明面值，不执行边界截断。

## 运行期物品使用 {#itemusecycles}

`com.iafenvoy.saturn.api.ItemUseCycle` 描述长按或消费用途。在 NeoForge 游戏事件总线上监听 `com.iafenvoy.saturn.event.ResolveItemUseCycleEvent`，按持有者与物品堆调用 `claim(cycle)`。第一个成功认领的用途生效。MiXianTu 的内置 Hold 使用 HIGH 优先级，丹药回退使用 NORMAL。

会话由 `com.iafenvoy.saturn.runtime.hold.ItemUseCycles` 管理。回调、原版优先级与堆叠约束见 [Saturn 开发 API](../../../library/saturn/development/api.md)。

## 服务端与客户端的边界 {#boundary}

这一节把散在各处的边界收在一处——上面每个入口只讲它自己的例外。

- **只有服务端会结算**：扣费、修炼进度、突破、技能、伤害、阵法、货币价值都是服务端事实。客户端调用顶多得到"什么都没发生"的返回值。
- 附属模组应在服务端调用结算服务，并在交互入口校验执行端。具体的客户端读写行为请以各入口契约为准。
- 客户端只使用当前客户端世界的同步注册表访问器。世界灵气显示读取本地玩家快照。
- **失败用结果记录，不用异常**：所有 `*Result` 记录（`UseResult`、`GateResult`、`BreakthroughResult` …）都带一个 `Failure` 枚举与可选的 `failedResource`，正常拒绝不会抛异常。
- **客户端只发意图**：新增交互时只传 id 与选择，服务端自己重新解析定义再判定，见[网络协议与服务端权威](./network.md)。
