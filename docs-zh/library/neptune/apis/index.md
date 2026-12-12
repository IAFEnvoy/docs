---
title: API 参考
sidebar_position: 2
---

# API 参考

所有类都在 `com.iafenvoy.neptune` 下；仅客户端使用的代码带 `@OnlyIn(Dist.CLIENT)` 注解，仍位于相同的包中。

| 页面 | 包 | 内容 |
| --- | --- | --- |
| [技能](./ability.md) | `ability` | 技能注册表、分类、实体状态、HUD 与命令 |
| [实体](./entity.md) | `object.entity`、`world` | 实体基类、Boss 条、生成/战利品/射线工具 |
| [物品](./items.md) | `item`、`object.item` | 受限物品、工具材质、旗帜、武器台 |
| [渲染](./render.md) | `render` | 实体渲染器、盔甲、饰品、头颅、Boss 条贴图 |
| [拖尾](./trail.md) | `trail` | 拖尾注册、提供器、渲染与同步 |
| [网络](./network.md) | `network` | 载荷及其客户端/服务端处理 |
| [工具](./util.md) | `util`、`object`、`compat` | 数学、随机、噪声、计时、Curios 饰品 |
| [注册表](./registry.md) | `registry` | 延迟注册器与自定义技能注册表 |
