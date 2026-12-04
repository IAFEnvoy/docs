---
title: 应用与命令
description: 加载 JavaScript 应用，注册带类型的命令，设置权限和复用库。
sidebar_position: 1
---

将 `<name>.js` 放入 `<world>/scripts/`，执行 `/script load <name>`。专用服务器和单人世界都使用各自的存档目录。应用名也是该应用所注册命令的根命令名。

## 注册命令

将下面的代码保存为 `scripts/visit_counter.js`。

```js title="scripts/visit_counter.js"
let visits = 0;

function __config() {
  return {
    scope: "global",
    command_permission: "ops",
    arguments: {
      increment: {type: "int", min: 1, max: 10}
    },
    commands: {
      count: () => visits,
      "add <amount_increment>": "add",
      reset: () => (visits = 0)
    }
  };
}

function add(amount = 1) {
  visits += amount;
  return visits;
}
```

1. 执行 `/script load visit_counter`。
2. 执行 `/visit_counter add 3`，再执行 `/visit_counter count`，计数应为 `3`。
3. 执行 `/visit_counter reset` 清零。自定义参数会拒绝 `1` 到 `10` 之外的值。

`commands` 的每个键描述一个子命令。固定词按原样匹配，`<argument>` 表示命令参数。空字符串键对应根命令。值可以是函数名，也可以直接写 JavaScript 回调。Carpet 会按命令中的顺序传入解析后的参数。

| `__config()` 字段 | 用途 |
| --- | --- |
| `scope` | 默认为 `"player"`。用 `"global"` 让所有玩家共享顶层变量，也可执行 `/script load <name> global`。 |
| `commands` | 把子命令模式映射到函数名或回调。 |
| `command_permission` | 控制应用自己注册的命令。可填写 `"all"`、`"players"`、`"server"`、`"ops"`、`1` 到 `4` 的权限级别，或接收玩家句柄或 `null` 的函数。默认允许所有命令来源。 |
| `arguments` | 定义可复用的参数类型。示例中的 `<amount_increment>` 使用自定义的 `increment` 类型。常用内置后缀还有 `_int`、`_pos` 和 `_block`。 |
| `stay_loaded` | 默认为 `true`。设为 `false` 时，即使启用了 `scriptsAutoload`，进入世界时也会跳过该应用的自动加载。 |

## 从 `/script` 调用函数

使用 `/script in <app> invoke <function> <arguments>`，多个参数以逗号分隔。

| 命令参数权限 | 示例 |
| --- | --- |
| 仅有 `commandScript` | `/script in visit_counter invoke add 3` 传入 JSON 数字。字符串、布尔值、数组和对象也可以用 JSON 语法传入。 |
| 同时有 `commandScript` 和 `commandScriptACE` | `/script in visit_counter invoke add 1 + 2` 会先计算 JavaScript 表达式。 |
| 使用 JavaScript 默认参数 | 直接执行 `/script in visit_counter invoke add` 会使用 `1`。有 `commandScriptACE` 权限时，也可以显式传入 `undefined`。 |

示例里的自定义参数范围只在 `/visit_counter add` 的命令解析中生效。如果 `invoke` 和其他调用方也必须遵守范围，请在 `add` 函数内部校验。

## 重载和卸载

编辑应用后，再执行一次 `/script load <name>`。成功执行 `/reload` 也会重新加载已启用的应用并注册其命令。顶层变量会重新初始化。用 `/script unload <name>` 卸载命令、事件处理函数和已安排的回调，脚本文件仍保存在存档中。

## 复用库

```js title="scripts/greetings.lib.js"
module.exports = {
  greet: name => "Hello, " + name
};
```

```js title="scripts/welcome.js"
const greetings = require("greetings");

function greet(name) {
  return greetings.greet(name);
}
```

执行 `/script load welcome`，再执行 `/script in welcome invoke greet "Alex"`。`require("greetings")` 会加载库并返回它的 `module.exports`。

## 下载应用

把 `scriptsAppStore` 设置为形如 `<owner>/<repo>/contents/<path>` 的 GitHub 仓库目录。拥有 `commandScriptACE` 权限后，执行 `/script download tools/example.js` 下载相对于该目录的应用。Carpet 会把 `.js` 文件保存到世界的 `scripts/` 目录并加载。
