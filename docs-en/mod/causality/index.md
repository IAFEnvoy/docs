---
title: Causality
description: Install Causality, select a timeline for a new world and verify its first event.
sidebar_position: 1
---

import useBaseUrl from '@docusaurus/useBaseUrl';

Causality lets data packs generate a world's history and react to player actions, time and earlier events. A storm might cancel a tournament, for example, while a delay would still allow a winner. **The built-in `causality:default` timeline is empty.** Installing the mod alone does not start a story.

## Installation

This guide covers Causality 1.0.0. Install the mod and these dependencies on the server and every client:

|Component|Version|
|---|---|
|Minecraft|26.1.2|
|NeoForge|26.1.2.130 or a later compatible build|
|[Jupiter](../../library/jupiter/install.md)|2.4.3 or later|
|[Saturn](../../library/saturn/install.md)|1.6.1 or later|

Only profiles using `sect:atlas` require [Sect integration](./geography.md). No rollback mod is required.

## First visit

<a href={useBaseUrl('/resources/causality/first-visit-26.1.2.zip')} download data-no-link-preview>Download the First Visit data pack</a>

1. Create a new world. Import and enable the ZIP on the data pack screen without unpacking it.
2. Return to the Game tab. Scroll to the bottom of the settings and switch the timeline to `example:tutorial`. Allow commands if you want to export the graph.
3. Join and run `/causality status` to confirm the profile. The rule records a visit for your player without giving an item or displaying a notification.
4. As an administrator, run `/causality export` and look for `mark_first_visit` in the [event graph](./administration.md). Rejoining the same save as the same player should not run the rule again.

## Try other timelines

<a href={useBaseUrl('/resources/causality/tutorial-26.1.2.zip')} download data-no-link-preview>Download the full example data pack</a>

Choose one ZIP, not both. The full pack includes First Visit. Use a new world for each example. An untranslated profile ID is valid. Some sample text is in Chinese.

|Goal|Timeline|What to do|
|---|---|---|
|Run a match without other players|`example:festival`|Wait 1,200 logical ticks or have an administrator [cancel it](./events.md) with `example:storm` before the deadline|
|Enter a cup, claim a prize or buy a book|`example:cup`|Follow the [player guide](./players.md)|
|Inspect generated history|`example:hundred`|Export immediately to see ten years before the start of play|
|Schedule recurring tasks|`example:retreat`|[Advance time](./calendar.md) and check the furnace event|
|Find former sect sites|`example:lineage`|Install Sect and [inspect sites](./geography.md)|

For dedicated servers, [configure the new world](./administration.md) before starting it. To write your own timeline, start with [your first data pack](./datapacks.md).
