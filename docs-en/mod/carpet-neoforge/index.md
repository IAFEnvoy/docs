---
title: Carpet (NeoForge)
description: JavaScript scripting, searchable rule suggestions, per-player translations, and data pack tags in Carpet (NeoForge).
sidebar_position: 0
---

Use this guide to set up Carpet (NeoForge) and use the changes specific to this port.

| Component | Version covered |
| --- | --- |
| Carpet (NeoForge) | `1.0-beta.2` |
| Minecraft | `26.1.2` |
| NeoForge | `26.1.2.129` or a newer build for Minecraft `26.1.2` |
| Java | `25` |

Install the Carpet JAR in the dedicated server's `mods/` directory or in the `mods/` directory of the NeoForge instance that runs the single-player world. Use the [Carpet (NeoForge) releases](https://github.com/IAFEnvoy/Carpet-NeoForge/releases).

Rhino is optional. Install it in the same instance to enable JavaScript and `/script`. Server I18n API is bundled in the Carpet JAR.

## Changes in this port

- [JavaScript scripting](/docs/mod/carpet-neoforge/javascript) covers Rhino setup, app files, command arguments, callbacks, libraries, and migration from Scarpet.
- [Rule search and language](/docs/mod/carpet-neoforge/rule-search-and-language) explains substring completion and how Carpet selects the language for command output.
- [Data pack tags for rules](/docs/mod/carpet-neoforge/rule-tags) lists the tags and shows how to add compatible vanilla and modded blocks or items.

For inherited rules, commands, and loggers, see the [Fabric Carpet wiki](https://github.com/gnembon/fabric-carpet/wiki).
