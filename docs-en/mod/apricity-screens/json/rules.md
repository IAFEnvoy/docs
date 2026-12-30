---
title: Rules and targets
description: Choose which rule applies when themes overlap.
slug: /mod/apricity-screens/rules
sidebar_position: 1
---

Place rules in `assets/<namespace>/apricity_screens/rules/*.json`. Each screen selects one primary rule. A replacement can also load a [shared panorama](../tutorial/panorama.md). Higher priority wins, then higher pack precedence, then ascending rule ID. Ineligible rules are skipped. A layout failure restores the native screen.

|Field|Type / default|Purpose|
|---|---|---|
|`target`|Required string|Alias or exact Java class name|
|`mode`|Required string|Rendering stage|
|`page`|Required resource ID|`example:ui/home` maps to `assets/example/apricity_screens/pages/ui/home.html`|
|`priority`|Integer, `0`|Larger numbers win|
|`enabled`|Boolean, `true`|Set to `false` to skip|
|`full_override`|Boolean, `false`|Only `replace` accepts `true`|
|`adapter`|String, `auto`|[Adapter selection](../java/adapters.md)|
|`shared_panorama`|Boolean, `false`|Draw the matching panorama behind a replacement|
|`language_variants`|Map, `{}`|Map game language codes to page variants|
|`palette`|Optional resource ID|[Client color provider](../tutorial/panorama.md#styles)|

## Rendering modes

- `panorama` replaces the vanilla cubemap and gradient. Only this mode accepts `target: "*"`.
- `background`: after the native background, before controls.
- `decorate`: foreground decoration on the original screen.
- `overlay`: after normal screen rendering. This does not replace startup or resource reload screens.
- `replace`: with `full_override: false`, retains native title controls and acts as `decorate` elsewhere. With `true`, delegates to the selected adapter.

## Built-in targets

Prefix each name with `minecraft:`. For example, `minecraft:storage` matches both chests and barrels.

- `title`, `pause`, `level_loading`
- `inventory`, `chest`, `barrel`, `storage`, `shulker_box`
- `furnace`, `blast_furnace`, `smoker`, `anvil`, `brewing_stand`, `enchanting_table`
- `container` — all `AbstractContainerScreen` instances. Avoid one fixed grid for every menu.

Chests and barrels share a screen class. A renamed barrel may lose the `container.barrel` translation key and match `chest`. Confirmation, disconnection and alert screens accept only panorama rules.
