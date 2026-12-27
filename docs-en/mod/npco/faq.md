---
title: "FAQ"
sidebar_position: 10
---

## Why did my JSON changes have no effect?

Check for `pack.mcmeta` and `data` at the ZIP root. Confirm the pack with `/datapack list enabled`, restart the server and inspect `/npc info` and `/npc diagnostics`. Editing a template does not reroll saved samples.

## Why are there two copies of my character?

Manual summons, placements and lesson projections can use the same actor. Check real instances with `/npc instances` and personal projections with `/npc lesson status @s`.

## Why can I talk but not ask questions?

Check that `input.mode` is `knowledge`, the actor has a library and the current language supplies questions and answers. Follow-ups require visible entries. Try the [offline sample](/resources/npco/npco-knowledge.zip).

## What if migration stalls?

Check that the destination chunk is loaded and the landing is clear. Inspect the reason with `/npc audit`. Replan stale snapshots from the latest state and reconcile uncertain charges against the original order.
