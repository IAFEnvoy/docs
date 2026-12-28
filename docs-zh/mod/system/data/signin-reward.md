---
title: "签到奖励"
sidebar_position: 3
---

注册表为 `system:signin_reward`。固定轮换、离线估值和模型选择均使用完整奖励包，数量由数据包指定。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `label` | 翻译键字符串或文本组件 | 否 | 空组件 | 启用条目必须有非空名称；字符串直接作为翻译键。 |
| `items` | ItemStackTemplate 数组 | 否 | `[]` | 最多 36 项。 |
| `contents` | SpaceStack 数组 | 否 | `[]` | 最多 36 项。启用时两种数组至少有一项内容。 |
| `offline_value` | 正数 | 否 | 物品总估值 | 整包估值。含经验、货币或未知物价时，需提供此值才能参与离线估值筛选。 |
| `enabled` | 布尔值 | 否 | `true` | false 可用来禁用覆盖的旧条目。 |

## 示例

```json title="data/example/system/signin_reward/mining.json"
{
  "label": "example.reward.mining",
  "items": [
    {
      "id": "minecraft:torch",
      "count": 16
    },
    {
      "id": "minecraft:bread",
      "count": 4
    }
  ]
}
```

## 加入默认目录

```json title="data/system/tags/system/signin_reward/default.json"
{
  "replace": false,
  "values": [
    "example:mining"
  ]
}
```

也可创建自己的 tag，在[签到模块](../types/module/signin.md)的 rewards 中引用。仅新增奖励文件不会自动进入默认系统的候选集。已入账奖励保留完整快照。

名称的字符串格式直接引用翻译键，客户端资源包需提供对应语言文件；字面文字可用 `{"text":"火把补给"}`。见[文本与翻译](./index.md#translated-text)。
