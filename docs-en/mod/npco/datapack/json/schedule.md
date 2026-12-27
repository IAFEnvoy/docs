---
title: "schedule · Schedule"
sidebar_position: 10
---

Switch behaviors by time of day. This example works during daytime and rests otherwise. Use the Tasks API for offline jobs.

`data/lantern/npco/schedule/day.json` → `lantern:day`

## Fields

| Field | Description |
| --- | --- |
| `periods` | Periods, each requiring a behavior ID |
| `from` / `to` | Ticks within the day, default 0 and 23999 |
| `when` / `priority` | Optional condition and priority, default priority 0 |
| `fallback` / `interrupt` | Fallback behavior and interrupt flag, default true |

## Example

The [complete example pack](/resources/npco/npco-town.zip) includes the referenced definitions.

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
