---
title: 原生任务与动态委托
---

## 任务卡片

适用于 Minecraft 26.1.2、NeoForge 和 System 1.0-beta.8。绑定启用了 `system:quest` 的系统后，输入 `/system quests` 打开助手中的集合卡片。原生任务无需模型或 FTB Quests。数据包作者需提供任务定义，空列表时先检查模块、可见条件和数据包加载日志。

1. 在任务搜索框输入关键词或组合筛选，例如 `source:system:quest state:active sort:progress`。每页最多 12 项。空查询默认隐藏历史记录。
2. 用 `chapter:example:start` 或 `group:town` 缩小范围。用 `state:history` 查看历史，`state:tracked` 查看追踪，`state:expiring sort:deadline` 查看限时任务。来源提供距离时可用 `state:nearby sort:distance` 查找 256 格以内的目标。
3. 点击条目或在助手输入 `/view 1` 查看详情。编号依赖当前列表，翻页后请重新核对。按卡片操作接取、交付、领取。需要当面交付的委托请与发布者交互。
4. 固定多张任务卡片，在 HUD 上查看进度。取消固定可关闭对应卡片。用 `/saturn hud open` 调整位置和显隐。聊天中的旧记录可能保留历史文本，操作失效后重新查询。

## 制作数据包

数据包版本为 `101.1`。创建 `data/example/system/quest_chapter/start.json`，内容为 `{"title":"Start","order":0}`。将下面的任务保存为 `data/example/system/quest/iron.json`，对应 ID 为 `example:iron`。修改注册表条目后重启服务器。

```json
{
  "title": {"translate":"item.minecraft.iron_ingot"},
  "description": "Collect three ingots and confirm delivery.",
  "chapter": "example:start",
  "rules": {"track":true},
  "objectives": [{
    "id":"iron", "title":"Iron", "count":3,
    "target":{"type":"system:submit","item":{"items":"minecraft:iron_ingot"},"partial":true}
  }],
  "reward":{"id":"minecraft:emerald","count":1}
}
```

只有 `title` 和 `objectives` 必填，空列表在接取时完成。`requires` 填前置 ID 数组，互斥分支在两侧配置 `excludes`。用 `display_condition` 保护秘密，`condition` 限制操作。锁定任务默认公开，设置 `rules.hidden_until_unlocked` 可隐藏。配置 `rules.policy.clue` 后锁定时仅展示线索，但仍下发 ID，请勿在 ID 里写秘密。

每个目标需提供唯一的 `id`、`title` 和 `target`，数量 `count` 默认 1。`latch:true` 锁定已满足的目标。顶层 `combination` 可选默认的 `system:all`、`system:any`、配合 `threshold` 的 `system:at_least`，或分阶段执行的 `system:sequence`。最多 64 个目标。

- `system:hold`、`submit`、`acquire`、`craft`、`use` 使用原版 `item` 谓词，支持标签与组件。持有读取实时背包，获得累计拾取和合成，可用 `include_existing` 计入已有物品。使用统计完成使用事件。提交默认消耗，`consume:false` 只核验一次，分批提交必须消耗。
- `kill`、`break`、`place`、`interact`、`dimension`、`structure`、`advancement`、`resource`、`ability`、`quest`、`event`、`external` 均需加 `system:` 前缀，并填写 `key` ID。事件累计增量，外部目标读取注册的实时值。
- `system:region` 填写 `dimension`、三个整数的 `center` 和 `radius`。`system:condition` 填 Saturn 的 `condition`。`system:manual` 需要确认，`system:wait` 按时钟单位计算经过的时间。

在 `rules` 下按需启用 `auto`、`track`、`repeat`、`auto_claim`、`shared`。默认允许放弃和重接。自动接取不能同时自动重复。共享进度使用累计目标，指定 `policy.team` 为注册的队伍解析器可按队伍统计。个人 WORLD 任务可设 `policy.first` 限制首个完成者。同一个 `policy.pool` ID 下按世界种子、玩家身份及 `policy.weight`（默认 1）选一个静态条目。保持池成员稳定。用 `policy.notify:false` 关闭完成聊天提示。

