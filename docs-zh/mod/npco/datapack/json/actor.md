---
title: "actor · 角色"
sidebar_position: 1
---

定义可召唤的人物。用 /npc summon lantern:resident 检查随机姓名和交互。

`data/lantern/npco/actor/resident.json` → `lantern:resident`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `extends` | 角色模板 ID，省略时从默认值开始 |
| `storage` | chunk 跟区块保存，ledger 从世界账本重建 |
| `name_pool` / `equipment_pool` | 可选的姓名与装备候选数组 |
| `initial_samples` / `on_initialize` | 先抽样写入实例变量，再执行首次初始化动作 |
| `persistent_attachments` | 按注册 ID 列出账本重建需要的可序列化附件 |

## 示例

相关定义在[完整示例包](/resources/npco/npco-town.zip)中。复制时一并保留引用。

```json title="data/lantern/npco/actor/resident.json"
{
  "extends": "lantern:citizen",
  "name": "镇民",
  "name_pool": [
    "青禾",
    "长安",
    "小满"
  ],
  "equipment_pool": [
    "minecraft:book",
    "minecraft:paper"
  ],
  "schedule": "lantern:day",
  "jade_tooltip": [
    "姓名：{npco:display_name}"
  ]
}
```
