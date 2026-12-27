---
title: "第一个 NPC"
sidebar_position: 1
---

[下载渡口向导数据包](/resources/npco/npco-guide.zip)。把 ZIP 放进测试世界的 `datapacks` 目录，确认启用后重开世界或重启服务器。手动制作时，按下列路径创建三个文件。

## 定义角色和对话

角色的 `target` 引用对话文件。对话的 `entry` 则引用本文件内的节点。改名时要同步修改对应引用。


```json title="pack.mcmeta"
{
  "pack": {
    "description": "NPCOverhaul | Ferry guide",
    "min_format": [
      101,
      1
    ],
    "max_format": [
      101,
      1
    ]
  }
}
```


```json title="data/example/npco/actor/guide.json"
{
  "name": "林 / Lin",
  "storage": "chunk",
  "interactions": [
    {
      "type": "dialogue",
      "target": "example:welcome"
    }
  ]
}
```


```json title="data/example/npco/dialogue/welcome.json"
{
  "entry": "hello",
  "nodes": {
    "hello": {
      "type": "say",
      "text": "欢迎来到渡口。 / Welcome to the ferry.",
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

## 验证

```mcfunction
/datapack list enabled
/npc info example:guide
/npc summon example:guide
```

在空旷位置执行命令，右键「林 / Lin」应看到渡口问候和告别选项。再次执行召唤会创建另一位角色。要测试已有角色，请直接与它交谈。

## 下一步

- [让向导开店并定点出现](./shop.md)
- [下载灯镇包](/resources/npco/npco-town.zip)，召唤 `lantern:resident`，在附近放讲台测试[工作日程](../datapack/json/schedule.md)。
- [下载离线知识包](/resources/npco/npco-knowledge.zip)，召唤 `example:smith`，依次询问「你认识米拉吗」「她师父是谁」「他在哪里」。
