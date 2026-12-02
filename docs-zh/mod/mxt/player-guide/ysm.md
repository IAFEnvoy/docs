---
title: Yes Steve Model 兼容
description: 使用支持打坐的 YSM 模型，以及为模型接入觅仙途的修炼姿势。
---

Yes Steve Model（YSM）是可选模组。觅仙途在客户端将打坐姿势传给支持该功能的 YSM 玩家模型。此接入以 YSM 2.6.5 的 NeoForge 版为目标。

## 玩家设置 {#player-setup}

1. 在客户端安装 Yes Steve Model，并选择支持觅仙途打坐的模型。
2. 在第三人称视角按修炼键（默认 `C`）。成功开始修炼时，模型切换到打坐姿势；停止修炼后恢复常规动画。

模型未接入时仍可正常修炼，打坐动作可能不会显示。安装 YSM 后，客户端默认在每次进入单人世界或连接服务器时显示一条聊天提示。可在「模组列表 → MiXianTu → 配置 → 客户端设置 → 兼容性 → YSM 兼容提示」关闭。此选项仅控制消息显示。

## 模型包接入 {#model-pack}

在 YSM 模型包的玩家动画中定义名为 `mxt_cultivate` 的动画。觅仙途通过此名称识别支持打坐的模型。在模型的动画控制器中配置状态切换，使其在 `v.mxt_cultivating == 1` 时进入打坐状态并播放 `mxt_cultivate`，在 `v.mxt_cultivating != 1` 时返回常规状态。

动画可直接读取以下 Molang 变量。表中的 `{x,y,z}` 表示分别以 `_x`、`_y`、`_z` 结尾的三个变量。

| 变量 | 含义 |
| --- | --- |
| `v.mxt_cultivating` | 打坐姿势生效时为 `1`，退出时设为 `0`。 |
| `v.mxt_body_{x,y,z}` | 身体各轴位移，以模型单位表示。 |
| `v.mxt_right_arm_{x,y,z}`、`v.mxt_left_arm_{x,y,z}` | 左右手臂各轴旋转角度，单位为度。 |
| `v.mxt_right_leg_{x,y,z}`、`v.mxt_left_leg_{x,y,z}` | 左右腿各轴旋转角度，单位为度。 |
| `v.mxt_right_arm_bend`、`v.mxt_left_arm_bend` | 左右肘部弯曲角度，单位为度。 |
| `v.mxt_right_leg_bend`、`v.mxt_left_leg_bend` | 左右膝部弯曲角度，单位为度。 |

例如，在身体骨骼的 `position` 中读取位移，在右上臂骨骼的 `rotation` 中读取旋转。

```json
{
  "Root": {
    "position": ["v.mxt_body_x", "v.mxt_body_y", "v.mxt_body_z"]
  },
  "RightUpperArm": {
    "rotation": ["v.mxt_right_arm_x", "v.mxt_right_arm_y", "v.mxt_right_arm_z"]
  }
}
```

将这段内容放在 `mxt_cultivate` 的 `bones` 下，并将示例骨骼名换成模型实际使用的名称。肘膝的 `_bend` 值应应用到对应关节的弯曲轴。模型的骨骼轴向与打坐姿势不同的情况下，可在 Molang 表达式中调整轴向或符号。控制器退出打坐状态后，应停止读取姿势值，因为退出时只复位 `v.mxt_cultivating`。
