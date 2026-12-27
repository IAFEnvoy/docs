---
title: "数据包开发总览"
sidebar_position: 1
---

## 路径和引用

把定义放进 `data/<namespace>/npco/<kind>/<path>.json`。例如 `data/example/npco/actor/port/guide.json` 在角色注册表中的 ID 是 `example:port/guide`。不要把 kind 或扩展名写入 ID。对话节点、商品键和任务名只在所属文件内有效。

1. 在 [actor](./json/actor.md) 里引用 [appearance](./json/appearance.md)、[behavior](./json/behavior.md) 和 [dialogue](./json/dialogue.md)。用 [actor_template](./json/actor_template.md) 共享相同字段。
2. 先用 `/npc summon` 测试。固定店员用 [placement](./json/placement.md)，小镇岗位用 [population](./json/population.md)，周期补员用 [spawn_profile](./json/spawn_profile.md)，已有生物用 [entity_binding](./json/entity_binding.md)。
3. 角色默认使用 `chunk`，随区块保存。需要离线模拟的人物可选 `ledger` 并由外部系统维护稳定实例 ID。多个实例可以引用同一个角色。

:::warning
原版数据包注册表在打开世界时加载。修改 JSON 后重开世界或重启服务器。`/reload` 和 `/npc config reload` 都不会替换这些定义。
:::

[全部 JSON 类型](./json/index.md) · [动作与条件](./types.md) · [制作教程](../tutorial/index.md)
