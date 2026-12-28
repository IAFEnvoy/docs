---
title: "Sign-in reward"
sidebar_position: 3
---

Registry `system:signin_reward` supplies complete bundles for fixed cycles, offline valuation and model selection. The data pack sets the amounts.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | Translation-key string or text component | no | Empty component | An enabled entry must have a non-empty name; a string is used directly as a translation key. |
| `items` | ItemStackTemplate array | No | `[]` | Up to 36 entries. |
| `contents` | SpaceStack array | No | `[]` | Up to 36 entries. Enabled bundles need at least one entry across the two arrays. |
| `offline_value` | Positive number | No | Sum of item values | Overrides the entire bundle value. Required for offline valuation of experience, currency or unpriced items. |
| `enabled` | Boolean | no | `true` | false can be used to disable an older entry that is overridden. |

## Example

```json title="data/example/system/signin_reward/mining.json"
{
  "label": "example.reward.mining",
  "items": [
    {
      "id": "minecraft:torch",
      "count": 16
    },
    {
      "id": "minecraft:bread",
      "count": 4
    }
  ]
}
```

## Adding to the default directory

```json title="data/system/tags/system/signin_reward/default.json"
{
  "replace": false,
  "values": [
    "example:mining"
  ]
}
```

You can also create your own tag and reference it from the rewards of the [sign-in module](../types/module/signin.md). Adding only a reward file does not automatically put it into the candidate set of the default system. Credited rewards retain their original snapshots.

Name strings reference translation keys supplied by a client resource pack; use `{"text":"Torch supplies"}` for literal text. See [Text and translations](./index.md#translated-text).