### 字段权限

在 `rules.access` 中按字段填写 Saturn 实体条件。例如用 `reward` 控制奖励可见性，用 `claim` 独立限制领取。服务端可通过 `api.access.register((player, instance, field) -> permissions.allows(player, instance, field))` 添加判定，其中 `permissions` 由接入方提供。所有判定均需允许，异常时拒绝。需要保密的内容不要写入公开标题或占位符。

## 服务端接入

模块初始化后在服务端主线程调用 `com.iafenvoy.system.quest.QuestPlatform`，每台服务器注册一次服务。将上文铁锭任务复制到 `data/example/system/quest/order.json`，在 `rules` 内加入 `"template":true`。模板本身不会出现在任务列表中。每个实例使用唯一 ID，只发布一次。

管理员或数据包函数可执行 `/system offers publish example:order_17 example:order example:board 3 24000`，发布三个名额、有效期 24000 游戏刻的远程委托。最后一个参数为 0 时不限时。用 `/system offers withdraw example:order_17` 撤销。实例 ID 不可复用。

```java
var api = QuestPlatform.get(server);
api.clock(Identifier.parse("example:days"), p -> calendar.currentDay());
api.progress(Identifier.parse("example:level"), p -> ranks.level(p));
api.team(Identifier.parse("example:party"), p -> parties.stableId(p));
api.listen(change -> audit.record(change));
var id = Identifier.parse("example:order_17");
var offer = api.publishFor(id, Identifier.parse("example:order"), "vendor_12",
        1, 24000L, true);
var view = api.view(player, id);
if (view.accept()) api.act(player, id, view.revision(), "accept");
api.pin(player, id, true);
```

其中 `calendar`、`ranks`、`parties`、`audit` 由接入方实现。交互时调用 `api.deliver(player, id, api.view(player, id).revision(), guard)`，服务端守卫必须检查发布者身份、维度、距离和权限。通过 `api.offer(id)` 获取最新版本，交给 `revise`、`withdraw` 或 `resolveByNpc`。最后一种直接关闭需求，无需假玩家，也不给玩家发奖。`OfferTerms` 可配置公开文本、仅服务端可读的地点与参数、阶段和可选物品报酬。接取点半径为五格。有人接取后锁定报酬。调用 `api.pin(player, id, false)` 取消固定。同一来源和 ID 由已有追踪机制刷新。用 `api.invalidate(player)` 清除助手选择缓存。

用稳定业务 ID 标识发布者。用 `invalidatePublisher` 暂停失效发布者的委托，`takeover` 交给继任者，`resize` 调整名额与预留 UUID。写入时带最新实例版本，失败后重新读取。用 `findOffers` 查询服务端候选，再调用 `recommend` 对一页最多 64 个实例评分。不要把原始候选直接下发。可用 `api.random` 接入候选池随机源。

`OfferTerms.parameters` 是字符串映射。例如 `{"count.iron":"6","xp":"20","town":"North"}` 覆盖目标 iron 的数量及经验，公开文本里可写 `${town}`。不要在占位符中引用机密。用 `api.interaction(player, id, guard)` 创建一次性交互回调，守卫在执行时复核身份和距离。

### 外部权威与奖励

外部持有真实任务状态时，实现 `QuestProvider.source/query/find/detail`，按需实现 `Tracking`、`Lifecycle`、`Submission`、`Guides`、`Rewards`。在工作流模块中返回 `QuestWorkflows.install(context, provider)`。用 `source().key(localId)` 生成标识，返回 DTO 前先脱敏，在服务端重验版本，追踪方法只读。混合任务可用 `api.event(player, key, amount)` 或已注册的进度读取器。

### 交付与结算

