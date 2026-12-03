---
title: Yes Steve Model Compatibility
description: Use a YSM model that supports meditation and connect a custom model to MiXianTu's cultivation pose.
---

Yes Steve Model (YSM) is optional. During cultivation, MiXianTu plays the meditation animation supplied by the player's current YSM model. The integration targets YSM 2.6.5 for NeoForge.

## Player Setup {#player-setup}

1. Install Yes Steve Model on the client and select a model that supports MiXianTu meditation.
2. In third person, press the cultivation key (`C` by default). When cultivation starts, the model switches to the meditation pose. Its regular animation resumes when cultivation stops.

Cultivation still works with models that lack the integration, though the meditation pose may be absent. With YSM installed, the client shows a chat notice by default each time you enter a singleplayer world or join a server. You can turn it off under **Mods → MiXianTu → Config → Client Settings → Compatibility → YSM Compatibility Notice**. This option controls the chat message only.

YSM's default riding animation follows the flying artifact's `sit` setting. The default value of `false` skips the seated clip. A value of `true` uses the riding animation. Model packs with custom riding states still use their own animation controllers.

## Model Pack Setup {#model-pack}

Define a player animation named `mxt_cultivate` and author the sitting pose directly in the model's keyframes. Loop the animation or hold its last frame to keep the pose until cultivation ends. In older packs that drive the waist or limbs with `v.mxt_body_*`, `v.mxt_*_arm_*`, or `v.mxt_*_leg_*`, replace these expressions with positions and angles suited to the model's proportions.

The named clip is sufficient. MiXianTu plays it in YSM's extra animation slot when the slot is free. A player-selected emote takes priority, and meditation resumes when it finishes. Models without `mxt_cultivate` use the normal PAL cultivation path. Its visibility in third person depends on how the model is rendered.

For custom transitions or layered expressions, reference `mxt_cultivate` in a meditation state in `player.main`. That controller then handles playback. MiXianTu provides one Molang switch, `v.mxt_cultivating`, set to `1` on entry and `0` on exit. An eye controller can also check `!ctrl.playing_extra_animation` to yield to emotes from the wheel.
