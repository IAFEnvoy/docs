---
title: MxtEvents：事件
---

# `MxtEvents`：事件

<span id="mxtevents-事件" />

所有事件都注册在服务器事件组。订阅方式：

```js
MxtEvents.abilityUse(event => {
  if (event.isPre() && event.getAbility() === 'example:forbidden') {
    event.cancel()
  }
})
```

`event.cancel()` 会立即停止当前 KubeJS 监听链。只有底层是可取消 NeoForge 事件时才会取消 MXT 事务；非可取消阶段调用仅停止脚本监听，不会撤销已经发生的游戏行为。

## 专用事件包装 {#专用事件包装}

| 事件 | 阶段 | 可用方法 | 可修改内容 |
| --- | --- | --- | --- |
| `abilityUse` | `Pre`、`Post` | `getEntity()`、`getAbility()`、`isPre()`、`getPaidCosts()` | `Pre` 可取消。`getPaidCosts()` 在 `Pre` 返回空映射。 |
| `curseApply` | `Pre`、`Post` | `getCurse()`、`isPre()`、`getStacks()`、`getSource()` | 两阶段都可读取层数和来源，`Post` 返回结算后的总层数。`Pre` 可取消，也可调用 `setStacks(n)` 或 `setSource(id)`。 |
| `resourceConsume` | `Pre`、`Post` | `isPre()`、`getAmounts()` | `Pre` 可取消，或用 `setAmount(resource, amount)` 修改总额。金额为有限非负值，`0` 移除对应费用。 |
| `auraZone` | `enter`、`leave`、`tick`、`override` | `getKind()`、`getLevel()`、`getPos()`、`getEntity()`、`getSource()`、`getConcentration()`、`isCultivationSuppressed()`、`getOverrideZone()` | `enter` 和 `leave` 提供实体，其余阶段的 `getEntity()` 返回 `null`。只有 `override` 可取消并提供覆盖区域。 |
| `friendRelation` | 无（判断型事件） | `getJudgeId()`、`getJudge()`、`hasJudge()`、`getCandidate()`、`getResult()`、`isAnswered()`、`setFriend(friend)`、`abstain()` | 脚本给自己判断：`setFriend(true/false)` 表态，`abstain()` 交回玩家好友名单。`getResult()` 返回 `"true"` / `"false"` / `"default"`。判断者以 **UUID** 给出（`getJudgeId()` 永远有值），`getJudge()` 在对方离线时返回 `null`，先用 `hasJudge()` 判断。**不可取消**，也不该返回布尔值——表态只能通过 setter。没有脚本监听时该事件根本不会派发。 |

资源映射的键已转换为字符串 ID。例如：

```js
MxtEvents.resourceConsume(event => {
  if (!event.isPre()) return
  const amounts = event.getAmounts()
  if (amounts['mxt:spirit_power'] > 0) {
    event.setAmount('mxt:spirit_power', 5)
  }
})
```

`friendRelation` 是**判断型**事件：脚本不改游戏状态，只回答问题，所以没有"阶段"也没有取消。

```js
MxtEvents.friendRelation(event => {
  // 只认这一位是自己人；其余情况什么都不做，交回玩家好友名单。
  // 需要用判断者实体时先看 hasJudge()：对方可能离线。
  if (event.getCandidate().getName().getString() === 'Alice') {
    event.setFriend(true)
  }
})
```

不表态（或调用 `abstain()`）等于"按名单来"，**不等于否定**。所有事件都在服务端派发。

## 通用生命周期事件 {#通用生命周期事件}

其余事件使用通用包装，方法为：

| 方法 | 返回/作用 |
| --- | --- |
| `getType()` | KubeJS 事件名，例如 `cultivationBreak`。 |
| `getPhase()` | 稳定的阶段标识，例如 `Pre`、`EntryPre`、`StartPost`。 |
| `isCancellable()` | 当前阶段是否可取消。 |
| `getEvent()` | 原生 MXT 事件实例，可调用下表列出的 Java accessor。 |
| `cancel()` | KubeJS 标准取消方法；仅在 `isCancellable()` 为 `true` 时会取消底层事务。 |

以下表中 `native` 代表 `const native = event.getEvent()`。事件返回的附件、阵法实例和物品堆是发布时状态的独立副本。需要文本 ID 时使用 `String(value)`。

