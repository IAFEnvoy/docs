---
title: Actions and data
description: Connect user events to page state, previews and Minecraft sound events.
slug: /mod/apricity-screens/interaction
sidebar_position: 5
---

Use these attributes in a [custom screen](../json/screens.md). Keep Minecraft widget mappings on separate `data-action` nodes. Write `name(value)` for one action or put JSON inside single quotes for a sequence.

```html
<div data-click='[{"action":"set","value":"seen,true"},{"action":"sound","value":"minecraft:ui.button.click","if":"var:seen","delay_ms":100,"on_error":"continue"}]'>OK</div>
<div data-if='{"and":["world:exists",{"not":"game:paused"},{"or":["player:mode=creative","player:level>=5"]}]}'>
  <div data-bind="player:position" data-default="—"> </div>
</div>
<input data-input="set(search,$input)">
<div data-click="refresh()">Search</div>
```

## Events and lifetime

- `data-click`, `data-right`, `data-double` and keyboard `data-activate` carry a user gesture. Enter or Space falls back to `data-click`.
- `data-enter`, `data-leave`, `data-press`, `data-release`, `data-focus`, `data-blur` and `data-input` receive interaction events. Use `tabindex` for ordering.
- Put `data-open`, `data-loaded`, `data-close` and `data-tab` on `body`. Open initializes a page once. Loaded runs when the overlay is gone after mounting. Close runs once on final exit. A controlled child or a rebuild suspends the visit. Definition actions override the corresponding body attributes.
- `if` gates a step. `delay_ms` postpones the remaining sequence for up to 60 seconds and loses gesture authorization. Failure stops the sequence unless `on_error` is `continue`. Use at most 32 steps. Document disposal cancels pending work. Limit close actions to variable writes and audio stops.

## Action reference

| Action | Behavior |
| --- | --- |
| `open_screen(example:notice,edition=Spring)` | Open a definition, a registered factory, `minecraft:options`, `minecraft:language` or `minecraft:worlds` outside a world |
| `back()`, `close()`, `root()` | Go back, close, or leave the navigation chain |
| `open_url(https://example.org)`, `copy(text)` | Confirm an HTTPS link in Minecraft or write the clipboard. Like navigation and refresh, these require a direct gesture. |
| `popup(id)`, `dismiss()` | Open an overlay or close the top one |
| `set(key,value)`, `toggle(key)`, `add(key,1)`, `multiply(key,2)` | Write a scalar, invert truth or calculate |
| `tab(news)`, `toggle_visible(id)` | Set `screen:tab` or switch display |
| `update()`, `refresh()`, `reset()` | Invalidate cached values, recompile the page, restore local defaults |
| `scroll_to(people,0,40)`, `scroll_element(id)` | Set region x/y offsets or reveal an element |
| `animate(id,pulse)` | Toggle a CSS class |
| `sound(id)`, `stop_sound(id)` | Play or stop a page effect |
| `music(id)`, `pause()`, `resume()`, `previous()`, `next()`, `stop_music()` | Control a page playlist |

Use `var:seen` for a local value, `session:seen` across a custom chain and `pref:seen` for a client preference. Bare write keys mean local variables. Sessions and preferences use the page namespace. Preferences use `config/apricity_screens-preferences.json`, up to 512 entries and 256 characters per value. Changes are batched for 100 ticks. Never store secrets.

## Conditions and bindings

`data-if` controls display, `data-enabled` gates activation and `data-class-if` toggles the `data-class` token (default `active`). Read text with `data-bind` and supply `data-default` for empty results. Use `data-bind-src` on `<texture>` only for local image identifiers.

```html
<div data-if='{"mod":"neoforge","range":"[26.1.2,)"}'>NeoForge</div>
<div data-class-if='{"bind":"var:name","op":"starts_with","value":"A","default":""}'
     data-class="selected">A</div>
```

An empty string, `0` and `false` are false. Prefix `!` to invert. Compare strings with `=`, `==` or `!=` and numbers with `<`, `<=`, `>` or `>=`. JSON `op` also accepts `contains`, `starts_with` and `ends_with`. Combine lower and upper bounds using `and`. Use Maven version ranges for mods.

