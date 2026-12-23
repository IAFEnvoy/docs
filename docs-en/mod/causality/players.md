---
title: Player commands and books
description: Check your timeline, set a name for the record, enter a tournament and read published history.
sidebar_position: 2
---

## Check the current world

```mcfunction
/causality status
/causality time
/causality name set 沈舟
/causality name
/causality name reset
```

`status` reports the active timeline and your rule count, not the global event count. `time` shows the calendar date. If the timeline enables names, `name set` sets your byline (16 characters by default). `reset` restores the profile fallback. Neither operation renames your account or rewrites previously published text.

## Enter the harbor cup

Select `example:cup` from the [full example pack](./index.md). These are alternatives at different stages, not a sequence to run together.

|Command|When to use it|
|---|---|
|`/causality choose example:enter`|Enter while registration is open|
|`/causality choose example:leave`|Withdraw before play begins|
|`/causality choose example:claim`|After three rounds, the winner can claim one gold ingot|

Registration lasts 1,200 logical ticks. Fewer than four entrants cause one extension, then cancellation if still short. `example:paid` holds two ordinary emeralds per entrant. Run `/causality refund` after withdrawal or cancellation. For a solo test, `example:festival` needs no player entrants.

## Buy, borrow and return

1. Use `/causality book` to check authors, prices and loan terms. If the command is absent, check whether this timeline defines history.
2. In the cup example, `/causality book buy` spends two ordinary emeralds on the primary author's first volume. Use `/causality book buy example:boatman 1` to choose an author. No matching material means no charge.
3. Alternatively, carry an ordinary book and run `/causality book borrow`. Use the loan copy in the air to read it. The loan follows the item. Even after expiry, hold it in your main hand and run `/causality book return` to recover the ordinary book.

Books show only published material. See [Book indexes](./books.md) to create your own items.
