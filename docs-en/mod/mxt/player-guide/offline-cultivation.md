---
title: Cultivation and Offline Retreats
---

To keep cultivating after logout, find a place where you can sustain your method. Wait for one successful settlement, then disconnect while still meditating.

## Start and stop cultivation

1. Press **C** at a suitable location in your pack. If nothing happens, check your [key bindings](./keys-and-wheel.md) and the requirements for your method.
2. Watch the [resource bar and panels](./hud.md). Recovery fills the resource first. Overflow then becomes progress. If you have permission, use `/mxt cultivate status` to check the active method and progress.
3. Press **C** again to stop. Some methods have a cooldown before you can start again.

Your pack sets the available methods, costs and settlement intervals. The highest-priority eligible method wins. The resource bar can move between settlements.

## Try an offline retreat

1. Record your resources and progress. Disconnect while meditating. **Do not press C to stop first.**
2. Keep another player connected so an empty server does not pause. One minute at normal speed gives about 1,200 server ticks. Actual gains depend on resource levels, aura shares and conditions.
3. Reconnect and check the retreat message and progress. If cultivation is still active, it continues until you press **C** or a stop condition occurs. If it stopped, check conditions and costs.

Retreats use the active method without an extra switch. The server processes the session each tick and applies the result on login. Closing a single-player world stops its integrated server. Opening it the next day gives no credit for the time it was closed.

## Why do gains vary?

- **Ticking chunk.** Other players can see the retreat avatar. It reports local conditions and the cultivator shares aura with nearby consumers. Have another player meditate nearby and compare the results.
- **Unloaded chunk.** Retreats do not force chunks to load. The server uses cached conditions and the last valid allocation. Disconnecting immediately may leave you without a share. Wait for a successful settlement first.
- **Resources rise but progress stalls.** Check whether the resource is full and whether you reached a realm cap. If cultivation stopped, check the environment, continuation condition and shared pool.
- **An add-on pauses progress.** Canceled offline ticks are skipped. If an add-on blocks recovery, the session remains held across logins until the add-on explicitly retries it. Ask the server owner to check the recovery status.