- `game:version`, `game:loader`, `game:loader_version`, `game:mods`, `game:mod_list`, `game:language`, `game:packs`, `game:scale`, `game:width`, `game:height`, `game:fps`, `game:paused`
- `player:exists`, `player:name`, `player:avatar`, `player:mode`, `player:health`, `player:hunger`, `player:level`, `player:position`, `player:biome`
- `world:exists`, `world:singleplayer`, `world:multiplayer`, `world:server`, `world:dimension`, `world:time`
- `screen:title`, `screen:page`, `screen:current`, `screen:parent`, `screen:tab`, `screen:width`, `screen:height`
- `music:track`, `music:index`, `music:state`, `scroll:id`, `bottom:id`, `visible:id`, `empty:game:mod_list`
- `mod:loaded/id`, `mod:name/id`, `mod:version/id`, `mod:authors/id`, `mod:description/id`, `mod:icon/id`, `mod:homepage/id`

Replace `id` with the actual identifier. Window dimensions are physical pixels, screen dimensions use GUI units. A player avatar binding points to a skin texture. Mod icons may be loader-relative metadata. Allow empty fields. See [container bindings](./containers.md) and [custom providers](../java/extensions.md).

## Panels and scrolling

```html
<div data-click="popup(help)">?</div>
<div id="help" data-popup="modal" data-draggable="true"
     style="position:absolute;left:25vw;top:30vh;width:50vw;height:40vh;background-color:#274d4e">
  <div data-click="dismiss()">OK</div>
</div>
<div data-scroll="people" data-auto-scroll="12" data-loop="true" data-pause-hover="true"
     data-threshold="0.8" data-at-scroll="set(read,true)" style="height:60vh;overflow-y:auto">
  <as-markdown src="fieldnotes:guide"/>
</div>
```

Use `data-popup="panel"` for a nonmodal panel. Use `data-display="flex"` to restore flex layout. Region names must be unique. Speed is in pixels per second. Use negative values to reverse and `data-axis="x"` with horizontal overflow for sideways motion. Wheel and keyboard input temporarily take over. Use `set(paused,true)` and `set(paused,false)` to pause and resume. Home, End, Page Up, Page Down and arrow keys operate on a region.

## Previews and audio

```html
<div style="width:24px;height:24px" data-item="minecraft:diamond"
     data-count="3" data-glint="true"></div>
<div style="width:96px;height:72px" data-entity="minecraft:pig"
     data-spin="15" data-scale="1" data-fallback="—"></div>
<div data-click='{"action":"music","value":"minecraft:music.menu,minecraft:music.creative","loop":true,"volume":0.6,"fade_ms":800}'>Play</div>
```

Preview items are display-only. `data-tooltip` supplies a translation key. In a world, `data-components` accepts a JSON object with `minecraft:damage`, `minecraft:dyed_color`, `minecraft:enchantment_glint_override`, `minecraft:custom_model_data` or `minecraft:enchantments`. Use `minecraft:player` or a vanilla living entity. Drag to rotate, set `data-yaw` and `data-pitch`, or use `data-follow="true"`. Provide a fallback outside worlds.

Music accepts up to 32 sound event IDs. Set `volume` from 0 to 1, `fade_ms` from 0 to 10,000 and boolean `random` or `loop`. Set `shared` on identical playlists in consecutive pages of the same namespace for a handoff. Volume settings still apply. No audio is bundled in Fieldnotes.

Outside a world the item preview can use `textures/item/<path>.png` as a fallback. Some items have no such texture.

## Local images and motion

```html
<div data-avatar="player" style="width:24px;height:24px;border-radius:12px"></div>
<texture data-mod-icon="neoforge" style="width:18px;height:18px"></texture>
<img src="/fieldnotes/rowan.png" style="width:28px;height:28px;object-fit:contain"
     data-slides="/fieldnotes/rowan.png,/fieldnotes/moss.png" data-interval="5000"
     data-fade="300" data-random="true" data-fallback="/fieldnotes/fern.png">
```

Use a default `src` for missing mod icons. The player portrait uses the default skin outside worlds. Slide timing uses milliseconds. Set `data-interval="0"` with random selection for a single image. Use `data-splashes="One|Two"` for random text, `data-parallax="6"` for pointer motion in pixels and `data-stagger="60"` for the delay increment in milliseconds between animated children.

