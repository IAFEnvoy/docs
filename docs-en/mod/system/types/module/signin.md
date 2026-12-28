---
title: "Daily sign-in"
sidebar_position: 10
---

`system:signin`

Provides sign-in, reward selection and reward crediting.

This type is written into the `server` object of a module definition, with `type` selecting the implementation. A system's `modules` reference module configuration IDs and cannot hold implementation type objects directly. For the common structure see [Module definition](../../data/module.md).

## JSON fields

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | Resource ID | yes | — | `system:signin` |
| `rewards` | ID, #tag or mixed array | no | omitted | Optional sign-in reward IDs, #tags or a mixed array. |
| `progression_profile` | [Progression profile](../../data/progression-profile.md) ID | No | Uses `offline` | Offline selection uses this shared profile when set. The bundled module references `system:default`. |
| `offline` | Object | No | P90, factors of 0.8 and 1.3, recipes included | Set `percentile`, `lower_factor`, `upper_factor` and `recipes` inline when no shared profile is referenced. |
| `excluded_rewards` | ID array | No | `[]` | Up to 4096 IDs. Exclusions override this instance's allowlist. |
| `overpowered_progression_profile` | Profile ID | No | Omitted | Enables local Overpowered selection. The bundled instance uses `system:overpowered_signin`. |
| `automatic` | Boolean | No | `true` | Enables online automatic sign-in in Overpowered mode. Manual sign-in remains available. |
| `rules.daily_cycle` | ID array | No | `[]` | Up to 366 entries in normal mode. Only successful sign-ins advance the cycle. Unavailable rewards block the current step. |
| `rules.milestones` | Array | No | `[]` | Up to 128 entries with unique `id`, `metric` (`total`, `streak`, `week` or `month`), positive integer `target` and `reward`. |

Use `/signin` in System or query with `/signin_status`. Omitting `rewards` leaves the catalog unrestricted. An empty array permits nothing. System rechecks the selected instance's rewards and conditions at credit time. All modes and instances share one sign-in per day. After a server time zone change both zones must reach a new date. Automatic sign-in skips missed offline days.

## JSON example

```json
{
  "type": "system:signin",
  "rewards": "#system:default",
  "progression_profile": "system:default"
}
```

This example is the `server` value of a module definition; the complete file can also set `client` and `order`.

## Java entry point

`com.iafenvoy.system.module.builtin.SignInSystemModule`. This page is based on the Codec in the current 26.1.2 source.
