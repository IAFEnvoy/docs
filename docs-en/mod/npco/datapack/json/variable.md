---
title: "variable · Variable"
sidebar_position: 20
---

Bound a relationship counter. Use the same scope and resource ID when writing and reading it.

`data/harbor/npco/variable/greeted.json` → `harbor:greeted`

## Fields

| Field | Description |
| --- | --- |
| `scope` | Defaults to world, use instance for individual characters |
| `kind` / `default` | Type defaults to int, initial value is optional |
| `min` / `max` | Integer bounds |
| `values` | Required choices for an enum variable |

## Example

From the bundled harbor. Use your own namespace for a copy.

```json title="data/harbor/npco/variable/greeted.json"
{
  "scope": "relation",
  "kind": "int",
  "default": 0,
  "min": 0,
  "max": 100
}
```
