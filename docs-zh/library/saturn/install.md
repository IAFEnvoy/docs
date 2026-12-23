---
title: "安装与基础约定"
sidebar_position: 1
---

按[版本表](./index.md)选择匹配的 NeoForge 和 Saturn 1.6.1 JAR，不要混用两个 Minecraft 版本的文件。依赖 Saturn 的玩法模组通常需要客户端与服务端同时安装。Saturn 的 exp4j 公式库已经包含在 JAR 内，不必另装；KubeJS 可选。

客户端可选安装 ApricityUI：Minecraft 26.1.2 需要 1.2.9 或更新版本，1.21.1 需要 1.2.9.1 或更新版本。安装后，Saturn 的轮盘、轮盘配置和信息界面会自动切换到 ApricityUI。信息界面使用 Ore UI 主题。

安装 Jupiter 后，可在「模组 → Saturn → 配置」中调整轮盘、资源条和本地指令别名。界面会保存到 `config/saturn-client.toml` 和 `config/saturn-common.toml`。本地指令别名重新进入世界后生效。独立服务端的指令别名需编辑服务端的 `config/saturn-common.toml`，重启后生效。[Jupiter 文档](../jupiter/index.md)

Jupiter 2.4.2 要求 NeoForge 多人连接的两端都有匹配的网络通道。客户端使用该版本时，独立服也需安装。

## 定义文件与类型对象

Saturn 有两种注册表：

| 种类 | 如何扩展 | 示例 |
| --- | --- | --- |
| 数据包注册表 | 放入 JSON 文件，文件路径决定条目 ID | `data/example/saturn/resource/mana.json` 定义 `example:mana` |
| Java 类型注册表 | 模组注册 MapCodec，JSON 用 `type` 选择 | `{"type":"saturn:heal","amount":4}` 是一个动作值 |

不能创建 `data/example/saturn/entity_action_type/heal.json` 来新增动作实现。动作、条件、费用、取值器等嵌在各自宿主字段中；独立定义的目录见[数据定义](./data/index.md)。

`example:mana` 的命名空间是 `example`、路径是 `mana`；嵌套路径可写 `example:magic/mana`。资源 ID 使用小写字母、数字和原版允许的路径字符。

## 数据包与资源包

数据定义放入世界数据包，图标、GUI 贴图和翻译放入客户端资源包。语言文件示例路径为 `assets/example/lang/zh_cn.json`。[命名词池](./data/naming.md)的译文是例外，放在服务端数据包的 `data/<namespace>/name_lang/`。原生动态注册表条目在加载世界时构建，修改资源、技能、规则、信息行或分组后需要重开世界或重启服务端；不要把 `/reload` 当作任意动态注册表的热更新。

类型页中的 JSON 是字段值示例。若引用 `example:mana`、`example:heal` 等 ID，需要先创建对应定义。实体条件与原版 advancement 谓词的 JSON 格式不同，应按字段表填写。
