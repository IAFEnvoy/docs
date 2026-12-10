---
title: "Item action"
sidebar_position: 4
---

Operates on the item stack and its holder from the context. It is not an item definition file; embed it in a field that requires an ItemAction.

## Types

### `saturn:add_ability` {#saturnadd_ability}

Grants abilities on the target stack through its `saturn:item_abilities` component. Existing entries are preserved and duplicate abilities are added only once. An empty list leaves the stack as it is.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:add_ability` |
| `abilities` | Array of ability IDs | yes | — | Entries in the `saturn:ability` registry. |

```json
{
  "type": "saturn:add_ability",
  "abilities": ["example:sword_focus"]
}
```

### `saturn:add_enchantment` {#saturnadd_enchantment}

Adds or overrides enchantment levels on the item according to a map.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:add_enchantment` |
| `enchantments` | Map from resource ID to integer | yes | — | Map from enchantment ID to level. |
| `override` | Boolean | no | `false` | Whether to override existing values. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:add_enchantment",
  "enchantments": {
    "minecraft:unbreaking": 1
  }
}
```

</details>

### `saturn:consume_health` {#saturnconsume_health}

Consumes health from the item holder.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:consume_health` |
| `amount` | [Number provider](../number.md) | yes | — | Amount or value; a number provider may be a number, a formula string or an object with a type. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:consume_health",
  "amount": 1
}
```

</details>

### `saturn:consume_item` {#saturnconsume_item}

Reduces the count of the item stack in the context.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:consume_item` |
| `count` | [Number provider](../number.md) | yes | — | A count, or a count match pattern. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:consume_item",
  "count": 1
}
```

</details>

### `saturn:cooldown` {#saturncooldown}

Reads or sets the cooldown state.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:cooldown` |
| `ticks` | Integer | yes | — | Game ticks; 20 ticks is usually one second. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:cooldown",
  "ticks": 1
}
```

</details>

### `saturn:damage_item` {#saturndamage_item}

Applies the given durability loss to the item stack.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:damage_item` |
| `amount` | [Number provider](../number.md) | yes | — | Amount or value; a number provider may be a number, a formula string or an object with a type. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:damage_item",
  "amount": 1
}
```

</details>

### `saturn:holder_action` {#saturnholder_action}

Executes an entity action on the item holder.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:holder_action` |
| `action` | [Entity actions](./entity-action.md) | yes | — | Nested action of the declared context type. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:holder_action",
  "action": {
    "type": "saturn:no_op"
  }
}
```

</details>

### `saturn:merge_components` {#saturnmerge_components}

Merges a data component patch into the item stack.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:merge_components` |
| `components` | Object | yes | — | Vanilla data component patch. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:merge_components",
  "components": {}
}
```

</details>

### `saturn:remove_enchantment` {#saturnremove_enchantment}

Removes selected enchantments from the item, optionally resetting the repair cost.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:remove_enchantment` |
| `enchantment` | Array of resource IDs | no | `[]` | Enchantment ID or list of enchantments. |
| `reset_repair_cost` | Boolean | no | `false` | Whether to reset the repair cost when the enchantment is removed. |
| `level` | Integer | no | omitted | Heading level, 1 to 4. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:remove_enchantment"
}
```

</details>

### `saturn:send_message` {#saturnsend_message}

Sends a text component to players that match the recipient condition, optionally to the chat bar or the action bar.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:send_message` |
| `message` | Text component | yes | — | Text component sent to players; strings are treated as translation keys. |
| `channel` | Enum string | no | `"chat"` | Message channel; see the enum notes below for available values. Available values: `chat`, `action_bar`. |
| `target` | Enum string | no | `"self"` | Action target, target ID or target selection; see the type description on this page. Available values: `self`, `other`, `all`. |
| `recipients` | [Entity condition](../condition/entity-condition.md) | no | `{"type":"saturn:always"}` | Entity condition checked for each candidate recipient player. |

channel accepts chat and action_bar. target=self selects the actor / item holder, other selects the bi-entity target, and all selects the players in the current server dimension. Block actions have no recipients of their own, so they usually use all. recipients is checked separately for every candidate player.

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:send_message",
  "message": {
    "text": "Operation complete"
  }
}
```

</details>

## Meta types

These types do not test a concrete value themselves; they combine or delegate other types of the same kind and are embedded in the same fields.

### `saturn:chance` {#saturnchance}

Decides whether the action fires based on a given chance.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:chance` |
| `action` | [Item action](./item-action.md) | yes | — | The sub-action to run; its kind must match what this field expects. |
| `chance` | Number | yes | — | Hit chance; 0 never fires, 1 always fires. Codec range: `0.0F, 1.0F`. |
| `fail_action` | [Item action](./item-action.md) | no | `{"type":"saturn:no_op"}` | Action to run when the chance check fails. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:chance",
  "action": {
    "type": "saturn:no_op"
  },
  "chance": 1
}
```

</details>

### `saturn:choice` {#saturnchoice}

Picks one action at random by weight and runs it.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:choice` |
| `actions` | Array of weighted entries | yes | — | Each entry has a sub-action in `value` and a numeric provider in `weight`. |

