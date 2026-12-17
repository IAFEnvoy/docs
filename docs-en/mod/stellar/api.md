---
title: Developer API
description: Read sky and heating data and register background and body renderers.
sidebar_position: 3
---

## Read sky and heating data

Add the Stellar JAR to your development dependencies, for example with `implementation files('libs/stellar-1.0-beta.1.jar')` in Gradle. Install Stellar at runtime as well. For optional integration, isolate Stellar type references in a compatibility class and load it after checking that `stellar` is present.

Call `StellarApi.sky(level)` on the server thread. It returns `Optional.empty()` for unbound dimensions, before startup, or after shutdown. The returned `SkySnapshot` is an immutable observation for the dimension and can be read off-thread. Query again on the server thread for updated values.

This example uses the dimensionless `directHeat()` to adjust a temperature model. The integrating mod chooses the coefficient `8.0`.

```java
import com.iafenvoy.stellar.api.StellarApi;
import net.minecraft.server.level.ServerLevel;

public final class StellarClimate {
    public static double targetCelsius(ServerLevel level, double base, double fallback) {
        return StellarApi.sky(level)
                .map(sky -> base + 8.0 * sky.directHeat())
                .orElse(fallback);
    }
}
```

| API | Meaning |
| --- | --- |
| `daylight()` | Smoothed gameplay daylight from `0` to `1` |
| `directHeat()` | Instantaneous relative heating on a horizontal surface. Multiple stars can push it above `1` |
| `observer()` | Observer body ID, radius in meters, and rotation phase in radians. Empty for a fully static sky |
| `bodies()`, `body(id)` | Farthest-first body list and lookup by ID. Includes bodies below the horizon and excludes the observer and decorative backgrounds |
| `isEclipsed()` | An eclipsed star is at least partly above the horizon |
| `simulationSeconds()` | Current simulation seconds, which can jump when the profile or world time changes |

The `SkyBody` unit vector `(x, y, z)` points along east, up, and south. `angularRadiusRadians()` includes visual scaling. `geometry()` gives physical radius and distance in meters and is empty for locked bodies. `star()` exposes distance weighting. `eclipseCoverage()` and `visibleLightFraction()` return the covered and visible fractions respectively. Heating includes incidence angle, distance attenuation, and eclipses. The integrating mod can account for weather, terrain, and blocks. See [data pack configuration](./datapack.md) for light source settings.

## Register a background processor

Use the same ID and `MapCodec` on the server and client. Return the registered instance from `codec()`. The `type` field selects the decoder. `prepare(seed)` prepares the layer generator, which the client calls after receiving the parameters. This example generates one point at the zenith.

Register from common setup with `net.neoforged.neoforge.registries.DeferredRegister` and `com.iafenvoy.stellar.registry.StellarRegistries`. Here `modBus` is the mod event bus.

```java
import com.iafenvoy.stellar.api.BackgroundProcessor;
import com.mojang.serialization.Codec;
import com.mojang.serialization.MapCodec;

public record BeaconLayer(int argb) implements BackgroundProcessor {
    public static final MapCodec<BeaconLayer> CODEC = Codec.INT.fieldOf("argb")
            .xmap(BeaconLayer::new, BeaconLayer::argb);

    @Override
    public MapCodec<BeaconLayer> codec() {
        return CODEC;
    }

    @Override
    public Layer prepare(long seed) {
        return new Layer(1, sink -> sink.add(0, 1, 0, .004f, argb, false));
    }
}
```

```java
DeferredRegister<MapCodec<? extends BackgroundProcessor>> layers =
        DeferredRegister.create(StellarRegistries.BACKGROUND_PROCESSOR, "example");
layers.register("beacon", () -> BeaconLayer.CODEC);
layers.register(modBus);
```

```json
{
  "background": {
    "seed": 123,
    "processors": [{ "type": "example:beacon", "argb": -30652 }]
  }
}
```

A dynamic-only layer can return `Layer.EMPTY`. On the client, listen for `com.iafenvoy.stellar.event.CreateBackgroundRendererEvent` and use `setRenderer` with a `com.iafenvoy.stellar.api.render.BackgroundLayerRenderer`. Its `draw(view, starAngle, brightness, phase)` runs after the static background and before bodies. Read the view matrix only during the draw call.

## Register a body renderer type

Implement `BodyRendererType` for common configuration and register its `MapCodec` in `StellarRegistries.BODY_RENDERER`. A custom type with phases can override `phaseLight()` to return the light source ID in the same system.

```java
import com.iafenvoy.stellar.api.BodyRendererType;
import com.mojang.serialization.Codec;
import com.mojang.serialization.MapCodec;

public record BeaconBody(float pulse) implements BodyRendererType {
    public static final MapCodec<BeaconBody> CODEC = Codec.floatRange(0, 1).fieldOf("pulse")
            .xmap(BeaconBody::new, BeaconBody::pulse);

    @Override
    public MapCodec<BeaconBody> codec() {
        return CODEC;
    }
}
```

```java
DeferredRegister<MapCodec<? extends BodyRendererType>> bodies =
        DeferredRegister.create(StellarRegistries.BODY_RENDERER, "example");
bodies.register("beacon", () -> BeaconBody.CODEC);
bodies.register(modBus);
```

```json
{ "renderer": { "type": "example:beacon", "pulse": 0.5 } }
```

Listen for `com.iafenvoy.stellar.event.CreateBodyRendererEvent` only on the client. In this example, the extension supplies `BeaconRenderer` as an implementation of `com.iafenvoy.stellar.api.render.BodyRenderer`.

```java
NeoForge.EVENT_BUS.addListener((CreateBodyRendererEvent event) -> {
    if (event.config() instanceof BeaconBody beacon) {
        event.setRenderer(new BeaconRenderer(beacon.pulse()));
    }
});
```

`BodyRenderer.draw(BodyRenderContext)` receives the body direction and angular size, view matrix, pixel scale, opacity, and game time. `BodyRenderContext` lives in `com.iafenvoy.stellar.api.render` and is valid during the draw only. Each event accepts one renderer. Both kinds of renderers can release their own GPU resources in `close()`.
