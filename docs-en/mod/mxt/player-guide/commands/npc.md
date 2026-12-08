---
title: /mxt npc
---

Operators use these commands to spawn and manage cultivators. The server's data packs supply the profiles, schedules, and techniques.

| Command | Purpose |
| --- | --- |
| `/mxt npc spawn [profile]` | Spawns a cultivator at the command position. Omit the profile to select an eligible profile by weight. An automatically selected profile usually gives one cultivation path. With at least two candidates, there is a 5% chance of drawing two. Specifying a profile uses all of its listed paths. |
| `/mxt npc inspect <target>` | Shows the profile, role groups, model, outfit, and appearance seed. |
| `/mxt npc bind <target> <profile>` | Binds a profile to an eligible mob. The first binding initializes cultivation data. Later bindings preserve cultivation data the target has acquired. |
| `/mxt npc unbind <target>` | Unbinds the current profile. |
| `/mxt npc point <target> <point ID> <position>` | Sets a schedule point, such as a home, meditation, or patrol point. |
| `/mxt npc cultivate <target> <method>` and `/mxt npc stand <target>` | Starts the given cultivation method or ends the ongoing meditation. |
| `/mxt npc reroll <target>` | Rerolls the appearance and keeps the selected cultivation paths. |
| `/mxt npc favor <target> <player> <value>` | Sets the cultivator's favor toward the named player, from -100 to 100. |

- [Cultivator NPCs](../cultivators.md)
- [Cultivator Profiles](../../datapack/json/npc_profile.md)
