---
title: Entities
sidebar_position: 4
---

# Entities

## Collisions

| Class | Purpose |
| --- | --- |
| `ICustomCollisions` | Marker on an entity that resolves block collisions itself. |
| `CustomCollisionsNavigator` | `GroundPathNavigation` for such entities. |
| `CustomCollisionsNodeProcessor` | Node evaluator used by the navigator above. |
| `CustomCollisionsBlockCollisions` | Iterator of collision shapes for the same entities. |

## Path finding

The asynchronous A* implementation is in `com.iafenvoy.uranus.object.entity.pathfinding.raycoms` and runs its jobs on a shared executor.

| Class | Purpose |
| --- | --- |
| `AdvancedPathNavigate` | `PathNavigation` replacement; constructs jobs, tracks the destination and ticks them. `MovementType` selects the job flavour. |
| `AbstractAdvancedPathNavigate` | Base with `moveToXYZ`, `moveAwayFromXYZ`, `moveToLivingEntity`, `moveToRandomPos` and `RestrictionType`. |
| `PathResult` | Handle of one job: `isInProgress`, `hasPath`, `getPath`, `getStatus`, `startJob`. |
| `AbstractPathJob`, `PathJobMoveToLocation`, `PathJobMoveAwayFromLocation`, `PathJobRandomPos` | The job implementations. |
| `MNode`, `PathPointExtended` | Search node and the node stored in the resulting path. |
| `PathingOptions` | Flags for doors, rails, vines, swimming, climbing and flying. |
| `PathingStuckHandler` | Stuck recovery: block breaking, ladders, leaf bridges, teleport and damage. |
| `ChunkCache`, `SurfaceType`, `Pathfinding`, `PathfindingConstants` | Chunk snapshot, surface classification, shared executor and direction constants. |
| `PathFindingStatus` | Status of a job. |
| `IAdvancedPathingMob`, `IPassabilityNavigator`, `IStuckHandler`, `ITallWalker`, `ICustomSizeNavigator` | Hooks implemented by entities or third-party path code. |

## Helpers

| Class | Purpose |
| --- | --- |
| `PathUtil` | Path node type helpers: `getDanger(type)`, `getAiPathNodeType(state, level, pos)`. |
| `EntityUtil` | `summon(...)`, `lightening(...)`, `item(...)` spawn helpers. |
| `IIntermittentEntity` | Entity that plays intermittent animations. |
