---
title: "Installation and getting started"
sidebar_position: 1
---

Use Minecraft 26.1.2, Java 25 and NeoForge 26.1.2.130 or later for that Minecraft version. Place System 1.0, Saturn 1.7.0 and ApricityUI 1.3.3 in the `mods` directory on both client and server. Assistant Core 1.0, Evaluate 1.0-beta.3 and CommonMark 0.32.0 are bundled.

After binding, enter `/system` in Minecraft chat and choose **Offline** in the assistant. Try `/space` for System Space or `/jobs` for production. No AI or API key is required. Native quests come from data packs or providers. Use the [quest tutorial](./native-quests.md) to add an example.

FTB quest features require FTB Quests, FTB Library and FTB Teams. Simple Voice Chat is an optional recording backend; without it the system still works with text. Speech synthesis and speech recognition are both optional.

## First binding

An administrator runs the following in the vanilla chat bar:

```mcfunction
/system grant system:default
/system grant system:default Steve
```

The system ID is read from the current world's data pack registry and auto-completed. Each player can currently bind at most one system; revoke the old binding before binding another. A new binding presents the available prompts in the order "binding message → starter gift → currently available quests", and logging in again only restores the existing state.

Use `/settings` inside the assistant to open settings. You can assign a shortcut to open the assistant in Minecraft’s Controls. It is unbound by default.

## Text, voice and AI

The input box is single-line; Enter sends. Start with `/help` to see the features and completions enabled for the current system. On the left of the send box you can switch between offline, standard, extended and free modes; when the server requires a key but none is configured, only offline mode is allowed. Local commands and local matching do not need a model key.

On a dedicated server, the administrator configures the text model. Voice recognition and playback use your local credentials. Keep `config/system/system-api.json` private because it stores manually entered credentials in plain text.

Further reading: [Usage and configuration](./guides/usage.md), [AI modes and administrator permissions](./guides/ai-modes.md), [Voice settings](./guides/tts.md).

## Upgrading from 1.0-beta.7 or 1.0-beta.8

1. Stop the server. Back up the entire world, player files, configuration, data packs and external ledgers together. Keep the world's `system/quest-intents` directory.
2. Upgrade both sides in a copy. Preserve IDs for active jobs, quests and modules. Revoking the binding clears player records, so leave existing bindings in place.
3. Check daily rewards, claimed and pending items, queues and [Overpowered Mode access](./overpowered.md). Request fresh quotes. If the connection reports a protocol mismatch, compare both System versions and remove outdated JARs.
4. Inventories, quest progress and third-party ledgers save independently. Check `/system receipt` and `/system activity` before retrying uncertain deliveries. If necessary, restore the entire backup from one point in time.
