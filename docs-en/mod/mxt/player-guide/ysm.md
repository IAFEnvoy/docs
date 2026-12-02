---
title: Yes Steve Model Compatibility
description: Use a YSM model that supports meditation and connect a custom model to MiXianTu's cultivation pose.
---

Yes Steve Model (YSM) is optional. MiXianTu sends the meditation pose to supported YSM player models on the client. The integration targets YSM 2.6.5 for NeoForge.

## Player Setup {#player-setup}

1. Install Yes Steve Model on the client and select a model that supports MiXianTu meditation.
2. In third person, press the cultivation key (`C` by default). When cultivation starts, the model switches to the meditation pose. Its regular animation resumes when cultivation stops.

Cultivation still works with models that lack the integration, though the meditation pose may be absent. With YSM installed, the client shows a chat notice by default each time you enter a singleplayer world or join a server. You can turn it off under **Mods → MiXianTu → Config → Client Settings → Compatibility → YSM Compatibility Notice**. This option controls the chat message only.

## Model Pack Setup {#model-pack}

Define a player animation named `mxt_cultivate` in the YSM model pack. MiXianTu uses this name to detect model support. Configure the model's animation controller to enter the meditation state and play `mxt_cultivate` when `v.mxt_cultivating == 1`, then return to its regular state when `v.mxt_cultivating != 1`.

The animation can read the following Molang variables. In the table, `{x,y,z}` stands for three separate variables ending in `_x`, `_y` and `_z`.

| Variable | Meaning |
| --- | --- |
| `v.mxt_cultivating` | `1` while the meditation pose is active. Set to `0` when the pose ends. |
| `v.mxt_body_{x,y,z}` | Body offset on each axis, in model units. |
| `v.mxt_right_arm_{x,y,z}`, `v.mxt_left_arm_{x,y,z}` | Right and left arm rotation on each axis, in degrees. |
| `v.mxt_right_leg_{x,y,z}`, `v.mxt_left_leg_{x,y,z}` | Right and left leg rotation on each axis, in degrees. |
| `v.mxt_right_arm_bend`, `v.mxt_left_arm_bend` | Right and left elbow bend, in degrees. |
| `v.mxt_right_leg_bend`, `v.mxt_left_leg_bend` | Right and left knee bend, in degrees. |

For example, use the body offset in the body bone's `position` and the arm angles in the right upper arm bone's `rotation`.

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

Place this fragment under `bones` in `mxt_cultivate` and replace the example bone names with those used by your model. Apply each elbow and knee `_bend` value to its joint's bend axis. If your bone axes differ from the pose axes, remap the axes or signs in the Molang expressions. Stop reading the pose values when the controller leaves the meditation state, since only `v.mxt_cultivating` is reset on exit.
