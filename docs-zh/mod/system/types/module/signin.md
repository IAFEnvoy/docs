---
title: "每日签到"
sidebar_position: 10
---

`system:signin`

提供签到、奖励选择及奖励入账。

写入模块定义的 server 对象，以 type 选择实现。系统的 modules 引用模块配置 ID，不能直接放实现类型对象。公共结构见[模块定义](../../data/module.md)。

## JSON 字段

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `type` | 资源 ID | 是 | — | `system:signin` |
| `rewards` | ID、#tag 或混合数组 | 否 | 省略 | 可选签到奖励 ID、#tag 或混合数组。 |
| `progression_profile` | [进度估值](../../data/progression-profile.md) ID | 否 | 使用 `offline` | 离线选择时优先使用该共享配置。内置模块引用 `system:default`。 |
| `offline` | 对象 | 否 | P90、倍率 0.8～1.3、采集配方 | 未引用共享配置时，可内联 `percentile`、`lower_factor`、`upper_factor` 和 `recipes`。 |
| `excluded_rewards` | ID 数组 | 否 | `[]` | 最多 4096 项，优先于本实例允许列表。 |
| `overpowered_progression_profile` | 进度估值 ID | 否 | 无 | 设置后支持超模本地选包，内置引用 `system:overpowered_signin`。 |
| `automatic` | 布尔 | 否 | `true` | 超模在线时自动签到。关闭仍可手动签到。 |
| `rules.daily_cycle` | ID 数组 | 否 | `[]` | 普通模式按成功次数轮换，最多 366 项。指定奖励不可用时停止，不跳过。 |
| `rules.milestones` | 数组 | 否 | `[]` | 最多 128 项，每项含唯一 `id`、`metric`（`total`、`streak`、`week` 或 `month`）、正整数 `target` 和 `reward`。 |

在系统界面输入 `/signin` 签到，或用 `/signin_status` 只查询。省略 `rewards` 不限制目录，空数组不允许任何奖励。提交时按当前实例复核奖励与条件。多个实例与模式共享每天一次的额度。更改服务器时区后，新旧时区都进入新日期才能再签。自动签到不补算离线日。

## JSON 示例

```json
{
  "type": "system:signin",
  "rewards": "#system:default",
  "progression_profile": "system:default"
}
```

该示例是模块定义的 `server` 值；完整文件还可以设置 `client` 和 `order`。

## Java 入口

`com.iafenvoy.system.module.builtin.SignInSystemModule`。本页按当前 26.1.2 源码的 Codec 整理。
