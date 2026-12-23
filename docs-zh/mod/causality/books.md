---
title: 前史与史书索引
description: 配置入世前的章节，使用物品组件按作者、时间段和版次读取史书。
sidebar_position: 6
---

## 写入前史

在 `example:retreat` 时间线中，`history.definition` 为 `example:retreat`。下面的章节发生在入世前一百年，`before` 是向过去偏移的正时长。

```json title="data/example/causality/history/retreat.json"
{
  "title": "山中岁月",
  "author": "守山人",
  "price": 1,
  "chapters": [
    {
      "id": "example:founding",
      "before": "100y",
      "choices": [
        {
          "text": "山门初立，弟子开辟药圃。"
        }
      ]
    }
  ]
}
```

世界初始化时按时间与章节 ID 排序，根据种子从每章的 `choices` 选取内容。选项可发送信号，让过去的决定影响后续事件。运行期间使用 `causality:chronicle` 发布文字；并非所有后台事件都能在书中读到。

## 给物品添加索引

切换到另一个新世界，选择 `example:cup`。下面的作者属于该方案，不是上面的守山人。用有 `/give` 权限的玩家执行：

```mcfunction
/give @s minecraft:book[causality:book_index={author:"example:boatman",from:-2400L,to:-1L}]
```

主手持书对空使用，读取当前世界中该作者从第 `-2400` 到第 `-1` 逻辑刻的公开内容。组件是查询条件，不是正文副本。

|字段|含义与默认值|
|---|---|
|`author`|必填，作者资源 ID，不是显示名或玩家 UUID|
|`from`、`to`|两端均含，入世为 0；省略不限制相应端点，不读未来|
|`edition`|可选，最后纳入的事件序号，区分同刻的不同版次|
|`volume`|默认 1，每卷 64 条材料，页数由客户端排版决定|
|`expires`|到此刻起不能打开，默认永久有效|

## 从其他模组创建

在组件注册完成后对实际输出的物品栈调用：

```java
import com.iafenvoy.causality.data.history.BookIndex;
import net.minecraft.resources.Identifier;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;

// Inside the item factory:
var index = new BookIndex(Identifier.parse("example:boatman"), -2400L, -1L);
var book = new ItemStack(Items.BOOK);
index.apply(book);
```

推荐用没有其他对空使用行为的物品。原版讲台、书架和成书复制不会自动解析这个组件。普通玩家见[购买与借阅](./players.md)。
