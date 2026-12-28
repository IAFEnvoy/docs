---
title: 超模模式与生产托管
---

超模模式按玩家授权，支持离线交互模式，无需外部模型、密钥或 FTB Quests。先在独立副本检查奖励、产物回购价和转赠规则。自动化可能显著改变服务器经济。

## 授权与暂停

停服备份世界、玩家目录、任务结算意图及外部账本。启动后用 `/system grant system:default Alex` 绑定新玩家。在游戏聊天中执行第一条命令，核对目标并在 60 秒内点击一次性确认。其余命令按需执行。

```text
/system overpowered enable Alex
/system overpowered status Alex
/system overpowered pause system:signin Alex
/system overpowered resume system:signin Alex
/system overpowered disable Alex
```

玩家省略 `status`、`pause` 和 `resume` 的末尾玩家名可管理自己。用 `/system overpowered off` 主动关闭，重新开启需要管理员。服务端 `config/system/system-overpowered-mode.json` 的 `{"allowed":false}` 全局阻止增强。`config/system/system-disabled-enhancements.json` 接受实例 ID 数组，例如 `["system:signin","system:quest"]`。全局允许仍需个人授权、模块启用及模块自身条件。

## 首次生产

默认面包作业每批消耗 6 个小麦并产出 2 个面包。将 14 个普通小麦放入系统空间手动存放区前九格。以下示例保留 2 个小麦，授权两批，共产出 4 个面包。数据包可以改变成本，先检查预览。

```text
/system loop preview system:bake_bread
/system loop allow minecraft:wheat
/system loop reserve 2
/system loop auto_store true
/system loop start system:bake_bread 2
/system loop status
```

`/system loop pause` 暂停后续批次，`resume` 恢复，`cancel` 取消循环。已投入的作业仍在作业列表中。批次数 0 表示持续生产，仍受每日额度限制。黑名单 `deny` 优先于 `allow`，`reset_filter` 清空名单。仓满或缺料时查 `status`，腾出容量或补料后再恢复。仅支持物品费用，容器和带改动物品组件的材料不参与。系统空间的交付权益还需按其类型领取。

## 数据包

- 作业模块的 `server` 中，`daily_batches` 未配置时为 0，内置实例为 64，按 UTC 结算。`overpowered_speed` 为速度倍率，`loop_cost_percent` 为成本百分比。离线进度取决于世界经过的刻数和配方 `offline_seconds`，`offline_batches` 默认 0，控制额外批次上限。
- 签到使用 `overpowered_progression_profile`、`automatic` 和 `excluded_rewards`。普通和超模共享一天的权益。
- 固定委托可以指定 `overpowered_costs`、`overpowered_reward`、`overpowered_terms`、`overpowered_only`。仅周期性委托可用 `overpowered_limit`。原生任务配置见[任务示例](./native-quests.md)。
- 查看未决奖励时应核对玩家档案、世界账本和第三方回执。不要删除意图文件或直接重发。备份和恢复需覆盖同一时间点。

## 第三方模块

在模组构造器调用 `Harvest.register(modBus)`，创建 `data/example/system/system_module/fast.json`，内容为 `{"server":{"type":"example:harvest","speed":3}}`。将 `example:fast` 加入系统定义的 `modules`。下例注册一个可诊断的倍率策略。在自己的作业提交逻辑中调用 `effectiveSpeed` 才会改变作业速度。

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

`eligible`、`overpoweredSummary` 仅读取快照。在 `authorizationRevoked` 中可标记未开始的批次暂停，该回调在玩家写事务内执行，不能访问游戏线程或外部服务。报价与提交均需复核权限。

## 委托和收益

接取后用 `/system commission auto system:daily_stone first_row` 授权本次自动交付，用末尾的 `off` 撤销。该例需要安装示例数据包。模式变化后需要重新授权。委托按接取时的条款结算，完成后手动领取。作业托管的材料策略按物品 ID 跨首行拆栈预留，黑白名单各限 32 项。用设置页的详情刷新当前批次、暂停原因和今日自动入库批数。上线汇总只统计实际抵扣的世界时间，关服期间没有世界刻。

## 结算核对

仅管理员对在线玩家使用。将 Alex 和示例 ID 替换为实际值。实例 ID 可能不同于模板 ID。

```text
/system receipt Alex example:instance progress example:operation
/system receipt Alex example:instance show
```

先保留原始存档并核对背包、外部流水、世界记录。仅在核实全部效果已发生时，使用 `/system receipt Alex example:instance verified_granted "receipt" reason`。若已经撤销或补偿全部部分效果，使用 `verified_compensated` 释放相应阻挡。替换引号内的精确回执和末尾的审计原因。交付不明的 delivery_unknown 仅允许后者。两条命令均不会重新发货。结果仍不明时保留原状。
