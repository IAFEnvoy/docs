---
title: "behavior · 行为"
sidebar_position: 9
---

示例让居民先访问讲台，再累计个人读书次数。找不到工作点时可选择低优先级的游荡任务。

`data/lantern/npco/behavior/work.json` → `lantern:work`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `sense_interval` | 感知间隔 1 到 2000 tick，默认 20 |
| `leash` | 活动距离 1 到 256，默认 24 格 |
| `tasks` | 任务数组，按 priority 和 when 筛选 |
| `on_enter` / `on_exit` | 任务字段，实际进入和退出时执行，持续运行不重复进入 |
| `periodic` | 任务字段，包含 interval、when 和 actions，默认间隔 20 tick |
| `retaliation` | 行为级受击响应，actions 必填，cooldown 默认 20 tick |

## 示例

相关定义在[完整示例包](/resources/npco/npco-town.zip)中。复制时一并保留引用。

```json title="data/lantern/npco/behavior/work.json"
{
  "sense_interval": 10,
  "tasks": [
    {
      "id": "read",
      "type": "sequence",
      "priority": 10,
      "cooldown": 200,
      "timeout": 600,
      "children": [
        {
          "type": "visit_poi",
          "poi": "lantern:desk",
          "radius": 2,
          "animation": "read",
          "duration": 120
        },
        {
          "type": "action",
          "actions": [
            {
              "type": "add_variable",
              "key": "lantern:books",
              "scope": "instance",
              "amount": 1
            }
          ]
        }
      ]
    },
    {
      "id": "walk",
      "type": "wander",
      "radius": 5
    }
  ]
}
```
