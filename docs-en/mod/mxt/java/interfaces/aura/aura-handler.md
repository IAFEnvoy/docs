---
title: AuraHandler
---

`com.iafenvoy.mxt.api.AuraHandler` exposes aura inventories through NeoForge transactions. Stores identify aura types by `Holder<Aura>` and accept finite, non-negative `double` amounts. `insert` and `extract` return the amount moved. A result of `0.0` indicates that the balance stayed the same.

## Lookup and registration

| Capability | Context |
| --- | --- |
| `MxtCapabilities.BLOCK_AURA` | `BlockContext` can carry the access direction and the actor. Use `MxtCapabilities.findBlock(level, pos, side, actor)` to query a loaded position. |
| `MxtCapabilities.ITEM_AURA` | `ItemContext` carries the `ItemAccess`, level, optional actor and storage identity. Use `MxtCapabilities.findItem(stack, context)` to query the capability of the stack currently held by that access. |

Both capabilities use the ID `mxt:aura_handler`. Add-ons can register providers for existing blocks, block entity types or items through NeoForge's `RegisterCapabilitiesEvent`. Item providers write through the `ItemAccess` for the slot. `ItemContext.forHand(player, hand)` binds the player's current hand slot. Automated callers may pass `null` for the actor.

## Storage and transactions

- `getAuras()` returns the aura types stored or accepted. `getAmount(aura)` reads the balance. `getCapacity(aura)` reports a capacity hint and can return positive infinity for unlimited storage.
- `storageIdentity(aura)` identifies the physical store. Wrappers for the same slot or pool must return equal identities. Transfer helpers use this identity to reject self-transfers.
- Query, mutate and close the transaction on the thread that owns the inventory. Snapshot state through a stable `SnapshotJournal` before writing. Perform inventory sync, completion actions and drops after the root transaction commits.
- `AuraHandlerUtil.move(source, target, aura, amount, exact, simulate, parent)` debits and credits in one transaction. `exact` requires the full amount. `simulate` reports the result and rolls back. Pass `null` as `parent` to let the helper manage its own root transaction.

The spirit crafting table exposes its recipe buffer. Display stands forward deposits to the displayed item's capability and accept zero aura when empty. Spirit vessels accept deposits through their capability. Use `AuraHandlerUtil.insert` and `AuraHandlerUtil.extract` to simulate a change or require an exact amount on a single inventory.
