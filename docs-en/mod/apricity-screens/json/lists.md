---
title: List data
sidebar_position: 3
---

Save the roster as `assets/example/apricity_screens/data/team.json`. In HTML, use `src="example:team"` without the directory or extension. This example targets Apricity Screens 1.0-beta.4.

```json
{
  "groups": [
    {
      "name": "Design",
      "members": [
        {"name": "Rowan", "role": "Illustration"},
        {"name": "Pine", "role": "Layout"}
      ]
    }
  ]
}
```

```html
<as-list src="example:team" path="groups" as="g">
  <div>{{g.name}}</div>
  <as-list path="g.members" as="m" sort="name" size="16">
    <div>{{m.name}} · {{m.role|—}}</div>
    <as-empty>—</as-empty>
  </as-list>
</as-list>
```

The example defines its own `groups` and `members` keys. Update `path` if you rename them. The outer alias `g` refers to the current group and `m` to the current member. A missing `role` displays a dash. An empty member array displays the contents of `as-empty`.

Reload resources with F3+T and open the page. Pine should appear before Rowan. For more than 16 members per group, [add paging controls](../tutorial/composition.md). To localize the roster, put a complete copy with the same structure in `data/zh_cn/team.json`.
