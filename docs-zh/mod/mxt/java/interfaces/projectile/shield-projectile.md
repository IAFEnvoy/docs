---
title: ShieldProjectile
---

# ShieldProjectile

<span id="shield-projectile" />

自定义弹射物如果直接继承 `Entity`，可以实现 `com.iafenvoy.mxt.api.ShieldProjectile`，在[能量护盾](../../../datapack/json/energy_shield.md)拦截时复用自己的命中逻辑。继承原版 `Projectile` 的实体已自动接入，无需另写适配。

| 成员 | 说明 |
| --- | --- |
| `static boolean intercept(Entity projectile, Vec3 destination)` | 在移动前自行结算效果时，传入弹射物与预计命中点。返回 `true` 表示已拦截，立即跳过原效果。普通移动和原版命中事件已自动检查。 |
| `Entity shieldOwner()` | 返回用于进出权限判断的发射者。返回 `null` 表示来源不明，护盾会拦截。 |
| `void onShieldImpact(EntityHitResult hit)` | 服务端在盾面命中时调用一次。用 `hit.getLocation()` 取命中点，把 `hit` 交给弹射物原有的实体命中处理。 |

护盾先执行 `on_projectile`。弹射物仍存在时，框架调用命中回调，随后移除弹射物。回调中可对 `hit.getEntity()` 造成伤害来扣除护盾耐久，或在命中点产生爆炸。这个临时目标只在回调期间有效，不要保存它或把它加入世界。

原版弹射物会在盾面触发 NeoForge 的 `ProjectileImpactEvent`。取消事件可以阻止原生命中行为，护盾仍会拦下弹射物。自定义实体若在移动前就自行处理命中，应先检查到命中点的路径，避免提前对盾后目标生效。
