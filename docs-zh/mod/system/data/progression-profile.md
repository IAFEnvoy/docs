---
title: "玩家进度估值"
sidebar_position: 11
---

用 `system:progression_profile` 让[离线签到](../types/module/signin.md)和[无限出售](../types/module/value_shop.md)共用 Evaluate 估值设定。两个模块在 `server.progression_profile` 填写此注册表的条目 ID。内置模块均引用 `system:default`。

估值采集玩家背包、装备和可选的已解锁配方产物，按物品和组件去重。将有正估值的样本升序排序，取下标 `floor((样本数 - 1) × percentile)`。少于两种有效样本时，基础估值为零。阶段可通过服务端条件校准结果。

## JSON 字段

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `settings` | 对象 | 否 | 下列默认值 | 采样与区间设定。 |
| `settings.percentile` | 数字，0.5～0.99 | 否 | `0.9` | `0.9` 为 P90，`0.95` 为 P95。 |
| `settings.lower_factor` | 有限正数 | 否 | `0.8` | 签到优先奖励区间的下界倍率，不得大于 `upper_factor`。 |
| `settings.upper_factor` | 有限正数 | 否 | `1.3` | 签到奖励价值与无限出售的估值上界倍率。 |
| `settings.recipes` | 布尔值 | 否 | `true` | 将已解锁配方的静态物品产物并入样本。 |
| `stages` | 阶段对象数组 | 否 | `[]` | 最多 64 条，按顺序取第一个匹配阶段。 |
| `stages[].condition` | [Saturn 实体条件](../../../library/saturn/types/condition/entity-condition.md) | 否 | 始终成立 | 判断当前玩家是否符合该阶段，通用兜底写在末尾。 |
| `stages[].scale` | 有限正数 | 否 | `1.0` | 阶段估值倍率。 |
| `stages[].minimum` | 有限非负数 | 否 | `0.0` | 阶段硬下界，不得大于 `maximum`。 |
| `stages[].maximum` | 有限非负数 | 否 | 不收紧上界 | 阶段硬上界。 |

## 示例

```json title="data/example/system/progression_profile/staged.json"
{
  "settings": {
    "percentile": 0.95,
    "lower_factor": 0.8,
    "upper_factor": 1.3,
    "recipes": true
  },
  "stages": [
    {
      "condition": {
        "type": "saturn:advancement",
        "advancement": "minecraft:story/enter_the_nether"
      },
      "minimum": 8,
      "maximum": 80
    },
    { "maximum": 8 }
  ]
}
```

在各自的模块定义中设置 `"progression_profile": "example:staged"`。未引用配置时，签到继续使用模块的 `offline`，无限出售继续使用默认 P90 和可选的 `ceiling_multiplier`。同时配置共享条目和 `ceiling_multiplier` 时，后者覆盖无限出售的上界倍率。

## 物品交换与配方解锁

默认配置会采样玩家已解锁的配方产物。借入物品可能解锁新配方，归还后这些配方仍参与估值，分位数可能上升或下降。若希望只统计当前库存，将 `settings.recipes` 设为 `false`。物品仍可转赠，建议为高价值奖励另设玩家本人的进度条件和阶段上限。
