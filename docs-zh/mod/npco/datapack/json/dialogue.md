---
title: "dialogue · 对话"
sidebar_position: 15
---

本例用模板显示人物姓名，选择聊天后增加关系值。关系达到 2 时出现额外选项。

`data/lantern/npco/dialogue/greet.json` → `lantern:greet`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `entry` / `nodes` | 起始节点名与节点映射，节点名只在本对话内使用 |
| `text` / `template` | 显示文本和可选的占位符模板 |
| `next` / `options` | 后续节点名与选项列表，选项 id 在本节点内区分 |
| `when` / `actions` | 选项条件和选中后执行的动作 |
| `input` | 设 mode 为 knowledge 开启离线问答 |

## 示例

相关定义在[完整示例包](/resources/npco/npco-town.zip)中。复制时一并保留引用。

```json title="data/lantern/npco/dialogue/greet.json"
{
  "entry": "hello",
  "nodes": {
    "hello": {
      "type": "say",
      "text": "你好！",
      "template": "你好，我叫{npco:display_name}。",
      "animation": "wave",
      "focus": true,
      "duration": 60,
      "next": "options"
    },
    "options": {
      "type": "say",
      "text": "今天打算去哪儿？",
      "options": [
        {
          "id": "chat",
          "label": "在镇里逛逛",
          "actions": [
            {
              "type": "change_relationship",
              "domain": "player",
              "amount": 1
            }
          ]
        },
        {
          "id": "friend",
          "label": "老朋友，好久不见",
          "when": {
            "type": "relationship",
            "domain": "player",
            "min": 2
          }
        },
        {
          "id": "bye",
          "label": "回见"
        }
      ]
    }
  }
}
```
