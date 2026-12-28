---
title: 赋予飞行能力
---

# 赋予飞行能力

完成[定义灵气与境界](./define-aura-and-realms.md)后，可以让玩家在达到 `example:foundation` 时解锁肉身飞行。本篇沿用前一篇的 `example:qi` 资源和境界链。

## 定义飞行能力

```json title="data/example/saturn/ability/body_flight.json"
{
  "type": "mxt:free_flight",
  "horizontal_speed": 6,
  "vertical_speed": 3,
  "altitude": { "type": "mxt:surface", "height": 24 },
  "condition": { "type": "mxt:realm", "realm": "example:foundation", "comparison": ">=" },
  "costs": [
    { "type": "saturn:resource", "resource": "example:qi", "amount": 2 }
  ],
  "cost_interval": 20,
  "failure_policy": "free_fall"
}
```

示例基础水平速度为 6 格/秒，升降为 3 格/秒，最高飞到当地自然地表以上 24 格。首期费用在起飞时结算，之后每 20 游戏刻消耗 2 点 `example:qi`。余额不足时自由落体。想让玩家缓降落地，可将 `failure_policy` 改为 `safe_descent`。境界条件检查当前境界，跌到门槛以下会失去飞行资格。

## 把能力授予境界

将以下字段合并到 `data/example/mxt/realm_stage/foundation.json` 的原有对象中。已有小境界配置时保留它的层数，把能力并入已有的 `stage: 0` 条目，或新增该条目。保留文件原来的 `next_realm`，小境界按下一境的突破需求分段。

```json
{
  "minor_stages": 3,
  "minor_stage_abilities": [
    { "stage": 0, "ability": ["example:body_flight"] }
  ]
}
```

## 在游戏中试飞

1. 重进测试世界使数据包定义生效。切换到生存模式，通过前一篇的修炼流程突破到筑基。
2. 测试时可补充至少 10 点 `example:qi`。站在地面双击空格起飞，长按空格上升，按潜行键下降，再双击空格停止。
3. 在低空飞行时将 `example:qi` 余额设为 0。下一次扣费失败时会解除飞行，玩家按原版重力下落。

查看[肉身飞行字段参考](../datapack/types/other/ability.md#free-flight)。

要让其他生物使用同一份能力，参见[通用御空与 NPCOverhaul 适配](../java/free-flight.md)。
