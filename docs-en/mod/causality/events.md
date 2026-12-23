---
title: Events, conditions and scheduling
description: Follow a match that can be postponed or cancelled to learn how signals, facts and schedules interact.
sidebar_position: 4
---

## Compare three outcomes

Create a world using `example:festival` from the [full pack](./index.md). The rules are in `data/example/causality/event/games.json`. Time starts with the first player. Test in separate worlds or pick one path. Sending signals requires administrator permissions.

|Before the deadline|What to check|
|---|---|
|Do nothing|After 1,200 logical ticks, look for `example:finish` and its result|
|`/causality signal example:delay`|The new deadline replaces the old one. Only one delay is allowed|
|`/causality signal example:storm`|The schedule is cancelled and the phase becomes `cancelled`. No winner is selected|

Compare the [graphs](./administration.md) with `/causality export`. Cancellation affects pending work, not committed events.

## Read a rule

This effect from `games.json` belongs in a rule's `then` array.

```json
{
  "type": "causality:schedule",
  "key": "deadline",
  "delay": 1200,
  "signal": "example:finish"
}
```

Use `key` for the schedule name, `delay` for the wait time and `signal` for the signal to send when due. Field order does not matter. Scheduling the same name again replaces the previous job for that subject and event definition. Provide a rule for the due signal.

- `scope.kind` selects the subject. Use `world` for a shared score and `player` for separate visits. Facts with the same name in different event definitions are independent.
- `on` listens for a signal. `causality:world_ready` runs at initialization only; `causality:player_ready` runs on each login. For periodic rules, see [Calendars](./calendar.md).
- `when` filters matches. `causality:fact` checks equality and `causality:ge` tests a lower bound. Effects in `then` run in order: `causality:set` assigns, `causality:add` adjusts a number and `causality:emit` sends a signal.

## Parallel editions

Use `causality:instance` for separate rosters, results and claims. `series` identifies the series, `key` separates parallel runs and `edition` identifies a particular edition. In a due handler use `key: "$due"` to target the instance that actually expired rather than the most recent one. Do not mix per-player and whole-edition claims.
