---
title: Task Concepts
description: How instant, active, passive, and triggered companion tasks start and run.
sidebar_position: 1.25
---

A task defines a behavior that an awakened companion can perform. A companion gets its available tasks from its bound modules. For example, a bell has tasks for pressing, holding, and releasing, while a furnace has tasks for smelting. [Module configuration](./extensions.md#define-a-companion-and-its-tasks)

## Instant tasks {#instant-tasks}

The server runs an instant task as a single operation and returns its result immediately after execution. It uses no slot in the scheduler for work that continues over multiple ticks. While a furnace is smelting, for example, you can send `!this status` to query its current progress.

The effect can last after the operation finishes. `!hover` immediately changes the companion's movement mode, and the companion moves into position afterward. If a module assigns a mana cost to an instant task, the companion must be able to pay it when the task runs.

## Other task types {#other-task-types}

| Type | When it runs | Example |
| --- | --- | --- |
| Active (`active`) | The owner gives an order, and the task can continue over multiple ticks. | `!fetch 8 minecraft:raw_iron` sends a companion to find materials and deliver them. |
| Passive (`passive`) | A behavior runs while its conditions are met, typically while a companion is idle. | A flying companion follows when it falls behind and wanders when its mode allows it. |
| Triggered (`triggered`) | A matching game event starts the task when its conditions are met. | An awakened sword can defend its owner when a valid attacker injures them. |

Active and instant tasks can be called from chat. A recurring furnace rule uses two separate tasks. `!this watch smelt minecraft:barrel minecraft:raw_iron` saves the rule as an instant task. A triggered task handles the later smelting when matching materials are available.

For commands, conditions, and default mana costs, see [Built-in Behaviors](./behaviors.md).
