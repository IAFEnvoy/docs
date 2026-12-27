---
title: "NPCOverhaul"
sidebar_position: 1
---

NPCOverhaul lets you define Minecraft characters with data packs. Characters can run shops, follow schedules, take companion orders or guide players through individual lessons. These guides cover **NPCOverhaul 1.2.0 on Minecraft 26.1.2 with NeoForge**.

## Where to start

| Goal | Guide |
| --- | --- |
| Set up the game and server | [Installation](./installation.md) |
| Talk, trade and start lessons | [Player guide](./player-guide.md) |
| Create a guide | [Tutorials and downloads](./tutorial/index.md) |
| Look up paths and fields | [Data packs](./datapack/index.md) · [22 JSON formats](./datapack/json/index.md) |
| Configure tasks and triggers | [Actions and conditions](./datapack/types.md) · [NPC Studio web editor](./studio.md) |
| Extend the server | [KubeJS](./kubejs.md) · [Java API](./java/index.md) |
| Diagnose loading and saves | [Commands](./commands.md) · [FAQ](./faq.md) |

## Offline questions

For Minecraft 26.1.2, NeoForge and Java 25, install NPCOverhaul, Jupiter, Saturn and ApricityUI. AssistantCore is bundled. No API key is required.

Add these four files to a pack for format 101.1, enable it and reopen the world. Run `/npc summon example:smith` and interact with it. With US English selected, ask “Do you know Mira”. The example also supports Simplified Chinese.

```json title="data/example/npco/actor/smith.json"
{
  "name": "smith",
  "storage": "ledger",
  "interactions": [
    {
      "type": "dialogue",
      "target": "example:ask"
    }
  ]
}
```

```json title="data/example/npco/dialogue/ask.json"
{
  "entry": "start",
  "input": {
    "mode": "knowledge"
  },
  "nodes": {
    "start": {
      "type": "say",
      "text": "想了解谁？ / Ask about Mira.",
      "options": [
        {
          "id": "bye",
          "label": "再见 / Bye"
        }
      ]
    }
  }
}
```

```json title="data/example/npco/knowledge_library/smith.json"
{
  "actors": [
    "example:smith"
  ],
  "entries": [
    "example:knows"
  ]
}
```

```json title="data/example/npco/knowledge_entry/knows.json"
{
  "subject": "example:mira",
  "intent": "example:knows",
  "aliases": {
    "zh_cn": [
      "米拉"
    ],
    "en_us": [
      "Mira"
    ]
  },
  "questions": {
    "zh_cn": [
      "你认识吗"
    ],
    "en_us": [
      "do you know"
    ]
  },
  "answers": {
    "zh_cn": "认识，她在村里。",
    "en_us": "Yes, she lives here."
  }
}
```

## Inheritance and permissions

Use the library's `parents` list to inherit other libraries. Multiple inheritance paths do not duplicate replies. Entries use `subject` for the object and `intent` for the knowledge dimension. Put object names in `aliases`, not in the generic `questions` phrases.

Both libraries and entries accept an NPC condition in `access`. An entry may also gate disclosure with `disclose`. Split public descriptions and private instructions into different entries. Apply sensitive restrictions on the entry itself, not just one referring library. Do not put server secrets in resource packs.

## Integration modes

`input.mode` defaults to `fixed`. Select `knowledge` to prohibit model fallback, `assisted` to allow optional authorized rephrasing, `chat` for the existing open model conversation or `suggest` to prioritize visible options. Gameplay actions require explicit interaction.

Use `NpcRuntime.getOrCreate(server).knowledge` for `ask`, `mount` and `local`. Persist grants and observations with `Memories.get(server)`. Use the server thread only. Register dynamic query MapCodecs in `npco:fact_provider`. Queries must not mutate gameplay state.

## Disclosure and relay

Set `"provider":{"type":"npco:recollection"}` on a mounted knowledge entry and include `{memory}` in its localized answer. Match the observation's subject and topic to the entry's subject and intent. On the server thread use the following calls.

