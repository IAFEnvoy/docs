---
title: Overpowered Mode
sidebar_position: 3
---

Overpowered Mode lets an administrator give individual players a boost to everyday activities. With the built-in settings, for example, new jobs run at three times the normal speed for a player with access. Other players keep their own settings.

The server and data pack determine which bonuses apply. Systems that support automatic check-ins can claim your daily reward for you. Manual and automatic check-ins share one reward per day. Packs can also offer exclusive quests or adjust commission costs and rewards. To repeat a recipe, set up a [production loop](./production-loops.md) separately.

These features work in Offline mode without AI, an API key or FTB Quests.

:::warning
Automation can change the server economy significantly. Back up the world and check rewards, buyback prices and item transfers in a copy before granting access.
:::

## Grant and pause access

Stop the server and back up the world, player files, settlement intents and external ledgers together. After starting, bind a new player with `/system grant system:default Alex`. Run the first command in Minecraft chat, check the target and click the single-use confirmation within 60 seconds. The other commands are independent examples.

```text
/system overpowered enable Alex
/system overpowered status Alex
/system overpowered pause system:signin Alex
/system overpowered resume system:signin Alex
/system overpowered disable Alex
```

Omit the name after `status`, `pause` or `resume` to manage your own settings. Use `/system overpowered off` to give up access. An administrator must grant it again. Set `{"allowed":false}` in `config/system/system-overpowered-mode.json` to block all enhancements. Use an array of module instance IDs such as `["system:signin","system:quest"]` in `config/system/system-disabled-enhancements.json` to block selected features. Global permission still requires an individual grant and an enabled, eligible module. If either policy file cannot be read or decoded, enhancements pause and the file is preserved. Repair the file, run `/reload` on the server and check `/system overpowered status Alex`.

## Commissions and income

With the example pack installed, accept the commission and run `/system commission auto system:daily_stone first_row` to authorize this run. Replace the final argument with `off` to revoke it. Renew consent after a mode change. Terms are captured at acceptance. Claim the completed commission manually.

## Pack settings

- See [production loops](./production-loops.md) for speed, costs, daily limits and offline progress.
- Check-ins support `overpowered_progression_profile`, `automatic` and `excluded_rewards`. Both modes share the same daily entitlement.
- Fixed commissions accept `overpowered_costs`, `overpowered_reward`, `overpowered_terms` and `overpowered_only`. Only periodic limits accept `overpowered_limit`. See [native quest examples](./native-quests.md).
- If delivery is uncertain, compare player files, world records and external receipts. Preserve intent files and verify effects before any retry. Restore all stores from the same point in time.

## Settlement review

Administrators can inspect online players. Replace Alex and both example IDs. Use the instance ID even if it differs from the template.

```text
/system receipt Alex example:instance progress example:operation
/system receipt Alex example:instance show
```

Preserve the original files and compare inventory, provider records and world state. Only after verifying all effects, run `/system receipt Alex example:instance verified_granted "receipt" reason`. To release the hold after undoing or compensating every partial effect, use `verified_compensated`. Supply the exact receipt in quotes and an audit reason. Only the latter applies to delivery_unknown. Neither command issues a payout. Leave uncertain cases pending.

## Third-party modules

Call `Harvest.register(modBus)` from your mod constructor. Create `data/example/system/system_module/fast.json` containing `{"server":{"type":"example:harvest","speed":3}}` and add `example:fast` to the system definition's `modules`. This example registers a visible speed policy. Call `effectiveSpeed` in your own job submission logic to apply it.

```java
import com.iafenvoy.system.data.store.PlayerData;
import com.iafenvoy.system.module.ModuleContext;
import com.iafenvoy.system.module.OverpoweredModeSupport;
import com.iafenvoy.system.registry.SystemResourceKeys;
import com.mojang.serialization.Codec;
import com.mojang.serialization.MapCodec;
import net.minecraft.network.chat.Component;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.neoforge.registries.DeferredRegister;
import java.util.UUID;

public record Harvest(int speed) implements OverpoweredModeSupport {
    private static final MapCodec<Harvest> TYPE = Codec.intRange(1, 8)
            .fieldOf("speed").xmap(Harvest::new, Harvest::speed);

    public static void register(IEventBus modBus) {
        var modules = DeferredRegister.create(SystemResourceKeys.SERVER_MODULE, "example");
        modules.register("harvest", () -> TYPE);
        modules.register(modBus);
    }

    @Override public MapCodec<Harvest> codec() { return TYPE; }
    @Override public boolean offersOverpoweredMode() { return this.speed > 1; }
    @Override public Component overpoweredSummary(UUID player, PlayerData data) {
        return Component.literal("×" + this.speed);
    }

    public int effectiveSpeed(ModuleContext context, UUID player, PlayerData data) {
        return context.overpoweredMode(player, data) ? this.speed : 1;
    }
}
```

Keep `eligible` and `overpoweredSummary` read-only. Use `authorizationRevoked` to pause future batches inside the player write transaction. Avoid game-thread and external calls in this callback. Check permission when quoting and again when committing.
