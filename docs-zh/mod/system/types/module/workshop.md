---
title: "装备工坊"
sidebar_position: 10
---

`system:workshop` 提供主手单件装备的维修、强化与分解。在系统输入框执行 `/repair` 或 `/维修` 可查看耐久恢复量与费用，确认后付款并恢复报价所示的耐久。维修无需 AI。

## JSON 字段

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `type` | 资源 ID | 是 | — | `system:workshop`。 |
| `repairs` | ID、`#tag` 或混合数组 | 否 | 使用旧版 `costs` | 可用的[维修规则](../../data/repair-rule.md)。显式 `[]` 关闭维修。 |
| `costs` | [Saturn 费用](../../../../library/saturn/types/cost.md)数组 | 否 | 无 | 旧版统一维修费用，仅当省略 `repairs` 时使用。显式 `[]` 表示免费，两字段均省略时不提供维修。 |
| `upgrades` | ID、`#tag` 或混合数组 | 否 | `[]` | `system:upgrade_rule` 的可用强化规则。 |
| `salvage` | ID、`#tag` 或混合数组 | 否 | `[]` | `system:salvage_rule` 的可用分解规则。 |

## 完整模块示例

```json title="data/example/system/system_module/repair.json"
{
  "order": 45,
  "server": {
    "type": "system:workshop",
    "repairs": "#system:default"
  },
  "client": "system:workshop"
}
```

内置工坊使用 `#system:default` 选择维修规则，默认从玩家钱包扣 12 系统币，恢复全部当前损耗。自定义规则可按装备、损耗与条件调整。公共字段见[模块定义](../../data/module.md)。

同一玩家只有最新一份报价有效，有效期为两分钟。换栏位、替换物品、改变耐久或组件、重连都会使旧报价失效。确认会复查规则条件，沿用冻结的恢复量与费用。物品费用排除维修目标所在栏位。

## Java 入口

`com.iafenvoy.system.module.builtin.WorkshopSystemModule`，业务服务为 `assistant.workshop.Workshop`。
