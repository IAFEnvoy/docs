---
title: "Installation and Basic Conventions"
sidebar_position: 1
---

Choose the NeoForge and Saturn 1.6.1 builds for your [Minecraft version](./index.md). Do not mix the two JARs. Gameplay mods that depend on Saturn usually need to be installed on both the client and the server. Saturn bundles the exp4j formula library in its JAR, so you do not need to install it separately; KubeJS is optional.

ApricityUI is optional on the client. Use 1.2.9 or later for Minecraft 26.1.2, or 1.2.9.1 or later for 1.21.1. Installing it switches Saturn's wheel, wheel configuration, and information screens to ApricityUI. The information screen uses the Ore UI theme.

With Jupiter installed, open **Mods → Saturn → Config** to edit wheel preferences, resource bar settings, and local command aliases. The screen saves to `config/saturn-client.toml` and `config/saturn-common.toml`. Local command alias changes take effect when you reopen the world. To change aliases on a dedicated server, edit that server's `config/saturn-common.toml` and restart it. [Jupiter documentation](../jupiter/index.md)

Jupiter 2.4.2 requires matching network channels on both ends of a NeoForge multiplayer connection. If you use that version on your client, install it on the dedicated server too.

## Definition files and type objects

Saturn has two kinds of registries:

| Kind | How to extend | Example |
| --- | --- | --- |
| Data pack registry | Place a JSON file; the file path determines the entry ID | `data/example/saturn/resource/mana.json` defines `example:mana` |
| Java type registry | A mod registers a MapCodec; JSON selects it with `type` | `{"type":"saturn:heal","amount":4}` is an action value |

You cannot add a new action implementation by creating `data/example/saturn/entity_action_type/heal.json`. Actions, conditions, costs, getters and similar objects are embedded in their host fields; see [Data definitions](./data/index.md) for the directories that do define standalone entries.

`example:mana` uses the namespace `example` and the path `mana`; a nested path can be written as `example:magic/mana`. Resource IDs use lowercase letters, digits and the path characters that vanilla allows.

## Data packs and resource packs

Put data definitions in the world data pack, and put icons, GUI textures and translations in the client resource pack. An example language file path is `assets/example/lang/zh_cn.json`. [Name pool](./data/naming.md) translations are an exception: put them in the server data pack under `data/<namespace>/name_lang/`. Vanilla dynamic registry entries are built when the world loads, so after changing resources, abilities, rules, information rows or groups you need to reopen the world or restart the server; do not treat `/reload` as a hot reload for arbitrary dynamic registries.

The JSON on type pages shows example field values. If you reference IDs such as `example:mana` or `example:heal`, you must create the corresponding definitions first. The JSON format of entity conditions differs from that of vanilla advancement predicates, so fill in the fields according to the field tables.
