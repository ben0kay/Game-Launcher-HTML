# Metrogrid GPT development roadmap
Build upon the existing game rather than recreating it.
- **METRO-01 — Core road sandbox:** initial implementation and incremental audit; browser verification pending: menu, angled camera, keyboard pan, wheel zoom, grid network, catalogue-driven two-lane road and bottom construction toolbar.
- **METRO-01A — Performance audit:** occupied 16-cell chunks, local transaction change sets, per-chunk geometry cache, overlay-only preview and camera/input scheduling fixes. No global navigation rebuild on construction.
- **METRO-02 — Road editing:** demolition, undo, explicit junctions, curves and additional data-driven road types.
- **METRO-03 — Directed lane graph:** lane connectors, turn restrictions, pathfinding and validation; consume local topology change sets and update affected junctions only, without global rebuilds. No live vehicles required.
- **METRO-04 — Traffic sandbox:** optional vehicles, fixed-step updates, car-following, queues, congestion and bounded routing.
- **METRO-05 — Traffic management:** stop/yield rules, traffic signals, priorities, lane policies and diagnostics.
- **METRO-06 — City foundations:** zoning, buildings, destinations, trip demand and save/load with versioning.
- **METRO-07 — Scale and optimization:** spatial partitions, LOD, pooling, simulation profiling and reproducible stress tests.