| KubeJS 事件 | 阶段类名 | `native` 的主要 accessor / 语义 |
| --- | --- | --- |
| `abilityTriggered` | `Pre`、`Post` | `getEntity()`、`getAbility()`、`getSignalType()`、`getContext()`；`Pre` 可取消触发的技能。原生事件的 `getAbility()` 返回 `Holder<Ability>`，需要 ID 时使用 `HolderHelper.id(...)` 或 KubeJS 包装器的 `getAbility()`。 |
| `curseRemove` | `Pre`、`Post` | `getCurse()`（`Holder<Curse>`）、`getState()`、`getReason()`、`getGameTime()`、`getHolder()`、`getSources()`；`Pre` 可取消移除。reason 为 `EXPLICIT`、`EXPIRED`、`CLEANSED`、`REPLACED`（`replace` 叠层模式覆盖旧实例时补发的 `Post` 用它，且不可取消）。 |
| `cultivationBreak` | `Pre`、`Post` | `getTarget()`（`Holder<RealmStage>`）、`getThreshold()`、`getContext()`、`getSpirit()`、`getResource()`；`Pre` 另有 `getOriginalCosts()`、`getCosts()`、`setCost(resource, amount)`，可取消；`Post` 有 `getPaidCosts()`。 |
| `techniqueLearn` | `Pre`、`Post` | `getTechnique()`（`Holder<Technique>`）、`getSpirit()`；`Pre` 可取消。 |
| `artifactRefine` | `Pre`、`Post` | `getStack()`、`getEntity()`；`Pre` 可取消。 |
| `formation` | `Activate`、`Deactivate`、`Tick`、`TickEffects`、`UpkeepFailed` | `getLevel()`、`getController()`、`getInstance()`（阵法 ID 取 `getInstance().formation()`）；`Activate`、`TickEffects`、`UpkeepFailed` 可取消，`Deactivate` 与 `Tick` 不可取消。`Tick` 是"本周期已付费"的观察点，`TickEffects` 只挡这一周期的效果且不退费，`UpkeepFailed` 取消表示让阵法撑过无法支付钱的这一周期；`UpkeepFailed` 另有 `getPayer()`（`Optional<Entity>`，无人付款时为空）与 `getFailedResource()`（`Optional<Identifier>`，没有付款者时为空），脚本据此知道谁欠费、欠的是哪种资源。 |
| `secretRealm` | `Create`、`Destroy`、`EnterPre`、`EnterPost`、`Exit` | `getDefinition()`（`Holder<SecretRealm>`）、`getDimension()`（`ResourceKey<Level>`，实例维度键）、`getIndex()`（第几份，从 0 数）、`getOwner()`（`Optional<UUID>`，主人）、`getServer()`；成员事件另有 `getMember()`（`UUID`）。只有 `EnterPre` 可取消。`Create` 在一份新实例维度建好后、第一位成员落下之前发布；`Destroy` 在实例结束时发布——无论它是销毁地形还是（被认领的实例）只卸载休眠。 |
| `soul` | `TransferPre`、`TransferPost`、`ReclaimPre`、`ReclaimPost` | `getEntity()`、`getState()`。状态包括 `active()`、`origin()`、`createdAt()`、`source()` 和 `manifestation()`。所有 `*Pre` 可取消。 |
| `spiritContract` | `Pre`、`Post` | `getContract()`、`getContractType()`、`getRequester()`、`getAction()`；`getContractType()` 是 `Optional<Holder<ContractType>>`，`getAction()` 为 `BIND`、`RELEASE`、`DEATH`、`RECALL`、`RECALL_COMPLETED`（召回闩被消费，不可取消）；`Pre` 可取消。 |
| `tribulation` | `StartPre`、`StartPost`、`EntryPre`、`EntryPost`、`Complete` | `getTribulation()`（`Holder<Tribulation>`）、`getData()`；两种节拍事件另有 `getIndex()`（第几拍，从 0 数）与 `getEntry()`。`getData()` 就是附件本身：`peek()`/`remaining()` 读队首与还剩几拍，`state()` 读当前节拍写下的现场，`windup()` 读启动前摇还剩多少 tick（0 表示已经在走时间线、或这场天劫没有前摇）。`StartPre` 可取消（拒绝这次启动），`EntryPre` 可取消（跳过该节拍）。 |

例如调整突破消耗：

```js
MxtEvents.cultivationBreak(event => {
  if (event.getPhase() !== 'Pre') return
  const native = event.getEvent()
  native.setCost('mxt:spirit_power', 20)
})
```

## 相关 {#相关}

- 事件荷载里的公式上下文：[MxtValues](./values.md#formulacontext)。
- 与事件成对的主动入口：技能用 [MxtAbilities](./abilities.md)、诅咒用 [MxtCurses](./curses.md)、信号用 [MxtTriggers](./triggers.md)。
- 通过 KubeJS 的 `EntityEvents.drops` 和 `BlockEvents.drops` 调整已生成的生物与方块掉落。数据包可在原版战利品表中使用本体提供的条件和函数。 [战利品与进度条件](../../datapack/loot-and-criteria.md)
- [KubeJS API 参考](../api-reference.md)。

寿元耗尽与转世使用 Reincarnation 提供的 [ReincarnationEvents](../../../reincarnation/kubejs.md#events)。
