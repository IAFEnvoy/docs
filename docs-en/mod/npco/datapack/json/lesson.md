---
title: "lesson · Lesson"
sidebar_position: 19
---

Each player has separate stages and projections. Follow the player guide through the full bundled harbor lesson below.

`data/harbor/npco/lesson/first_day.json` → `harbor:first_day`

## Fields

| Field | Description |
| --- | --- |
| `entry` / `stages` | Required starting stage and stage map |
| `revision` / `start` | Positive revision defaults to 1, manual start by default |
| `facets` | Personal projections within a stage, including actor, position and dialogue |
| `objectives` / `join` | Objectives combined with all, any, count or sequence |
| `transitions` / `rewards` | Stage transitions and lesson rewards with stable keys |

## Example

From the bundled harbor. Use your own namespace for a copy.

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
