---
title: "theme · 对话主题"
sidebar_position: 16
---

对话通过 theme 选择主题。客户端从资源包读取表现设置，同名数据包条目与客户端资源分属不同目录。

`data/example/npco/theme/lantern.json` → `example:lantern`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `backend` | builtin 或 apricityui，默认 builtin |
| `page` | ApricityUI 页面路径 |
| `text_speed` | 每秒 1 到 400 字符，默认 30 |
| `colors` | 颜色映射，使用 #RRGGBB 或 #AARRGGBB |

## 示例



```json title="data/example/npco/theme/lantern.json"
{
  "backend": "builtin",
  "text_speed": 30,
  "colors": {
    "text": "#F4EBD5"
  }
}
```
客户端资源路径为 `assets/example/npco/theme/lantern.json`，可使用上面的设置。
