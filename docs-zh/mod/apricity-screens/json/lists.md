---
title: 列表数据
sidebar_position: 3
---

将名单保存到 `assets/example/apricity_screens/data/team.json`。在 HTML 中用 `src="example:team"` 读取文件，省略目录与扩展名。以下示例适用于 Apricity Screens 1.0-beta.4。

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

`groups` 和 `members` 是示例自定义的字段。修改字段名时同步调整 `path`。外层的 `g` 指向当前分组，内层的 `m` 指向当前成员。缺少 `role` 时显示破折号，成员数组为空时显示 `as-empty` 的内容。

按 F3+T 重载资源，打开页面后应先看到 Pine，再看到 Rowan。若名单超过 16 人，参照[组件与分页](../tutorial/composition.md)添加翻页控件。要提供中文版，可在 `data/zh_cn/team.json` 中放入结构相同的完整名单。
