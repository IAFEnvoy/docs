---
title: resource_bar_context（资源条上下文）
description: 资源条上下文族 resource_bar_context 的五个 ID、取数来源、默认值与显示名规则。
hide_table_of_contents: true
---

# resource_bar_context（资源条上下文）

<span id="resource-bar-context-资源条上下文" />

:::info 与 Saturn 共享的类型
`self_hud`、`target_overlay`、`boss_overlay` 由 Saturn 注册，本页只列 MXT 自己的两个上下文；共享上下文见 [Saturn 资源条上下文](../../../../../library/saturn/types/bar-context.md)。
:::

上下文从实体或客户端状态里提取当前值、最小值、最大值和最后变化 tick，并用传入的数值 ID 生成显示名。它写在 [resource](../../../../../library/saturn/data/resource.md) 内联 `bars` 的 `context` 里。

这一族由模组注册，数据包只能选用，不能新增。灵气区块的环境储存上限是另一族，见[灵气上限类型](./aura-maximum.md)。

上下文通过 **ID 字符串**选择，不是 `type` 对象：它写在资源条的 `context` 里，只写那一串 ID 本身。`context` 省略时按 `mxt:self_hud` 算。上下文没有 JSON 字段，数据包也加不了第六项。

| ID | 布局 | 说明 |
| --- | --- | --- |
| `mxt:environment_concentration` | 自我 HUD | 只在客户端读同步下来的环境灵气模板，不含区块库存以及方块、阵法的贡献 |
| `mxt:actual_concentration` | 自我 HUD | 只在客户端读同步下来的最终浓度，环境、区块库存、方块、阵法全都算上 |

```json
{
  "bars": [
    {
      "context": "mxt:self_hud",
      "anchor": "left",
      "renderer": {"type": "mxt:boss_bar", "bar_index": 1}
    }
  ]
}
```

三个读已存数值的上下文在这条数值还没被初始化时不给值，那条资源条不画。两条浓度上下文要求这条数值有对应的[灵气定义](../../json/aura.md)：没有定义，或那个池子的最大值与当前值都不为正时，它们同样不给值。

两条浓度上下文的最小值都是 `0`，没有变更时刻，因此 `mxt:recently_changed` 不适用。`mxt:environment_concentration` 的标题使用资源名称，`mxt:actual_concentration` 的标题为「感受到的灵气浓度」。省略资源条的 `maximum` 时，满条对应同步采样中的池上限。若该池没有有限上限，须在资源条上配置有限的显示刻度。

`mxt:target_overlay` 与 `mxt:boss_overlay` 默认由 Saturn 在 HUD 顶部显示。安装 Jade 后，打开「实体资源条」即可在目标的提示框内查看这两类资源条。提示框沿用 Jade 的主题，以资源名称标识各条，并按 `value_display` 显示数值。隐藏 Jade 提示框或关闭该扩展时，目标资源条恢复到 HUD。
