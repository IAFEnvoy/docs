---
title: "KubeJS server scripts"
sidebar_position: 7
---

Install KubeJS and use `NpcEvents` in server scripts to observe events. Query the current server through `NPC`. Try this script with the [guide tutorial](./tutorial/index.md).

```js title="kubejs/server_scripts/guide.js"
NpcEvents.actorSpawned(event => {
  if (event.actor !== 'example:guide') return
  console.info('[guide] ' + event.instance + ' @ ' + event.dimension)
})
```

Restart, summon two guides and compare their instance IDs in the server log. Reconstruction also triggers spawn events. Avoid granting one-time rewards unconditionally here.

| Events | Purpose |
| --- | --- |
| `actorSpawned`, `actorDespawned` | Track entity creation and removal |
| `interacted`, `dialogueChoice`, `dialogueClosed` | Observe interactions and sessions |
| `lessonStageChanged`, `lessonObjectiveCandidate` | Distinguish stage changes from objective candidates |
| `spawnProfileAttempt`, `spawnProfileResolved` | Compare attempted and resolved spawns |

Look up an instance with `NPC.actor(instanceKey)` and request a dialogue with `NPC.openDialogue(player, instanceKey, dialogueId, node)`. Register drivers on script load because reloading clears them. Use [Disclosure](./java/knowledge.md) to confirm displayed information.
