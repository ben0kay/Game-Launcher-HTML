# GPT Starfall v0.2.0

Standalone browser-based planetary conquest foundation, inspired by the Perchance [Starfall — Alien Conquest](../imperium-offline.html) game. Play [here](index.html) through a static HTTP server or Ben's Arcade. No external runtime dependencies or build step.

## Current build

Main menu with version notes, seed entry/random seed, Verdant or Xenon theme, and 60/100/160 territory presets. Fixed-seed Test World. Orthographic 42-degree 3D triangulated heightfield, snow-capped ranges, inland lakes, ravines and shaded dark green/purple Xenon terrain, irregular Voronoi territories, six original faction identities, political and terrain views, names, minimap and sector inspection (owner, terrain, area, coastal access, neighbours). Drag/wheel or touch pinch, keyboard pan/zoom, fit and territory dropdown. The CPU depth-rasterized mesh caches the terrain image and visible world-cell IDs; pan/zoom composites the cached image without remeshing. Xenon is the default.

This is a map exploration prototype, not a finished conquest campaign. Terrain appearance remains subject to visual tuning. Fixed-angle projection is implemented; free orbit, GPU rendering, configurable rivers, world forge detail, local battles, turns, economy, diplomacy, AI, armies and persistent saves are not implemented. Generation version 2 changes geography for old seeds; no campaign saves exist yet. A seed recreates the map, not a saved campaign.

## Source layout

| Path | Responsibility |
| --- | --- |
| index.html | Standalone shell and ordered scripts |
| app.js | View lifecycle and composition |
| data/config.js | Version, generation presets, faction and theme definitions |
| core/random.js | Deterministic hash, RNG and value noise |
| world/terrain.js | Seeded relief, biome fields, lakes, ravines and sea/lake flood classification |
| world/generator.js | Sector grid, faction regions and adjacency using authoritative terrain |
| world/session.js | Selection and authoritative neighbor lookup |
| rendering/camera.js | Coordinate transforms and bounded navigation |
| rendering/terrain-mesh.js | Fixed orthographic projection, mesh depth rasterization, source-cell picking |
| rendering/terrain-style.js | Terrain materials, snow, lighting and faction palette |
| rendering/map-renderer.js | Cached map compositing, labels, selection and minimap |
| input/map-input.js | Desktop/touch camera gestures |
| ui/interface.js | Main menu, inspector and legend bindings |
| ui/style.css | Shared game appearance and responsive layout |

Regression: node tests/test-gpt-starfall.cjs from the repository root. Full repository check: node core/check.cjs. See [AGENTS.md](AGENTS.md) and [ROADMAP.md](ROADMAP.md).
