---
title: 计分板、队伍和 Boss 栏
description: 通过 mc.scoreboard 读写计分项、分数、队伍和 Boss 栏。
sidebar_position: 5
---

分数函数先接收计分项名称，再接收分数持有者。持有者可用实体句柄或计分板名称指定。写入分数时会返回之前的分数。

## 计分项与分数

| `mc.scoreboard` 下的函数 | 结果 |
| --- | --- |
| `scoreboard()` | 列出计分项名称。 |
| `scoreboard(objective)` | 列出该计分项上已有分数的持有者名称。计分项不存在时返回 `null`。 |
| `scoreboard(objective, holder)` | 读取当前分数，没有分数时返回 `null`。 |
| `scoreboard(objective, holder, value)` | 写入整数分数，并返回旧分数。传入 `null` 可重置该分数。 |
| `scoreboard_add(objective[, criterion])` | 添加计分项，默认准则为 `"dummy"`。 |
| `scoreboard_remove(objective[, holder])` | 删除计分项或某个持有者在该项下的分数。 |
| `scoreboard_property(objective, property[, value])` | 读取或修改 `criterion`、`display_name`、`display_slot`、`render_type`。 |
| `scoreboard_display(slot, objective)` | 将计分项显示在 `"sidebar"` 等位置，传入 `null` 可清除显示。 |

```js
function setDemoScore() {
  const sb = mc.scoreboard;
  if (!sb.scoreboard().includes("carpet_demo")) {
    sb.scoreboard_add("carpet_demo");
  }
  sb.scoreboard("carpet_demo", "example", 5);
  return sb.scoreboard("carpet_demo", "example");
}
```

## 队伍和 Boss 栏

| `mc.scoreboard` 下的函数 | 用途 |
| --- | --- |
| `team_list([team])` | 列出队伍或指定队伍的成员。 |
| `team_add(team[, holder])` | 创建队伍，或向已有队伍加入成员。 |
| `team_remove(team)`、`team_leave(holder)` | 删除队伍或让成员退出队伍。 |
| `team_property(team, property[, value])` | 读取或修改 `color` 等队伍属性。 |
| `bossbar()`、`bossbar(id)` | 列出 ID，或用 `"example:progress"` 这样尚未使用的 ID 新建 Boss 栏。 |
| `bossbar(id, property[, value])` | 读取或设置 `value`、`max`、`name`、`players`、`color`、`style`、`visible` 等属性。用 `bossbar(id, "remove")` 删除。 |
