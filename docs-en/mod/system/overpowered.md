---
title: Overpowered Mode and production loops
---

Administrators grant access individually. Offline mode works without a model, API key or FTB Quests. Test rewards, buyback prices and transfers in a disposable copy before enabling automation on a shared server.

## Grant and pause access

Stop the server and back up the world, player files, settlement intents and external ledgers together. After starting, bind a new player with `/system grant system:default Alex`. Run the first command in Minecraft chat, check the target and click the single-use confirmation within 60 seconds. The other commands are independent examples.

```text
/system overpowered enable Alex
/system overpowered status Alex
/system overpowered pause system:signin Alex
/system overpowered resume system:signin Alex
/system overpowered disable Alex
```

Omit the name after `status`, `pause` or `resume` to manage your own settings. Use `/system overpowered off` to give up access. An administrator must grant it again. Set `{"allowed":false}` in `config/system/system-overpowered-mode.json` to block all enhancements. Use an array of module instance IDs such as `["system:signin","system:quest"]` in `config/system/system-disabled-enhancements.json` to block selected features. Global permission still requires an individual grant and an enabled, eligible module.

## Your first loop

The built-in bread recipe costs six wheat for two bread per batch. Deposit 14 plain wheat in the first nine manual storage slots of System Space. These commands reserve two wheat and authorize two batches for a total of four bread. Preview the recipe first because packs can change the cost.

```text
/system loop preview system:bake_bread
/system loop allow minecraft:wheat
/system loop reserve 2
/system loop auto_store true
/system loop start system:bake_bread 2
/system loop status
```

Use `/system loop pause` to stop scheduling further batches, `resume` to continue and `cancel` to end the loop. Paid jobs stay in the jobs list. Count 0 requests continuous production within the daily quota. The `deny` filter takes priority over `allow`. Use `reset_filter` to clear both lists. Check `status`, free space or refill materials before resuming. Loops support item costs only and skip containers and modified stacks. Claim stored entitlements according to their reward type.

## Pack settings

- In the jobs module's `server` object, `daily_batches` defaults to 0. The built-in instance allows 64 per UTC day. Set `overpowered_speed` for speed and `loop_cost_percent` for input costs. Offline progress depends on elapsed world ticks and the recipe's `offline_seconds`. The additional batch cap `offline_batches` defaults to 0.
- Check-ins support `overpowered_progression_profile`, `automatic` and `excluded_rewards`. Both modes share the same daily entitlement.
- Fixed commissions accept `overpowered_costs`, `overpowered_reward`, `overpowered_terms` and `overpowered_only`. Only periodic limits accept `overpowered_limit`. See [native quest examples](./native-quests.md).
- If delivery is uncertain, compare player files, world records and external receipts. Preserve intent files and verify effects before any retry. Restore all stores from the same point in time.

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

## Commissions and income

With the example pack installed, accept the commission and run `/system commission auto system:daily_stone first_row` to authorize this run. Replace the final argument with `off` to revoke it. Renew consent after a mode change. Terms are captured at acceptance. Claim the completed commission manually. Production reserves apply per item ID across the first row. Each filter holds up to 32 IDs. Refresh details in settings to inspect the current batch, pause reason and today's automatic deposits. Offline summaries count elapsed world ticks. A stopped server adds no ticks.

## Settlement review

Administrators can inspect online players. Replace Alex and both example IDs. Use the instance ID even if it differs from the template.

```text
/system receipt Alex example:instance progress example:operation
/system receipt Alex example:instance show
```

Preserve the original files and compare inventory, provider records and world state. Only after verifying all effects, run `/system receipt Alex example:instance verified_granted "receipt" reason`. To release the hold after undoing or compensating every partial effect, use `verified_compensated`. Supply the exact receipt in quotes and an audit reason. Only the latter applies to delivery_unknown. Neither command issues a payout. Leave uncertain cases pending.
