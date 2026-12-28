---
title: Native quests and dynamic commissions
---

## Quest cards

For Minecraft 26.1.2, NeoForge and System 1.0-beta.8. Bind a system with `system:quest` enabled, then run `/system quests` to open the assistant's collection card. Native quests work without AI or FTB Quests. A pack must supply definitions. If the list is empty, check module access, visibility conditions and data pack loading logs.

1. Enter keywords or filters in the quest search box, for example `source:system:quest state:active sort:progress`. Each page holds up to 12 entries. A blank search hides history by default.
2. Narrow the results with `chapter:example:start` or `group:town`. Use `state:history` for past quests, `state:tracked` for pins and `state:expiring sort:deadline` for timed quests. Where a source provides distance, `state:nearby sort:distance` finds targets within 256 blocks.
3. Select a row or enter `/view 1` in the assistant to open details. Check the number again after paging. Use the card to accept, deliver or claim. In-person deliveries require interaction with the publisher.
4. Pin several quests to follow progress on the HUD. Unpin a card to close it. Use `/saturn hud open` for position and visibility. Chat history can retain older text. Refresh the query if a button expires.

## Create a data pack

Use data pack format `101.1`. Create `data/example/system/quest_chapter/start.json` with `{"title":"Start","order":0}`. Save the following as `data/example/system/quest/iron.json`. Its ID is `example:iron`. Restart the server after changing registry entries.

```json
{
  "title": {"translate":"item.minecraft.iron_ingot"},
  "description": "Collect three ingots and confirm delivery.",
  "chapter": "example:start",
  "rules": {"track":true},
  "objectives": [{
    "id":"iron", "title":"Iron", "count":3,
    "target":{"type":"system:submit","item":{"items":"minecraft:iron_ingot"},"partial":true}
  }],
  "reward":{"id":"minecraft:emerald","count":1}
}
```

Only `title` and `objectives` are required. An empty list completes upon acceptance. Use `requires` for prerequisite IDs and symmetric `excludes` for branches. Use `display_condition` to protect secrets and `condition` to restrict actions. Locked quests remain public unless `rules.hidden_until_unlocked` is true. A locked `rules.policy.clue` replaces the content but exposes the ID. Never put secrets in an ID.

Each goal needs a unique `id`, a `title` and a `target`. Count defaults to one. `latch:true` locks a satisfied goal. Set `combination` to `system:all` (default), `system:any`, `system:at_least` with `threshold`, or `system:sequence` for ordered stages. Up to 64 goals.

- `system:hold`, `submit`, `acquire`, `craft`, `use` take a vanilla `item` predicate including tags and components. Hold reads current inventory. Acquire counts pickups and crafts, optionally `include_existing`. Use counts completed use events. Submit consumes by default. Set `consume:false` for a single non-consuming check. Partial submissions require consumption.
- Use the `system:` prefix and a `key` ID for `kill`, `break`, `place`, `interact`, `dimension`, `structure`, `advancement`, `resource`, `ability`, `quest`, `event` and `external`. Event counts are incremental. External reads the registered live value.
- `system:region` takes `dimension`, `center` as three integers and `radius`. `system:condition` takes a Saturn `condition`. `system:manual` requires confirmation. `system:wait` reads elapsed clock units.

In `rules`, enable `auto`, `track`, `repeat`, `auto_claim` or `shared` as needed. Abandon and retry default to true. Avoid automatic repeats. Shared counters accept accumulating goals. Set `policy.team` to a registered team resolver for team counters, or `policy.first` on an individual WORLD quest for a single winner. A `policy.pool` ID selects one static entry per player using the world seed, player identity and `policy.weight` (default 1). Keep pool membership stable. Disable completion chat with `policy.notify:false`.

### Field permissions

Set Saturn entity conditions per field under `rules.access`. For example, `reward` controls visibility while `claim` gates the operation independently. Register a server policy through `api.access.register((player, instance, field) -> permissions.allows(player, instance, field))` using your own permissions service. Every check must allow the field. Exceptions deny access. Keep private values out of public titles and placeholders.

## Server integrations

Use `com.iafenvoy.system.quest.QuestPlatform` on the server thread after module initialization. Register services once per server. For the following example copy the iron definition to `data/example/system/quest/order.json` and add `"template":true` inside `rules`. The template stays out of the collection. Publish once per unique instance.

