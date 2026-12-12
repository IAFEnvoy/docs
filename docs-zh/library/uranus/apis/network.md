---
title: 网络
sidebar_position: 6
---

# 网络

| 类 | 用途 |
| --- | --- |
| `NetworkHandler` | `registerPayloads(RegisterPayloadHandlersEvent)` 注册本库载荷。 |
| `AnimationPayload` | `(entityID, index)`，告诉客户端播放哪条动画。 |
| `ClientNetworkHandlers` | 客户端处理：`onAnimation` 把载荷应用到实体。 |

该载荷由 `AnimationHandler` 发送，模组通常不需要自己发。
