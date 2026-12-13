# GPT Starfall v0.1.0

Standalone browser-based planetary conquest foundation, inspired by the Perchance [Starfall — Alien Conquest](../imperium-offline.html) game. Play [here](index.html) through a static HTTP server or Ben's Arcade. No external runtime dependencies or build step.

## Current build

Main menu with version notes, seed entry/random seed, Verdant or Xenon theme, and 60/100/160 territory presets. Fixed-seed Test World. Native Canvas 2D heightfield relief, irregular Voronoi territories, six original faction identities, political and terrain views, names, minimap and sector inspection (owner, terrain, area, coastal access, neighbours). Drag/wheel or touch pinch, keyboard pan/zoom, fit and territory dropdown. The renderer caches the static terrain raster and redraws only when requested.

This is a map exploration prototype, not a finished conquest campaign. Terrain appearance is provisional; actual 3D projection, world forge detail, local battles, turns, economy, diplomacy, AI, armies and persistent saves are not implemented. A seed recreates the map, not a saved campaign.

## Source layout

| Path | Responsibility |
| --- | --- |
| index.html | Standalone shell and ordered scripts |
| app.js | View lifecycle and composition |
| data/config.js | Version, generation presets, faction and theme definitions |
| core/random.js | Deterministic hash, RNG and value noise |
| world/generator.js | Elevation, sector grid, faction regions and adjacency |
| world/session.js | Selection and authoritative neighbor lookup |
| rendering/camera.js | Coordinate transforms and bounded navigation |
| rendering/map-renderer.js | Cached terrain/political raster, labels, selection, minimap |
| input/map-input.js | Desktop/touch camera gestures |
| ui/interface.js | Main menu, inspector and legend bindings |
| ui/style.css | Shared game appearance and responsive layout |

Regression: node tests/test-gpt-starfall.cjs from the repository root. Full repository check: node core/check.cjs. See [AGENTS.md](AGENTS.md) and [ROADMAP.md](ROADMAP.md).
