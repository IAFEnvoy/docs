---
title: 第一个数据包
description: 用玩家作用域记录首次到访，并为时间线设置本地化名称。
sidebar_position: 3
---

[下载示例](./index.md)或按以下路径创建三个文件。`pack.mcmeta` 必须位于 ZIP 根目录。下方使用 Minecraft 26.1.2 的数据包格式。

```json title="pack.mcmeta"
{
  "pack": {
    "description": "Causality: First Visit",
    "min_format": [
      101,
      1
    ],
    "max_format": [
      101,
      1
    ]
  }
}
```

## 注册时间线

```json title="data/example/causality/profile/tutorial.json"
{
  "entries": [
    "example:first_visit"
  ]
}
```

文件名决定资源 ID `example:tutorial`。`entries` 列的是事件定义 ID，不是单条规则的 `id`。只把事件放进数据包而不从方案引用，不会使它在本方案中生效。

## 每名玩家只记录一次

```json title="data/example/causality/event/first_visit.json"
{
  "scope": {
    "kind": "player"
  },
  "facts": {
    "visited": false
  },
  "rules": [
    {
      "id": "mark_first_visit",
      "on": "causality:player_ready",
      "when": {
        "type": "causality:fact",
        "fact": "visited",
        "value": false
      },
      "then": [
        {
          "type": "causality:set",
          "fact": "visited",
          "value": true
        }
      ]
    }
  ]
}
```

每次登录都会收到 `causality:player_ready`。`visited` 的初值为 `false`，首次通过条件后改为 `true`。下次登录仍会收到信号，但条件不再成立。第二名玩家有自己的 `visited`，不受第一名玩家影响。

启用数据包并选择 `example:tutorial`，用 `/causality status` 检查。修改注册表定义后重开世界；改变事实类型等不兼容的试验请用新档。

## 注册表路径

使用 `data/<namespace>/causality/<registry>/<path>.json`，资源 ID 为 `<namespace>:<path>`。

|注册表|用途|
|---|---|
|`profile`|组合事件、历史、历法、模拟和对象类型|
|`event`|声明作用域、事实初值和[规则](./events.md)|
|`history`|配置前史和史书作者|
|`simulation`|控制区域采样、地理来源和时间流速|
|`calendar`|解释日期、周期和纪元|
|`object_type`|定义可延续的世界对象，如势力|

## 翻译时间线名称

```json title="assets/example/lang/zh_cn.json"
{
  "causality.profile.example.tutorial": "首次到访"
}
```

把语言文件放在客户端资源包，英文使用 `en_us.json`。键为 `causality.profile.<namespace>.<path>`，路径中的 `/` 改为 `.`。服务端数据包不会自动提供客户端翻译；缺译显示 ID，不影响加载。
