---
title: 网络
sidebar_position: 7
---

# 网络

| 类 | 用途 |
| --- | --- |
| `NetworkManager` | `registerPayload(RegisterPayloadHandlersEvent)` 以协议版本 `"1"` 注册本库载荷；`create()` 返回空 `FriendlyByteBuf`。 |
| `AbilityStateChangePayload` | `(player, ability, enable)`：服务端通知客户端某个技能被启用或禁用，由 `ClientNetworkHelper#onAbilityStateChange` 处理。 |
| `AbilityKeybindingSyncPayload` | `(category)`：客户端通知服务端按下了某个分类的按键，由 `ServerNetworkHelper#onAbilityKeybindingSync` 处理。 |
| `TrailActionPayload` | `(data, action)`：实体 id 到拖尾 id 列表的映射加 `ActionType`，把服务端拖尾存储同步给客户端，由 `ClientNetworkHelper#onTrailAction` 处理。 |
| `ClientNetworkHelper` | 上述载荷的客户端处理。 |
| `ServerNetworkHelper` | 上述载荷的服务端处理。 |

所有载荷都是带 `TYPE` 与 `STREAM_CODEC` 的 `CustomPacketPayload` 记录，并通过 `MainThreadPayloadHandler` 在主线程派发。