`system:all` 按定义顺序为可提交物品目标分配背包数量，同一件物品只分配一次。宽泛谓词可能先占用特定材料，请优先排列严格谓词。其他组合每次选一个。确认单绑定玩家会话、任务、版本和槽位内容，60 秒后过期。部分交付使用 `partial:true`。扣除时重新核对组件与数量，写进度异常时恢复所扣栈。

用 `reward` 发一栈物品，`xp` 发经验点。背包没有空槽时保留待领取。WORLD 任务可在 `rules.policy.settlement` 下配置 Saturn 的 `costs` 和 `actions` 数组，各最多 36 项，分别使用 `Cost.CODEC` 和 `EntityAction.CODEC`。费用在领奖时通过报价确认，不能开启 `auto_claim`。动作由可信数据包定义，执行顺序为费用、物品、经验、动作。通用动作没有统一的结果查询。

外部发奖单独设置 `rules.policy.payout`，注册 `api.payout(key, (p, quest, receipt) -> backend.grantOnce(p, quest, receipt))`。不能混用其他奖励或结算费用。后端须持久去重，对已成功的回执返回 true。回执包含世界域、玩家、任务实例、开始时间、轮次修订和时间线。后端异常后再次领取沿用同一回执。

可信服务端可调用 `Settlement.recovery(api, player, id)` 查询待处理记录。`applied` 重试只补记完成。`recovery_pending` 禁止自动重放。核实全部到账后调用 `Settlement.resolve(api, player, id, receipt, true)`，确认未执行或完整补偿后才可传 false。玩家文件、世界与外部存储独立刷盘，异常退出可能丢失未刷盘记录。不可逆业务需要外部持久回执与对账。

### 注册目标

```java
record Above(int y) implements Objective {
    static final MapCodec<Above> TYPE = Codec.INT.fieldOf("y").xmap(Above::new, Above::y);
    public MapCodec<Above> codec() { return TYPE; }
    public long read(Context ctx, long saved) {
        return ctx.player().getY() >= y ? 1 : 0;
    }
}
// In the mod constructor
var targets = DeferredRegister.create(SystemResourceKeys.OBJECTIVE, "example");
targets.register("above", () -> Above.TYPE);
targets.register(modBus);
```

目标填写 `{"type":"example:above","y":80}`。组合策略同理，将 `Combination` 注册到 `SystemResourceKeys.COMBINATION`。两个注册表 ID 为 `system:quest_objective` 和 `system:quest_combination`。

## 时间与回档

`rules.clock` 默认使用 `system:game_time` 游戏刻，另有 `system:play_time` 玩家在线刻和 `system:real_time` 毫秒。任务 `duration` 从接取开始，零表示不限时。`publishFor` 从发布时起按模板时钟计算时长，`publish` 接收绝对截止值。委托需要支持空玩家参数的世界时钟。

实现 `QuestPlatform.Clock.now`。在数据就绪前令 `initialized` 返回 false。用 `watermark` 报告已结算时刻，落后于当前时刻时暂缓处理。用 `timeline` 区分时间线，`version` 使旧操作过期，`unit` 和 `format` 描述单位与剩余时间。跳时后在服务器线程调用 `api.clockChanged(clockId)`。异步工作开始前捕获 `api.guard(action)`，完成后回主线程调用一次，并复核在线玩家与权限。

| 域 | 恢复方式 |
| --- | --- |
| WORLD | 默认。停服后连同世界恢复 `data/system/quests.dat`，包含委托、共享进度及世界回执。 |
| PLAYER_PERSISTENT | `rules.persistent:true`。由存档管理方单独保留该世界的 `system/players` 玩家文件。建议仅存知识，将当世奖励放进独立 WORLD 任务。 |
| SESSION | `rules.session:true`。仅存在线会话，重连失效。 |
| EXTERNAL | 提供方负责玩家与世界隔离、恢复和长期奖励去重。 |

