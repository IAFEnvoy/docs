---
title: "Module type"
sidebar_position: 0
---

The `server` object that is written into a module definition, with `type` selecting the implementation. A system's `modules` reference module configuration IDs and cannot hold implementation type objects directly. For the common structure see [Module definition](../../data/module.md).

| Type | Purpose |
| --- | --- |
| [`system:core`](./core.md) | Provides the execution ledger, permissions and core state management. |
| [`system:binding`](./binding.md) | Provides system binding and the basic management entry point. |
| [`system:usage`](./usage.md) | Provides entry points for viewing AI and network request usage. |
| [`system:player`](./player.md) | Provides player profile queries and a host information card. |
| [`system:items`](./items.md) | Queries items and recipe sources and builds item and source cards. |
| [`system:signin`](./signin.md) | Provides sign-in, reward selection and reward crediting with optional shared valuation settings. |
| [`system:commission`](./commission.md) | Accept item commissions, confirm deliveries and claim rewards. |
| [`system:inbox`](./inbox.md) | Shows pending entitlements and performs item delivery. |
| [`system:shop`](./shop.md) | Browses offers, previews the cost and purchases after confirmation. |
| [`system:value_shop`](./value_shop.md) | Generates unlimited-stock shop offers in searches, up to the player's progression ceiling. |
| [`system:lottery`](./lottery.md) | Browses lottery pools, previews the probabilities and draws after confirmation. |
| [`system:advancement`](./advancement.md) | Unlocks features and credits rewards according to data pack or server advancement rules. |
| [`system:ftb_quests`](./ftb_quests.md) | Provides quest search, details, submission, claiming, gift packs and guide book lookup. |
| [`system:web_search`](./web_search.md) | Provides DeepSeek Search and Fetch capabilities after explicit authorization. |
| [`system:economy`](./economy.md) | Provides multi-currency wallets, balance queries and administrator economy commands. |
| [`system:workshop`](./workshop.md) | Repairs, upgrades and salvages main-hand equipment. |
| [`system:online_jobs`](./online_jobs.md) | Times online jobs and manually credits completed outputs to the inbox. |
