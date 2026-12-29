---
title: "System"
---

System provides a configurable "system" assistant for Minecraft. Players can query quests and sign-ins and view the shop and lottery by text or voice; notifications and pinned cards are shown on the HUD. AI is used for assisted routing, knowledge Q&A and optional free chat, and local features work in offline mode.

[Native quests, dynamic commissions and data packs](./native-quests.md)

[Overpowered Mode](./overpowered.md) · [Production loops](./production-loops.md)

## Applicable versions

| Item | Version covered by this document |
| --- | --- |
| System | 1.0 release |
| Minecraft / Java | 26.1.2 / 25 |
| NeoForge | 26.1.2.130 or later |
| Required dependencies | Saturn 1.7.0 and ApricityUI 1.3.3 |
| Bundled | Assistant Core 1.0, Evaluate 1.0-beta.3 and CommonMark 0.32.0 |
| Optional dependencies | FTB Quests; speech recording can use Simple Voice Chat |

This release targets Minecraft 26.1.2. Check the corresponding branch for dependencies, features and data formats on other versions.

:::info Extension of Saturn
System is built on [Saturn](../../library/saturn/index.md): types such as abilities, costs, triggers, state storage and player information are provided by Saturn.
:::

## Where to start

- Players: [Installation and getting started](./install.md), [Usage and configuration](./guides/usage.md), [Voice input](./guides/asr.md), [Voice narration](./guides/tts.md).
- Server administrators: [AI permissions and modes](./guides/ai-modes.md), [Config files](./config/index.md), [Usage and cost](./guides/usage-statistics.md), [System coins and wallets](./guides/economy.md), [External APIs](./guides/external-apis.md).
- Modpack authors: [Data definitions](./data/index.md), [Module types](./types/module/index.md), [Card templates](./cards/template.md), [Card nodes](./types/node/index.md).
- Mod authors: [Development setup](./development/overview.md), [Agent and module extension](./development/agent.md), [Registries](./development/registries.md), [Card build events](./cards/overview.md).

Data packs define the system name, available modules, rewards, offers, lottery pools and prompts; resource packs define card layouts, translations and images. Player and business state is handled by the server, and the client only displays snapshots and sends explicit button actions.

[Source code](https://github.com/IAFEnvoy/System-Mod) · [Saturn documentation](../../library/saturn/index.md)
