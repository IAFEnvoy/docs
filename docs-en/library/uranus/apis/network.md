---
title: Networking
sidebar_position: 6
---

# Networking

| Class | Purpose |
| --- | --- |
| `NetworkHandler` | `registerPayloads(RegisterPayloadHandlersEvent)` registers the library payloads. |
| `AnimationPayload` | `(entityID, index)` pair that tells clients which animation to play. |
| `ClientNetworkHandlers` | Client handler: `onAnimation` applies the payload to the entity. |

`AnimationHandler` sends this payload; mods normally do not send it directly.
