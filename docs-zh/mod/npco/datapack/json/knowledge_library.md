---
title: "knowledge_library · 知识库"
sidebar_position: 21
---

把共享条目按角色挂载。多个职业可引用同一个父库，个人见闻另存。

`data/example/npco/knowledge_library/smith.json` → `example:smith`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `actors` | 挂载此库的角色 ID 数组 |
| `parents` | 继承的知识库 ID 数组，避免循环 |
| `entries` | 知识条目 ID 数组 |

## 示例

相关定义在[完整示例包](/resources/npco/npco-knowledge.zip)中。复制时一并保留引用。

```json title="data/example/npco/knowledge_library/smith.json"
{
  "actors": [
    "example:smith"
  ],
  "parents": [
    "example:apprentice",
    "example:villager"
  ],
  "entries": [
    "example:teacher",
    "example:memory",
    "example:teacher_place"
  ]
}
```
