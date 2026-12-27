---
title: "State machine editor"
sidebar_position: 6
hide_table_of_contents: true
sidebar_label: NPC Studio web editor
---

import NpcStudio from '@site/src/components/NpcStudio';

Edit a state machine below or open a full-size canvas in a new tab. The editor runs locally and uses Chinese controls. Save your project before leaving. Files are not synced to a server.

<NpcStudio openLabel="Open editor in a new tab" fullLabel="Full screen" />

## In-game workflow

1. With server owner permissions, run `/npc editor`. Select the [example machine](./datapack/json/state_machine.md) from data pack templates and copy it to `example:east`. Install the template before opening the world.
2. Select the source node, choose the connection tool and pick a target. Select the edge, set its event, priority or delay and apply the properties. A diamond marks the initial state.
3. Pan with the middle button and zoom with plus and minus. Shift changes the selection. Use `Ctrl+Z` and `Ctrl+Y` for undo and redo, then `Ctrl+S` to submit. Copy the graph JSON before reopening after a revision conflict.
4. Run `/npc machine example:east bind <npc>` with a selector matching one loaded NPC. Check the definition with `/npc machine example:east show`.

## Offline workflow

[Download the offline editor](/resources/npco/npco-studio.zip), extract it and open `index.html` with its scripts intact. Save layout in `.studio.json` and export plain JSON for a data pack. Put it in `data/example/npco/state_machine/east.json` and reopen the world. Offline editing cannot bind live entities or commit world revisions.