Use `cancel_pending()` to clear delayed actions. To recompile a list when Java publishes new values, add `data-watch="survey:routes"` to the body. Watch at most 16 comma-separated provider IDs. Prefer [event-driven data](../java/extensions.md) for this purpose.

## HTML links and controlled navigation

~~~html
<a href="https://example.org">Website</a>
<a href="#credits">Jump to credits</a>
<a href="screen:fieldnotes:contributors">Contributors</a>
<a href="action:back">Back</a>
~~~

Use a single destination per link. Do not combine `href` with `data-action`, `data-click` or `data-activate`. Use the CSS selector `a` or a class because the compiler replaces the attribute before creating the AUI document. External addresses require a user gesture, an HTTPS host without credentials and Minecraft confirmation. Put fragment targets inside a scrolling container. The other navigation shortcuts are `action:root` and `action:close`.

The additional built-in destinations are `minecraft:accessibility`, `minecraft:sound` and `minecraft:multiplayer`. Multiplayer requires an eligible account outside a world and respects the warning setting. Use vanilla selection menus for worlds and servers. A successful navigation ends the source sequence. A rejected request can run the remaining steps with `on_error: "continue"` if its source is still active.

## Live controls

~~~html
<body data-tick="add(seconds,1)" data-interval-ms="1000">
  <section data-layout="notes">
    <input id="query" data-input="set(search,$input)">
    <span data-bind="var:search"></span>
  </section>
  <button data-click="toggle_layout(notes)">Notes</button>
  <button data-click="set_input(query,Apple)">Fill input</button>
  <button data-click="focus(query)">Focus</button>
  <button data-click="toast(Saved)">Notify</button>
</body>
~~~

- Group nodes with `data-layout`. Use `enable_layout`, `disable_layout` or `toggle_layout` and test `layout:notes`. Set `data-layout-enabled="false"` for an initially hidden group. Keep popups and conditional nodes inside a group instead of assigning both roles to the same element.
- Use `show(id)`, `hide(id)`, `add_class(id,token)`, `remove_class` and `toggle_class` on ordinary nodes. Use CSS for visual changes. `set_input` edits a non-password DOM value. It does not synthesize keyboard input.
- `refresh(id)` resamples existing bindings and conditions under one ID. `refresh()` recompiles rows and templates. `reset()` also restores tracked fields and scroll offsets.
- Pair `data-observe="player:level"` with `data-change="set(changed,true)"`. The first sample establishes the baseline. Up to 64 observers sample on page updates. Body timers use 50–10,000 ms intervals, default 1,000. Neither event carries gesture privileges. A toast needs direct activation and allows up to 120 characters, at most once per second.
- For repeated Minecraft widget keys use `data-action="menu.example@2"` for the second occurrence. A zero-based `#index` takes priority. Unqualified keys select the first occurrence. Use stable DOM IDs and `tabindex` for focus restoration. `disabled` and `data-enabled` constrain activation without overriding a vanilla restriction.
- A rule can set `"requires": "world:exists"` or a structured condition. A nonmatching rule yields to the next candidate at selection time. Use `data-if` for live changes.
- In developer mode, F8 shows source hints for expanded components and rows. Ctrl+F8 rereads the active page and its includes from the current pack manager. Failed compilation keeps the old document. Use F3+T for changed rules, definitions, files in archives or pack order. A full reload invalidates visits.

## Keys

Each row lists the prefix once. For example, read `game:version` and `world:hour`.

| Prefix | Fields |
| --- | --- |
| `game:` | `version loader loader_version mods mod_list packs pack_ids language fps scale width height fullscreen focused paused` |
| `memory:` | `used max percent` for JVM heap usage in MiB or integer percent |
| `clock:` | `year month day hour hour12 minute second unix_ms` for the local calendar or Unix milliseconds |
| `world:` | `exists singleplayer multiplayer server hardcore difficulty dimension dimension_name time daytime hour hour12 minute raining thundering clear snowing` |
| `player:` | `exists name avatar mode level hunger health position biome biome_name x y z direction hotbar max_health health_percent absorption saturation hunger_percent armor armor_percent experience experience_percent oxygen max_oxygen oxygen_percent sprinting sneaking swimming gliding using_item effect_count effects` |
| `screen:` | `id current title menu_title width height parent page tab rule loading` |

