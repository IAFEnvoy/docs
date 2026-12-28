---
title: 通用御空与 NPCOverhaul
description: 通过 FreeFlight 查询、授予和驱动御空能力，将费用与运动约束接到非玩家导航。
---

## 复用数据包能力

先按[赋予飞行能力](../tutorial/enable-player-flight.md)注册 `example:body_flight`，让实体满足其中的境界和资源条件。玩家继续使用原版输入。非玩家由服务端导航接管实际位移、重力与碰撞。以下方法在服务端主线程调用。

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

临时授权只对当前加载的实体有效。撤销只移除自己的来源，境界等其他来源仍可生效。取合格能力中优先级最高者，同级按 ID 字典序选取一项。[字段参考](../datapack/types/other/ability.md#free-flight)中的速度用格/秒，`motion()` 的速度用格/刻，`ceiling()` 是绝对 Y。用 `horizontalLimit(true)` 查询疾飞上限，`ascentLimit(y)` 考虑限高减速。重载后重新查询。

## 自定义限高策略 {#flight-altitude}

从 MXT 1.0.4 升级到 1.1 时，在实现 `com.iafenvoy.mxt.data.flight.FlightAltitude` 的类中，将 `ceiling` 的第一个参数从 `ServerPlayer` 改为 `net.minecraft.world.entity.LivingEntity`。保留原有的 `codec()` 和注册逻辑。直接调用旧签名的模组也需要重新编译。

下面的实现把上限设在自然地表上方 24 格。地表不可用时，改用起飞点上方 24 格。第二个参数是起飞时的 Y 坐标，第三个参数的类型是 `java.util.function.DoubleSupplier`。返回值是世界中的绝对 Y 坐标。

```java
@Override
public double ceiling(LivingEntity entity, double takeoffY, DoubleSupplier naturalSurface) {
    double ground = naturalSurface.getAsDouble();
    return (Double.isFinite(ground) ? ground : takeoffY) + 24.0;
}
```

有顶维度或地形所在区块未加载时，地表采样可能返回 `Double.NaN`。使用 `Double.isFinite` 检查结果，避免为查询限高加载区块。无限高策略返回 `Double.POSITIVE_INFINITY`。如果要读取玩家专属数据，请先判断实体类型，并为 NPC 等其他生物提供限高规则。

## 控制流程

1. `inspect` 查询资格，`preflight` 额外模拟起飞费与首期费用，已在飞行时模拟下一期。只有 `start` 真正尝试起飞。不要在寻路估价时调用它。
2. 用固定控制器 ID 调用 `start`。同一控制器再次启动按 `tick` 处理。每刻移动前调用一次，悬停时也要结算。遇到 `BUSY` 或 `PLAYER_CONTROLLED` 时退出控制。区域模组可在 NeoForge 游戏总线取消 `FreeFlightPermissionEvent`。对候选位置另查 `permit`，它只判断区域许可。
3. `land` 请求降落。处于 `DESCENDING` 时仍须逐刻调用 `tick` 并应用受限步长，直到落地或保护超时后返回 `IDLE`。`release` 立即交还控制权，调用方须恢复重力并处理剩余落差。

## NPCOverhaul 导航示例

仅在安装 NPCOverhaul 时加载适配类。以下最小示例用于已选定飞行路径的普通移动，假定每刻都由同一导航控制器驱动。把 `runtime.air.register(new Bridge())` 返回的 `AutoCloseable` 留到注销时关闭。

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

生产接入还要处理导航未调用、路径取消和重力恢复。导航停止时交还控制，或单独驱动降落。NPCOverhaul 会尝试局部避障，其候选位移可能偏离 `waypoint`，且高度接口取整。需要逐步精确限速时，在实际移动入口对最终位移调用 `constrain`。此示例不会自动为 NPC 授权。
