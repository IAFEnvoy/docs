---
title: npc_profile（修士档案）
hide_table_of_contents: true
---

`mxt:npc_profile` 定义修士的身份、修行方向、外观候选、初始修行状态及日程。文件放在 `data/<命名空间>/mxt/npc_profile/<档案>.json`。

| 字段 | 类型与默认值 | 用途 |
| --- | --- | --- |
| `profession` | ID、候选数组或按组组织的对象，可省略 | 单个 ID 或数组都归入 `mxt:cultivation_path`。修行方向候选可以写 ID 或带权重的对象。 |
| `weight` | 正整数，默认 1 | 未指定档案时的抽取权重。 |
| `entities`、`condition` | 实体类型或标签数组、实体条件，可省略 | 空数组作用于通用修士。绑定已有生物时填写其实体类型或标签。 |
| `initialization` | 对象，可省略 | `roots`、`physiques`、`realms`、`techniques` 分别引用固定条目，可再通过 `random` 添加加权候选。首次绑定时按各自的授予规则处理。 |
| `initialize_action` | [实体动作](../../../../library/saturn/types/action/entity-action.md)或动作数组，可省略 | 新修士加入世界后由服务端执行一次，动作中的实体是修士本人。 |
| `appearance` | 对象，可省略 | `models`、`skins`、`faces`、`hair`、`outfits`、`accessories` 为各部位的候选。 |
| `activities`、`schedule` | 活动 ID 到活动的映射、日程数组，可省略 | 日程条目包含 `activity`、`from`、`to` 和可选的 `priority`。 |
| `cultivation`、`breakthroughs` | 修炼动作与灵气 ID 数组，可省略 | 到达打坐点后尝试该修炼动作。突破仍受对应境界的原有条件约束。 |
| `combat_abilities` | 技能 ID 数组，可省略 | 遭受攻击时可尝试的已授予主动技能。采用该技能自身的条件、消耗和冷却。 |
| `teach`、`minimum_teach_favor` | 功法 ID 数组、整数，默认空列表与 0 | 玩家空手右键修士后，可求教其实际掌握且在列表内的功法。好感范围为 -100 到 100。 |
| `groups` | ID 数组，可省略 | 宗门、阵营等组织归属标签。 |

游方散修等身份写在 `mxt:identity`，符修、剑修、丹师等修行方向统一写在 `mxt:cultivation_path`。旧 `mxt:profession` 分组也会并入修行方向。两组都填写时，保留修行方向的顺序，再追加旧组中尚未出现的 ID。

数据包可以定义自己的分组 ID。同一档案最多填写 16 组，修行方向最多 64 个 ID，其他组最多 32 个。每组至少填写一个 ID，组内的 ID 必须唯一。`/mxt npc inspect <目标>` 会按组显示这些档案标签。修士的实际行为由日程、功法和技能配置决定。

生成修士时，无论自动选择还是指定档案，都会从所用档案的修行方向中按相对权重抽取。直接填写 ID 时权重为 1。加权条目使用 `data` 和 `weight`，权重为 1 至 1,000,000 的整数。

至少有两个候选时，有 5% 概率从剩余候选中再抽一个。抽取结果随修士保存。`/mxt npc bind` 为已有生物使用档案列出的全部修行方向。

`initialization.random` 可以为 `roots`、`physiques`、`realms`、`techniques` 分别配置加权数组。每个池最多选出一个条目，固定条目先应用。随机池跳过已固定的同一条目，境界池还会跳过已有固定境界的灵气链。抽中的条目受各自的授予条件约束。首次绑定后，实例沿用已获得的修行数据。

`initialize_action` 执行时，修行方向和初始修行状态已经确定。自动选档和指定档案召唤都会触发。动作数组按顺序执行。手动绑定、读档、数据包重载和重掷外观均不会再次执行。

```json
{
  "profession": {
    "mxt:identity": ["example:wanderer"],
    "mxt:cultivation_path": [
      "example:talisman_cultivation",
      {"data": "example:sword_cultivation", "weight": 8},
      "example:alchemist"
    ]
  },
  "initialization": {
    "random": {
      "techniques": [
        {"data": "example:sword_manual", "weight": 3},
        {"data": "example:talisman_manual", "weight": 1}
      ]
    }
  },
  "initialize_action": {"type": "saturn:execute_command", "command": "tag @s add example_wanderer"},
  "appearance": {
    "models": [{"id": "wide", "weight": 3}, {"id": "slim"}],
    "faces": [{"id": "mxt:gentle"}, {"id": "mxt:bearded"}],
    "outfits": [{"id": "mxt:traveler", "palettes": [{"id": {"fabric": 7239792, "trim": 12361319, "detail": 14997945}}]}],
    "accessories": {"waist": {"choices": [{"id": "mxt:jade_pendant"}], "empty_weight": 1}}
  },
  "cultivation": ["example:meditation"],
  "activities": {"practice": {"type": "mxt:cultivate", "points": ["example:practice"]}},
  "schedule": [{"from": 1000, "to": 12000, "activity": "practice"}]
}
```

每个皮肤候选填写 `id`，可选 `weight`，普通部件还可用 `models` 限制粗臂或细臂。服装配色的 `fabric`、`trim` 和 `detail` 是 24 位 RGB 整数。三色对应服装色罩的红、绿和蓝通道。外观在生成或重掷后保存。

各皮肤部件采用 64×64 PNG，路径为 `assets/<命名空间>/textures/entity/cultivator/<skin|face|hair|outfit>/<部件>.png`。细臂版本可使用 `_slim` 后缀，服装色罩使用 `_mask`，细臂色罩使用 `_mask_slim`。挂饰使用客户端物品模型定义 `assets/<命名空间>/items/npc/<挂饰>.json`，支持头、胸、腰、背四个位置。

管理员可用 `/mxt npc spawn [档案]` 生成修士，用 `/mxt npc point <目标> <点位 ID> <坐标>` 设置活动点。活动类型为 `mxt:idle`、`mxt:return`、`mxt:cultivate`、`mxt:patrol`。日程包含起始刻，排除结束刻，允许跨午夜。路径目标须在同一维度，且区块已经加载。

巡逻按点位顺序进行。遇到缺失、跨维度或当前无法前往的点时，修士会尝试其他巡逻点。修改当前点位会让修士重新计算路线。修士要在打坐点附近落地后才会开始日程修炼，手动修炼期间会暂停日程移动。

受伤会中断打坐和日程导航。反击需要能看见附近的攻击者，修士会先转向攻击者，再尝试档案列出的已授予技能。

安装 Jade 后，瞄准修士会显示档案、已配置的角色分组和已有的境界。境界所属的灵气须允许显示修行信息。可在 Jade 的插件设置中单独切换「修士信息」。

角色译名用 `<分组命名空间>.<分组路径>.<角色命名空间>.<角色路径>` 作为 lang 键。例如 `mxt:cultivation_path` 组内的 `example:talisman_cultivation` 使用 `mxt.cultivation_path.example.talisman_cultivation`。兼容旧的 `mxt.profession.*` 角色译名。自定义组 `example:craft` 的组名使用 `mxt.npc_role_group.example.craft`。缺少译名时显示相应的资源 ID。

生成、换绑、设置点位和从聊天中请教功法的用法见 [修士 NPC](../../player-guide/cultivators.md)。
