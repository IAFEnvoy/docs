---
title: "knowledge_entry · Knowledge entry"
sidebar_position: 22
---

Answer who taught Mira and make the teacher the next referent. A follow-up about location requires a separate accessible entry.

`data/example/npco/knowledge_entry/teacher.json` → `example:teacher`

## Fields

| Field | Description |
| --- | --- |
| `subject` / `intent` | Subject and intent IDs |
| `aliases` / `questions` | Language codes mapped to aliases and question patterns |
| `answers` | Answer templates by language code |
| `referent` | Optional ID of the subject introduced by the answer |
| `provider` | Live or memory provider, subject to disclosure checks |

## Example

The [complete example pack](/resources/npco/npco-knowledge.zip) includes the referenced definitions.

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
