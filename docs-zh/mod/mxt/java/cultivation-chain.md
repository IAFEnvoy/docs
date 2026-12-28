---
title: 无实体修炼模拟
description: 用 CultivationChain 读取境界链、定位累计经验，区分静态突破评估和真实结算。
---

## 从累计经验定位境界

在服务端用当前注册表和**灵气 ID** 查询。沿用[定义灵气与境界](../tutorial/define-aura-and-realms.md)的 `example:qi`，首境从累计 0 开始，进入下一境需要 2000 点。累计 1500 点时段内进度为 1500，比例为 0.75。凡人进入首境的费用和修为需要另算。

```java
import com.iafenvoy.mxt.api.CultivationChain;
import net.minecraft.core.HolderLookup;
import net.minecraft.resources.Identifier;

class Preview {
    static void inspect(HolderLookup.Provider registries) {
        var lookup = CultivationChain.inspect(registries, Identifier.parse("example:qi"));
        lookup.failure().ifPresent(System.out::println);
        lookup.chain().ifPresent(chain -> {
            double total = 1500;
            chain.position(total).ifPresent(pos -> {
                System.out.println(pos.stage().id());
                System.out.println(pos.minorStage());
                System.out.println(chain.progressRatio(total));
                chain.next(pos.stage().id()).ifPresent(target -> {
                    double projected = chain.advance(total, 500, target.baseExperience());
                    double segment = projected - pos.stage().baseExperience();
                    System.out.println(chain.assess(target.id(), segment));
                    System.out.println(chain.requirements(target.id()));
                });
            });
        });
    }
}
```

`advance(total, gain, ceiling)` 只做加法和累计上限裁剪。例中预计到 2000，传给 `assess` 的是从原境累计起点算出的**段内经验**。先决定能否突破，再更新自己的账本。直接调用 `position(2000)` 会定位到下一境，即使实际突破尚未获准。若要存储压境经验，另存当前境界 ID 和段内进度。

## 查询约定

- `find` 返回只读视图。同一次注册表加载期间，同一灵气的查询共享一份累计经验索引，反复调用不会重建境界链。`inspect` 还区分未知灵气、缺少首境、链未索引、灵气不符、动态或非法阈值。重载后检查 `isCurrent()` 并重新查询，不跨世界保存 Holder。
- `stages()` 按链排序。`stage(id)`、`previous(id)` 和 `next(id)` 按境界 ID 查找。目标境的 `requiredProgress` 和 `maximumProgress` 分别对应 `breakthrough_exp` 与 `max_experience`。同一累计门槛取最后一境。链尾的进度比例为空，小境界下标从 0 开始，无法分段时为空。
- `requirements(targetId)` 描述条件、能力或标签、费用和天劫。`focusGroup(registries, techniqueId)` 查询功法的专注组。两者均不写入实体。

## 处理评估结果

`ELIGIBLE` 仅表示静态门槛通过。`REQUIRES_CONTEXT` 需要真实上下文，不能当作成功。`BLOCKED`、`INSUFFICIENT_PROGRESS` 分别表示静态条件阻止和经验不足。`STALE` 应重取快照，`UNKNOWN_STAGE` 和 `INVALID_PROGRESS` 应检查输入。模拟不扣费、不执行动作、不触发事件或天劫。时间推进和真实结算由调用者安排。
