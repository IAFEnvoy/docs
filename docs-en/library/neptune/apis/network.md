---
title: Networking
sidebar_position: 7
---

# Networking

| Class | Purpose |
| --- | --- |
| `NetworkManager` | `registerPayload(RegisterPayloadHandlersEvent)` registers the library's payloads under protocol version `"1"`; `create()` returns an empty `FriendlyByteBuf`. |
| `AbilityStateChangePayload` | `(player, ability, enable)` — server tells clients that an ability was toggled. Handled by `ClientNetworkHelper#onAbilityStateChange`. |
| `AbilityKeybindingSyncPayload` | `(category)` — client tells the server that a category key was pressed. Handled by `ServerNetworkHelper#onAbilityKeybindingSync`. |
| `TrailActionPayload` | `(data, action)` — map of entity id to trail ids plus an `ActionType`; syncs the server trail storage to clients. Handled by `ClientNetworkHelper#onTrailAction`. |
| `ClientNetworkHelper` | Client handlers for the payloads above. |
| `ServerNetworkHelper` | Server handlers for the payloads above. |

All payloads are `CustomPacketPayload` records with a `TYPE` and a `STREAM_CODEC`, and are dispatched on the main thread through `MainThreadPayloadHandler`.
