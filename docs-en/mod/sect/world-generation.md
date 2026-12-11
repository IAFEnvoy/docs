---
title: How the realm generates
description: How the Cultivation Realm places continents, draws domains, and builds settlements and roads.
sidebar_position: 4
---

The Cultivation Realm uses the world seed and [generator settings](./datapacks.md) to plan geography before Minecraft generates individual chunks. Exploring from a different direction gives the same geography for the same seed and settings.

## Continents and domains

The generator places continent centers with a minimum separation and assigns each position to the nearest center's Voronoi plate. It shapes coastlines from overlapping landforms and noise, places offshore islands, and builds the main mountain ridge and smaller ranges inland.

To draw domains, the generator first spreads starting points across the mainland. Each domain grows from its starting point, with extra cost for crossing high ridges. The generator then traces drainage from high ground toward lower terrain and accumulates runoff into rivers and tributaries. A second pass takes those rivers into account, which helps put domain boundaries along rivers and mountain ridges.

## Settlements and roads

Candidate sect sites are checked against the biome, terrain, and other structures. Small and medium sects use jigsaw templates to connect courtyards and buildings. Large and enormous sects plan a main route and adjoining districts, then generate each district with its own chunks. County towns favor the land around sect clusters, where they can connect to the road network.

County routes first seek a corridor between towns. Each section then fits its road surface to the terrain and joins the actual gate approaches. The planner can use switchbacks on steep slopes, bridges across rivers and steep dry ravines, or ferry docks across wider waterways. The [Continent Chart](./navigation.md) distinguishes predicted routes from surveyed sections.

[Detailed generation design](https://github.com/IAFEnvoy/Sect-Structure/blob/master/docs/cultivation-generation.md).
