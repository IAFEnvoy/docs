---
title: "schedule · 日程"
sidebar_position: 10
---

按游戏日时间切换行为。这里白天工作，其余时间使用休息行为。离线人物的跨日任务另用 Tasks API。

`data/lantern/npco/schedule/day.json` → `lantern:day`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `periods` | 时段数组，每项必须引用 behavior |
| `from` / `to` | 日内刻，默认 0 和 23999 |
| `when` / `priority` | 附加条件和优先级，优先级默认 0 |
| `fallback` / `interrupt` | 未命中时的行为，interrupt 默认 true |

## 示例

相关定义在[完整示例包](/resources/npco/npco-town.zip)中。复制时一并保留引用。

```json title="data/lantern/npco/schedule/day.json"
{
  "periods": [
    {
      "from": 0,
      "to": 11999,
      "behavior": "lantern:work"
    }
  ],
  "fallback": "lantern:rest",
  "interrupt": true
}
```
