---
title: 服务端、任务与工具函数
description: 在 JavaScript 中执行 Minecraft 命令、切换维度上下文、调度任务并保存数据。
sidebar_position: 4
---

## 命令与服务端上下文

| `mc.server` 下的函数 | 结果 |
| --- | --- |
| `run(command)` | 在脚本的命令上下文中执行 Minecraft 命令。捕获到结果时返回 `[result, messages, error]`，没有捕获到结果时返回 `null`。 |
| `current_dimension()` | 当前脚本上下文使用的维度 ID。 |
| `in_dimension(dimension, callback)` | 在指定维度执行回调并返回结果。 |
| `tick_time()` | 当前服务端 tick 计数。 |
| `day_time([value])` | 读取昼夜时钟。传入数值时设置时钟并返回旧值。 |
| `schedule(delay, callback, ...args)` | 等待指定的服务端 tick 后执行回调。 |
| `system_info([key])` | 列出可用的信息键，或读取其中一项。 |
| `get_mob_counts([category])` | 读取当前维度的生物数量及上限，生成数据不可用时返回 `null`。 |
| `print(message)`、`print(targets, message)` | 向当前命令来源、指定玩家或玩家数组发送消息。 |

其他函数包括 `statistic`、`logger`、`format`、`display_title`、`sound`、`particle`、`particle_line`、`particle_box`、`draw_shape`、`create_marker`、`remove_all_markers`、`item_display_name` 和 `save`。

## NBT 与应用数据

| `mc.server` 下的函数 | 用途 |
| --- | --- |
| `nbt(value)`、`encode_nbt(value[, force])` | 获取 NBT 句柄。可用 `encode_nbt` 将 JavaScript 对象转换成复合标签。 |
| `parse_nbt(nbtOrSnbt)` | 将 NBT 转换成脚本值，包括普通对象和数组。 |
| `tag_matches(source, pattern[, matchLists])` | 判断数据是否匹配 NBT 模式。 |
| `load_app_data()`、`store_app_data(nbt)` | 读取和保存应用的 NBT 数据。 |
| `nbt_storage([key][, nbt])` | 列出命令存储 ID、读取指定 ID，或写入该 ID 的复合标签。 |
| `list_files`、`read_file`、`write_file`、`delete_file` | 操作脚本的文件存储。 |

例如，将下列函数保存到全局应用中，可以记录 `countRun` 的调用次数，重载应用后仍能读取。

```js
function storedRuns() {
  const data = mc.server.load_app_data();
  return data === null ? 0 : mc.server.parse_nbt(data).runs;
}

function countRun() {
  const runs = storedRuns() + 1;
  mc.server.store_app_data(mc.server.encode_nbt({runs}));
  return runs;
}
```

## 延迟回调和后台任务

要稍后在服务端执行代码，使用 `mc.server.schedule`。后台任务使用另一组 API。后台任务中的操作需要回到服务端线程时，使用 `mc.tasks.task_dock`。

| 命名空间 | 函数 | 用途 |
| --- | --- | --- |
| `mc.util` | `task(callback, ...args)` | 启动后台任务并返回任务句柄。 |
| `mc.util` | `task_thread(queue, callback, ...args)` | 将任务提交到指定队列。 |
| `mc.util` | `task_completed(task)`、`task_value(task)` | 检查任务是否完成，或取得当前可用的任务值。 |
| `mc.tasks` | `task_dock(callback)` | 在服务端线程执行函数并返回结果。 |
| `mc.tasks` | `task_join(task)` | 在后台线程等待任务结束。服务端线程调用时会报错。 |

其他工具函数包括 `mc.util.type(value)`、`mc.util.system_variable_get(key[, initialValue])` 和 `mc.util.system_variable_set(key, value)`。系统变量存放在内存中，可在应用之间共享。调试时可使用 `console.log(...)`、`console.info(...)`、`console.warn(...)` 或 `console.error(...)`。