在停服状态下成套恢复世界文件。在线时间线切换调用 `api.resetTimeline()` 废弃旧回调，这个通知不会重新读取磁盘。重连后重新查询任务和追踪，丢弃旧确认单。

## 从 FTB Quests 迁移

| FTB Quests | System |
| --- | --- |
| 章节与依赖 | `quest_chapter`, `requires`, 前置条件 |
| 物品任务 | `hold`, `acquire`, `submit` |
| 队伍进度 | `shared` 配合队伍解析器 |
| 奖励 | 单栈物品、经验或自定义奖励 |
| 已有存档与自定义布局 | 手动迁移 |

迁移期间可保留可选兼容模块。现有完成记录需要手动迁移，不会自动转换或同步。

## beta.8 接入与迁移

Minecraft 26.1.2，Java 25，NeoForge 26.1.2.130，Saturn 1.7.0，ApricityUI 1.3.3。两端同时更新 System。开发坐标为 `com.iafenvoy.system:System:1.0-beta.8`。保留 beta.7 坐标。新增字段可省略，旧构造器仍可调用。新增网络包需要同步升级，按 record 分量做模式匹配的代码要适配 QuestPolicy、QuestRun 和 QuestLifecycleOutput 的新增分量。旧任务卡历史和缓存会被过滤。升级前备份世界、玩家数据、外部账本及意图目录。

### 只读情报

在服务器线程、任务模块已初始化后每个服务器实例调用一次 `Bulletin.install(server)`。绑定含 `system:quest` 的系统，以 `source:intel` 搜索。示例隐藏旁观者信息。

```java
import com.iafenvoy.system.quest.QuestIntel;
import com.iafenvoy.system.quest.QuestPlatform;
import net.minecraft.resources.Identifier;
import net.minecraft.server.MinecraftServer;
import java.util.List;
import java.util.Optional;

public final class Bulletin {
    public static void install(MinecraftServer server) {
        var api = QuestPlatform.get(server);
        api.intel.register("example", player -> player.isSpectator() ? List.of() :
                List.of(new QuestIntel.Entry(Identifier.parse("example:report"), 1,
                        "North gate", "The road is open.", "News", "Gatehouse",
                        "Observation", "High", Identifier.parse("system:game_time"),
                        0, 0, Optional.empty())));
    }
}
```

外部 Provider 每次只返回当前玩家可见的字段。稳定 ID 属于注册命名空间，版本随更正递增。时间为指定时钟单位，获知时刻包含在有效区间内，截止时刻不包含，0 表示永久。最后一个参数可关联一个有权限查看的原生任务。用 `api.intel.pin(player, id, true)` 固定。提供者撤销时从结果移除条目，再调用 `api.invalidate(player)`。这会使旧报价和选择失效，清除临时通知及待处理请求，并重新查询当前集合或详情。HUD 也定期重读。过期时外部应主动发失效通知，保证已打开的详情随之关闭或刷新。

永久事实由来源决定是否继续返回。动态授权、当前会话、纠错和分支变化由来源重新判断。不要把受控文本发送到聊天、模型或公共日志。已展示的聊天、截图、被修改的客户端及外部缓存无法远程抹除。管理员定义导出包含隐藏定义，应限制导出文件访问。

### 时间、贡献与恢复

`rules.policy.timing` 可设置 `delay`、`window`、`cooldown` 和 `minimum`。前三项使用任务时钟。完成后等待 delay 才能手动领取，window 从可领取时开始，0 表示不限时。重复任务冷却从完成时起算。minimum 是共享目标所需个人新增进度，旧记录不会推算贡献。延迟领取请关闭自动领取。按贡献发奖可在外部 payout 中用 `api.share(player, id, pool)`，整数向下取整，余数留给发布方。分母按该玩家完成时的贡献快照计算，要求固定总池的业务应在外部统一封账。

