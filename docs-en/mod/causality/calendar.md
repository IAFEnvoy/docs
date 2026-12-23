---
title: Calendars and time skips
description: Configure time scales and eras and check periodic events during a skip.
sidebar_position: 5
---

## Advance a timeline

Select the [example](./index.md) `example:retreat`. Check `/causality time`, then have an administrator run `/causality skip 2y`. After the skip, export the graph and find `gather`, `refine` and `open`. Herbs accumulate monthly. A yearly check seals the furnace only if twelve herbs are available. It opens three days later. If it just closed, advance another `3d`.

:::warning
A skip advances **the shared Causality timeline** for all players. It does not accelerate vanilla daylight, crops or other mods. Players can still move. The progress bar measures logical time, not real time remaining. `/causality skip cancel` stops further progress without undoing completed events.
:::

## How long is a year?

The profile's `calendar` selects the date rules. Its `simulation` sets the rate. These files belong to the same example.

```json title="data/example/causality/calendar/retreat.json"
{
  "system": {
    "type": "causality:fixed",
    "ticks_per_day": 20,
    "days_per_month": 30,
    "months_per_year": 12
  },
  "epoch": {
    "month": 1,
    "day": 1
  },
  "eras": [
    {
      "id": "initial",
      "name": "初始",
      "start_year": -999
    }
  ]
}
```

```json title="data/example/causality/simulation/accelerated.json"
{
  "provider": "causality:dimension",
  "region_chunks": 16,
  "sample_ticks": 20,
  "world_ticks": 0,
  "time_scale": {
    "rate": 3,
    "divisor": 2
  }
}
```

Here a year lasts `20 × 30 × 12 = 7200` logical ticks. With `rate: 3` and `divisor: 2`, two regular server ticks advance the timeline by three logical ticks. `world_ticks: 0` disables the periodic `causality:world_tick` signal, not the clock.

Use a positive logical tick count or one unit such as `20t`, `3d`, `6mo` or `1y` for `skip`, delays, history offsets (`before`) and intervals (`every`). Do not combine units as `1y6mo`. World and object intervals align to the start of play. A skip handles intervals and due jobs without taking new live samples.

## Month ends and eras

- `example:gregorian`: starting on January 31 in a leap year, two successive `1mo` skips land on February 29 and March 29. A monthly event anchored to January 31 still lands on March 31.
- `eras` defines starting years. `example:cycle` also uses `reform.names` to reference `data/example/saturn/name_pool/dynasties.json`. The default `min_years` of 3,000 full years is a minimum interval, not a recurring trigger. Omit `reform` to disable dynamic eras. Era changes do not move past events.
