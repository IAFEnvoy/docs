---
title: energy_shield（能量护盾）
description: 定义固定盾和跟随盾的半径、通行权限、耐久与破盾行为。
hide_table_of_contents: true
---

# energy_shield（能量护盾）

<span id="energy_shield" />

文件位置：`data/<namespace>/mxt/energy_shield/<path>.json`

`energy_shield` 定义球形护盾。通过实体行为 [`mxt:open_shield`](../types/action/entity_action_types.md#mxt-open-shield) 开盾。同一施放者在同一维度再次开启同一定义时，新盾会替换旧盾。

护盾所有者与其好友可通过 [`mxt:repair_shield`](../types/action/entity_action_types.md#mxt-repair-shield) 消耗资源修复受损护盾。

## 字段 {#字段}

| 字段 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `radius` | 数值 | **必填** | 半径，单位为格，允许小数。固定盾 1～1024，跟随盾 1～64。 |
| `follow` | 布尔值 | `false` | 固定盾使用行为位置。开启跟随后球心位于玩家碰撞箱中心，玩家死亡或离开维度时移除。 |
| `duration` | 正整数 | **必填** | 护盾持续时间，单位为 tick。 |
| `entry` | `none` / `owner` / `friends` | `friends` | 控制谁能进入护盾。 `none` 禁止所有人，`owner` 只放行施放者，`friends` 使用施放者的敌我识别。 |
| `exit` | `none` / `owner` / `friends` | `friends` | 控制谁能离开护盾。与 `entry` 独立判断。 |
| `durability` | 非负整数 | `0` | 初始耐久。`0` 表示无限耐久。 |
| `on_contact` | [实体行为](../types/action/entity_action_types.md) | 无 | 由被拦截的普通实体或近战攻击者在接触点执行。 |
| `on_projectile` | [实体行为](../types/action/entity_action_types.md) | 无 | 由被拦截的弹射物执行，执行后移除弹射物。 |
| `on_break` | [实体行为](../types/action/entity_action_types.md) | 无 | 耐久耗尽时由本维度已加载的施放者执行的实体行为。自然到期不触发。 |
| `color` | 整数 | **必填** | 十进制 RGB 整数，范围 0～16777215。 |
| `cracks` | 布尔值 | `true` | 耐久损失越多，球面折线裂纹越长。 |
| `hit_sound` | 音效 ID | `minecraft:block.heavy_core.place` | 实际扣除耐久且护盾仍存在时，在命中点播放。 |
| `break_sound` | 音效 ID | `minecraft:block.glass.break` | 耐久耗尽时在命中点播放，替代本次受击音。 |
| `break_particle` | 粒子对象 | `{"type":"minecraft:end_rod"}` | 破盾时从球面向外散开的粒子。 |
| `break_particle_count` | 整数 | `128` | 每位附近玩家的粒子生成数量，范围 0～1024，设为 `0` 关闭。 |
| `break_particle_speed` | 数值 | `0.15` | 向外的初速度，范围 0～4。实际运动取决于粒子类型。 |

## 拦截和耐久 {#拦截和耐久}

普通实体撞盾时会被挡住并触发 `on_contact`，碰撞本身不扣耐久。跟随盾扫到无法通行的实体时会阻止携带者移动。耗尽耐久的最后一击仍会被拦截。

- **近战**：玩家可以左键攻击禁止穿过的盾面，更近的实体或方块优先。攻击力、武器、攻击冷却、暴击和适用的附魔参与结算。攻击盾面不会触发横扫。
- **弹射物**：按发射者判断通行权限，身份不明时拦截。拦下的弹射物执行 `on_projectile`，再按自身命中行为结算。箭的速度、基础伤害、力量附魔与暴击影响伤害。雪球撞盾不扣耐久。 Java 附属可通过 [ShieldProjectile](../../java/interfaces/projectile/shield-projectile.md) 接入自定义弹射物。
- **剑气**：被拦截后在盾面以原施放者执行 [`collide_action`](../../tutorial/launch-a-sword-aura.md)，然后消失。剑气本身没有固定伤害。要让它在撞盾时爆炸，可配置 `mxt:explode`。
- **爆炸**：按爆炸来源和传播方向判断 `entry` 与 `exit`，无来源时拦截。爆炸按爆心到盾面的距离与方块遮挡结算伤害。被盾面挡住的实体和方块不受这次爆炸影响，即使这次爆炸破盾也是如此。

## 伤害与行为变量 {#dynamic-costs}

每次命中按攻击方造成的正伤害四舍五入扣除耐久。下列变量可用于 `on_contact` 和 `on_projectile`。

| 变量 | 含义 |
| --- | --- |
| `shield_durability` | 初始耐久，`0` 表示无限。 |
| `shield_remaining` | 本次命中前的剩余耐久。 |
| `melee_damage` | 本次近战命中的伤害，尚未取整。其他接触为 `0`。 |

## 音效与破碎粒子 {#effects}

只有耐久实际减少时才播放受击音。自然到期、重新施放或移除护盾不会触发破碎效果。

粒子从玩家视点 32 格内的盾面向外散开。小盾可以看到整球展开，大盾只在附近的球面上生成粒子。游戏的粒子显示设置可能减少实际可见数量。

## 示例 {#示例}

### 用主动技能开启固定盾 {#用主动技能开启固定盾}

先创建 `data/example/mxt/energy_shield/dome.json`。这个盾固定在行为发生的位置，半径为 3 格，持续 600 tick。好友可以进入，所有人都不能离开。

```json
{
  "radius": 3,
  "duration": 600,
  "entry": "friends",
  "exit": "none",
  "durability": 5,
  "on_contact": { "type": "mxt:damage", "amount": 1 },
  "color": 3788031,
  "cracks": true
}
```

再创建[主动技能](../../../../library/saturn/data/ability.md) `data/example/saturn/ability/shield_dome.json`。`shield` 填写护盾定义的 ID，省略目录前缀和文件扩展名。

```json
{
  "type": "mxt:active",
  "cooldown": 40,
  "entity_action": {
    "type": "mxt:open_shield",
    "shield": "example:dome"
  }
}
```

### 改用跟随盾 {#改用跟随盾}

将下面的定义保存为 `data/example/mxt/energy_shield/escort.json`，把上面技能中的 `shield` 改为 `example:escort`。只有玩家能开启跟随盾。这个盾允许施放者的弹射物穿出，其他玩家从外侧近战攻击时按近战伤害扣除耐久。

```json
{
  "radius": 2.5,
  "follow": true,
  "duration": 400,
  "entry": "owner",
  "exit": "owner",
  "durability": 100,
  "color": 16763981
}
```

### 自定义音效与粒子 {#dynamic-example}

这个盾禁止双向通行。命中和破碎时使用紫水晶块音效，破盾时向外散出 96 个电火花。

```json
{
  "radius": 3,
  "duration": 600,
  "entry": "none",
  "exit": "none",
  "durability": 20,
  "hit_sound": "minecraft:block.amethyst_block.hit",
  "break_sound": "minecraft:block.amethyst_block.break",
  "break_particle": { "type": "minecraft:electric_spark" },
  "break_particle_count": 96,
  "break_particle_speed": 0.2,
  "color": 3788031
}
```
