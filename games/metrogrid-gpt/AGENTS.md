# AGENTS.md — Metrogrid GPT
Scope: this standalone game. Read the [root guide](../../AGENTS.md), [Arcade standard](../../docs/standards/arcade.md), [runtime](../../docs/standards/runtime.md), [delivery](../../docs/standards/delivery.md), README.md and ROADMAP.md before implementing.
Build upon the existing game rather than recreating it. Preserve working gameplay, stable IDs, compact UI and the angled city view.

## Architecture
- Split cohesive responsibilities into small files; do not build monolithic app, simulation or renderer modules. Reuse foundations before adding a new one.
- core/ owns map constants and immutable data-driven category/road definitions. Add road types through stable IDs, lane counts, lane widths, shoulders, sidewalks and speeds; never branch shared gameplay on a specific road ID.
- world/ owns authoritative metric-space topology. Grid nodes use stable integer coordinate IDs; undirected elementary edges connect adjacent grid nodes and reference a road type. Road geometry, directed travel lanes and junction movements must be derived from topology, never Canvas pixels. Preserve intersection connectivity, reject duplicates and validate before committing edits.
- rendering/ owns projection, culling, drawing and visual quality. Input/ owns pointer/keyboard lifecycle; ui/ owns menu, toolbar and HUD; content/ owns releases. app.js is composition and lifecycle only. Add simulation/ and persistence/ when needed, separate from rendering; version saved schemas and migrations.
- Keep classic ordered scripts and a thin HTML shell; no runtime CDN or mandatory backend/bundler. Do not couple to the separate Creation Studio City Generator.

## Performance and verification
- Target 60 FPS on typical desktop hardware; measure before claiming it. Use invalidation rendering, bounded pixel count, visible-region queries, batched paths; avoid full-world traversal each frame, unbounded allocations, dynamic shadows and unnecessary effects.
- Future traffic must use a separate fixed-step, staggerable simulation and directed lane graph with bounded route queries, spatial indexing, pooling and independent optional visual density/LOD. Rendering must never alter simulation results. Do not add vehicles or background simulation until requested.
- Add focused regressions. Run node tests/test-metrogrid.cjs and node core/check.cjs; inspect actual browser controls, road preview, intersections, resizing, focus loss and frame times. Report what ran and what did not.
- Prepend one unique release entry, update changed asset versions, README, ROADMAP, Arcade catalogue sources (regenerate bundle), and Nexus What's New; commit against latest main without force. Verify CI and deployment separately.

## Incremental navigation and rendering contract
- Road edits must validate only proposed segments, mutate only affected edges/nodes, update only touched occupied chunks, and emit a transaction change set. No-op and rejected edits must leave all revisions unchanged. Do not rebuild a whole-map navigation grid, connected-component map, lane graph or all vehicle routes on ordinary edits. Future lane consumers must apply change sets to affected junctions/lanes, queue bounded dependent work and keep unrelated routes valid. Deletion may require targeted reachability repairs; measure and budget them rather than hiding a synchronous global scan.
- Road geometry cache is per occupied chunk/revision; camera movement may repaint visible cached paths but must not rebuild unchanged paths. Placement preview uses a separate canvas and must not redraw the world or mutate topology. Keep rendering free of navigation validation; RoadTool owns cached preview validation. Preserve idle/hidden rendering suspension and the bounded two-layer pixel budget.
- Regression tests must cover unchanged remote node/edge/chunk identity, no-op revisions, local work on large networks, preview isolation and chunk-boundary visibility.
