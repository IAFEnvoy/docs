---
title: "NPCOverhaul"
sidebar_position: 1
---

NPCOverhaul 让你用数据包定义 Minecraft 中的人物。一个角色可以开店、按日程上班、接受队友指令，或在不同玩家的教学流程中显示不同进度。本文档适用于 **NPCOverhaul 1.2.0、Minecraft 26.1.2、NeoForge**。

## 从哪里开始

| 目标 | 文档 |
| --- | --- |
| 准备游戏和服务器 | [安装与依赖](./installation.md) |
| 与角色交谈、交易、接受教学 | [玩家指南](./player-guide.md) |
| 创建第一个向导 | [制作教程与示例包](./tutorial/index.md) |
| 查询资源路径和字段 | [数据包总览](./datapack/index.md) · [22 类 JSON 定义](./datapack/json/index.md) |
| 配置任务和触发器 | [动作与条件](./datapack/types.md) · [NPC Studio 在线编辑器](./studio.md) |
| 编写服务端扩展 | [KubeJS](./kubejs.md) · [Java API](./java/index.md) |
| 排查加载与存档问题 | [命令](./commands.md) · [常见问题](./faq.md) |

## 离线问答

适用于 Minecraft 26.1.2、NeoForge、Java 25。安装 NPCOverhaul、Jupiter、Saturn 和 ApricityUI。AssistantCore 已随模组分发。以下示例不需要 API Key。

将以下四个文件放到格式为 101.1 的数据包中，启用后重新打开世界。用 `/npc summon example:smith` 召唤角色，右键交谈，输入「你认识米拉吗」。客户端语言需为简体中文或美国英语。

```json title="data/example/npco/actor/smith.json"
{
  "name": "smith",
  "storage": "ledger",
  "interactions": [
    {
      "type": "dialogue",
      "target": "example:ask"
    }
  ]
}
```

```json title="data/example/npco/dialogue/ask.json"
{
  "entry": "start",
  "input": {
    "mode": "knowledge"
  },
  "nodes": {
    "start": {
      "type": "say",
      "text": "想了解谁？ / Ask about Mira.",
      "options": [
        {
          "id": "bye",
          "label": "再见 / Bye"
        }
      ]
    }
  }
}
```

```json title="data/example/npco/knowledge_library/smith.json"
{
  "actors": [
    "example:smith"
  ],
  "entries": [
    "example:knows"
  ]
}
```

```json title="data/example/npco/knowledge_entry/knows.json"
{
  "subject": "example:mira",
  "intent": "example:knows",
  "aliases": {
    "zh_cn": [
      "米拉"
    ],
    "en_us": [
      "Mira"
    ]
  },
  "questions": {
    "zh_cn": [
      "你认识吗"
    ],
    "en_us": [
      "do you know"
    ]
  },
  "answers": {
    "zh_cn": "认识，她在村里。",
    "en_us": "Yes, she lives here."
  }
}
```

## 分层与权限

用库的 `parents` 数组继承其他库。多条继承路径只产生一份回答。条目用 `subject` 表示对象、`intent` 表示知识维度。将对象名称放在 `aliases`，不要在 `questions` 中枚举每个人。问法使用去掉对象名称的短句。

库和条目的 `access` 控制访问，条目的 `disclose` 控制披露，均采用 NPC 条件。分开定义可公开的片段和敏感步骤。私密条件必须加在敏感条目本身，不能只限制其中一个引用库。不要把服务器秘密放进资源包。

## 接入模式

`input.mode` 默认 `fixed`。用 `knowledge` 禁止模型回退，`assisted` 允许已授权的可选润色，`chat` 使用已有开放对话，`suggest` 优先推荐可见选项。只有显式选择交互选项才执行游戏动作。

`NpcRuntime.getOrCreate(server).knowledge` 提供 `ask`、`mount` 和 `local`。用 `Memories.get(server)` 保存人物授权和见闻。只在服务端线程调用。用 `npco:fact_provider` 注册带 MapCodec 的动态查询；查询不得修改游戏状态。

## 玩家披露与人物转述

在知识条目中设置 `"provider":{"type":"npco:recollection"}`，在对应语言的回答中写 `{memory}`。人物仍须挂载该条目所在的库。下游在服务端线程调用以下接口，见闻的 subject 和 topic 分别对应条目的 subject 和 intent。

