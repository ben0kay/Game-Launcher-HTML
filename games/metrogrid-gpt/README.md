# Metrogrid GPT — v0.1.0
A lightweight browser city-road sandbox. Start/resume a flat 2.048 km square map, select Roads > Two-lane road, click a start and end grid point, then continue from the endpoint. Escape or right-click cancels the current start; cancel again to deselect. Arrow keys pan, mouse wheel zooms around the cursor, drag while in Pan mode or right/middle drag in road mode. Zoom buttons and tap placement are available. The session survives returning to the menu but not page reload.

## Foundation
- 128 × 128 cells, 16 m spacing; straight orthogonal road placement, dominant-axis snapping. Every crossed grid node is connected, including T and four-way intersections. Existing same-type segments are reused; completely duplicate roads are rejected. No curves, demolition, grade separation, lane routing, vehicles, buildings, economy or persistence yet.
- Road types specify stable ID, two directional lane counts, lane widths, shoulders, sidewalks, speed, and presentation metadata. Renderer uses a fixed angled affine projection; topology is independent of visuals.
- Canvas 2D avoids WebGL scene/object overhead. Frame requests only during movement or dirty state, viewport-bound grid/road query, batched surfaces, capped pixel resolution. This is an optimization design, not a measured FPS guarantee.
- See [AGENTS.md](AGENTS.md) and [ROADMAP.md](ROADMAP.md). Run node tests/test-metrogrid.cjs from Nexus root.
