---
title: "KubeJS 服务端脚本"
sidebar_position: 7
---

安装可选的 KubeJS 后，在服务端脚本中使用 `NpcEvents` 监听事件，用 `NPC` 查询当前服务器。下面的脚本可用于检查[向导教程](./tutorial/index.md)的实例。

```js title="kubejs/server_scripts/guide.js"
NpcEvents.actorSpawned(event => {
  if (event.actor !== 'example:guide') return
  console.info('[guide] ' + event.instance + ' @ ' + event.dimension)
})
```

重启后召唤两次向导，在服务端日志中比较实例 ID。实体重建也会触发生成事件，勿在这里无条件发放一次性奖励。

| 事件 | 用途 |
| --- | --- |
| `actorSpawned`, `actorDespawned` | 跟踪实体上线与离开 |
| `interacted`, `dialogueChoice`, `dialogueClosed` | 观察交互与会话 |
| `lessonStageChanged`, `lessonObjectiveCandidate` | 区分阶段变化和候选目标 |
| `spawnProfileAttempt`, `spawnProfileResolved` | 对照生成尝试与结果 |

用 `NPC.actor(instanceKey)` 查询实例，调用 `NPC.openDialogue(player, instanceKey, dialogueId, node)` 请求打开对话。脚本重载会清除已注册驱动，应在加载时重新注册。需要确认玩家实际看到的内容时，使用 [Disclosure](./java/knowledge.md)。
