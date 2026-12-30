---
title: Components, lists and Markdown
description: Build localized cards from JSON and publish a guide in a client pack.
slug: /mod/apricity-screens/composition
sidebar_position: 4
---

Start with the [Fieldnotes ZIP](../json/screens.md) and edit a folder copy. Here is the layout for the `fieldnotes` namespace. All `as-` directives use quoted attributes. Supply resource IDs without extensions.

```text
pack.mcmeta
assets/
  apricityui/apricity/fieldnotes/rowan.png
  fieldnotes/
    lang/en_us.json
    apricity_screens/
      rules/title.json
      screens/contributors.json
      pages/contributors.html
      components/people.html
      components/zh_cn/contributors.html
      templates/sheet.html
      styles/paper.css
      data/contributors.json
      data/zh_cn/contributors.json
      documents/guide.md
```

## Share a layout

Put `<as-style src="fieldnotes:paper"/>` in the page head to embed `styles/paper.css` once per compilation. Use CSS variables on `body` for colors. Prefix component selectors with a wrapper class because CSS applies to the whole document.

```html title="templates/box.html"
<div class="survey-box" id="{{scope}}-box">
  <div>{{title|Notice}}</div>
  <as-slot>Nothing here yet.</as-slot>
</div>
```

```html title="Inside a page body"
<as-template src="fieldnotes:box" title="Survey">
  <as-component src="fieldnotes:people">Roster unavailable</as-component>
</as-template>
```

Template and component parameters are local. Slot content uses the caller’s scope. The nested text is the fallback for a missing component. Pass a different namespace in `src` to share files between installed packs. The compiler tries a language subfolder first, then the unqualified file. Each lookup uses Minecraft pack precedence. Override localized variants explicitly. Reference cycles and duplicate IDs reject the page. Use `{{scope}}` in repeated IDs.

## Add a contributor

Append a record to `groups[].members` in both roster files. Update its role and description for each language. Save the avatar as `assets/apricityui/apricity/fieldnotes/pine.png`. Omit `website` to hide the link.

```json
{
  "name": "Pine",
  "role": "Cartography",
  "description": "Drew the lake map.",
  "avatar": "/fieldnotes/pine.png",
  "website": "https://example.org/pine"
}
```

The sample’s `components/people.html` uses the following pattern. The loop index starts at zero on each page. Substitutions are HTML escaped. Keep action names and resource paths under the pack author’s control.

```html
<as-list src="fieldnotes:contributors" path="groups" as="g">
  <div>{{g.name}}</div>
  <as-list path="g.members" as="m" sort="name" size="16">
    <img src="{{m.avatar}}" style="width:24px;height:24px">
    <div>{{m.index}}. {{m.name|Anonymous}}</div>
    <as-if path="m.website">
      <div data-click="open_url({{m.website}})">Website</div>
    </as-if>
    <as-empty>No members</as-empty>
  </as-list>
</as-list>
```

| Attribute | Selection behavior |
| --- | --- |
| `src`, `bind`, `path` | JSON file, structured provider or local array. Use dotted `path` for nested fields, omit for a root array. |
| `as` | Alias, defaults to `item` |
| `filter`, `equals` | Match a field’s string value. Default match is `true`. |
| `search`, `search-by` | Case-insensitive substring across direct scalar fields or one field |
| `sort`, `order` | Sort by field, ascending unless `desc` |
| `group` | Create groups with `name` and `members` before paging |
| `page`, `size` | Zero-based page, 32 rows by default, 1–128 per page |

`as-if` checks a scalar at expansion. Empty values, `0` and `false` hide it. Use `equals` for an exact match. Use `data-if` for live changes. For large lists, set `page="{{page|0}}"`, change the variable and call `refresh()`. The sample mod index uses `bind="game:mod_list"`. Recompiling on every frame wastes work.

The compiler limits a JSON file to 4 MiB, an input array to 50,000 entries, and one expansion to 512 rendered rows, 8,192 tags and 1 MiB of markup. Nested loops share these limits. Split large groups or page the inner list.

## Write a guide

```html
<div data-scroll="guide" style="height:65vh;overflow-y:auto">
  <as-markdown src="fieldnotes:guide" toc="true"/>
</div>
```

Edit `documents/guide.md` or `documents/zh_cn/guide.md`. Use headings, paragraphs, emphasis, ordered or unordered lists, quotes, rules, inline and fenced code, and pipe tables. Write `![Map](fieldnotes:textures/map.png)` for a local PNG. Give `.as-image` explicit dimensions. Raw HTML is escaped. Use HTTPS for external links and `[Return](#trail-map)` for a heading named Trail map. Assign a unique `prefix` when embedding several documents.

Style `.as-markdown`, `.as-heading`, `.as-table`, `.as-link` and `.as-toc` in shared CSS. Reload with `F3+T`. If no content appears, verify the active language, path, spelling and current page number before checking the [log](./debug.md).

## Scoped data and paging

~~~html
<as-data src="example:guide" as="guide">
  <h2>{{guide.title}}</h2>
  <as-list path="guide.entries" as="row" size="12" page="{{page|0}}" clamp="true" pager="nav">
    <div>{{row.name}}</div>
  </as-list>
  <button data-enabled="{{nav.next}}" data-click='[{"action":"add","value":"page,1"},{"action":"refresh"}]'>→</button>
</as-data>
~~~

Store the object in `assets/example/apricity_screens/data/guide.json`. Supply a `title` and an `entries` array with a `name` per object. A pager exposes `page`, `pages`, `total`, `next` and `previous` after its list in the same scope. Clamping uses the last available page when a filter reduces the result. Reset your page variable when the search changes. Without `clamp` older packs retain empty out-of-range pages.