```java
var memories = Memories.get(server);
memories.record(npcId, note, new Audience(false, List.of(playerId), false));
var visible = memories.disclosed(npcId, note.subject(), note.topic(), now, playerId);
```

`Audience(everyone, players, relay)` 的第二项是玩家 UUID 列表。示例只让指定玩家阅读，并禁止转述。用 `new Audience(false, List.of(), true)` 表示仅允许 NPC 转述。使用 `Memories.relay` 时接收方沿用原权限。旧的两参数 record 仍用 shareable 同时控制两项。修改权限时提高见闻版本并再次传入完整策略。已传出的见闻独立保存在接收者账上，更正须发送到各接收者。不要用服务端原始查询 current 或 find 向玩家直接显示内容。

时间使用主世界游戏刻。新版本覆盖同 ID 记录。不同来源保留各自的见闻 ID，使用 corrects 引用被更正的记录。未知、无权和拒答不向模型转发。动态事实仅在本地回答。切换业务分支时调用 knowledge.sourceChanged 清空指代。

## 迁移与外部任务

在服务端线程用 `runtime.people.migrateAsync(patch, landing)` 提交有版本的请求。不要在服务端线程同步等待。区块未加载、落点被占或超出预算时，最多重试五次，间隔至少 20 tick。STALE 要重新读取人物再决定是否提交。关服取消等待中的迁移。

`Tasks.claim` 返回的外部任务凭据有效期为 600 游戏刻，提交、释放、时钟回退或实体返回后失效。用 `Tasks.report` 提交 SUSPENDED 检查点，重启后重新领取。用 `runtime.air.register` 接入 NPC 飞行能力，使用 `runtime.combat.settle` 处理投降、被俘与救治。

## 1.1.1 知识披露与展示回执

知识条目的可选字段 `referent` 指向回答中出现的下一位主体。例如师父条目填写 `"referent": "example:yang"`，随后「他在哪里」可以查询杨师傅的位置。仍需在可见知识库提供位置条目。无需在线模型。

在服务器线程从 `NpcRuntime.getOrCreate(server)` 获取运行时。用 `rt.disclosure.policy` 按定义、节点和字段控制正文、选项、变量和知识参数。用 `rt.knowledge.mayAnswer(ctx, entry, fields)` 在固定对话复用条目权限。作者需显式关联敏感台词，普通文本不会自动识别秘密。实时来源撤权后调用 `rt.knowledge.sourceChanged(source)`，关闭会话并丢弃待确认和指代。

`rt.disclosure.listen` 分别通知 SENT 与 DISPLAYED。前者为发送，后者为客户端报告完整正文已渲染并通过服务端复核。仅在 DISPLAYED 且 `item.retain()` 时写入长期记录。按存档、玩家、NPC 实例和 `item.key()` 去重。通过 `metadata` 显式许可留存或转述，默认均关闭。展示回执不能作为交易授权。

通过 `FactProvider.factId` 和 `revision` 返回稳定业务 ID 和版本，`Query.when()` 由业务时钟解释。见闻可用 `Evidence` 记录证据类型与来源链。外部身份规则通过 `Identities.assess` 组合物证、熟悉度与伪装。角色认知不改变真实玩家权限。

## 1.2.0 事务、离线任务与核对

服务端与客户端须一起升级。模组开发者可通过 `com.iafenvoy.npc:NPCOverhaul:1.2.0` 接入。在服务器线程使用 `Operations.get(rt)`。先用稳定订单号调用 `prepare`，再用 `execute` 逐步提交。外部服务按步骤键去重并返回包含原键和证明的 Receipt。结果不确定时冻结，使用 `review` 和 `resolve` 核对后继续。世界保存与外部数据库没有共同的原子提交。关档还原后，在允许新请求前调用 `fork()` 并作废外部旧分支请求。

日程任务选 `TaskRequest.Offline.SCHEDULE`。用 `Tasks.clock` 注册时间源，`Step.phase` 表示有时长的阶段，`Step.migrate` 使用人物快照和安全落点。远处区块不会由任务强制加载。离线接管用 `Tasks.claim/report`，租约有效期为 600 游戏刻。外部非致死结算用 `rt.combat.delegate`，死亡走实体或离线人物对应的唯一入口。

管理员执行 `/npc audit <人物ID或订单号>` 核对状态，使用 `/npc audit_export <人物ID或订单号>` 在服务器 npco-exports 目录导出 JSON。文件可能包含内部凭据。旧分支恢复后先核对订单与暂停任务，再决定是否恢复。
