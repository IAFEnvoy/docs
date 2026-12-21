---
title: ShieldProjectile
---

# ShieldProjectile

<span id="shield-projectile" />

A custom projectile that extends `Entity` directly can implement `com.iafenvoy.mxt.api.ShieldProjectile` to reuse its hit logic when an [energy shield](../../../datapack/json/energy_shield.md) intercepts it. Subclasses of vanilla `Projectile` already participate automatically.

| Member | Description |
| --- | --- |
| `static boolean intercept(Entity projectile, Vec3 destination)` | Call before applying an effect ahead of movement. Pass the projectile and proposed impact point. If it returns `true`, skip the pending effect. Normal movement and vanilla impact events already perform this check. |
| `Entity shieldOwner()` | Returns the shooter for entry and exit checks. A null shooter is unknown and is blocked. |
| `void onShieldImpact(EntityHitResult hit)` | Called once on the server at the surface. Use `hit.getLocation()` for the contact point and pass `hit` to the projectile’s existing entity hit handler. |

The shield runs `on_projectile` first. If the projectile still exists, the framework invokes its callback and then removes it. Damage `hit.getEntity()` to deplete durability or trigger an explosion at the hit point. The temporary target is valid only during the callback. Never retain it or add it to the world.

Vanilla projectiles fire the NeoForge `ProjectileImpactEvent` at the shield surface. Canceling it prevents the native impact behavior while the shield still stops the projectile. Custom entities that resolve hits before moving should check the path up to the impact point before applying effects to targets beyond a shield.
