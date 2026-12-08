---
title: Resource Bar Contexts (resource_bar_context)
description: The five contexts of the resource_bar_context family, where each one reads from, and how the display name is built.
hide_table_of_contents: true
---

# Resource Bar Contexts (resource_bar_context)

<span id="resource-bar-contexts-resource-bar-context" />

:::info Shared with Saturn
`self_hud`, `target_overlay` and `boss_overlay` are registered by Saturn; this page lists only MiXianTu's two own contexts. The shared contexts are in [Saturn's resource bar contexts](../../../../../library/saturn/types/bar-context.md).
:::

A context extracts the current value, the minimum, the maximum and the last-changed tick from an entity or from client state, and builds a display name out of the value ID it is given. It is written in the `context` of an inline `bars` entry of a [resource](../../../../../library/saturn/data/resource.md).

This family is registered by the mod; a data pack picks one, it cannot add a new one. The environmental storage maximum of an aura chunk is a separate family, see [aura maximum types](./aura-maximum.md).

A context is picked by an **ID string**, not by a `type` object: it goes in the `context` field of a resource bar, and that ID string is all you write there. An omitted `context` counts as `mxt:self_hud`. A context has no JSON fields, and a data pack cannot add a sixth one.

| ID | Layout | Description |
| --- | --- | --- |
| `mxt:environment_concentration` | Self HUD | Reads the environmental aura template synchronized to the client, excluding chunk stock and block or formation contributions |
| `mxt:actual_concentration` | Self HUD | Reads the final concentration synchronized to the client, with environment, stock, blocks and formations all counted |

```json
{
  "bars": [
    {
      "context": "mxt:self_hud",
      "anchor": "left",
      "renderer": {"type": "mxt:boss_bar", "bar_index": 1}
    }
  ]
}
```

The three contexts that read a stored value report nothing while that value has not been initialized, and the bar is not drawn. The two concentration contexts need a matching [aura definition](../../json/aura.md) for the value: with no definition, or when both the maximum and the current value of that pool are not positive, they report nothing either.

Both concentration contexts report a minimum of `0` and have no change time, so `mxt:recently_changed` does not apply. `mxt:environment_concentration` uses the resource name in its label. `mxt:actual_concentration` is labelled “Perceived aura concentration”. When a bar omits `maximum`, its scale uses the pool maximum from the synced sample. An unbounded pool requires a finite display maximum on the bar.

Saturn displays `mxt:target_overlay` and `mxt:boss_overlay` at the top of the HUD by default. With Jade installed and **Entity Resource Bars** enabled, the bars appear in the target's tooltip using Jade's theme. Each row uses the resource's name and follows its `value_display` setting. The bars return to the HUD when the tooltip is hidden or the integration is disabled.
