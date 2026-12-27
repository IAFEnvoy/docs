---
title: "knowledge_library · Knowledge library"
sidebar_position: 21
---

Mount shared entries by actor. Several professions can use the same parent library while keeping individual memories.

`data/example/npco/knowledge_library/smith.json` → `example:smith`

## Fields

| Field | Description |
| --- | --- |
| `actors` | Actor IDs mounting this library |
| `parents` | Parent library IDs, avoid cycles |
| `entries` | Knowledge entry IDs |

## Example

The [complete example pack](/resources/npco/npco-knowledge.zip) includes the referenced definitions.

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