An operator or data pack function can run `/system offers publish example:order_17 example:order example:board 3 24000` for a remote contract with three places and a lifetime of 24,000 game ticks. Zero disables expiry. Use `/system offers withdraw example:order_17` to withdraw. Never reuse instance IDs.

```java
var api = QuestPlatform.get(server);
api.clock(Identifier.parse("example:days"), p -> calendar.currentDay());
api.progress(Identifier.parse("example:level"), p -> ranks.level(p));
api.team(Identifier.parse("example:party"), p -> parties.stableId(p));
api.listen(change -> audit.record(change));
var id = Identifier.parse("example:order_17");
var offer = api.publishFor(id, Identifier.parse("example:order"), "vendor_12",
        1, 24000L, true);
var view = api.view(player, id);
if (view.accept()) api.act(player, id, view.revision(), "accept");
api.pin(player, id, true);
```

Here `calendar`, `ranks`, `parties` and `audit` are host services. At the interaction, call `api.deliver(player, id, api.view(player, id).revision(), guard)`. The server guard must verify publisher identity, dimension, proximity and permission. Use `api.offer(id)` to get the current version for `revise`, `withdraw` or `resolveByNpc`. The last operation closes demand without a fake player or player payout. Use `OfferTerms` to set public text, server-only positions and parameters, stage and an optional stack override. Pickup uses a five-block radius. Reward changes stop once someone accepts. Use `api.pin(player, id, false)` to unpin. The existing tracking provider refreshes the same source/ID. Use `api.invalidate(player)` to discard an assistant selection.

Use a stable business ID for the publisher. Suspend an invalid publisher with `invalidatePublisher`, transfer the offer with `takeover` and adjust capacity or reserved UUIDs with `resize`. Supply the latest instance version and reread on failure. Use `findOffers` for server-side candidates, then `recommend` to score up to 64 offers per page. Keep raw candidates server-side. Supply a pool random source with `api.random`.

`OfferTerms.parameters` maps strings to strings. For example, `{"count.iron":"6","xp":"20","town":"North"}` overrides the iron objective count and XP. Use `${town}` in public text. Keep secrets out of placeholders. Create a single-use callback with `api.interaction(player, id, guard)` and recheck identity and distance in the guard.

### External ownership and rewards

For external ownership implement `QuestProvider.source/query/find/detail` and the required `Tracking`, `Lifecycle`, `Submission`, `Guides` or `Rewards` interfaces. Return `QuestWorkflows.install(context, provider)` from your workflow module. Use `source().key(localId)`, filter before returning DTOs, recheck versions on the server, and keep tracking read-only. For mixed tasks use `api.event(player, key, amount)` or a registered progress reader.

### Delivery and settlement

`system:all` allocates inventory quantities to eligible item goals in definition order. Each unit is reserved once. Put narrow predicates before broad ones. Other combinations select one goal at a time. Quotes bind the player session, quest, revision and slot contents for 60 seconds. Use `partial:true` for installments. Confirmation rechecks components and counts and restores consumed stacks if writing progress throws.

Use `reward` for one stack and `xp` for experience points. A full inventory leaves the stack pending. WORLD quests can supply `costs` and `actions` arrays under `rules.policy.settlement`, up to 36 entries each using Saturn's `Cost.CODEC` and `EntityAction.CODEC`. Fees require a confirmed claim quote and exclude `auto_claim`. A trusted pack defines the actions. Fees precede items, XP and actions. Generic actions lack a common result query.

For external payouts set only `rules.policy.payout` and register `api.payout(key, (p, quest, receipt) -> backend.grantOnce(p, quest, receipt))`. Omit other rewards and fees. Deduplicate durably and return true for an already committed receipt. The ID includes the world domain, player, instance, start, run revision and timeline. Retrying after a provider exception uses the same receipt.

Trusted server code can query `Settlement.recovery(api, player, id)`. Retrying `applied` only records completion. Automatic replay is blocked for `recovery_pending`. Call `Settlement.resolve(api, player, id, receipt, true)` after verifying all effects. Pass false only after verifying no effects or fully compensating them. Player files, world data and external stores flush independently. A crash can lose unsaved records. Irreversible operations require durable external reconciliation.

### Register an objective

