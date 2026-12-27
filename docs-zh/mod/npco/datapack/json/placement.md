---
title: "placement · 固定放置"
sidebar_position: 5
---

给固定柜台配置一位常驻人物。需要第二个柜台时建立新放置文件并引用另一个锚点。

`data/harbor/npco/placement/baker.json` → `harbor:baker`

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `actor` / `anchor` | 角色 ID 和锚点 ID |
| `behavior` | 可指定此位置使用的行为 |
| `bindings` | 按局部名称绑定服务，示例 counter 指向面包商店 |

## 示例

来自内置雾港数据。另存副本时使用自己的命名空间。

```json title="data/harbor/npco/placement/baker.json"
{
  "actor": "harbor:baker",
  "anchor": "harbor:bakery",
  "behavior": "harbor:stand",
  "bindings": {
    "counter": {
      "type": "shop",
      "id": "harbor:bread"
    }
  }
}
```
