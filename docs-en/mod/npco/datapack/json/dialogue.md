---
title: "dialogue · Dialogue"
sidebar_position: 15
---

The template shows the character’s name. Chatting increases the relationship score and unlocks an extra choice at 2.

`data/lantern/npco/dialogue/greet.json` → `lantern:greet`

## Fields

| Field | Description |
| --- | --- |
| `entry` / `nodes` | Start node and node map, names are local to the dialogue |
| `text` / `template` | Display text and optional placeholder template |
| `next` / `options` | Next node and options with local IDs |
| `when` / `actions` | Choice condition and actions on selection |
| `input` | Set mode to knowledge for offline questions |

## Example

The [complete example pack](/resources/npco/npco-town.zip) includes the referenced definitions.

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
