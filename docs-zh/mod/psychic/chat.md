---
title: 聊天配置
description: 配置客户端名称标注、数据包路由和 AI 回退。
sidebar_position: 2
---

## 名称和数量怎样识别

客户端用当前语言和资源包中的翻译与物资词表标注 `!` 指令，并把原文、匹配出的 ID 和数量一起发送给服务端。服务端核对注册项、标签和数量，再检查任务参数及权限。

名称识别覆盖有翻译的物品、方块、实体类型、状态效果、属性、村民职业、魔咒、画、盔甲纹饰、乐器、唱片曲目、药水、旗帜图案、群系、维度、维度类型和结构，也会使用 NeoForge 为受支持注册表中非空标签提供的翻译。可以用明确的 ID 区分同名条目。对于接受物品标签的任务，`!青锋 取 4 个 #c:foods/raw_meat` 可以从多种符合标签的物品中凑够数量。

在客户端资源包的 `assets/<命名空间>/psychic/material_language/<名称>.json` 添加物资别名和自定义单位。内置「组」为 64 件，「半组」为 32 件。使用以下词表后，`!青锋 取 2捆原铁` 表示取 16 个粗铁。

```json title="assets/example/psychic/material_language/zh_cn.json"
{
  "language": "zh_cn",
  "items": {
    "minecraft:raw_iron": ["原铁"]
  },
  "blocks": {
    "minecraft:barrel": ["储料桶"]
  },
  "units": {
    "捆": 8
  },
  "quantities": {
    "半捆": 4
  }
}
```

| 字段 | 用途 |
| --- | --- |
| `language` | Minecraft 语言代码，例如 `zh_cn`。省略时适用于所有语言。 |
| `items`、`blocks` | 物品或方块 ID 到别名数组的映射。 |
| `units`、`quantities` | 单位倍数或固定数量，范围 1–64。 |
| `digits`、`ten` | 自定义单字符数字及十位标记。 |

以上字段均可省略。修改词表或翻译后，用 `F3+T` 重载客户端资源。模组可通过 Assistant Core 的注册表添加客户端处理器。[标注处理器指南](../../library/assistant-core/annotation-processor.md)

## 修改本地语义路由

本地路由先尝试解析结构化指令，提取操作、物品、数量、来源、去向和触发条件等字段。伙伴的可用任务通过 `routing` 声明如何匹配字段、组装参数。例如，`!这台 全烧 minecraft:raw_iron` 会选中批量烧炼任务。没有匹配的结构化指令时，也会尝试显式 `commands`，以及无参数任务的 `examples`。

- 在 `data/<命名空间>/assistant_core/routing_lexicon/` 定义同义词和概念权重。使用 `scope: "psychic:spirit_call"`，语言键为 `zh` 或 `en`。模块的 `trigger_words` 把任务 ID 对应到词表中的概念 ID。[路由词表示例](../../library/assistant-core/text-routing.md#routing-lexicon)
- 在 `data/<命名空间>/assistant_core/routing_grammar/` 添加用于填充指令字段的短语，沿用相同的作用域与语言键。语法短语可在不同任务间复用 `<item>`、`<container>` 等槽位。
- 可以用 `PsychicEvents.routingSlot` 在服务端脚本中解析自定义槽位。[路由槽位示例](./kubejs.md#routing-slots)

修改词表或语法后，用 `/reload` 应用修改。修改任务和模块注册表后，重新进入世界或重启服务端。

## 配置 AI 回退

本地路由无法解析指令时，万物通灵可以让模型从当前伙伴的主动和瞬时任务中选择。显式 `!全队` 或没有可用默认对象的指令也可以回退到随身队伍的主动任务。服务端根据所选任务和当前游戏状态分配伙伴。

将 `PSYCHIC_MODEL_API_KEY` 设置到运行世界的进程环境中。使用 DeepSeek 端点时也可以设置 `DEEPSEEK_API_KEY`。多人游戏设置在独立服务端，单人游戏设置在本地游戏进程。

从模组列表打开万物通灵的服务端设置，或编辑 `config/psychic/psychic-server.json` 中的 `ai` 分组。重启运行世界的进程后生效。

| 配置项 | 默认值 | 用途 |
| --- | --- | --- |
| `enabled` | `true` | 启用模型路由和自由聊天。 |
| `endpoint` | `https://api.deepseek.com/chat/completions` | 兼容 OpenAI Chat Completions 的端点。 |
| `model` | `deepseek-chat` | 发送给端点的模型名。 |
| `api_key_required` | `true` | 要求设置密钥。无需密钥的本地兼容端点可设为 `false`。 |
| `output_token_parameter` | `max_tokens` | 指定请求中限制输出词元数的字段。 |

模型可以收到指令原文和标注引用，并用 `lookup_registry`、`lookup_tag`、`lookup_recipe` 查询已加载的注册表、标签和配方。每条指令最多进行两次只读查询，匹配到的伙伴共用额度。每次查询最多返回六条结果，整个路由过程限时 12 秒。服务端会校验模型选中的任务、参数和目标权限。

模型给出候选时，可以在 30 秒内直接在聊天栏回复 `1`、`2` 或 `3`。服务端执行前会重新检查所选任务。发送新的 `!` 指令会清除上一份候选。

## 与伙伴聊天

发送 `!青锋 聊聊 今天怎么样`，和一位伙伴对话。自由聊天使用配置好的模型生成短回复，默认成长配置下消耗 20 点蓝量。本地任务指令在无模型时也能使用。
