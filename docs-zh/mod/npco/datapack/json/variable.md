---
title: "variable · 变量"
sidebar_position: 20
---

为关系计数设置范围。写入动作与读取条件应使用相同的作用域和资源 ID。

`data/harbor/npco/variable/greeted.json` → `harbor:greeted`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `scope` | 默认 world，人物独立值用 instance |
| `kind` / `default` | 类型默认 int，可显式指定初值 |
| `min` / `max` | 整数上下界 |
| `values` | 枚举变量须列出允许值 |

## 示例

来自内置雾港数据。另存副本时使用自己的命名空间。

```json title="data/harbor/npco/variable/greeted.json"
{
  "scope": "relation",
  "kind": "int",
  "default": 0,
  "min": 0,
  "max": 100
}
```