`api.schedule(key, clock, start, interval, callback)` 按时钟触发，间隔 0 仅一次，跳时合并到最近一期，每时钟每刻最多处理 16 次。用时间槽生成唯一委托 ID，发布前查重。服务重启或恢复后重新注册。WORLD 随世界加载，PLAYER_PERSISTENT 取玩家存储，SESSION 断线清除，EXTERNAL 由提供方负责。开始恢复调用 `beginRestore()`，完成外部对账后调用 `endRestore()`。二者不会重载磁盘世界。切换时间线用 `resetTimeline()`，单时钟变化用 `clockChanged(id)`，异步结果用 `guard` 捕获并在服务器线程回调。

非会话扣料和领奖前写入世界下的 `system/quest-intents`。文件表示尝试过，不能证明到账。对本地不明结果禁止盲重试。运维通过 `Settlement.recovery(api, player, id)` 获取回执，核对背包、进度和外部流水。奖励已确认到账时以 `Settlement.resolve(api, player, id, receipt, true)` 确认，本地补偿完成后传 false 允许重试。未知扣料只允许先补偿再传 false。外部 payout 必须在同一笔业务事务内记录回执与入账，重复收到原回执应返回已有结果。不要单独删标记。文件、世界、背包和外部系统之间没有原子提交保证。

客户端 `questHudLimit` 为 1–6，`questHudRows` 为 0–4。原生任务与情报共用六个固定位置，超额替换最早固定项。客户端可调用 `AssistantCardDisplay.arrange(key, priority, collapsed)` 调整优先级和折叠，`suspend(owner, true/false)` 临时避让。

## 超模个人任务

保存为 `data/example/system/quest/boost_iron.json`。普通玩家手动接取并交付四块铁锭后可领取 5 点经验。授权玩家会自动接取并追踪，手动交付两块后自动获得 15 点经验。

```json
{
  "title":"Supply iron",
  "objectives":[{"id":"iron","title":"Iron","count":4,
    "target":{"type":"system:submit","item":{"items":"minecraft:iron_ingot"}}}],
  "xp":5,
  "rules":{"policy":{"overpowered":{
    "auto":true,"track":true,"auto_claim":true,"multiplier":0.5,"xp":15
  }}}
}
```

仅限静态 WORLD 个人任务。共享、首胜竞争、动态委托、外部支付、跨世界个人和会话任务拒绝变体。接取时记录所选版本，旧记录默认普通。暂停或撤权会隐藏已接取的超模版本，停止推进、交付和领奖，保留进度及已投入材料的记录。恢复授权后按原版本继续，外部时钟和领取期限不会暂停。再次接取时按当前权限选择。两个版本共用实例、次数、前置、互斥和权限。保存的是版本选择，具体参数由当前数据包提供。已有任务期间请保留旧定义和目标 ID。直接删除超模段会使在途变体不可用，恢复定义后才能继续。

- `optional` 是额外物品目标列表，和必做目标合计最多 64 项，ID 不得重复。仅允许 `hold`、`acquire`、`craft`、`use`，不允许部分交付或计入已有获取量。卡片以 ◇ 标记，只记录进度，不乘倍率、不消耗、不改变完成率或必做顺序、不另发奖励。
- `multiplier` 只调整物品目标数量，向上取整。可用 `"replacements":{"iron":{"id":"iron","title":"Copper","count":6,"target":{"type":"system:submit","item":{"items":"minecraft:copper_ingot"}}}}` 替换同名同类型物品目标，再按倍率计算。击杀、探索、外部目标和条件不变。
- `reward`、`xp` 和 `settlement` 分别覆盖对应奖励或整组 Saturn 结算。费用必须手动确认。自动领取仅在完成瞬间尝试，满包或延迟领取时请手动领取。
- `auto_submit:true` 只核验不消耗物品的提交目标（`consume:false`）。消耗材料或手动确认的计划仍需玩家操作。使用 `only:true` 配合 `requires` 在独立 ID 下提供可选支线。
