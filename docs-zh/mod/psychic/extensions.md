---
title: 扩展指南
description: 配置伙伴模块、任务、唤醒规则，以及 Java 和 KubeJS 动作。
sidebar_position: 3
---

## 定义伙伴和 Task

注册表条目的 ID 由命名空间和文件名组成。例如 `data/example/psychic/behavior/greet.json` 对应 `example:greet`。

| `data/<命名空间>/psychic/` 下的路径 | 用途 |
| --- | --- |
| `spirit/<名称>.json` | 定义可通灵的物品或方块实体，以及呼叫名、渲染、搜索范围和成长配置。 |
| `behavior/<名称>.json` | 定义任务的调度、路由和执行动作。 |
| `spirit_module/<名称>.json` | 组合任务、Saturn 能力、路由概念和任务蓝耗。 |
| `module_binding/<名称>.json` | 按实体或方块实体类型启用模块。实体绑定可额外按物品标签筛选。 |
| `growth_profile/<名称>.json` | 配置蓝量上限、恢复、聊天消耗和升级所需的经验。 |

`behavior` 定义任务何时启动和调用哪个 `action`。动作执行实际操作，有些动作会通过 `action.ability` 读取对应的 Saturn 能力。把任务 ID 加入模块的 `tasks`，再将模块绑定到伙伴，该伙伴就能获得这项任务。

伙伴定义必须填写 `item_tag` 或 `block_entity_tag` 其中一项，标签 ID 不带 `#`。多个定义匹配时取 `priority` 最大的定义，同优先级按 ID 排序。`address_aliases` 添加呼叫名。`material_search_range` 以格为单位，范围 0–16，默认 0，内置工具和熔炉使用 8。用 `growth_profile` 引用成长配置，用 `render` 引用客户端渲染配置。

### 给斧添加一个任务

把下面三个文件加入数据包。这套绑定在内置斧模块的基础上增加一个问候任务，继续使用现有的 `psychic:axe` 通灵定义。所有匹配的绑定都会提供模块。

```json title="data/example/psychic/behavior/greet.json"
{
  "type": "instant",
  "target_types": ["carried"],
  "commands": ["打个招呼"],
  "action": {
    "type": "psychic:say",
    "text": { "text": "你好！" }
  }
}
```

```json title="data/example/psychic/spirit_module/greeting.json"
{
  "tasks": ["example:greet"],
  "task_mana": {
    "example:greet": { "instant_mana": 1 }
  }
}
```

```json title="data/example/psychic/module_binding/greeting_axe.json"
{
  "entity_type": "psychic:spirit",
  "item_tag": "psychic:axe",
  "modules": ["example:greeting"]
}
```

重新进入世界或重启服务端加载注册表。唤醒一把斧，选中后发送 `!打个招呼`。绑定机器时用 `block_entity_type`。实体、方块实体选择器和 `modules` 中的条目也接受 `#命名空间:标签`。