A non-empty action list with zero total weight picks uniformly. An empty list does nothing. See [Weighted entries](../../data/common.md#weighted-entries) for the weight format.

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:choice",
  "actions": [
    {
      "value": {
        "type": "saturn:no_op"
      },
      "weight": 1
    }
  ]
}
```

</details>

### `saturn:for_range` {#saturnfor_range}

Executes an action a fixed number of times, up to the configured iteration limit.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:for_range` |
| `range` | [Number provider](../number.md) | yes | — | Repetition count, truncated toward zero; negative values execute nothing. |
| `action` | [Item actions](./item-action.md) | yes | — | Nested action of the declared context type. |
| `max_iterations` | Integer | no | `1024` | Maximum iterations per invocation; must be at least 1. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:for_range",
  "range": 3,
  "action": {
    "type": "saturn:no_op"
  }
}
```

</details>

The count is evaluated once before the loop and capped at `max_iterations`.

### `saturn:if_else` {#saturnif_else}

Runs if_action when the condition holds, otherwise runs else_action.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:if_else` |
| `condition` | [Item condition](../condition/item-condition.md) | yes | — | The condition to check. |
| `if_action` | [Item action](./item-action.md) | yes | — | Action to run when the condition holds. |
| `else_action` | [Item action](./item-action.md) | no | `{"type":"saturn:no_op"}` | Action to run when the condition does not hold. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:if_else",
  "condition": {
    "type": "saturn:always"
  },
  "if_action": {
    "type": "saturn:no_op"
  }
}
```

</details>

### `saturn:if_else_list` {#saturnif_else_list}

Executes the first branch whose condition matches, then stops checking branches.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:if_else_list` |
| `actions` | Branch array | yes | — | Ordered branches; each entry contains condition and action. |

Each `actions` entry:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `condition` | `ItemCondition` | yes | Condition selecting this branch. |
| `action` | `ItemAction` | yes | Action to run; later branches are not checked. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:if_else_list",
  "actions": [
    {
      "condition": {
        "type": "saturn:always"
      },
      "action": {
        "type": "saturn:no_op"
      }
    }
  ]
}
```

</details>

### `saturn:js` {#saturnjs}

Calls a callback registered by KubeJS and passes the params argument.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:js` |
| `id` | String | yes | — | Identifier of the callback, option or entry. |
| `params` | Object | no | `{}` | Parameter object passed to the script or formula. |

Registered only when KubeJS is installed. JSON only selects an existing callback; it never executes a JavaScript string inside the JSON directly.

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:js",
  "id": "example_callback",
  "params": {}
}
```

</details>

### `saturn:no_op` {#saturnno_op}

Does nothing; usable as a placeholder action value.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:no_op` |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:no_op"
}
```

</details>

### `saturn:sequence` {#saturnsequence}

Runs several actions of the same kind in array order.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:sequence` |
| `actions` | Array of actions of the same kind | yes | — | Array of sub-actions; sequential kinds run in order, weighted kinds pick by value and weight. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:sequence",
  "actions": []
}
```

</details>

### `saturn:side` {#saturnside}

Executes the nested action only on the selected logical side.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:side` |
| `action` | [Item actions](./item-action.md) | yes | — | Nested action of the declared context type. |
| `side` | Enum string | yes | — | Logical side: client or server. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:side",
  "side": "server",
  "action": {
    "type": "saturn:no_op"
  }
}
```

</details>

Uses the level’s logical side. An integrated server is `server` even inside a client process. This action does not send a packet or execute remotely.

### `saturn:while` {#saturnwhile}

Repeats an action while its condition matches, with a configurable iteration limit.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `saturn:while` |
| `condition` | [Item conditions](../condition/item-condition.md) | yes | — | Filter condition of the declared context type. |
| `action` | [Item actions](./item-action.md) | yes | — | Nested action of the declared context type. |
| `max_iterations` | Integer | no | `1024` | Maximum iterations per invocation; must be at least 1. |

<details>
<summary>Example</summary>

```json
{
  "type": "saturn:while",
  "max_iterations": 64,
  "condition": {
    "type": "saturn:never"
  },
  "action": {
    "type": "saturn:no_op"
  }
}
```

</details>

The condition is checked before every iteration. If it is still true after `max_iterations`, the action throws and stops; actions already executed are not rolled back.
