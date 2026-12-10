---
title: KubeJS 集成
description: 使用 KubeJS 编写通灵伙伴的瞬时动作、持续任务和聊天路由槽位。
sidebar_position: 4
---

在 `kubejs/server_scripts/` 中使用 `PsychicEvents`，让通灵伙伴接到指令后执行 JavaScript。在承载世界的实例中安装 KubeJS。示例使用 Minecraft 26.1.2 的 NeoForge 版本和 KubeJS 26.1.2-8.0.8。

| 事件 | 关联的数据 | 调用时机 |
| --- | --- | --- |
| `PsychicEvents.action(id, handler)` | 动作类型 `psychic:script` | 瞬时动作或触发式动作执行时调用一次。 |
| `PsychicEvents.task(id, handler)` | 动作类型 `psychic:script_task` | 主动任务或触发式任务实际运行时，每个游戏刻调用一次。 |
| `PsychicEvents.routingSlot(id, handler)` | 语法槽位，例如 `<mode@example:report_mode>` | 本地路由尝试解析指令片段时调用。 |

## 给熔炉添加两条脚本指令

从游戏实例根目录添加下列脚本和四个数据文件。KubeJS 会把 `kubejs/data/` 中的文件作为数据包加载。

```js title="kubejs/server_scripts/psychic_example.js"
PsychicEvents.action('example:report', event => {
  const mode = String(event.arguments)
  if (mode !== '' && mode !== 'brief') {
    event.setReply('未知的报告模式。')
    event.cancel()
  }
  event.setReply(mode === 'brief' ? '就绪。' : '熔炉已准备就绪。')
  event.success()
})

PsychicEvents.task('example:wait', event => {
  if (event.tick < 40) return
  event.setReply('等待结束。')
  event.success()
})
```

```json title="kubejs/data/example/psychic/behavior/report.json"
{
  "type": "instant",
  "target_types": ["fixed"],
  "commands": ["工坊报告"],
  "arguments": true,
  "action": { "type": "psychic:script", "callback": "example:report" },
  "routing": {
    "operation": "example:report",
    "fields": { "mode": { "required": true } },
    "arguments": ["$mode"]
  }
}
```

```json title="kubejs/data/example/psychic/behavior/wait.json"
{
  "type": "active",
  "target_types": ["fixed"],
  "commands": ["工坊等待"],
  "timeout_ticks": 200,
  "action": { "type": "psychic:script_task", "callback": "example:wait" }
}
```

```json title="kubejs/data/example/psychic/spirit_module/furnace_scripts.json"
{
  "tasks": ["example:report", "example:wait"]
}
```

```json title="kubejs/data/example/psychic/module_binding/furnace_scripts.json"
{
  "block_entity_type": "minecraft:furnace",
  "modules": ["example:furnace_scripts"]
}
```

重新进入世界或重启专用服务端，加载任务和模块注册表。使用管理员权限，在交互距离内看向熔炉并执行 `/psychic awaken block`。继续看向它，在聊天栏发送 `!这台 工坊报告` 可以立即收到回复，发送 `!这台 工坊等待` 则会在任务运行 40 刻后收到回复。

## 任务事件字段

| 字段或方法 | 用途 |
| --- | --- |
| `event.player` | 与任务关联的服务端玩家。 |
| `event.arguments` | 任务的参数字符串。使用前应按玩家输入进行校验。 |
| `event.tick` | `action` 中为 0。`task` 从 1 开始计数，只累计实际运行的刻数，暂停后继续累计。 |
| `event.item` | 随身伙伴的物品栈副本。方块伙伴返回空物品栈。 |
| `event.blockEntity`、`event.entity` | 方块伙伴的方块实体，或随身伙伴已生成的通灵实体。对应实体不可用时为 `null`。 |
| `event.origin` | 任务原点，类型为 `Vec3`。 |
| `event.setReply(text)` | 设置最多 160 字符的聊天回复。在持续任务中，只在需要发消息的刻设置。 |
| `event.addResults(count)` | 上报正数结果量，用于任务的 `growth.experience_per_result` 经验配置。 |
| `event.reportAchievementResult(result, count)` | 用带命名空间的成果 ID 上报正数次数，推进匹配当前任务和成果 ID 的成就。 |
| `event.success()`、`event.cancel()` | 立即结束当前回调。用 `success()` 成功结束动作或任务，用 `cancel()` 停止。需要回复时先调用 `setReply`。 |

`PsychicEvents.action` 回调要调用 `event.success()` 才会报告成功。`PsychicEvents.task` 回调正常返回后，会在下一次任务运行刻继续调用。用 `timeout_ticks` 设置调度超时，通过模块的 `task_mana` 配置耗蓝。[任务概念](./concepts.md) · [蓝量配置](./extensions.md#mana-and-growth)

## 解析自定义路由槽位 {#routing-slots}

给报告指令加一种说法，让 `!这台 工坊简报` 调用同一个任务，并传入规范参数 `brief`。在服务端脚本末尾追加下列回调。

```js title="kubejs/server_scripts/psychic_example.js"
PsychicEvents.routingSlot('example:report_mode', event => {
  if (String(event.text) === '简报') {
    event.addCandidate('brief')
  }
})
```

```json title="kubejs/data/example/assistant_core/routing_grammar/workshop_zh.json"
{
  "scope": "psychic:spirit_call",
  "language": "zh",
  "phrases": [
    {
      "pattern": ["工坊", "<mode@example:report_mode>"],
      "set": { "operation": "example:report" }
    }
  ]
}
```

路由器通过 `event.text` 提供规范化后的文本片段，通过 `event.player` 提供下令的玩家。同一条指令可能尝试多个片段，因此槽位回调应保持只读。每匹配到一个有效解释就调用 `event.addCandidate(value)`，无匹配时直接返回。语法把候选值写入 `mode` 字段，再由任务的 `routing.arguments` 组装到 `event.arguments`。

用 `/kubejs reload server-scripts` 重载脚本，再用 `/reload` 重载路由语法。看向通灵熔炉并发送 `!这台 工坊简报`，它会回复「就绪」。

需要用脚本判断伙伴何时唤醒时，可以在唤醒规则中使用 Saturn 的 KubeJS 集成。[唤醒动作与条件](./extensions.md#awakening-actions-and-conditions) · [Saturn API](../../library/saturn/development/api.md)