| 任务字段 | 用途 |
| --- | --- |
| `type` | 必填。`active` 表示主动委托，`passive` 表示被动行为，`triggered` 表示事件触发，`instant` 表示立即执行。主动和瞬时任务可以通过聊天调用。 |
| `target_types` | `carried` 用于物品伙伴，`fixed` 用于方块实体。动作也必须支持目标和任务类型。 |
| `priority` | 默认 10。任务争用控制权时，数值越小越优先。 |
| `requires` | 填所需的能力 ID，例如 `psychic:flight`。 |
| `commands`、`examples` | 显式口令和按语种组织的例句。例句匹配适用于无参数任务。 |
| `arguments` | 允许文本参数，默认 `false`。动作负责校验参数语法。 |
| `trigger` | 触发事件的 ID。内置战斗用 `psychic:hit` 和 `psychic:hurt`。 |
| `routing` | 声明本地路由操作、字段要求和默认值，以及如何组装参数。[聊天配置](./chat.md#修改本地语义路由) |
| `tool_description` | 向模型说明任务用途和参数格式。 |
| `interruptible`、`resume` | 持续任务能否让出控制权和恢复，默认均为 `true`。 |
| `timeout_ticks`、`cooldown_ticks` | 超时和冷却，单位为刻，默认均为 0。 |
| `minimum_level` | 执行任务所需的最低伙伴等级，默认 1。 |
| `growth.experience_per_result` | 每个成果的经验，默认 0。成果数由动作报告。 |

## 唤醒动作与条件 {#awakening-actions-and-conditions}

把 Saturn 唤醒动作接到适用的触发规则或能力上。万物通灵在物品和方块上下文中都注册了以下类型。

| 类型 | 注册类别 | 参数与效果 |
| --- | --- | --- |
| `psychic:awaken` | ItemAction、BlockAction | 唤醒一件符合定义的物品或一个方块实体。`assign_owner` 默认为 `true`，主人取物品的生物持有者或方块动作的施法者。设为 `false` 可创建无主伙伴。 |
| `psychic:restore_spirit_mana` | ItemAction、BlockAction | `amount` 是 Saturn 数值公式，单位为蓝量点，最多恢复到当前上限。 |
| `psychic:awakened` | ItemCondition、BlockCondition | 检查目标是否已通灵。 |
| `psychic:owned_by` | ItemCondition、BlockCondition | `owner` 默认为 `actor`。`any` 检查目标是否有主人，`none` 检查目标是否是无主伙伴。 |
| `psychic:spirit_mana` | ItemCondition、BlockCondition | 检查已通灵目标是否有至少 `minimum` 点蓝量。 |

例如，在 Saturn 实体动作中唤醒施法者主手里的物品。

```json
{
  "type": "saturn:equipped_item_action",
  "slot": "mainhand",
  "action": { "type": "psychic:awaken" }
}
```

## 复用内置能力

模块的 `abilities` 可引用 `data/<命名空间>/saturn/ability/<名称>.json` 的条目。模块可以只提供能力。使用内置能力的任务通过 `action.ability` 引用能力 ID。把提供能力的模块绑定到同一个伙伴。

| 能力类型 | 配置方式 |
| --- | --- |
| `psychic:tool_use`、`psychic:shearing` | 用 `item_abilities` 指定处理方块所用的 NeoForge 物品能力名称。剪毛可用 `entity_tag` 筛选目标。 |
| `psychic:container`、`psychic:redstone_sensor` | 用 `side` 限制资源处理器的访问面或红石的输入面。容器任务模式为 `count`、`give` 和 `receive`。 |
| `psychic:block_pulse` | `blocks` 选择方块 ID 或标签。适用于用计划刻激活的机器。 |
| `psychic:jukebox` | 适用于唱片机方块实体。任务模式包括 `play`、`stop`、`eject` 和 `status`。 |
| `psychic:block_interaction` | 执行原生空手交互，也可以配置 Saturn 方块动作 `on_press`、`on_hold`、`on_release`。`max_hold_ticks` 默认 0，只允许点按。用 `repeat_interval_ticks` 设置长按重复间隔。 |
| `psychic:strike`、`psychic:storage` | 配置战斗和拾取后的储物。攻击间隔默认 20 刻，追击范围默认 32 格。`slots` 支持 1–27。 |

要让模组容器复用默认任务，可给它的方块实体类型绑定 `psychic:container` 和 `psychic:redstone_sensor` 模块。要响应伙伴击杀后成功拾取掉落物的事件，可用 Saturn 监听 `psychic:loot_captured`。

## 蓝量与成长 {#mana-and-growth}

在模块的 `task_mana` 中，用 `tasks` 已列出的任务 ID 配置费用。每项费用默认都是 0。

| 字段 | 单位和结算时机 |
| --- | --- |
| `minimum_mana` | 开始或恢复任务所需的蓝量点数。 |
| `mana_per_second` | 任务运行时每秒消耗的蓝量点数。 |
| `instant_mana` | 瞬时任务消耗的蓝量点数。 |
| `transfer_mana` | 完成一次物品传输时消耗的蓝量点数，例如熔炉投料或送回一批产物。 |

把伙伴定义的 `growth_profile` 指向成长配置 ID。默认配置的 `max_level` 为 10，`base_mana` 为 100，一级以后每级通过 `mana_per_level` 增加 10 点。`recovery_per_second` 初始为 0.5，随后每级按 `recovery_per_level` 增加 0.05。`chat_cost` 为 20。首次升级需要 `base_experience` 的 80 点经验，此后每次升级所需经验按 `experience_step` 增加 40。

## 成就、轮盘和载体

每个成就是 `data/<命名空间>/psychic/spirit_achievement/<名称>.json` 下的一个对象。把成就 ID 加到 `data/<命名空间>/tags/psychic/spirit_achievement/<标签>.json`，再在随身伙伴的定义中用 `"achievement_tags": ["#example:miner"]` 引用标签。进度按伙伴保存，同一成就被多个标签引用时只计一次。

```json title="data/example/psychic/spirit_achievement/first_guard.json"
{
  "title": "achievement.example.first_guard.title",
  "description": "achievement.example.first_guard.description",
  "criterion": {"type": "psychic:event", "event": "psychic:guard"},
  "entity_action": {
    "type": "psychic:spirit_message",
    "message": "achievement.example.first_guard.message"
  }
}
```

`criterion` 也接受 `psychic:task_result`（`behavior`、`result` 和可选 `count`）或 `psychic:level`（`level`）。事件包括 `psychic:guard`、`psychic:carrier_transfer` 和 `psychic:carrier_recovery`。`count` 默认为 1。工具成功操作方块时上报 `psychic:tool_used`，成功给动物剪毛时上报 `psychic:sheared`。两个结果都按当前行为 ID 匹配成就。

达成时可运行 Saturn 的 `entity_action` 或 `bi_entity_action`。前者的实体是在线主人，后者以同维度的在场伙伴为发起者、主人为目标。`psychic:spirit_message` 在主人的聊天栏显示 `[伙伴名] 台词`，并在同一行附上解锁的成就名。

可用空参数调用的随身行为可以用 `"wheel": {"title": "wheel.example.watch", "order": 10}` 加入伙伴轮盘。`title` 是翻译键，`order` 越小越靠前，也可以用 `icon` 指定 Saturn 图标。等级、蓝耗和冷却仍由原行为校验。

```json title="data/example/psychic/carrier_transfer/sword.json"
{
  "source_item_tag": "psychic:sword",
  "target_item_tag": "psychic:sword",
  "priority": -1,
  "medium": {"ingredient": "minecraft:amethyst_shard", "count": 1},
  "recovery": {"ingredient": "minecraft:amethyst_shard", "count": 3}
}
```

两个载体标签都写 ID，省略 `#`。多条规则匹配时，`priority` 越小越优先，同优先级按规则 ID 排序。`medium` 用于传承，可选的 `recovery` 用于破碎复原。两者的 `count` 默认 1，范围 1–99。Java 扩展可以订阅 `CarrierTransferEvent` 校验迁移，或用 `copyStorage` 搬运指定的自定义存储。

## 调整协同和挡刀

伙伴协同是实验性功能。队伍从现有随身 `active` 行为中选人。通过模块绑定、`routing.operation`、`minimum_level`、任务要求和 `task_mana` 调整识别和接单条件。选人、去重和接力顺序由服务端处理。

给模块的 `abilities` 添加 `psychic:guard` 类型的 Saturn 能力，可以配置挡刀专长。用 `damage_condition` 匹配实际伤害，例如 `{"type": "saturn:projectile"}`。在能保住载体的候选中，`priority` 越小越优先，再比较伤害专长、忙闲和消耗。各能力可设置 `minimum_level`、`mana`、`durability` 和 `cooldown_ticks`。`surviving_durability` 限制挡完后尚存载体的耐久。只有启用 `allow_break` 且载体有复原规则时才允许破碎挡刀。`allow_pvp` 和 `allow_break` 在自定义能力中默认均为 `false`。

## 配置物品渲染

在 `assets/<命名空间>/psychic/spirit_render/<名称>.json` 编写渲染定义，通过伙伴定义的 `render` 引用。设置 `back`、`hover` 和 `free` 姿态。可选的 `work` 缺省时沿用 `free`，另一侧背负姿态 `back_opposite` 缺省时沿用 `back`。各姿态可配置 `offset`、`rotation`、`pivot` 和 `scale`，旋转单位为度。飞行时模型先与实体碰撞箱的中心对齐，再应用姿态变换。用 `item_model` 选择资源包物品模型，用 `align_attack` 让攻击姿态沿飞行方向转动。重载客户端资源后应用修改。

## Java 扩展

为 `SpiritAction` 实现 `MapCodec`，通过 `DeferredRegister` 注册到 `PsychicResourceKeys.ACTION_TYPE`，并在 `action.type` 引用注册 ID。`SpiritAction.execute` 返回 Saturn 的 `Result<Component>`。可用 `SpiritReplies.ok` 和 `SpiritReplies.error` 生成可翻译回复。`SpiritContext.target()` 用来访问 `SpiritTarget.Carried` 或 `SpiritTarget.Fixed`。动作有目标或任务类型限制时，覆盖 `targets()` 和 `kinds()`。

用 `SpiritTasks.submit(context, execution)` 提交跨刻任务。`TaskExecution.tick()` 返回 `true` 时结束。用 `started(resuming)`、`paused()`、`stopped(reason)` 处理生命周期。用 `SpiritTasks.registerRequirement` 注册能力检查，用 `SpiritTasks.trigger` 分发事件。

通过 `SpiritTarget.identity()` 访问身份和归属，用 `names()` 和 `names(SpiritNames)` 读写名字，通过 `state()` 访问持久化行为和成长数据。要持久化模块数据，在 Saturn 的 `DATA_STORAGE_TYPE` 注册 `DataStorage` Codec，用 `SpiritTarget.storage(id, kind)` 读取，用 `storage(id, value)` 保存。物品数据使用 `psychic:spirit_data` 组件，方块的运行数据和模块存储使用 `psychic:block` 附件，身份使用 `psychic:identity` 附件。与原方块实例绑定的存储可用 `BlockSpiritTransfer.retainInBlock(id)` 登记。

领地模组可以取消 `SpiritAccessEvent`。对于 `psychic:extract_material`，`source()` 提供来源容器的位置。

## KubeJS 扩展

把任务的 `action.callback` 设为已注册的脚本回调 ID，即可将任务接入脚本。集成页提供完整的熔炉示例、事件接口和自定义路由槽位。[KubeJS 集成](./kubejs.md)
