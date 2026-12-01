---
title: AuraHandler
---

`com.iafenvoy.mxt.api.AuraHandler` 是支持 NeoForge 事务的灵气存取接口。库存按 `Holder<Aura>` 区分灵气，金额使用有限、非负的 `double`。`insert` 和 `extract` 返回实际移动量，`0.0` 表示没有发生移动。

## 查找和注册

| 能力 | 上下文 |
| --- | --- |
| `MxtCapabilities.BLOCK_AURA` | `BlockContext` 可携带访问方向与操作者。使用 `MxtCapabilities.findBlock(level, pos, side, actor)` 查找已加载位置。 |
| `MxtCapabilities.ITEM_AURA` | `ItemContext` 携带 `ItemAccess`、世界、可选操作者和库存身份。使用 `MxtCapabilities.findItem(stack, context)` 查询 `ItemAccess` 中当前物品的能力。 |

两个能力均使用 `mxt:aura_handler`。附属可以通过 NeoForge 的 `RegisterCapabilitiesEvent` 为现有方块、方块实体类型或物品注册提供者。物品端应使用对应槽位的 `ItemAccess` 写入。`ItemContext.forHand(player, hand)` 绑定玩家当前手部槽位。无操作者的自动化查询可以传入 `null`。

## 库存与事务

- `getAuras()` 返回已储存或可接收的灵气类型。`getAmount(aura)` 查询存量，`getCapacity(aura)` 查询容量提示，无上限时可返回正无穷。
- `storageIdentity(aura)` 标识物理库存。同一槽位或灵气池的多个包装器必须使用相等的身份。搬运工具以此识别向自身搬运。
- 在库存所属线程中完成查询、写入和事务关闭。修改前通过稳定的 `SnapshotJournal` 保存状态，提交后再同步库存、执行充满动作或产生掉落。
- `AuraHandlerUtil.move(source, target, aura, amount, exact, simulate, parent)` 在同一事务中执行扣除和入库。`exact` 要求足额，`simulate` 返回结果并回滚。传入 `null` 作为 `parent` 时，工具管理自己的根事务。

工作台提供配方缓冲库存。展示架转发到当前展示物的能力，空槽接收量为零。灵力容器允许经能力灌入。对单个库存执行足额检查及模拟时，可使用 `AuraHandlerUtil.insert` 和 `AuraHandlerUtil.extract`。
