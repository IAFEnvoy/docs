---
title: Free Flight and NPCOverhaul
description: Query, grant and control free flight through FreeFlight and apply costs and movement limits to non-player navigation.
---

## Reuse a datapack ability

Register `example:body_flight` with the [flight tutorial](../tutorial/enable-player-flight.md). The entity needs the configured realm and resources. Players keep vanilla input. Server navigation handles displacement, gravity and collision for other entities. Call these methods on the server thread.

```java
import com.iafenvoy.mxt.api.FreeFlight;
import net.minecraft.resources.Identifier;
import net.minecraft.world.entity.LivingEntity;

class FlightGrant {
    static final Identifier SOURCE = Identifier.parse("example:training");
    static final Identifier ABILITY = Identifier.parse("example:body_flight");

    static void begin(LivingEntity entity) {
        FreeFlight.grant(entity, ABILITY, SOURCE);
        var result = FreeFlight.preflight(entity);
        System.out.println(result.reason());
        result.profile().ifPresent(p -> {
            System.out.println(p.ability());
            System.out.println(p.sources());
            System.out.println(p.type().fees().interval());
        });
    }

    static void end(LivingEntity entity) {
        FreeFlight.revoke(entity, ABILITY, SOURCE);
    }
}
```

Temporary grants last for this loaded entity. Revocation removes only your source. Realm grants may still apply. Highest eligible priority wins, with ties resolved by ID order. [Datapack speeds](../datapack/types/other/ability.md#free-flight) use blocks per second, while `motion()` uses blocks per tick and `ceiling()` is absolute Y. Use `horizontalLimit(true)` for sprint speed and `ascentLimit(y)` for altitude-aware ascent. Query again after reload.

## Custom altitude limits {#flight-altitude}

When upgrading from MXT 1.0.4 to 1.1, change the first parameter of `ceiling` in each `com.iafenvoy.mxt.data.flight.FlightAltitude` implementation from `ServerPlayer` to `net.minecraft.world.entity.LivingEntity`. Keep your existing `codec()` and registration. Recompile mods that call the old signature directly as well.

This example sets the ceiling 24 blocks above natural terrain. It falls back to 24 blocks above takeoff when terrain data is unavailable. The second argument is the takeoff Y coordinate. The third is a `java.util.function.DoubleSupplier`. Return an absolute world Y coordinate.

```java
@Override
public double ceiling(LivingEntity entity, double takeoffY, DoubleSupplier naturalSurface) {
    double ground = naturalSurface.getAsDouble();
    return (Double.isFinite(ground) ? ground : takeoffY) + 24.0;
}
```

The surface sample can return `Double.NaN` in a dimension with a ceiling or when the terrain chunk is unloaded. Check it with `Double.isFinite` and avoid loading chunks to calculate a limit. An unlimited strategy returns `Double.POSITIVE_INFINITY`. Guard access to player-specific data with a type check and provide a limit for NPCs and other living entities.

## Controller lifecycle

1. `inspect` checks eligibility. `preflight` also simulates takeoff and the first period, or the next period in flight. Only `start` attempts takeoff. Keep it out of route estimation.
2. Call `start` with a stable controller ID. Repeating it acts as `tick`. Update before movement each tick, even when hovering. Yield on `BUSY` or `PLAYER_CONTROLLED`. Region mods may cancel `FreeFlightPermissionEvent` on the NeoForge game bus. Check `permit` for candidate positions. It tests only regional permission.
3. Request landing with `land`. During `DESCENDING`, keep calling `tick` and applying constrained steps until `IDLE` on touchdown or expiry of the protection period. `release` relinquishes control immediately. Restore gravity and handle remaining fall distance.

## NPCOverhaul navigation example

Load the adapter only with NPCOverhaul installed. This minimal example assumes a committed flight path driven each tick by one controller at normal speed. Keep the `AutoCloseable` returned by `runtime.air.register(new Bridge())` and close it when unregistering.

```java
import com.iafenvoy.mxt.api.FreeFlight;
import com.iafenvoy.npc.api.instance.AirNavigation;
import com.iafenvoy.npc.entity.NpcEntity;
import net.minecraft.core.BlockPos;
import net.minecraft.resources.Identifier;
import net.minecraft.world.phys.Vec3;
import java.util.Optional;

class Bridge implements AirNavigation.Ability {
    static final Identifier ID = Identifier.parse("example:navigation");

    public double speed(NpcEntity npc, Vec3 goal) {
        var r = FreeFlight.start(npc, ID);
        if (!r.flying() || r.reason() == FreeFlight.Reason.BUSY) return 0;
        var m = r.motion();
        return Math.hypot(m.horizontalLimit(false), Math.max(m.ascent(), m.descent()));
    }

    public int ceiling(NpcEntity npc) {
        return (int) Math.floor(Math.min(npc.level().getMaxY(),
                FreeFlight.inspect(npc).motion().ceiling()));
    }

    public Optional<Vec3> waypoint(NpcEntity npc, Vec3 goal) {
        var r = FreeFlight.tick(npc, ID);
        if (!r.flying() || r.reason() == FreeFlight.Reason.BUSY) return Optional.empty();
        Vec3 delta = goal.subtract(npc.position());
        Vec3 step = r.motion().constrain(delta, npc.getY(), false, delta.lengthSqr() < 1e-8);
        return Optional.of(npc.position().add(step));
    }

    public boolean hover(NpcEntity npc) {
        return FreeFlight.inspect(npc).profile().map(p -> p.type().allowHover()).orElse(false);
    }

    public boolean permit(NpcEntity npc, BlockPos pos) {
        return FreeFlight.permit(npc, pos);
    }

    public void moved(NpcEntity npc, double distance, boolean landed) {
        if (landed) FreeFlight.release(npc, ID);
    }
}
```

Handle skipped navigation ticks, path cancellation and gravity restoration in production. Release control or drive landing separately when navigation stops. NPCOverhaul's local avoidance can deviate from `waypoint`, and its ceiling is integer-valued. For exact per-step limits, constrain the final displacement at the movement boundary. This example does not grant abilities to NPCs.
