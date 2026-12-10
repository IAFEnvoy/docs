---
title: KubeJS Integration
description: Add instant actions, scheduled tasks, and custom chat routing slots with KubeJS.
sidebar_position: 4
---

Use `PsychicEvents` in `kubejs/server_scripts/` to run JavaScript when a companion receives an order. Install KubeJS in the instance hosting the world. This example uses KubeJS 26.1.2-8.0.8 on Minecraft 26.1.2 with NeoForge.

| Event | Connected data | When it runs |
| --- | --- | --- |
| `PsychicEvents.action(id, handler)` | Action type `psychic:script` | Once per instant or triggered action. |
| `PsychicEvents.task(id, handler)` | Action type `psychic:script_task` | Once per running tick of an active or triggered task. |
| `PsychicEvents.routingSlot(id, handler)` | A grammar slot such as `<mode@example:report_mode>` | When the local router tries to resolve a text fragment. |

## Add two scripted orders to a furnace

From the instance root, add the following script and four data files. KubeJS loads the files under `kubejs/data/` as a data pack.

```js title="kubejs/server_scripts/psychic_example.js"
PsychicEvents.action('example:report', event => {
  const mode = String(event.arguments)
  if (mode !== '' && mode !== 'brief') {
    event.setReply('Unknown report mode.')
    event.cancel()
  }
  event.setReply(mode === 'brief' ? 'Ready.' : 'The furnace is ready.')
  event.success()
})

PsychicEvents.task('example:wait', event => {
  if (event.tick < 40) return
  event.setReply('The wait is over.')
  event.success()
})
```

```json title="kubejs/data/example/psychic/behavior/report.json"
{
  "type": "instant",
  "target_types": ["fixed"],
  "commands": ["workshop report"],
  "arguments": true,
  "action": { "type": "psychic:script", "callback": "example:report" },
  "routing": {
    "operation": "example:report",
    "fields": { "mode": { "required": true } },
    "arguments": ["$mode"]
  }
}
```

```json title="kubejs/data/example/psychic/behavior/wait.json"
{
  "type": "active",
  "target_types": ["fixed"],
  "commands": ["workshop wait"],
  "timeout_ticks": 200,
  "action": { "type": "psychic:script_task", "callback": "example:wait" }
}
```

```json title="kubejs/data/example/psychic/spirit_module/furnace_scripts.json"
{
  "tasks": ["example:report", "example:wait"]
}
```

```json title="kubejs/data/example/psychic/module_binding/furnace_scripts.json"
{
  "block_entity_type": "minecraft:furnace",
  "modules": ["example:furnace_scripts"]
}
```

Reopen the world or restart the dedicated server to load the task and module registries. As an operator, look at a furnace within reach and run `/psychic awaken block`. While still looking at it, send `!this workshop report` for an immediate reply or `!this workshop wait` for a reply after 40 running ticks.

## Task event fields

| Field or method | Behavior |
| --- | --- |
| `event.player` | The server player associated with the task. |
| `event.arguments` | The task's argument string. Treat it as player input and validate it before using it. |
| `event.tick` | Zero for `action`. For `task`, starts at 1 and advances only on running ticks, including after a pause. |
| `event.item` | A copy of the carried companion's item stack, or an empty stack for a fixed companion. |
| `event.blockEntity`, `event.entity` | The fixed companion's block entity or the carried companion's spirit entity when available. These can be `null`. |
| `event.origin` | The task's origin as a `Vec3`. |
| `event.setReply(text)` | Sets a chat reply of up to 160 characters. In a tick callback, set it only on ticks that should send a message. |
| `event.addResults(count)` | Reports positive result counts for the task's `growth.experience_per_result` setting. |
| `event.reportAchievementResult(result, count)` | Reports a positive count for a namespaced result ID. Advances achievements that match the current task and result ID. |
| `event.success()`, `event.cancel()` | Ends the callback immediately. Call `success()` to complete the action or task, or `cancel()` to stop it. Set a reply before either call. |

A `PsychicEvents.action` handler needs `event.success()` to report success. A `PsychicEvents.task` handler that returns normally will run again on the next running tick. Use `timeout_ticks` to give the scheduler a deadline. Put mana costs in the module's `task_mana`. [Task concepts](./concepts.md) · [Mana configuration](./extensions.md#mana-and-growth)

## Resolve a custom routing slot {#routing-slots}

Extend the report order so that `!this workshop summary` calls the same task with the canonical argument `brief`. Append this callback to the server script.

```js title="kubejs/server_scripts/psychic_example.js"
PsychicEvents.routingSlot('example:report_mode', event => {
  if (String(event.text) === 'summary') {
    event.addCandidate('brief')
  }
})
```

```json title="kubejs/data/example/assistant_core/routing_grammar/workshop_en.json"
{
  "scope": "psychic:spirit_call",
  "language": "en",
  "phrases": [
    {
      "pattern": ["workshop", "<mode@example:report_mode>"],
      "set": { "operation": "example:report" }
    }
  ]
}
```

The router passes a normalized fragment as `event.text` and the issuing player as `event.player`. It can test several fragments for a single order, so keep the resolver read-only. Call `event.addCandidate(value)` for each valid interpretation and add nothing when the fragment does not match. The grammar writes the candidate into `mode`. The task's `routing.arguments` then passes it to `event.arguments`.

Reload server scripts with `/kubejs reload server-scripts` and reload the routing grammar with `/reload`. Look at the awakened furnace and send `!this workshop summary`. The reply should be `Ready.`

For script conditions that control when a companion awakens, use Saturn's KubeJS integration in the awakening rule. [Awakening actions and conditions](./extensions.md#awakening-actions-and-conditions) · [Saturn API](../../library/saturn/development/api.md)
