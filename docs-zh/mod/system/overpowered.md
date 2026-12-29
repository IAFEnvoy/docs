---
title: 超模模式
sidebar_position: 3
---

超模模式是管理员为单个玩家开启的强化玩法。它让你像网文里拥有“系统”的主角一样，用更少的时间完成日常任务。例如，使用内置配置时，开启后新加入队列的作业会以普通速度的三倍运行。其他玩家仍按各自的设置游玩。

具体效果由服务器和数据包决定。支持自动签到的系统可以替你签到，普通签到和自动签到每天共用一份奖励。整合包也可以提供专属任务，或调整委托所需的材料与报酬。想让系统连续制作物品，还需要单独设置[生产托管](./production-loops.md)。

离线交互模式也能使用这些功能，无需 AI、API Key 或 FTB Quests。

:::warning
自动化可能显著改变服务器经济。开启前请备份存档，并在副本中检查奖励、产物回购价和转赠规则。
:::

## 授权与暂停

停服备份世界、玩家目录、任务结算意图及外部账本。启动后用 `/system grant system:default Alex` 绑定新玩家。在游戏聊天中执行第一条命令，核对目标并在 60 秒内点击一次性确认。其余命令按需执行。

```text
/system overpowered enable Alex
/system overpowered status Alex
/system overpowered pause system:signin Alex
/system overpowered resume system:signin Alex
/system overpowered disable Alex
```

玩家省略 `status`、`pause` 和 `resume` 的末尾玩家名可管理自己。用 `/system overpowered off` 主动关闭，重新开启需要管理员。服务端 `config/system/system-overpowered-mode.json` 的 `{"allowed":false}` 全局阻止增强。`config/system/system-disabled-enhancements.json` 接受实例 ID 数组，例如 `["system:signin","system:quest"]`。全局允许仍需个人授权、模块启用及模块自身条件。任一策略文件无法读取或解码时，服务器暂停增强并保留原文件。修复后在服务端执行 `/reload`，再用 `/system overpowered status Alex` 核实。

## 委托和收益

接取后用 `/system commission auto system:daily_stone first_row` 授权本次自动交付，用末尾的 `off` 撤销。该例需要安装示例数据包。模式变化后需要重新授权。委托按接取时的条款结算，完成后手动领取。

## 数据包

- [生产托管](./production-loops.md)介绍作业倍率、成本、每日额度和离线进度。
- 签到使用 `overpowered_progression_profile`、`automatic` 和 `excluded_rewards`。普通和超模共享一天的权益。
- 固定委托可以指定 `overpowered_costs`、`overpowered_reward`、`overpowered_terms`、`overpowered_only`。仅周期性委托可用 `overpowered_limit`。原生任务配置见[任务示例](./native-quests.md)。
- 查看未决奖励时应核对玩家档案、世界账本和第三方回执。不要删除意图文件或直接重发。备份和恢复需覆盖同一时间点。

## 结算核对

仅管理员对在线玩家使用。将 Alex 和示例 ID 替换为实际值。实例 ID 可能不同于模板 ID。

```text
/system receipt Alex example:instance progress example:operation
/system receipt Alex example:instance show
```

先保留原始存档并核对背包、外部流水、世界记录。仅在核实全部效果已发生时，使用 `/system receipt Alex example:instance verified_granted "receipt" reason`。若已经撤销或补偿全部部分效果，使用 `verified_compensated` 释放相应阻挡。替换引号内的精确回执和末尾的审计原因。交付不明的 delivery_unknown 仅允许后者。两条命令均不会重新发货。结果仍不明时保留原状。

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
