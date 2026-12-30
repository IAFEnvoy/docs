---
title: 组件、列表与 Markdown
description: 用 JSON 制作多语言卡片，并在客户端资源包中编写指南。
slug: /mod/apricity-screens/composition
sidebar_position: 4
---

解压 [Fieldnotes 示例包](../json/screens.md)，在文件夹副本中编辑。下图展示 `fieldnotes` 命名空间的目录结构。所有 `as-` 指令的属性值都要加引号，引用资源 ID 时省略扩展名。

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

## 复用布局

在页面头部放入 `<as-style src="fieldnotes:paper"/>`，每次编译只嵌入一次 `styles/paper.css`。在 `body` 上使用 CSS 变量定义配色。样式对整页生效，建议在组件选择器前加上外层容器的类名。

```html title="templates/box.html"
<div class="survey-box" id="{{scope}}-box">
  <div>{{title|通知}}</div>
  <as-slot>暂无内容。</as-slot>
</div>
```

```html title="放在页面 body 中"
<as-template src="fieldnotes:box" title="考察">
  <as-component src="fieldnotes:people">名单不可用</as-component>
</as-template>
```

模板和组件的参数在局部生效。插槽内容使用调用方作用域。组件缺失时使用标签内的备用内容。可在 `src` 中指定其他命名空间，复用已安装资源包的文件。编译器先尝试语言子目录，再读取通用文件，每次查找都遵循资源包优先级。覆盖时记得同时覆盖语言变体。循环引用和重复 ID 会导致页面被拒绝，在重复元素中使用 `{{scope}}` 区分 ID。

## 添加贡献者

在两份名单文件的 `groups[].members` 中各添加一条记录，按语言填写职责和简介。将头像保存为 `assets/apricityui/apricity/fieldnotes/pine.png`。省略 `website` 即可隐藏链接。

```json
{
  "name": "Pine",
  "role": "地图绘制",
  "description": "绘制湖区地图。",
  "avatar": "/fieldnotes/pine.png",
  "website": "https://example.org/pine"
}
```

示例的 `components/people.html` 使用下列结构。每页索引从零开始。插值会进行 HTML 转义。动作名和资源路径应由作者控制。

```html
<as-list src="fieldnotes:contributors" path="groups" as="g">
  <div>{{g.name}}</div>
  <as-list path="g.members" as="m" sort="name" size="16">
    <img src="{{m.avatar}}" style="width:24px;height:24px">
    <div>{{m.index}}. {{m.name|匿名}}</div>
    <as-if path="m.website">
      <div data-click="open_url({{m.website}})">主页</div>
    </as-if>
    <as-empty>暂无成员</as-empty>
  </as-list>
</as-list>
```

| 属性 | 筛选与输出规则 |
| --- | --- |
| `src`、`bind`、`path` | 分别指定 JSON 文件、结构化提供者或局部数组。`path` 使用点号读取嵌套字段，根数组可省略。 |
| `as` | 别名，默认 `item` |
| `filter`、`equals` | 将字段按字符串精确匹配，默认匹配 `true` |
| `search`、`search-by` | 忽略大小写，在直接标量字段或指定字段中搜索子串 |
| `sort`、`order` | 按字段升序排列，指定 `desc` 改为降序 |
| `group` | 分页前生成带有 `name` 与 `members` 的分组 |
| `page`、`size` | 页码从零开始，默认每页 32 条，范围 1 至 128 |

`as-if` 在展开时检查标量，空值、`0` 和 `false` 隐藏内容。可用 `equals` 精确匹配。实时显隐使用 `data-if`。长列表设置 `page="{{page|0}}"`，修改变量后调用 `refresh()`。示例的模组列表使用 `bind="game:mod_list"`。避免每帧重新编译。

单个 JSON 文件上限 4 MiB，单个输入数组最多 50,000 条。一次展开最多渲染 512 行、8,192 个标签和 1 MiB 的标记内容。嵌套循环共享这些限制。分组过大时拆分组或给内层列表分页。

## 编写指南

```html
<div data-scroll="guide" style="height:65vh;overflow-y:auto">
  <as-markdown src="fieldnotes:guide" toc="true"/>
</div>
```

编辑 `documents/guide.md` 或 `documents/zh_cn/guide.md`。支持标题、段落、强调、有序和无序列表、引用、分隔线、行内代码、围栏代码块与竖线表格。用 `![地图](fieldnotes:textures/map.png)` 引用本地 PNG，为 `.as-image` 指定尺寸。原始 HTML 会转义。外链使用 HTTPS，`[返回](#路线图)` 跳转到名为“路线图”的标题。嵌入多篇文档时，分别指定不同的 `prefix`。

在公共 CSS 中设置 `.as-markdown`、`.as-heading`、`.as-table`、`.as-link` 和 `.as-toc`。按 `F3+T` 重载。页面为空时先核对当前语言、路径、拼写和页码，再[检查日志](./debug.md)。

## 局部数据与分页

~~~html
<as-data src="example:guide" as="guide">
  <h2>{{guide.title}}</h2>
  <as-list path="guide.entries" as="row" size="12" page="{{page|0}}" clamp="true" pager="nav">
    <div>{{row.name}}</div>
  </as-list>
  <button data-enabled="{{nav.next}}" data-click='[{"action":"add","value":"page,1"},{"action":"refresh"}]'>→</button>
</as-data>
~~~

对象放在 `assets/example/apricity_screens/data/guide.json`，提供 `title` 及 `entries` 数组，各项具有 `name`。列表之后的同级作用域可读取分页器的 `page`、`pages`、`total`、`next`、`previous`。开启 `clamp` 后，筛选导致页码越界时展示末页。搜索改变时请重置页码变量。不设置 `clamp` 时，旧包仍会在越界时展示空页。
