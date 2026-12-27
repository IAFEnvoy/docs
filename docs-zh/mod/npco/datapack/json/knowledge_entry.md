---
title: "knowledge_entry · 知识条目"
sidebar_position: 22
---

本例回答米拉的老师是谁，并把下一次指代切换到老师。下一问的位置答案仍需另一个可访问的条目。

`data/example/npco/knowledge_entry/teacher.json` → `example:teacher`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `subject` / `intent` | 主体 ID 和意图 ID |
| `aliases` / `questions` | 语言代码映射到别名数组和问句数组 |
| `answers` | 语言代码映射到回答模板 |
| `referent` | 可选，回答引出的下一位主体 ID |
| `provider` | 实时或记忆事实来源，仍须经过披露判断 |

## 示例

相关定义在[完整示例包](/resources/npco/npco-knowledge.zip)中。复制时一并保留引用。

```json title="data/example/npco/knowledge_entry/teacher.json"
{
  "subject": "example:mira",
  "intent": "example:teacher",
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
      "她师父是谁"
    ],
    "en_us": [
      "who taught her"
    ]
  },
  "answers": {
    "zh_cn": "老师是杨师傅。",
    "en_us": "Master Yang."
  },
  "referent": "example:yang"
}
```