```java
var memories = Memories.get(server);
memories.record(npcId, note, new Audience(false, List.of(playerId), false));
var visible = memories.disclosed(npcId, note.subject(), note.topic(), now, playerId);
```

`Audience(everyone, players, relay)` accepts a list of player UUIDs. This example allows one reader and prohibits relay. Use `new Audience(false, List.of(), true)` for NPC relay only. Recipients inherit the policy through `Memories.relay`. The two-argument record overload uses shareable for both permissions. Increase the version and supply the complete policy on updates. Existing recipients retain independent copies and need separate corrections. Keep raw current and find queries on the trusted server side.

Use overworld game ticks. New versions replace the same observation ID. Give conflicting reports distinct IDs and point corrects at the superseded report. Refusals and dynamic facts stay local. Call knowledge.sourceChanged on branch changes to clear references.

## Migration and external tasks

Submit a versioned patch through `runtime.people.migrateAsync(patch, landing)`. Never block the server thread waiting for it. Unloaded destinations, blocked landings and budget limits allow five retries at least 20 ticks apart. Read the snapshot again before reconsidering a STALE result. Shutdown cancels pending requests.

A `Tasks.claim` lease lasts 600 game ticks. Reporting, releasing, clock reversal or body return invalidates it. Checkpoint with SUSPENDED through `Tasks.report` and claim again after restart. Register NPC flight through `runtime.air.register` and handle surrender, capture and rescue with `runtime.combat.settle`.

## Knowledge disclosure and display receipts in 1.1.1

An optional `referent` on a knowledge entry identifies the subject introduced by its answer. For example, add `"referent": "example:yang"` to the teacher entry so “Where is he?” can resolve to Yang. Include a location entry in a visible library. No online model is required.

Obtain the runtime with `NpcRuntime.getOrCreate(server)` on the server thread. Use `rt.disclosure.policy` to check the definition, node and field for dialogue text, options, variables and knowledge parameters. Map sensitive fixed lines explicitly with `rt.knowledge.mayAnswer(ctx, entry, fields)`. Plain prose cannot identify secrets automatically. Call `rt.knowledge.sourceChanged(source)` after revocation to close sessions and clear pending confirmations and referents.

Subscribe with `rt.disclosure.listen`. SENT marks dispatch. DISPLAYED follows a client report that the complete body rendered and a server recheck. Persist only DISPLAYED items with `item.retain()`. Deduplicate by save branch, player, NPC instance and `item.key()`. Enable retention and onward sharing explicitly with `metadata`. Both default to false. Never authorize transactions from receipts.

Return stable business IDs and versions through `FactProvider.factId` and `revision`. Interpret `Query.when()` against the owning clock. Use `Evidence` for provenance and `Identities.assess` to evaluate clues, familiarity and disguise. Recognition never changes account permissions.

## Transactions and offline tasks in 1.2.0

Upgrade the client and server together. Use `com.iafenvoy.npc:NPCOverhaul:1.2.0` and obtain `Operations.get(rt)` on the server thread. Prepare a stable order ID and call `execute` once per step. The provider must deduplicate by step key and return a receipt containing the same key and durable proof. Review frozen results with `review` and `resolve`. World saves and external databases commit independently. After restoring a backup call `fork()` before admitting new requests and reject old branch tokens externally.

Use `TaskRequest.Offline.SCHEDULE` with `Tasks.clock`, `Step.phase` and `Step.migrate` for timed stages and snapshot-based movement. Remote chunks stay unloaded. External workers use `Tasks.claim/report` with a 600 game tick lease. Use `rt.combat.delegate` for nonlethal external verdicts. Choose one authority for death based on whether the entity is live.

Operators can inspect a character or order with `/npc audit <key>`. Run `/npc audit_export <key>` to write private JSON under npco-exports on the server. Protect receipts and reconcile suspended tasks before resuming a restored branch.
