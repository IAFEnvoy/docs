---
title: "state_machine · 状态机"
sidebar_position: 12
---

示例收到受伤事件后进入警戒状态，200 tick 后回到空闲。在角色上设置 state_machine 为 example:watch。

`data/example/npco/state_machine/watch.json` → `example:watch`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `initial` | 初始状态的局部名称 |
| `states` | 状态名称到节点的映射 |
| `transitions` | 出边数组，target 填本图节点名，event 为事件 ID |
| `after` / `priority` | 延迟刻数与竞争优先级 |

## 示例



```json title="data/example/npco/state_machine/watch.json"
{
  "initial": "idle",
  "states": {
    "idle": {
      "transitions": [
        {
          "event": "npco:hurt",
          "target": "alert"
        }
      ]
    },
    "alert": {
      "transitions": [
        {
          "after": 200,
          "target": "idle"
        }
      ]
    }
  }
}
```