```java
record Above(int y) implements Objective {
    static final MapCodec<Above> TYPE = Codec.INT.fieldOf("y").xmap(Above::new, Above::y);
    public MapCodec<Above> codec() { return TYPE; }
    public long read(Context ctx, long saved) {
        return ctx.player().getY() >= y ? 1 : 0;
    }
}
// In the mod constructor
var targets = DeferredRegister.create(SystemResourceKeys.OBJECTIVE, "example");
targets.register("above", () -> Above.TYPE);
targets.register(modBus);
```

Use `{"type":"example:above","y":80}` as the target. Register a `Combination` the same way with `SystemResourceKeys.COMBINATION`. The registry IDs are `system:quest_objective` and `system:quest_combination`.

## Time and restoration

`rules.clock` defaults to `system:game_time` in ticks. Other choices are `system:play_time` in player ticks and `system:real_time` in milliseconds. Quest `duration` starts on acceptance. Zero disables expiry. `publishFor` measures duration from publication on the template clock. `publish` takes an absolute deadline. Offers require a world clock that accepts a null player.

Implement `QuestPlatform.Clock.now`. Return false from `initialized` until ready. `watermark` reports settled time. Processing waits while it trails the current time. Use `timeline` to distinguish timelines, `version` to expire stale actions, and `unit` and `format` for time units and display. Call `api.clockChanged(clockId)` on the server thread after jumps. Capture `api.guard(action)` before starting asynchronous work. Invoke it once back on the server thread and recheck player identity and authorization.

| Domain | Restoration |
| --- | --- |
| WORLD | Default. Restore `data/system/quests.dat` with the stopped world, including offers, shared progress and world receipts. |
| PLAYER_PERSISTENT | Set `rules.persistent:true`. The host separately retains this world's `system/players` files. Prefer knowledge only and a separate WORLD quest for local rewards. |
| SESSION | Set `rules.session:true`. Memory lasts until logout. |
| EXTERNAL | The provider owns player and world isolation, restoration and deduplication of retained rewards. |

Restore a consistent world snapshot while offline. Call `api.resetTimeline()` for an in-memory timeline change to invalidate callbacks. This notification does not reload files. Refresh quests and pins after reconnecting and discard old quotes.

## Migration from FTB Quests

| FTB Quests | System |
| --- | --- |
| Chapters and dependencies | `quest_chapter`, `requires`, prerequisite checks |
| Item tasks | `hold`, `acquire`, `submit` |
| Team progress | `shared` with a team resolver |
| Rewards | Stack, XP or custom payout |
| Existing saves and custom layouts | Manual migration |

Keep the optional bridge enabled while migrating. No automatic conversion or synchronization of completion history is provided.

## beta.8 integration and migration

Use Minecraft 26.1.2, Java 25, NeoForge 26.1.2.130, Saturn 1.7.0 and ApricityUI 1.3.3. Upgrade both ends for the new payload. Use `com.iafenvoy.system:System:1.0-beta.8` in Maven Local. Existing constructors and data defaults remain available. Update record patterns for QuestPolicy, QuestRun and QuestLifecycleOutput. Dynamic quest history is filtered on load. Back up the world, player storage, external ledger and intent directory together.

### Read-only information

Call `Bulletin.install(server)` once per server on the server thread after quest module initialization. Bind a system with `system:quest`, then search for `source:intel`.

```java
import com.iafenvoy.system.quest.QuestIntel;
import com.iafenvoy.system.quest.QuestPlatform;
import net.minecraft.resources.Identifier;
import net.minecraft.server.MinecraftServer;
import java.util.List;
import java.util.Optional;

public final class Bulletin {
    public static void install(MinecraftServer server) {
        var api = QuestPlatform.get(server);
        api.intel.register("example", player -> player.isSpectator() ? List.of() :
                List.of(new QuestIntel.Entry(Identifier.parse("example:report"), 1,
                        "North gate", "The road is open.", "News", "Gatehouse",
                        "Observation", "High", Identifier.parse("system:game_time"),
                        0, 0, Optional.empty())));
    }
}
```

Providers return only authorized fields on each read. Use stable IDs in your namespace and increment the version on correction. Times use the selected clock, with an inclusive start and exclusive expiry. Zero expiry means no deadline. The final optional ID links to a visible native quest. Pin with `api.intel.pin(player, id, true)`. Remove revoked entries and call `api.invalidate(player)` on permission changes, expiry and correction. This expires selections and quotes, clears temporary notifications and pending requests, and re-queries the current list or detail. Pins also refresh periodically.

