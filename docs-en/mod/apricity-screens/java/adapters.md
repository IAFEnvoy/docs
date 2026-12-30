---
title: Modded screens
description: Choose a generic adapter or register a custom meter on the client.
slug: /mod/apricity-screens/adapters
sidebar_position: 2
---

## Resource pack authors

Open the machine, press [F8](../tutorial/debug.md) and copy the full class name into `target`. Replace the example class below with the actual class. Create `assets/example/apricity_screens/pages/machine.html` using the [container example](../tutorial/containers.md) and the machine’s own slot indices.

```json title="assets/example/apricity_screens/rules/machine.json"
{
  "target": "com.example.machine.client.MachineScreen",
  "mode": "replace",
  "full_override": true,
  "adapter": "apricity_screens:container",
  "page": "example:machine"
}
```

- `auto` prefers the adapter registered for the exact class. An exact class name or alias also allows generic handling. A broad `minecraft:container` rule does not opt unknown classes in automatically.
- `generic` selects by type. `apricity_screens:screen` keeps native controls on a non-container screen. `apricity_screens:container` requires `AbstractContainerScreen` and retains native content drawing, including custom foreground graphics.
- Unknown or incompatible adapter IDs skip the rule. If the mod handles clicks using fixed coordinates, try `decorate` instead. A menu that replaces or reorders its slots falls back to native layout.

## Client integration

Register on the client thread before the screen opens. This example assumes your own `MachineScreen` is a container whose menu exposes `energyFraction()` as a float from 0 to 1. The alias and adapter ID serve different purposes.

```java
import com.iafenvoy.apricityscreens.api.ScreenAdapters;
import com.iafenvoy.apricityscreens.api.ScreenBindings;
import net.minecraft.resources.Identifier;

// Inside the client registration method:
ScreenBindings.target(Identifier.parse("example:machine"), MachineScreen.class);
ScreenAdapters.register(Identifier.parse("example:energy"), MachineScreen.class,
    (screen, graphics, mouseX, mouseY, tick, meters) ->
        meters.bar("example:energy", screen.getMenu().energyFraction(),
            screen.getLeftPos() + 12, screen.getTopPos() + 10, 6, 48, true));
```

Set `target` to `example:machine` and `adapter` to `example:energy`. The first registration for a class is its automatic choice. Other registrations require their ID. Renderers run after HTML and before native contents. Do not retain screen or frame objects.

Only containers support meters. The final five arguments give the default GUI position, size and upward direction. Override them with a sized HTML element:

```html
<div data-meter="example:energy" data-fill="#64ccff" data-direction="up"
     style="position:absolute;left:20px;top:30px;width:8px;height:60px"></div>
```

Use `ScreenBindings.text(id, provider)` for additional `data-bind` values. The provider receives a `Screen` and returns a string. Check its type before reading a specific menu.

## Custom non-container screens

Use `ScreenAdapters.registerFull(id, screenClass, accepts, renderer)` when a mod draws its own widgets. Set `adapter` to that ID and use `replace` with `full_override: true`. Automatic selection skips these renderers. If the predicate rejects the screen, the router skips the rule. The renderer owns the widget pass.