`game:width` and `height` are window dimensions. `screen:width` and `height` use GUI units. `screen:id` is a custom screen ID or the current native class name. `current` and `parent` report class names. `page` is the HTML page ID. `rule` reports the winning foreground rule only on a mounted page. It cannot decide its own entry. `screen:loading` is the integer server progress percentage on `LevelLoadingScreen` when available. Other screens including `ProgressScreen` have no such reading.

`world:time` uses the overworld clock. `daytime` and hour/minute use the default clock of the current level. Hour and minute strings are zero padded. `snowing` checks precipitation at the player. Translated biome and dimension names fall back to IDs. The player name can come from the local profile outside a world. Position components are block coordinates. The hotbar index starts at zero. Percentages clamp to 0–100. Armor uses 20 as its reference and experience percent measures progress within the current level.

| Key | Meaning |
| --- | --- |
| `keybind:key.jump` | Translated key currently assigned to a named mapping |
| `local:menu.singleplayer` | Existing translation by lower-case resource-compatible key |
| `mod:loaded/neoforge` | Whether a mod ID is loaded |
| `mod:name/neoforge` | Replace `name` with `id version description authors homepage icon` for metadata when supplied. The icon field holds metadata, not a file loader. |
| `effect:minecraft/speed` | Active effect by namespace and path |
| `inventory:count` or `inventory:count/minecraft/apple` | Sum of stack counts across player inventory slots, optionally filtered by item |
| `slot:selected/id` | Replace `selected` with `offhand`, `hovered` (container), `carried` (cursor) or a zero-based player inventory index. Fields are `present count id name max damage remaining percent`. The last four require durability. |
| `slot:0/tag/minecraft/swords` | Check item tag membership for a stack |
| `tag:item/minecraft/diamond/in/c/gems` | Check a registry entry against a tag. Use `block` instead of `item` for blocks. The first `/in/` separates entry and tag. |
| `mouse:x` / `mouse:y` | GUI coordinates from the mounted document |
| `hover:card` / `focus:card` / `enabled:card` / `visible:card` | State by DOM ID. `hover:*` detects a hit below the page root/body and `hover:button` includes native widgets. |
| `input:search` | Mounted input, textarea or select value. Password fields and native edit boxes are excluded. |
| `native:active/#0` | Native widget by zero-based widget index or native control key. Fields are `active label focus hover`. |
| `element:width/card` | DOM geometry by ID. Fields are `x y width height scroll_x scroll_y content_width content_height percent_x percent_y` in document units. |
| `scroll:credits` / `bottom:credits` | Tracked scroll progress from 0 to 1 or whether the end was reached |

`game:packs` is display text. `game:pack_ids` is an array. `game:mod_list` holds metadata objects. `player:effects` lists IDs in reverse natural effect order. Use an expression to read an array or object as text. `empty:demo:rows` checks for a missing provider result or an empty provider array.

## Conditions

Use compact comparisons such as `player:health_percent<25`, `!world:exists` or `screen:rule=demo:menu`. Equality defaults to exact text. Compact inequalities compare finite numbers. Compact truth excludes the empty string, `false` and `0`.

~~~html
<span data-if='{"type":"list","bind":"game:pack_ids","op":"contains","value":"file/demo.zip"}'>Demo</span>
<span data-if='{"bind":"var:score","type":"number","op":">=","value_bind":"var:goal","default":0}'>Done</span>
<span data-if='{"bind":{"op":"size","args":[{"bind":"list:team"}]},"value":2}'>Pair</span>
~~~

JSON supports `and` / `or` arrays, `not`, `{"mod":"neoforge","range":"[26,)"}` and registered `{"test":"demo:ready","value":"argument"}`. A comparison takes `bind`, an optional `default` for empty left values, `op` (default `=`), and `value` or a scalar `value_bind`. `string` supports `= == != contains starts_with ends_with truthy` and numeric inequalities. `number` compares finite numeric values using `= == != < <= > >=`. `boolean` expects true or false, ignoring case. `list` uses `contains` with `value` and matches a whole scalar item by text. Limit condition text to 4,096 characters, nesting to 12 and each logical array to 32 operands.

