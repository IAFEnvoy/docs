---
title: Chat Configuration
description: Configure client-side names, data pack routing, and model fallback.
sidebar_position: 2
---

## How names and quantities are recognized

The client uses its selected language, translations, and material word lists from resource packs to annotate `!` instructions. It sends the original text and the matched IDs and quantities. The server checks that referenced entries and tags exist, then validates quantities, task arguments, and permissions.

Name matching covers translated items, blocks, entity types, effects, attributes, villager professions, enchantments, paintings, armor trims, instruments, jukebox songs, potions, banner patterns, biomes, dimensions, dimension types, and structures. It also uses NeoForge translations for nonempty tags in the supported registries. Use an explicit ID to distinguish entries with the same name. For tasks that accept item tags, an instruction such as `!Blade fetch 4 #c:foods/raw_meat` can take a mix of matching items.

Put additional material aliases and units in `assets/<namespace>/psychic/material_language/<name>.json` in a client resource pack. The built-in English words include a stack of 64 and half a stack of 32. With this example installed, `!Blade fetch 2 bundles raw metal` requests 16 raw iron.

```json title="assets/example/psychic/material_language/en_us.json"
{
  "language": "en_us",
  "items": {
    "minecraft:raw_iron": ["raw metal"]
  },
  "blocks": {
    "minecraft:barrel": ["supply barrel"]
  },
  "units": {
    "bundle": 8,
    "bundles": 8
  },
  "quantities": {
    "half a bundle": 4
  }
}
```

| Field | Purpose |
| --- | --- |
| `language` | Minecraft locale such as `en_us`. Omit it to apply the entry to every locale. |
| `items`, `blocks` | Maps from item or block IDs to arrays of aliases. |
| `units`, `quantities` | Unit multipliers or fixed quantities from 1 to 64. |
| `digits`, `ten` | Custom single-character digits and a tens marker. |

All fields are optional. Apply resource-pack changes by reloading client resources with `F3+T`. Mods can add client processors through the Assistant Core registry. [Annotation Processor guide](../../library/assistant-core/annotation-processor.md)

## Tune local intent matching

The local router first looks for a structured directive. It identifies an operation and fields such as item, count, source, destination, and condition. The companion's available tasks declare how to match those fields and assemble arguments in `routing`. For example, `!this smelt all minecraft:raw_iron` selects the bulk-smelting task. If no directive applies, the router can also match explicit `commands` and score `examples` for tasks without arguments.

- Define synonyms and concept weights in `data/<namespace>/assistant_core/routing_lexicon/`. Use `scope: "psychic:spirit_call"` and language key `en` or `zh`. A module's `trigger_words` maps task IDs to lexicon concept IDs. [Routing lexicon examples](../../library/assistant-core/text-routing.md#routing-lexicon)
- Add phrases that populate directive fields in `data/<namespace>/assistant_core/routing_grammar/`. Use the same scope and language keys. Grammar phrases can reuse slots such as `<item>` and `<container>` across tasks.
- Resolve a custom slot in a server script with `PsychicEvents.routingSlot`. [Routing slot example](./kubejs.md#routing-slots)

Run `/reload` to apply changes to the lexicon and grammar. Reopen the world or restart the server after changing task and module registry entries.

## Configure model fallback

If local routing leaves an instruction unresolved, Psychic can ask a model to choose from that companion's active and instant tasks. Explicit `!team` orders and orders with no available default companion can also fall back to the carried team's active tasks. The server assigns the companion using the task and current game state.

Set `PSYCHIC_MODEL_API_KEY` in the environment of the process hosting the world. For a DeepSeek endpoint, `DEEPSEEK_API_KEY` also works. Set it on the dedicated server for multiplayer or in the local game process for single-player.

Open Psychic's server settings from the Mods menu or edit the `ai` section of `config/psychic/psychic-server.json`. Restart the process hosting the world to apply changes.

| Setting | Default | Purpose |
| --- | --- | --- |
| `enabled` | `true` | Enables model routing and free chat. |
| `endpoint` | `https://api.deepseek.com/chat/completions` | OpenAI-compatible Chat Completions endpoint. |
| `model` | `deepseek-chat` | Model name sent to the endpoint. |
| `api_key_required` | `true` | Requires a key. Set to `false` for a compatible local endpoint that accepts requests without one. |
| `output_token_parameter` | `max_tokens` | Request field for the output token limit. |

The model can receive the instruction and annotated references. It can use `lookup_registry`, `lookup_tag`, and `lookup_recipe` to query loaded game data. Each instruction allows up to two read-only queries across matching companions, with at most six results per query and a total routing timeout of 12 seconds. The server validates the chosen task, arguments, and target permissions.

If the model returns candidates, reply in ordinary chat with `1`, `2`, or `3` within 30 seconds. The server rechecks the chosen task before executing it. Sending a new `!` instruction clears the old choices.

## Chat with a companion

Send `!Blade chat How are you?` to one companion. Free chat uses the configured model to generate a short reply and costs 20 mana with the default growth profile. Local task commands remain available without a model.
