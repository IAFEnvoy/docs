---
title: Prehistory and book indexes
description: Define chapters before play begins and query publications by author, date range and edition.
sidebar_position: 6
---

## Write prehistory

The `example:retreat` profile sets `history.definition` to `example:retreat`. The chapter below takes place a hundred years before play begins. `before` is a positive offset into the past.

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

Initialization sorts chapters by time and ID and uses the seed to pick from each chapter's `choices`. A choice can send a signal so that earlier decisions affect later events. Use `causality:chronicle` to publish text during play. The book does not expose every internal event.

## Add an index to an item

In a separate new world, choose `example:cup`. The author below belongs to that profile, not the retreat example. As a player with permission to use `/give`, run:

```mcfunction
/give @s minecraft:book[causality:book_index={author:"example:boatman",from:-2400L,to:-1L}]
```

Hold the book and use it in the air. It requests this author's published material from logical tick `-2400` through `-1` in the current world. The component stores a query, not a copy of the text.

|Field|Meaning and default|
|---|---|
|`author`|Required author ID, not a display name or player UUID|
|`from`, `to`|Inclusive bounds. Play begins at 0. Omit either bound to leave it open. Future records are never included|
|`edition`|Optional inclusive event sequence limit, even within one tick|
|`volume`|Defaults to 1. Each volume contains up to 64 entries, not 64 pages|
|`expires`|First tick when the item can no longer be opened. No expiry by default|

## Create a book in another mod

After component registration, apply the index to the output stack:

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

Choose a carrier without a conflicting use action. Vanilla lecterns, bookshelves and written-book copying do not interpret this index. See [buying and borrowing](./players.md) for player commands.