## Expressions

Use `{"bind":"key"}` to read a value, and `{"op":"name","args":[...]}` to transform it. Strings in `args` are literals. Results are never reinterpreted as expressions. Use nested `get` operations on structured providers or page lists for JSON queries.

| Operations | Arguments |
| --- | --- |
| `get field` | Array and zero-based index, or object and exact key |
| `size` | Array, object or text (Unicode code points) |
| `index_of contains` | Text and substring, or array and scalar. An optional third boolean makes array matching case insensitive. Missing indices return −1. `list_contains` requires an array. |
| `join concat` | Array and separator for `join`, multiple text arguments for `concat` |
| `trim lower upper local` | One string. `local` resolves a translation key. |
| `substring truncate` | Text, start and optional exclusive end for `substring`. Text and maximum length for `truncate`. Indices count code points. |
| `default` | Value and fallback for null or empty scalar |
| `add subtract multiply divide mod min max` | Two numbers |
| `round decimal` | One number for rounding to an integer. Number and 0–10 places for fixed decimal output with half-up rounding. |

Expressions are cached per page. Limits are 4,096 characters for source and scalar output, 12 JSON levels, 128 evaluated nodes and 32 arguments per operation. Array search and joining accept up to 256 entries. Numeric calculation rejects nonfinite inputs, division by zero and magnitudes over 10¹². Invalid expressions render empty and failed calculations leave previous variables intact.

## Actions and lists

`set(score,2)` writes a literal. Use `compute(score,{"op":"max","args":[0,{"bind":"var:score"}]})` for calculated assignments. `toggle`, `add`, `subtract`, `multiply`, `divide` and `unset` support the same scalar scopes. Bare keys default to `var:`. `session:` and `pref:` are namespaced by the page. Keys start with a letter or digit and allow letters, digits, dots, underscores and hyphens up to 64 ASCII characters. Page and session maps allow 128 entries each including internal state. Scalars allow 1,024 characters. Preferences allow 512 entries, 128 characters including the namespace per key, and 256 per value. Writes are batched over 100 client ticks.

~~~html
<body data-watch-list="team">
  <button data-click='list_set(team,["Alice","Bob"])'>Initialize</button>
  <button data-click='list_insert(team,0,"Ada")'>Insert</button>
  <button data-click='list_replace(team,0,"Sam")'>Replace</button>
  <button data-click="list_remove(team,0)">Remove</button>
  <button data-click="list_clear(team)">Clear</button>
  <span data-bind='{"op":"join","args":[{"bind":"list:team"},", "]}'></span>
</body>
~~~

Use `<as-list bind="list:team">` for templated rows. Keep the watch key identical to the action key. List actions operate on page-local JSON arrays, independent of scalar variables. Inserts allow the end index. Invalid indices or invalid JSON reject the entire mutation. Each list allows 256 entries and 8,192 serialized characters. Individual action arguments are limited to 2,048 characters. Use paged resource data or Java providers for larger sources.

## Form values and palettes

Use `data-bind-value` on an input, select or textarea. While focused, it keeps the user's current edit. Use `data-bind-checked` for checkbox state and `set(name,$checked)` for a boolean change. An ordinary form's `data-change` receives AUI change events unless it has a `data-observe` binding. Use a child fill bar with `data-bind-progress` to drive its CSS width from zero to `max` (default 100). A `title` is a fallback for the existing `data-tooltip` attribute.

~~~html
<input type="checkbox" data-bind-checked="var:compact" data-change="set(compact,$checked)">
<input id="search" data-bind-value="var:query" data-input="set(query,$input)">
<div style="width:120px"><div data-bind-progress="player:health_percent" max="100" style="height:4px;background:#348158"></div></div>
~~~

With `"palette": "example:paper"`, place `--ink: #173943;` inside a CSS rule in `assets/example/apricity_screens/palettes/paper.css`. Put `/* @palette */` inside a page style block. A registered Java palette has priority. Only six-digit color declarations are imported.

Find individual fields in the [data attribute reference](./data-attributes.md).