The source owns permanent knowledge, session limits, corrections and branch policy. Keep controlled text out of chat, prompts and logs. Already displayed chat, screenshots, modified clients and external caches cannot be erased remotely. Protect administrator exports because they include hidden definitions.

### Timing, contributions and recovery

Optional `rules.policy.timing` fields are `delay`, `window`, `cooldown` and `minimum`. Delay and repeat cooldown start at completion. The claim window starts after the delay. Zero means no deadline. Disable auto-claim for delayed claims. Minimum counts individual progress added to shared objectives. Old contributions are not inferred. External payout providers can call `api.share(player, id, pool)` for a rounded-down share at that player's completion. The publisher keeps the remainder. Freeze a common denominator in your own ledger for fixed pools.

`api.schedule(key, clock, start, interval, callback)` runs once for interval zero and coalesces missed cycles into the latest slot. Each clock runs at most 16 jobs per tick. Check deterministic offer IDs before publishing. Register again after restart or restore. WORLD loads with world data, PLAYER_PERSISTENT follows player storage, SESSION ends on disconnect and EXTERNAL belongs to its provider. Call `beginRestore()` before recovery and `endRestore()` after reconciliation. Neither reloads a world. Use `resetTimeline()`, `clockChanged(id)` and server-thread callbacks captured with `guard`.

Non-session material debits and claims write intent files under `system/quest-intents`. Intent is not proof of payment. Inspect `Settlement.recovery(api, player, id)` and reconcile inventory, progress and the external ledger. Confirm verified local rewards with `Settlement.resolve(api, player, id, receipt, true)`. Pass false only after compensation. Unknown deliveries require compensation first. External payouts must persist the receipt and effect in one business transaction and acknowledge retries with the same receipt. Never discard markers independently. There is no atomic commit across storage systems.

Set `questHudLimit` to 1–6 and `questHudRows` to 0–4. Native quests and intel share six pins, replacing the oldest on overflow. Use `AssistantCardDisplay.arrange(key, priority, collapsed)` and `suspend(owner, true/false)` on the client.

## Overpowered personal quests

Save as `data/example/system/quest/boost_iron.json`. Ordinary players accept, deliver four ingots and claim 5 XP. Authorized players automatically accept and track the same quest, deliver two ingots manually and automatically receive 15 XP.

```json
{
  "title":"Supply iron",
  "objectives":[{"id":"iron","title":"Iron","count":4,
    "target":{"type":"system:submit","item":{"items":"minecraft:iron_ingot"}}}],
  "xp":5,
  "rules":{"policy":{"overpowered":{
    "auto":true,"track":true,"auto_claim":true,"multiplier":0.5,"xp":15
  }}}
}
```

Only individual static WORLD quests qualify. Shared, first-winner, dynamic, external payout, persistent and session quests reject variants. Acceptance saves the variant choice, defaulting to ordinary for older records. Pausing or revoking hides accepted enhanced runs and blocks progress, delivery and claims. Progress and prior contributions remain recorded. Restoring authorization resumes the selected variant. Clocks and claim deadlines keep running. New runs recheck authorization. Both variants share identity, prerequisites, exclusions, access checks and history. The pack supplies the current parameters. Preserve existing definitions and objective IDs during active runs. Removing a variant blocks those runs until restored.

- `optional` adds item goals marked ◇. Use unique IDs and up to 64 goals total. Only `hold`, `acquire`, `craft` and `use` qualify, without partial delivery or including existing acquisitions. These goals track progress without scaling, consumption, additional rewards or changes to completion percentage or required order.
- `multiplier` scales item objective counts only, rounding up. Use `"replacements":{"iron":{"id":"iron","title":"Copper","count":6,"target":{"type":"system:submit","item":{"items":"minecraft:copper_ingot"}}}}` to replace an item goal by matching ID and type before scaling. Kill, exploration, external objectives and conditions stay intact.
- `reward`, `xp` and `settlement` override the item, XP and entire Saturn settlement respectively. Fees need manual confirmation. Auto-claim attempts once at completion. Claim manually after a delay or inventory shortage.
- `auto_submit:true` checks only non-consuming submissions (`consume:false`). Material debits and manual confirmations stay interactive. Use `only:true` with `requires` on separate quest IDs for optional side routes.
