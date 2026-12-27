---
title: "theme · Dialogue theme"
sidebar_position: 16
---

A dialogue selects a theme by ID. Client presentation comes from the resource pack, separate from the data pack registry.

`data/example/npco/theme/lantern.json` → `example:lantern`

## Fields

| Field | Description |
| --- | --- |
| `backend` | builtin or apricityui, defaults to builtin |
| `page` | ApricityUI page path |
| `text_speed` | Characters per second, 1 to 400, default 30 |
| `colors` | Color map in #RRGGBB or #AARRGGBB |

## Example



```json title="data/example/npco/theme/lantern.json"
{
  "backend": "builtin",
  "text_speed": 30,
  "colors": {
    "text": "#F4EBD5"
  }
}
```
Use the settings above at `assets/example/npco/theme/lantern.json` in your client resource pack.
