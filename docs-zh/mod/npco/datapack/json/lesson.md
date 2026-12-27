---
title: "lesson · 教学课程"
sidebar_position: 19
---

每个玩家持有自己的阶段和投影。下面是内置雾港课程的完整定义，可对照玩家指南追踪分支。

`data/harbor/npco/lesson/first_day.json` → `harbor:first_day`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `entry` / `stages` | 必填起始阶段和阶段映射 |
| `revision` / `start` | 正整数版本默认 1，默认手动开始 |
| `facets` | 阶段内的私人投影，指定 actor、位置和对话 |
| `objectives` / `join` | 目标数组，组合方式 all、any、count 或 sequence |
| `transitions` / `rewards` | 阶段转移与课程奖励，保留稳定奖励 key |

## 示例

来自内置雾港数据。另存副本时使用自己的命名空间。

```json title="data/harbor/npco/lesson/first_day.json"
{
  "revision": 1,
  "entry": "welcome",
  "theme": "harbor:harbor",
  "start": {
    "type": "enter_region",
    "dimension": "minecraft:overworld",
    "min": [
      -48,
      32,
      -48
    ],
    "max": [
      48,
      160,
      48
    ]
  },
  "rewards": [
    {
      "key": "medal",
      "items": [
        {
          "item": "minecraft:gold_nugget",
          "count": 1,
          "custom_name": "雾港纪念章"
        }
      ]
    }
  ],
  "stages": {
    "welcome": {
      "facets": [
        {
          "id": "guide",
          "actor": "harbor:lan",
          "position": [
            2,
            80,
            0
          ],
          "yaw": 0,
          "dialogue": "harbor:lan_intro"
        }
      ],
      "objectives": [
        {
          "id": "ask_split",
          "type": "dialogue_choice",
          "target": "harbor:lan_intro",
          "option": "split",
          "required": true
        }
      ],
      "join": "all",
      "transitions": [
        {
          "to": "explore",
          "priority": 0
        }
      ]
    },
    "explore": {
      "facets": [
        {
          "id": "bell",
          "actor": "harbor:lan",
          "position": [
            3,
            80,
            -1
          ],
          "yaw": 90,
          "dialogue": "harbor:bell_guide",
          "appearance": "harbor:blue",
          "route": [
            {
              "position": [
                9,
                80,
                -4
              ],
              "yaw": -117,
              "duration": 55,
              "wait_for_player": true
            },
            {
              "position": [
                15,
                80,
                -7
              ],
              "yaw": -117,
              "duration": 55,
              "wait_for_player": true
            },
            {
              "position": [
                20,
                80,
                -10
              ],
              "yaw": -117,
              "duration": 55,
              "wait_for_player": true
            }
          ],
          "visible_when": {
            "type": "lesson_branch",
            "lesson": "harbor:first_day",
            "branch": "reach_bell",
            "completed": false
          },
          "name": {
            "translate": "npc.harbor.lan.bell",
            "color": "aqua"
          }
        },
        {
          "id": "bread",
          "actor": "harbor:lan",
          "position": [
            14,
            80,
            6
          ],
          "yaw": 15,
          "dialogue": "harbor:bread_guide",
          "appearance": "harbor:yellow",
          "visible_when": {
            "type": "lesson_branch",
            "lesson": "harbor:first_day",
            "branch": "ask_bread",
            "completed": false
          },
          "name": {
            "translate": "npc.harbor.lan.bread",
            "color": "gold"
          }
        }
      ],
      "objectives": [
        {
          "id": "reach_bell",
          "type": "enter_region",
          "target": "bell_tower",
          "required": true,
          "dimension": "minecraft:overworld",
          "min": [
            14,
            32,
            -16
          ],
          "max": [
            26,
            160,
            -4
          ]
        },
        {
          "id": "ask_bread",
          "type": "dialogue_choice",
          "target": "harbor:baker_talk",
          "option": "ask",
          "required": true
        }
      ],
      "join": "all",
      "transitions": [
        {
          "to": "return",
          "priority": 0
        }
      ]
    },
    "return": {
      "facets": [
        {
          "id": "guide",
          "actor": "harbor:lan",
          "position": [
            2,
            80,
            0
          ],
          "yaw": 0,
          "dialogue": "harbor:lan_return"
        }
      ],
      "objectives": [
        {
          "id": "came_back",
          "type": "dialogue_choice",
          "target": "harbor:lan_return",
          "option": "returned",
          "required": true
        }
      ],
      "join": "all",
      "transitions": [
        {
          "to": "done",
          "priority": 0
        }
      ]
    },
    "done": {
      "facets": [
        {
          "id": "guide",
          "actor": "harbor:lan",
          "position": [
            30,
            80,
            0
          ],
          "yaw": 270,
          "dialogue": "harbor:lan_done"
        }
      ],
      "objectives": [],
      "join": "all",
      "transitions": []
    }
  }
}
```
