---
title: Public API
description: "The runtime entry points another mod can call directly: reading datapack registries, definition display names, the item catalogue and creative tabs, aura and resources, cultivation and breakthrough, abilities, damage, formations, foe identification and currency."
---

# Public API

<span id="public-api" />

This page lists runtime entry points for other mods, including registry access, aura queries, ability execution and item-definition resolution. Definitions, conditions, actions and costs that can be expressed in datapacks do not require Java.

See [Free flight and NPCOverhaul](./free-flight.md) and [Entity-free cultivation](./cultivation-chain.md).

Three things up front:

  **These entry points stay in their own module packages** (`registry`, `util`, `runtime/*`, `data`); only the interfaces you are meant to **implement** live in `com.iafenvoy.mxt.api`, see [Interfaces](./interfaces/index.md).
  **The server is authoritative**: costs, cultivation, abilities, damage and formation settlement all happen on the server only; the client only renders and sends requests. Which entry points go dead on the client are collected in [The Server and Client Boundary](#boundary).
  To learn **why** a given line looks the way it does (rather than "which methods exist"), see the technical pages: [Aura Calculation](../technical/aura.md), [Damage System](../technical/damage.md), [Foe Identification](../technical/identification.md).

## Entry Points by Task {#pick}

| Task | Entry point | Package |
|     |     |     |
| Read a definition out of a datapack registry | [`MxtDatapackRegistries`](#mxtdatapackregistries) | `registry` |
| Turn a definition into a display name | [`DefinitionText`](#definitiontext) | `util` |
| Assemble one tooltip line of numbers | [`TooltipText`](#tooltiptext) | `util` |
| Evaluate a datapack number | [`NumberProvider`](#numberprovider) | Saturn `util.formula` |
| Ask "does this item count as this definition" | [`ItemMatcher`](#itemmatcher) | Saturn `util.matcher` |
| Ask which tier a stack reads, and let your own definitions answer | [`QualityService` / `QualityProvider`](#qualityservice) | `runtime.item` / `api` |
| Ask how much aura a position has | [`AuraService`](#auraservice) | `runtime.world` |
| Read or write one value on an entity | [`ResourceService`](#resourceservice) | Saturn `runtime.resource` |
| Add cultivation progress, break through, set a realm | [`CultivationService`](#cultivationservice) | `runtime.cultivation` |
| Read or write a body's lifespan, have it reborn | [`LifespanApi`](#lifespanservice) | Reincarnation `api` |
| Execute an ability, accept one key press | [`AbilityService`](#abilityservice) | Saturn `runtime.ability` |
| Deal a hit yourself | [`DamageCalculationService`](#damagecalculationservice) | `runtime.damage` |
| Add a kind of functional module to a formation | [`FormationActionType`](#formationactiontype) | `data.formation` |
| Ask "will a formation stop this" | [`FormationProtection`](#formationprotection) | `runtime.formation` |
| Ask "does it count as one of mine" | [`FriendService`](#friendservice) | `runtime.friend` |
| Compute an item's currency value | [`CurrencyValueService`](#currencyvalueservice) | `runtime.economy` |
| Add a runtime item-use gesture | [`ItemUseCycle` / `ItemUseCycles`](#itemusecycles) | Saturn `api` / `runtime.hold` |

## Extension hooks {#extensions}

Register these listeners on the NeoForge game bus. Supply your own `applyEffect` callback.

```java
@SubscribeEvent
public static void terminal(TerminalCultivationEvent event) {
    if (event.realm.is(ResourceKey.create(MxtResourceKeys.REALM_STAGE, Identifier.parse("example:peak"))))
        event.offer(1200);
}

@SubscribeEvent
public static void pulse(FormationEvent.TickEffects event) {
    if (!event.due(Identifier.parse("example:circle"), 40)) return;
    applyEffect(event.getLevel(), event.getController());
}
```

### Accelerated cultivation {#cultivation-advance}

Call on the logical server thread. Each member's clock starts at zero and advances once per normal online or offline cultivation tick. Acceleration adds cultivation ticks without changing world time. Both IDs are UUIDs.

```java
import com.iafenvoy.mxt.runtime.cultivation.CultivationAdvance;
import com.iafenvoy.mxt.runtime.cultivation.CultivationAdvance.Request;
```

```java
var state = CultivationAdvance.query(server, memberId).orElseThrow();
long from = state.cursor();
var request = new Request(operationId, memberId, from, Math.addExact(from, 200L));
var preview = CultivationAdvance.preview(server, request);
if (preview.advanced() > 0) {
    var result = CultivationAdvance.settle(server, request);
    long actualTicks = result.advanced();
}
```

- `query` returns empty when neither a connected player nor an offline session exists. The state includes online and active flags, method, tribulation, resource balances and routes with current realm, zero-based minor stage, next realm, breakthrough threshold, remaining capacity and barriers.
- Use a half-open interval on the member's clock. Preview reserves nothing and writes no receipt. Settlement recomputes against current state and requires `from == cursor`. Normal ticks can invalidate an earlier preview with `STALE_INTERVAL`. A future start returns `GAP`.
- **Save the full request before settlement**. After restart use `CultivationAdvance.receipt(server, request)` or replay it unchanged. Operation, member and both endpoints form the retry key. Retries return the original receipt even for a blocked zero-tick result. Never reconstruct a retry from the latest clock. Members sharing an operation settle independently.
- Check the saved state with `CultivationAdvance.lastApplied(server, memberId)`. For `receipt.advanced() > 0`, compare `operation()`, `member()` and `end()` with the two request UUIDs and `receipt.end()`, including partial progress. The offline session stores the stamp and copies it to the player before Resume. Normal ticks, previews and retries leave it unchanged. Older saves or unavailable players and sessions may return empty. Later advances replace the stamp. Investigate a missing or mismatched stamp before granting anything again.
- `advanced()` counts accepted ticks and `end()` identifies the first unprocessed tick. `progress()` is signed progress by aura ID. `resources()` is signed net change and `fees()` is the actual payment by resource ID. Fees are already deducted. Base external charges on the final receipt.
- `stop()` identifies the first interruption. An unaffordable tick is discarded in full. Breakthroughs and tribulations require separate handling. Each call simulates up to 4096 ticks. Continue at the receipt endpoint after `BATCH_LIMIT`. Environment and attributes are snapshots. Other timers do not advance.
- Only Saturn resource costs are paid automatically. Shared aura requires live allocation and returns `SHARED_POOL`. Item costs, nonempty actions and external choices return `CHOICE`. No held, floating or inventory items are consumed. Cancel `CultivationAdvanceEvent` based on `event.getCultivator().playerId()` and `event.getLogicalTick()` to block a tick. Listeners and custom predicates must be read-only and repeatable as previews also run them.

### Terminal cultivation

`TerminalCultivationEvent` applies only to a validated terminal stage. The first finite positive offer in event priority order wins. Without one, progress stops. Read `aura`, `realm`, `cultivation` and `context` consistently on both sides. Avoid recursive queries and attachment writes. The cap applies to remaining room, progress writes, minor stages and previews. No successor is created. Static entity-free snapshots do not run this hook.

### Formation lifecycle and materials

Cancel `FormationEvent.Activate` during preflight. `Activated` follows payment, insertion and timestamping, before opening actions. On the 10-tick `TickEffects` beat, `due(id, ticks)` matches the first beat after each elapsed interval measured from activation. Use intervals of at least 10 ticks. Unloaded beats are skipped. Restoring a saved instance does not emit `Activated`. Filter with `is(id)`, `activatedAt()`, `ageTicks()` and `Deactivate.getReason()`. The preflight preview has no activation timestamp.

Register once during setup. Run the returned `Runnable` to unsubscribe. Intervals range from 1 to 24000 ticks and default to the first full interval after activation. Pass `FormationIntervals.Origin.WORLD` before the callback for world time. Callbacks run on the server thread and skip unloaded ticks.

```java
Runnable unsubscribe = FormationEvents.register(Identifier.parse("example:circle"), 5,
        event -> applyEffect(event.getLevel(), event.getController()));
```

Call `FormationWorldService.activateWithMaterials(level, pos, id, definition, resources, formula, owner, inventory, materials)` on the server thread with an owned, writable `Container` and a `List<ItemStack>`. Items and components must match exactly. Counts span slots and duplicate requirements accumulate. Only Saturn exact resource fees are supported. Preflight failure and cancellation leave materials untouched. Late payment failure restores changed slots. Notifications and opening actions run after commit and their external effects cannot be rolled back.

### Custom brushes

Implement `TalismanBrush` on an unstackable item. The default storage component and pigment tag work out of the box. Override `accepts`, `perPortion` and `capacity` as needed. For custom storage implement both `pigment` and `setPigment` and support stack copies and synchronization. Wire clicks to `BrushPigmentService.dipFromSlot` or `dipFromCarried`, or inherit the interactions from `TalismanBrushItem`.

### Technique conflicts

Call `setCanceled(true)` on the server-side `TechniqueActivationEvent` before payment to veto a focus switch or cast. An empty `getAbility()` indicates a focus switch. Saturn ability use emits one event for all matching learned grant sources in `getTechniques()`. Cancellation vetoes the entire cast even when other sources grant it.

### Ongoing demand

`OngoingConsumption.query(entity)` quotes cultivation, free flight and channelled skills on demand on the server. Contribute additional rates with `CollectConsumptionEvent.add(rate)`. Each entry in `rates()` gives a source ID, target kind and ID, amount and interval in ticks. Sum resources at 20 TPS with `perSecond(Kind.RESOURCE, id)`. Use `Kind.AURA` for ambient aura. Check `complete()` for pricing failures. Quotes never settle and exclude takeoff, regeneration and supply adjustments. Use `OngoingConsumption.formation(instance, definition, account, formula, supplied)` separately for the owner share after supply and stock.


## Reading data definitions {#definitions}

### `MxtDatapackRegistries` {#mxtdatapackregistries}

`com.iafenvoy.mxt.registry.MxtDatapackRegistries` reads definitions registered by MiXianTu and its add-ons. Shared definitions such as abilities, numeric resources and triggers belong to `SaturnDatapackRegistries`, with keys in `SaturnResourceKeys`.

Every lookup takes the current world's `HolderLookup.Provider`. Use `level.registryAccess()` on the server. The client can read registries synced to it. See [Registries and Codecs](./registries.md) for signatures and a registration example.

Definitions load when the world opens. `/reload` reloads recipes, loot tables, advancements, functions and server scripts. Reopen the world or restart the dedicated server to reload data pack registry definitions. See [Data Pack Overview](../datapack/overview.md).

### `DefinitionText` {#definitiontext}

Package `com.iafenvoy.mxt.util`. Turns a definition into a display name; the key is `<registry namespace>.<category>.<definition namespace>.<path>`, where `category` is the registry id's path.

| Method | Purpose | Notes |
|     |     |     |
| `name(Holder<?> holder)` / `name(ResourceKey<?> key)` | Gets the display name | **The entry point recommended inside the mod**: the category is answered by the registry itself (the path of `key.registry()`), so callers pass no category string |
| `name(Identifier id, String category)` | For when all you have is a bare id | **Hard assumes the `mxt` namespace**; do not use this overload for a non `mxt` definition |
| `description(Holder<?> holder)` / `description(ResourceKey<?> key)` | Gets the description | The key is the name key plus `.description`; **this is the description's only exit** |
| `minorStage(Holder<?> holder, int index)` / `minorStage(ResourceKey<?> key, int index)` | Gets a minor stage's name | The key is this stage's name key plus `.minor_stage.<index>`, the index starting at `0` |
| `derived(Holder<?> holder, String suffix)` / `derived(ResourceKey<?> key, String suffix)` | The name key plus one suffix | `description` and `minorStage` both go through it, as does any other text belonging to a definition |
| `category(Identifier registry)` | Gets the category of a registry | It is its path |
| `key(ResourceKey<?>)` / `key(Identifier registry, Identifier id)` | Builds a text key from the entry / registry+definition | |
| `key(String category, String registryNamespace, Identifier id)` | The low level concatenation | **The only exit for building a definition key** |
| `resolved(Component text)` | Whether this text is "real text" or "an untranslated bare key" | Reads the client language file; a display layer judgement |

Key points: **do not assemble a second set of name keys anywhere else**; a definition has **no text field at all**, so its name and description are always derived from the registered id and the only way a pack gives a definition words is by translating the generated key. An untranslated key renders as the key itself (not an empty string), and `resolved(...)` is there to decide exactly that — **always pass a description through it before drawing it**.

### `TooltipText` {#tooltiptext}

Package `com.iafenvoy.mxt.util`. How numbers and a single line are assembled in a tooltip; pure computation, no state.

| Method | Purpose | Notes |
|     |     |     |
| `number(double value)` | At most two decimals, trailing zeros dropped | Uses `Locale.ROOT`, unaffected by the language environment: `3.0` → `3`, `3.50` → `3.5`, `3.456` → `3.46` |
| `signed(double value)` | A signed number | Anything non negative gets a `+` (`0` → `+0`) |
| `join(List<? extends Component> parts)` / `join(Component... parts)` | Joins several parts into **one line** | What is inserted between parts is the translation key `TooltipText.SEPARATOR` (`tooltip.mxt.separator`), not a literal punctuation mark |

Key points: list punctuation differs per language, so **do not hard code the ideographic comma or ", " anywhere else** — every joined line must go through here.

### `NumberProvider` {#numberprovider}

Package `com.iafenvoy.saturn.util.formula`. The abstraction of a "number": a constant in JSON, an exp4j expression string, or one of the structured providers in `saturn:number_provider_type`.

| Member | Purpose | Notes |
|     |     |     |
| `double evaluate(FormulaContext context)` | Evaluates it | An implementation must guard non finite results itself with `assertFinite` |
| `MapCodec<? extends NumberProvider> codec()` | This implementation's `MapCodec` | A new implementation must also be registered in `saturn:number_provider_type`, otherwise the typed codec cannot recognise it |
| `default boolean assertFinite(double value)` | Checks whether a runtime result is finite | On a non finite value it logs one diagnostic containing `using 0` and returns `false`; **it does not change the number itself**, the caller owns the fallback |
| `NumberProvider.CODEC` | The uniform datapack entry point | Tries `double` → expression string → `{type:...}` in that order; the encoding side always writes `{type:...}` back |
| `NumberProvider.TYPED_CODEC` | Dispatches on `"type"` | |

Built in types (`saturn:number_provider_type`): `constant` (the default), `expression`, `context_variable`, `sum`, `uniform`, `binomial`, `weighted_list`, `conditional`, plus the `js` one handed to scripts.

Key points: a field only needs one shape (a number / an expression string / `{type:...}`), **do not invent another number format for one field** — every number outside `Cost` goes through it.

### `ItemMatcher` {#itemmatcher}

Package `com.iafenvoy.saturn.util.matcher`. The matcher behind "which definition applies to this item": **any entry** in `entries()` matching is a match (an or, not an and).

| Member | Purpose | Notes |
|     |     |     |
| `List<Entry> entries()` | The list of match entries | An implementation must supply them all |
| `int priority()` | Sort weight | **No default implementation** — every implementation returns the `priority` it decoded from JSON; a matcher without that field returns `DEFAULT_PRIORITY` |
| `DEFAULT_PRIORITY` | The value used when a definition writes no `priority` (`0`) | The three item conditions, the `mxt:item` cost and the two framework hold declarations have no such field and use it too; **the rank is not split by Entry kind** |
| `ORDER` | The single sort comparator (`priority` descending) | Callers that need the holder and cannot use `findAll` (`HoldLookup`, `ItemAuraService`) sort by it themselves instead of each writing one |
| `find(Registry<T> registry, ItemStack stack)` / `find(Stream<T> matchers, ItemStack stack)` | The first match | No match gives `Optional.empty()` |
| `findAll(...)` (registry and stream forms) | Every match | Sorted by `priority` **descending** |
| `ENTRIES_CODEC` | The codec for the entry list | Accepts both a single object and an array |

`ItemMatcher.Entry` members: `matches(ItemStack)`, `default boolean itemLevel()`, `codec()`, plus the two codec constants `SHORTCUT_CODEC` (the shorthand: a bare item id → `item`, an item tag → `tag`) and `CODEC` (tries the shorthand first, then an object with `type`). **An Entry carries no priority**: precedence is determined by the definition's own `priority`.

Entry kinds (`saturn:item_matcher_entry_type`, default `item`): `item`, `tag`, `wildcard`, `regex`; runtime modules additionally register `spirit_storage`, `herb_tag`, `technique`.

Key points:

  The "first" in `find` is the definition with the **largest `priority` number** — not registration order, and not the "most specific" match; it is the same direction as `aura_zone` and `element_reaction`. Only equal `priority` values depend on the order of the stream passed in.
  `priority` is **a field of the claim tables themselves** (`artifact`, the `item`/`weapon`/`pill`/`tool`/`blueprint`/`technique` bindings, `spirit_herb`, `item_aura`, `currency` and `default_quality`; default `0`, with no range validation at load time), so when a general definition and one that names items both exist the pack writes down which takes precedence; naming an item **does not** move it up. `ArtifactHold` reads the field of the artifact it wraps; the `mxt:item` cost, the three item conditions and the two framework owned hold declarations (technique reading and pouring) have no such field and always answer `DEFAULT_PRIORITY`.
  **`itemLevel()` is the cache safety dividing line**: returning `true` means "whether it matches depends only on the item itself", and a caller caching per item **may only** cache such entries; an entry that reads components / NBT on the stack — or whose answer comes from another definition, like `mxt:herb_tag`, which asks which `spirit_herb` claims the item — has to be asked once per stack.
  The shorthand covers only `item` and `tag`; another implementation encoded through the shorthand throws `IllegalArgumentException`.

## The item catalogue and creative tabs {#picker}

The item picker belongs to the **Picker** mod (bundled here through `jarJar`): the screen, the `/picker` command, the open packet and the catalogue reading are all its, and this mod only registers its own categories at startup (`data/PickerCategories`). So there is no "catalogue API of this mod" here - to read the rows, use the Picker's `PickerContents`.

A category is one registry: the category id `/picker <category>` takes is the registry id, `PickerCatalogue.categories()` gives every category in registration order and `PickerCatalogue.category(Identifier)` finds one by id. `minecraft:item` and `minecraft:block` are the Picker's own built-ins and this mod does not register them again; the categories this mod registers, and the shape of their rows, are on [The Item Picker](./screens.md).

Where the rows come from is decided by that registry's own provider - an item shaped table (`item_aura`, `currency`, `default_quality`, the various bindings…) keeps one row per item it claims (`currency` through `item`, the rest through `items`), a block shaped table (`block_aura`, `heat_source`) one row per block its `blocks` claims, and a row is named by the entry's own name (its `name` if the definition writes one, otherwise a translation key derived from the id). Within a category the rows follow the registry's own order.

Among matcher entries **only an item and a tag name their items outright**; every other entry is asked of **each registered item** instead (wildcards, regexes, a whole ingredient and capabilities such as `mxt:spirit_storage` all produce rows that way), and only the entries that read stack data (a `mxt:quality` tier, the `mxt:technique` component, a spirit herb filtered by its properties) answer no for a bare stack and therefore add no row.

Use `PickerContents.stacksOf` or `stacksOfMod` for creative tabs. They return copies and deduplicate identical items and components using vanilla `ItemStackLinkedSet` rules, preventing duplicate insertion errors when definitions share display items. The `itemsOf*` row views retain one row per definition without deduplication. Vanilla requires `count == 1`, which the built-in rows satisfy. Pass the appropriate `HolderLookup.Provider`, such as `BuildCreativeModeTabContentsEvent.getParameters().holders()`, to query the registries for the current side.

```java
// Your own creative tab: everything this mod contributed (plus its own items)
@Override
public void buildContents(BuildCreativeModeTabContentsEvent event) {
    if (event.getTabKey() != MY_TAB) return;
    for (ItemStack stack : PickerContents.stacksOfMod(event.getParameters().holders(), "mymod"))
        event.accept(stack);
}
```
## Item quality {#quality}

### `QualityService` and `QualityProvider` {#qualityservice}

Packages `com.iafenvoy.mxt.runtime.item` (the service) and `com.iafenvoy.mxt.api` (the interface). **There is exactly one resolution order for "which tier is this stack"**, and it lives in one place, `QualityService.find`. It walks **three layers** in order: the `mxt:quality` component on the stack, then **the definition the stack itself carries**, then the `mxt:default_quality` registry. Nine definitions in this mod sit on the second layer today. For the field level rules see [Quality](../datapack/json/quality.md).

`api/QualityProvider` is the contract a **definition type** implements to say "the tier my own items start on is mine to answer".

```java
public interface QualityProvider {
    Optional<Holder<ItemQuality>> defaultQuality();
}
```

**Implementing it alone changes nothing.** A definition type also has to register a carrier component with `QualityService.carry` before it joins the second layer:

| Overload | Use it when |
|     |     |
| `carry(Supplier<? extends DataComponentType<Holder<T>>> type)` | the component's value **is** the definition, so it is read straight as a `Holder<T>` |
| `carry(Supplier<? extends DataComponentType<C>> type, Function<C, Optional<Holder<T>>> extract)` | the component is a record with the definition inside it, pulled out by `extract` |

`T extends QualityProvider`, so registering a carrier for a definition type that does not implement the interface **does not compile**.

Key points:

  **There is one registration order**: this mod's own carriers are registered in `QualityService`'s static block at class load, so an addon's carriers come after them. A lookup walks the whole list in registration order and the first matching result is used.
  **It is a registration, not a scan of whatever components a stack happens to carry**: when two providers sit on one stack, only the registration order can decide who is asked first   component iteration order has no contract at all.
  **A carrier has to answer from the stack alone**: neither overload is handed a registry, because the gate that decides whether an item may be used (`QualityService.check`) only has the quality registry in hand. A design that wants to look another registry up by id will not work here.
  **An unbound reference answers nothing**: when the holder a carrier pulls out is unbound (the current pack deleted that definition) this layer answers empty and resolution falls through, rather than producing a dead tier.
  **The definition type is only the thing being asked**: what gets read is the definition's own `defaultQuality()`, so once a type implements the interface and registers a carrier, every one of its definitions joins the second layer automatically.

The rest of `QualityService`'s public surface:

| Method | What it does | Notes |
|     |     |     |
| `find(Provider access, ItemStack stack)` | The tier this stack resolves to | The one implementation of the three layer order; an empty stack gives empty |
| `set(stack, quality)` / `clear(stack)` | Write / remove the override component | After `clear` the stack falls back to **the definition it carries**, then to the `mxt:default_quality` registry |
| `hasOverride(stack)` | Whether the stack **has** that component | A different question from "did a tier resolve": a stack with no component can still read a tier from its definition or the `mxt:default_quality` registry |
| `canUse(user, stack)` / `check(user, stack)` | The "may this be used" gate | `check` returns a `Failure`; binding conditions, the tier's own `condition`, pill use caps and cooldowns all live here |
| `modifier(...)` | One of the quality's three modifiers | A multiplier; missing, non finite or ≤ 0 all fall back to `DEFAULT_MODIFIER` (`1.0`) |
| `displayName(quality)` | The tier's own name, in the tier's own colour | **The one way to list a tier** (it is `coloredName(quality, DefinitionText.name(quality))`); `/quality get\|set\|upgrade`, the spirit root / physique lists and drawing settlement all go through it |
| `coloredName(quality, text)` | Puts this tier's `color` on some **other** text | Returns the text unchanged when the quality declares no colour |

Use `set` to store a single stack override rather than writing the component yourself, and call `notifyCannotUse` when a refused use should give the player the same message (it is public so an interaction that runs below the gate's own priority can still report the refusal it sees).

## Aura and resources {#aura}

**Aura (`aura`) represents identity; a resource (`resource`) represents a numeric account.** See [aura](../datapack/json/aura.md) and [resource](../../../library/saturn/data/resource.md) for fields, and [Aura Calculation](../technical/aura.md) for position queries.

### `AuraService` {#auraservice}

Package `com.iafenvoy.mxt.runtime.world`. The **only resolver** of "how much aura is at this position": biome → dimension → custom region → formation override are solved in those four layers, then the environment pool and the chunk's mutable stock are combined into the final answer.

Position queries run on the server.

| Method | Purpose | Notes |
|     |     |     |
| `getPositionAura(ServerLevel level, BlockPos pos)` | **The final aura at a position**: the environment pool + that chunk's stock + the distance falloff contribution of nearby blocks + the formation's `max_bonus` ceiling bonus | This is the reading `/mxt aura query` uses; internally it fetches / initialises that chunk's aura attachment |
| `getSensedAura(ServerLevel level, BlockPos pos)` | **The environment concentration**: environment only, **deliberately without the chunk stock** | The resource bar's `mxt:environment_concentration` is this reading; when no region definition is found it gives an empty pool with the other fields still present |

Writing chunk stock:

| Method | Purpose | Notes |
|     |     |     |
| `consume(Level level, BlockPos pos, Map<Holder<Aura>, Double> costs)` | Deducts one payment of aura from that chunk's stock and returns whether it succeeded | **All or nothing**: any non finite entry, a negative entry or insufficient stock returns `false` and deducts nothing at all |
| `change(Level level, BlockPos pos, Map<Holder<Aura>, Double> amounts)` | Directly increases or decreases that chunk's stock (may be negative) | Returns `void`, **a failure carries no signal at all** (any non finite value silently drops the whole payment); **a missing aura is never implicitly created** |
| `initialize(Level level, AuraChunkAttachment chunk, Resolved resolved, BlockPos pos)` | Writes one layer of environment pool into the chunk stock and marks it as a template | The server side write path |

`AuraResult` contains a map from `Holder<Aura>` to `AuraPool`, along with rules, the source and `SourceKind`.

Key points:

  **"The final aura at a position" and "the environment concentration" are two entry points**: the former includes the chunk stock, the latter does not. Both pools are **separated by `Holder<Aura>`**, and `aura` and `resource` are one to one, so **there is no "give me the pool of a certain `resource`" entry point**.
  `getPositionAura` and `getSensedAura` return read-only snapshots, including their pools. Call `copy()` on a pool for temporary calculations. Use `consume` and `change` to modify the chunk stock.
  **A query is a snapshot of the current tick**: results are memoised by `(position, game tick)` and the whole table is dropped at the end of every tick (`AuraQueryCache`), so a `consume` / `change` is **not** visible to a query made in the same tick (a newly activated formation is the same story, visible only from the next tick) — if you need the new value right away, keep your own bookkeeping from the call's result. See [Aura Calculation](../technical/aura.md).
  `supplied` separately records "how much of this amount comes from the block emitters underfoot", because a consumer allowed to spend the terrain underfoot (a formation that draws on the environment, say) has to deduct its own share first, or it would double count.
  **Later layers take precedence**: biome < dimension < custom region < formation override. A dimension binding **replaces** the biome rather than being overridden by it — reading the order of that English comment directly is easy to get backwards.
  A formation override only posts `AuraZoneEvent.Override` when there is a region holder and it is the server; if it is cancelled the lower priority layer is kept; an override without a holder passes through silently.
- On the client, `AuraClientState.latest()` returns the most recent server sample for the local player as an `Optional<Snapshot>`, with `source()`, `actual()` and `environment()`. The optional is empty before the first packet, after a world change and after disconnect. The sample maps and pools are read-only. `AuraClientState.current()` provides interpolated values for the HUD.

### `ResourceService` {#resourceservice}

`com.iafenvoy.saturn.runtime.resource.ResourceService` applies a resource definition's bounds during `initialize`, `change` and `regenerate`. Server-side callers pass the appropriate `ResourceHolderAttachment` and formula context. Use `resolveBounds(definition, context)` for a read-only bounds query. See the [Saturn Development API](../../../library/saturn/development/api.md) and [Cost Guide](../../../library/saturn/guides/costs.md) for definitions, reads and grouped payments.

## Cultivation and realms {#cultivation}

### `CultivationService` {#cultivationservice}

Package `com.iafenvoy.mxt.runtime.cultivation`. A pure static utility class; all the arithmetic of the cultivation line lives here.

**Breakthrough (the only entry point)**:

| Method | Purpose | Notes |
|     |     |     |
| `attempt(LivingEntity entity, CultivationAttachment spirit, ResourceHolderAttachment resources, Holder<Aura> aura, FormulaContext context, BooleanSupplier conditionsMet)` | Attempts a breakthrough to the next realm | This is the **only server gated method** in the class: the client gets `Failure.SERVER_ONLY` directly, with no log line |
| `attempt(..., Identifier auraId, ...)` | Same as above, with the aura given by id | Gives `NO_NEXT_REALM` when the aura cannot be resolved |

**Progress and minor stages**:

| Method | Purpose | Notes |
|     |     |     |
| `addProgress(LivingEntity, Holder<Aura>, double amount, FormulaContext)` | Adds cultivation progress | Returns the **amount accepted**; an invalid amount or no next realm gives `0.0` |
| `addProgressForChain(...)` | Same as above, taking an entity or a `CultivationAttachment` | Two overloads |
| `remainingProgressForChain(CultivationAttachment, Holder<Aura>, FormulaContext)` | How much is still missing to the next realm | |
| `minorStage(Holder<Aura>, CultivationAttachment, FormulaContext)` / `minorStage(RealmStage, double progress, FormulaContext)` | The current minor stage (**0 based**) | The piecewise arithmetic exists only here and has a reentrancy guard; no `minor_stages` or an invalid value gives `NaN` |

**Read only and management**:

| Method | Purpose | Notes |
|     |     |     |
| `breakthroughStatusForChain(LivingEntity, Holder<Aura>, FormulaContext)` | Breakthrough status (reached or not, conditions met or not, automatic or not, the progress interval) | The automatic breakthrough tick and the information panel share one answer |
| `pendingConditionsForChain(LivingEntity, Holder<Aura>)` | Which conditions are still missing | |
| `setRealm(CultivationAttachment spirit, Identifier target)` | Sets the realm directly (for administrators) | Returns whether it changed; **it has no entity parameter and therefore no server check** |

Result types: `BreakthroughResult(advanced, failure, failedResource, costs)`, `BreakthroughStatus(reached, conditionsMet, automatic, minimumExperience, maximumExperience)`, `enum Failure {DISABLED, WRONG_AURA, NO_NEXT_REALM, INSUFFICIENT_PROGRESS, CONDITIONS, INSUFFICIENT_RESOURCE, INVALID_FORMULA, CANCELLED, SERVER_ONLY}`.

Key points:

  **The boundary is inconsistent**: only `attempt` blocks the client; `addProgress*` / `setRealm` / `minorStage` do not check, and calling them on the client really writes the attachment.
  Conditions declared by the content are evaluated **before the cost is paid**, so unmet conditions do not waste resources.
  `INVALID_FORMULA` doubles as the normalised exit for "every cost failure that is not insufficient resources"; `failedResource` is only non empty when resources were short during the payment stage.
  `Failure.DISABLED` is produced only by the script bridge (`MxtKubeJsApi.tryBreakthrough`, when the aura id does not resolve) — `attempt` itself never produces it.
  `Failure.MAX_PROGRESS` was **removed** on 2026 09 25 (it was provably unreachable): the progress ceiling can never be the reason a breakthrough is refused — `threshold()` requires a stage's `max_experience ≥ breakthrough_exp`, so progress being pinned at `max_experience` already satisfies `progress ≥ breakthrough_exp`, and the attempt can then only fail on conditions, cost or cancellation. An inline `Failure` branch that still writes it fails to compile.

### `CultivationRanks` {#cultivationranks}

Package `com.iafenvoy.mxt.runtime.cultivation`. Answers *which position this body holds on this aura chain* — the single exit for a chain rank.

| Method | Purpose | Notes |
|     |     |     |
| `realmRank(CultivationAttachment spirit, Holder<Aura> aura)` | This entity's realm index **on this aura chain**, **counting a mortal as `0` so the first realm is `1` and each stage above it follows** | A current stage that is not on the chain gives ` 1`; no first realm on the chain (or a first realm the walk never reached) also gives ` 1`, **never `0`**, or a broken chain's head would outrank a mortal |

Key points:

  The index **counts the mortal state**, so a mortal is not an alias for the first realm: `0` and `1` are two different numbers, and a formula can tell "not in any realm yet" from "at the start of the first minor stage".
  A rank comes only from a chain the shared index (`DatapackCache`) walked; a chain the index does not hold gives ` 1` — both a chain the walk could not complete (a broken link, a fork, a loop) and an index that does not exist yet (no world loaded, or just after leaving one).
  The mortal branch **does not consult the index**: never having entered a realm is a fact about the body, not about whether the chain got indexed, so it is `0` whenever the aura declares a `first_realm` (with no `first_realm` there is nowhere to be, so it gives ` 1`).
  In chain comparisons (`DatapackCache.isRealmAtLeast`) use the **raw, unshifted** index on both sides, so the comparison gives the same answer with or without this `1`.

### `LifespanApi` {#lifespanservice}

See the [Reincarnation Java API](../../reincarnation/java.md#api) for lifespan and rebirth methods. MiXianTu's breakthrough grants are configured in [realm stage data](../datapack/json/realm_stage.md).

### `AbilityService` {#abilityservice}

`com.iafenvoy.saturn.runtime.ability` provides `AbilityService` and `AbilityActivationService`. The wheel and server scripts use the activation service. Saturn handles casting, channelled actions and payment. See the [Saturn Development API](../../../library/saturn/development/api.md) and [Ability Types](../../../library/saturn/types/ability.md) for type, grant and runtime contracts. MiXianTu data packs can also configure [element affinity](../datapack/json/ability_affinity.md).

### Pausing and approving offline cultivation

Listen on the NeoForge game event bus. Identify the player with `event.cultivator.playerId()`.

- Cancel `OfflineCultivationEvent.BeforeTick` each frozen tick to skip ordinary offline cultivation, shared aura allocation, costs, gains and cursor movement for that member. Explicit acceleration has its own `CultivationAdvanceEvent`.
- `OfflineCultivationEvent.BeforeResume` runs before applying the snapshot. Read the session UUID from `event.sessionId` and its optional acceleration stamp from `event.lastApplied`. The cultivator represents the connected player.
- Cancellation holds the snapshot and blocks normal cultivation and new acceleration for that member across reconnects and restarts. The existing `Resume` event runs after application.

On the server thread, inspect `OfflineCultivationService.deferredSession(server, memberId)`. Once safe, verify the ID and call `OfflineCultivationService.retryResume(player, sessionId)`. Only the connected player and matching session can retry. The retry fires the cancellable event again and returns `true` only after application.

## Damage {#damage}

### `DamageCalculationService` {#damagecalculationservice}

Package `com.iafenvoy.mxt.runtime.damage`. **The one settlement pipeline for a strike**: shaping happens on the attacker's side (`outgoing`), reduction on the target's side (`incoming`). For why the two layers have to be apart and how elements are written in a datapack, see the [Damage System](../technical/damage.md).

**The only dealing entry point**:

| Method | Purpose | Notes |
|     |     |     |
| `deal(@Nullable Entity attacker, Entity target, double amount, Optional<Holder<DamageType>> damageType, @Nullable FormulaContext context)` | **The only method to call** when this mod deals damage itself: it builds the `DamageSource`, checks the `mxt:no_bonus` pass through, runs layer one, and then passes it to vanilla `hurtServer` | The client (target not in a `ServerLevel`) and any non finite / non positive amount return `0.0D`; the `damageType` parameter may not be `null`, pass `Optional.empty()` when there is no type; what it returns is the **shaped value**, before vanilla mitigation (armour, invulnerability frames), not "how much health was lost" |

**Layer one: attacker side shaping (pure computation, dealing no damage)**:

| Method | Purpose |
|     |     |
| `outgoing(@Nullable Entity attacker, Entity target, double amount, @Nullable FormulaContext context, Set<Holder<Element>> elements)` | Base value × `damage_multiplier` × `element_modifier` × self conflict × (the attacker's `damage_dealt_multiplier` × this strike's `overcomes` against the target's spirit roots) |
| `outgoing(...)` (the shorthand without `elements`) | With no declared damage type, this strike's element is the attacker's own spirit root element |
| `selfConflictMultiplier(@Nullable Entity attacker)` | The multiplier when the main hand item's element conflicts with an active spirit root's `conflicting_elements`; each element is **multiplied only once** (however many roots conflict) |
| `physiqueMultiplier(@Nullable Entity entity, boolean dealt)` | An active physique's `damage_dealt_multiplier` (`dealt=true`) / `damage_taken_multiplier` (`dealt=false`), multiplied together; always in the **holder's own** formula context |
| `masteryMultiplier(@Nullable FormulaContext context)` / `elementMultiplier(@Nullable FormulaContext context)` | Reads `damage_multiplier` / `element_modifier`; a missing or invalid value reads `1.0`, and **writing `0` is respected** (it is not "unset"). Note that a cast no longer sets `element_modifier`: the affinity share is folded into `damage_multiplier`, so this entry only serves callers that set the value themselves |

**Layer two: target side reduction (pure computation) and helpers**:

| Method | Purpose | Notes |
|     |     |     |
| `incoming(LivingEntity target, Set<Holder<Element>> attacking, double amount)` | × the target's `adapted_to` × the target's `damage_taken_multiplier` | The main overload; **only `DamageEventBridge` calls it once in `LivingIncomingDamageEvent`**, so do not call it yourself as well (that is a second reduction) |
| `incoming(LivingEntity target, DamageSource source, double amount)` / `incoming(LivingEntity target, @Nullable Entity attacker, double amount)` | Derives the element from the damage source or the attacker and then reduces | Two shorthands for the main overload above |
| `adaptationMultiplier(LivingEntity target, Set<Holder<Element>> attacking)` | The target's `adapted_to` | Being overcome is the attacker's advantage, so the target side does not add it a second time |
| `overcomeMultiplier(Set<Holder<Element>> attacking, Entity target)` | The attacker's elements' `overcomes` against the target's spirit roots | Every matching pair is multiplied (two elements both overcoming means both count) |
| `attachmentMultiplier(LivingEntity target)` | The product of the `attachment_multiplier` of the **artifacts** the target carries | It only scales the **element buildup** this strike leaves, and does not affect what an element reaction does |
| `bypasses(DamageSource source)` | Whether this damage type is in `mxt:no_bonus` | Pass through means no factor is multiplied and no element is left, but **vanilla's own mitigation still applies** — it is "not governed by this mod's bonus arithmetic", not immunity |
| `source(Level level, @Nullable Entity attacker, Optional<Holder<DamageType>> damageType)` | Builds this strike's `DamageSource` | **Attribution is decided here** (a player → `playerAttack`, a mob → `mobAttack`, neither → `generic`); a caller building its own source loses the kill credit |

Public constants: `DAMAGE_MULTIPLIER` and `ELEMENT_MODIFIER` (the two variable names in the formula context; a cast only writes the first), `NO_BONUS` (a `TagKey<DamageType>`).

### `DamageElements` {#damageelements}

Package `com.iafenvoy.mxt.runtime.damage`. Answers "**what element is this strike**", and gives both layers **the same** reading.

| Method | Purpose | Notes |
|     |     |     |
| `strike(Level level, Optional<Holder<DamageType>> type, @Nullable Entity attacker)` / `strike(DamageSource source)` | This strike's element set | **The one rule shared by the pipeline and the damage condition**: a damage type claimed by elements means those elements, and with no claimant it falls back to the attacker's spirit roots |
| `reading(Level level, ...)` / `reading(DamageSource source)` | The elements + the origin + how much buildup each element will leave | The three fields come from **the same** registry query; reduction and element buildup must share this one reading, or the two numbers go out of step |
| `of(RegistryAccess access, Holder<DamageType> type)` / `of(DamageSource source)` | **Who claimed this damage type** (without the fallback) | No claimant gives an **empty set**; the index is built from the `damage_types` each element definition declares |
| `typeOf(RegistryAccess access, Holder<Element> element)` | Takes the first resolvable type in that element's `damage_types` | A tag form expands to the first matching element |
| `resolveType(RegistryAccess access, List<Either<Holder<Element>, TagKey<Element>>> elements, Optional<Holder<DamageType>> damageType)` | Decides what type a declarative strike should go out as | An empty result means keeping its original reading (the attacker's spirit roots); a failed declaration only warns and **never fails the load** |
| `checkDeclaration(RegistryAccess access, ...)` | Checks that the declared elements really claim this type | Checked **on first use**, not at load time (registries are decoded in parallel, and a load time check would make the same pack pass sometimes and fail other times) |

Types: `Strike(elements, attachment, origin)`, `Claim(element, attachment)`, and `enum Origin {TYPE, ROOTS}` — `attaches()` says whether this strike leaves buildup on the target, and **an element reaction is only started by TYPE**.

Key points:

  A strike's element **must be readable from the `DamageSource`**: that is all the reduction layer has in hand.
  The cache is keyed by the **damage type `Registry` instance** (the element registry and the damage type registry reload in the same step, so one key notices both); `/reload` does not replace the instance, so the cache neither goes stale nor should it, and the cap is 4 registries.
  When several elements claim one damage type, **every claim is multiplied**, and a warning is logged while the index is built.

## Formations {#formation}

### `FormationActionType` and `MxtFormationActionTypes` {#formationactiontype}

A formation's framework (structure, radius, costs) is on `Formation`; "what this formation does" is decided by its `actions` list, and every item in that list is a **functional module**.

  `FormationActionType` (`com.iafenvoy.mxt.data.formation`) is the shape of a module: a `codec()`, plus a `CODEC` dispatching on the JSON `"type"` field (it must be a `Codec` rather than a `MapCodec`, because a formation holds a **list** of modules), plus four optional beat methods `activate` / `tick` / `interval` / `inactivate` — activation, every period and dismantling are modules themselves now.
  The dispatch registry `mxt:formation_action_type` is a **built in registry** (default entry `empty`), registered statically in code through `NewRegistryEvent`, and **not one of the datapack registries in `MxtDatapackRegistries`**.
  So: **a datapack can freely add `mxt:formation` entries (module combinations and parameters), but it cannot add a module type**. One more module kind = one record + one `DeferredRegister` registration, and the record answers those beats itself, which is why the `data` package may call runtime services directly.
  There are currently 10 legal `type`s, all registered in `MxtFormationActionTypes`: `mxt:empty` (`EMPTY`, also the dispatch registry's default), `mxt:attack` (`ATTACK`), `mxt:buff` (`BUFF`), `mxt:aura` (`AURA`), `mxt:protection` (`PROTECTION`), `mxt:particle` (`PARTICLE`), `mxt:send_message` (`SEND_MESSAGE`), `mxt:activate` (`ACTIVATE`), `mxt:tick` (`TICK`), `mxt:inactivate` (`INACTIVATE`).
  Registration happens only once through `MxtFormationActionTypes.REGISTRY`; **do not register it again elsewhere, and do not build a second formation module registry**.

### `FormationProtection` {#formationprotection}

Package `com.iafenvoy.mxt.runtime.formation`. The **only decision point** for "does the ward in a formation forbid this action": breaking, placing, using, interacting, attacking, explosions and mob griefing all ask the same question and get the same answer.

| Method | Purpose | Notes |
|     |     |     |
| `prevented(ServerLevel level, Action action, @Nullable BlockPos target, @Nullable UUID actorId)` | Whether this action is stopped at this position / for this actor | `true` = forbidden. It takes a **UUID** rather than a player or entity, because a server side audit has to be able to run the rules with no player online; `actorId == null` is legal (explosions, mob griefing) |
| `covers(ProtectionFormationAction ward, Action action)` | Which switch of this ward governs this action | One to one with the datapack fields (`block_break` → `BREAK`, and so on) |
| `hasProtection(Formation definition)` | Whether this definition has a ward module | A pure definition query that does not look at the world |
| `delegationHandsOver()` | Whether "delegate to the claim plugin" really yields right now | **Server Config → Compatibility → Delegate Needs Claims** is off, or the claim plugin really is protecting |
| `claimsOnlyRefuses(ServerLevel level, BlockPos controller)` | Whether this spot is refused under `claims_only` for "no claim here" | With no claim plugin installed it is **inert** (one warning) rather than an error — a formation must not become unplaceable for a reason the operator cannot satisfy |
| `foreignClaimRefuses(ServerLevel level, BlockPos controller, @Nullable UUID actorId)` | Whether a ward refuses to stand on land someone else has claimed | It needs **Server Config → Compatibility → Wards Need Permission** on and the claim plugin installed, and otherwise allows; the permission itself goes to the claim plugin, and **its rules are not replicated** (a second implementation would drift) |
| `warnIfDelegationFallsBack(Identifier id, Formation definition)` | Warns on activation that "the declaration says this delegates to the claim plugin, but there is no claim protection, so the mod's own flags still apply" | Warns once per definition |

`FormationProtection.Action` is the **only vocabulary** between callers and the decision point: `BREAK`, `PLACE`, `INTERACT`, `EXPLOSION`, `MOB_GRIEFING`, `ENTITY_INTERACT`, `ATTACK_ENTITY`, `ITEM_USE`. A new action kind = a value here + a branch in `covers` + a datapack flag, and all three must change together.

Key points:

  **The decision looks at both ends of the action**: the actor's position **or** the target's position inside the radius makes this ward apply; with no target it can still refuse on the actor's position.
  **The exemption order**: an empty actor is not exempt; a ward **with no owner exempts nobody**; an actor **on the ownership list** → exempt (every listed owner counts); only when the ward declares `spare_friends` **and** **Server Config → Formations → Friend or Foe** is on does it ask `FriendService.identify(...) == TRUE` (asked of every owner in turn); an entity no friend source recognises is always stopped.
  When delegation holds, this ward **does not apply at all** (skipped, not downgraded), and two independent paths trigger it: the module declaring `delegate_to_claims` itself, or `claim_linkage == claims_precedence` with the controller's chunk already claimed.
  Claims are only asked about **the chunk the controller is in**, so a ward spanning a border is not governed by two rule sets at once.
  **Do not write another ward decision inside an event subscriber**.

## Foe identification {#friends}

### `FriendService` {#friendservice}

Package `com.iafenvoy.mxt.runtime.friend`. The only place to ask "**is this one of mine**": friendly fire, ward exemptions and AI decisions all go through it. The mechanics and the list commands are in [Foe Identification](../technical/identification.md).

| Method | Purpose | Notes |
|     |     |     |
| `isFriend(Entity judge, Entity candidate)` | The boolean answer | Only `TRUE` counts as "yes"; both `DEFAULT` and `FALSE` count as no |
| `identify(Entity judge, Entity candidate)` | The three state decision | Forwards to the one below |
| `identify(UUID judgeId, @Nullable Entity judge, Entity candidate)` | The three state decision, **the judge may be offline** | Posts `FriendEvent.Relation` first, and only falls back to the built in friend list when nobody answers |
| `builtin(Entity judge, Entity candidate)` / `builtin(UUID judgeId, @Nullable Entity judge, Entity candidate)` | Asks the built in friend list directly, **posting no event** | Safe to call inside a `Relation` listener — which is exactly why "the list plus my own additions" is expressible |

Key points:

  **No memoisation**: every call posts an event, and a listener is entitled to query the world. A caller asking repeatedly within one tick has to store the answer itself.
  The built in decision order is: yourself is always your own → an unloaded judge falls back to `FriendCache` (the offline mirror) → a judge that is not a player is `FALSE` (only a player can have a list) → otherwise read the friend attachment (with `getExistingData`, **read only, creating no empty attachment**).
  This class **has no side check of its own** and posts its event anyway; do not expect it to give an authoritative answer on the client.

### `FriendEvent` {#friendevent}

Package `com.iafenvoy.mxt.event`. The identification hook of the friend system, **posted on `NeoForge.EVENT_BUS`** (not the mod bus), and what is posted is the nested `FriendEvent.Relation` — a subscriber has to name that.

| Member | Purpose | Notes |
|     |     |     |
| `Relation(UUID judgeId, @Nullable Entity judge, Entity candidate)` / `Relation(Entity judge, Entity candidate)` | Construction | Public constructors, so the outside can post one itself |
| `getJudgeId()` | The judge's UUID | **Always present** — a friend source whose data lives in a server manager (a team, a faction) can therefore answer while the player is offline |
| `getJudge()` | The judge entity | **Empty while offline**, which is a design requirement rather than a bug |
| `getCandidate()` | The one being judged | |
| `setResult(TriState)` | Writes down this listener's verdict | `TRUE` = treat as one of mine; `FALSE` = not one, **whatever the list says** (it overrides every source, including the player's own list); `DEFAULT` = hand it back to the list |
| `getResult()` / `isAnswered()` | Reads the current verdict / whether anyone has answered yet | `FriendService` only trusts the event when `isAnswered()` is true |

Key points:

  **It is not a cancellable event**: to veto, call `setResult(FALSE)`.
  `result` is **a single mutable field**: a later answer overwrites an earlier one, with no aggregation and no "ask once" guard. To express "add on top of the list", call `FriendService.builtin(...)` in the listener yourself and merge.
  Do not post another `Relation` from inside a listener (it would loop back into `identify`).

## Currency {#currency}

### `CurrencyValueService` {#currencyvalueservice}

Package `com.iafenvoy.mxt.runtime.economy`. The **server side read API** for item standard currency definitions: it only computes value and gives exchange quotes, and **never charges** — currency is not a cost. The format is in [currency](../datapack/json/currency.md).

| Method | Purpose | Notes |
|     |     |     |
| `unitValue(Item item)` / `unitValue(ItemStack stack)` | The unit price of one | Needs a current server; when it cannot be obtained it gives `OptionalLong.empty()` without throwing or logging |
| `unitValue(Provider access, ...)` (including the overloads with a holder and a `FormulaContext`) | The explicit registry / holder carrying forms | **An empty stack gives `of(0L)`**; only the overload with a `FormulaContext` threads the context all the way into the `unavailable_when` check and the quality multiplier |
| `value(ItemStack stack)` / `value(@Nullable Entity holder, ItemStack stack)` | The whole stack value = unit price × count | A unit price that cannot be found, or a multiplication past `Long.MAX_VALUE`, always gives empty and **never truncates or clamps** |
| `totalValue(Collection<ItemStack> stacks)` | The total value of a pile of stacks | Any stack that is not currency, or an overflowing sum → empty |
| `exchangeOffers(ItemStack input)` (plus the registry and holder carrying forms) | Which quotes this input can be exchanged for | Only takes the `exchanges` of the definition that **claims this item** (the highest `priority` one) and flattens them; empty when that winner is unavailable, and with no server it gives an empty list |
| `isExchangeInput(RegistryAccess registryAccess, ItemStack input)` | Whether this stack can go into the exchange input slot (**without yet looking at whether the count suffices**) | Requires the winner claiming this item to be available and to have a non empty `exchanges` |
| `definition(Provider access, ItemStack stack)` | Finds a currency definition by matcher only | **Does not judge availability** — do not treat `isPresent()` as "usable" |
| `unavailableReason(Provider access, @Nullable Entity holder, ItemStack stack)` | Why it is unavailable | With `holder == null` it is **always empty** (there is no holder, so no reason can be asked for); it takes the first entry in `unavailable_when` whose condition is true |

`ExchangeOffer(output, cost)` is one quote: `output()` returns a **copy**, so it can be modified without polluting another quote.

`CurrencyValue.unavailableWhen` is a list of `DescribedEntry<ItemCondition>` (the same shape as a binding's `conditions`) and **is not an enum** — "which values exist" is decided by the datapack's `unavailable_when` list, and that `description` is translatable text meant for the player rather than an error code.

Key points:

  **`empty` and `0L` are two different conclusions**: `empty` = not currency / no server / overflow / no definition found; `0L` = it is currency, but the stack is empty or it is currently unavailable; on the exchange side "no quotes" shows up as an **empty list**.
  **A query without a holder treats any definition that writes `unavailable_when` as unavailable** (internally it requires that list to be empty); pass a holder to judge by conditions.
  The quality multiplier is the **only** place where "item currency value meets quality": it multiplies the `value_multiplier` of the quality the priced stack resolves for itself; when the product is below 1, past the long ceiling, or no longer finite, the **declared denomination is kept** rather than clamped.

## Runtime item use {#itemusecycles}

`com.iafenvoy.saturn.api.ItemUseCycle` describes a long-press or consumption gesture. On the NeoForge game event bus, listen to `com.iafenvoy.saturn.event.ResolveItemUseCycleEvent` and call `claim(cycle)` for a matching holder and stack. The first accepted claim wins. MiXianTu's built-in Hold uses HIGH priority. The pill fallback uses NORMAL.

`com.iafenvoy.saturn.runtime.hold.ItemUseCycles` manages sessions. See the [Saturn Development API](../../../library/saturn/development/api.md) for callbacks, vanilla precedence and stack constraints.

## The server and client boundary {#boundary}

This section gathers into one place the boundary scattered around the rest — every entry point above only tells its own exceptions.

- **Only the server settles**: costs, cultivation progress, breakthroughs, abilities, damage, formations and currency value are all server side facts. A client call gets at best a return value of "nothing happened".
- Call settlement services on the server. Check the logical side at interaction entry points and follow the contract for each method.
- Client code uses the current client world’s synced registry access. Aura displays read the local player’s sample.
- **Failures use result records, not exceptions**: every `*Result` record (`UseResult`, `GateResult`, `BreakthroughResult` …) carries a `Failure` enum and an optional `failedResource`, and a normal refusal throws nothing.
- **The client only sends intent**: a new interaction passes only an id and a choice, and the server re resolves the definition and decides for itself, see [Network Protocol and Server Authority](./network.md).
