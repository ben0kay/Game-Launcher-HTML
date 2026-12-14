# GPT Starfall v0.2.3

Standalone browser-based planetary conquest foundation, inspired by the Perchance [Starfall — Alien Conquest](../imperium-offline.html) game. Play [here](index.html) through a static HTTP server or Ben's Arcade. No external runtime dependencies or build step.

## Current build

Main menu with version notes, seed entry/random seed, Verdant or Xenon theme, and 60/100/160 territory presets. Fixed-seed Test World. Orthographic 34.4-degree 3D triangulated heightfield, with a continental height scale of 18, snow-capped ranges, inland lakes, ravines and shaded teal moss, muted lavender and blue-gray rock, with brighter coastal waters, irregular Voronoi territories, six original faction identities, political and terrain views, names, minimap and sector inspection (owner, terrain, area, coastal access, neighbours). Drag/wheel or touch pinch, keyboard pan/zoom, fit and territory dropdown. The CPU depth-rasterized mesh caches the terrain image and visible world-cell IDs; pan/zoom composites the cached image without remeshing. STAR-02B follows the original Perchance 300:4800 height-to-world ratio, with wider relief, thinner political tint, world-space interpolated albedo and ocean edge blending. It does not port the original Three.js renderer. Xenon is the default. STAR-02C adds 6x default / 8x wide-screen raster quality, world-space fine material detail, narrower coastal shallows, and seeded moisture/slope/elevation-filtered miniature pines with depth-tested faceted canopy geometry. Forests are visual-only, baked once per world and composited beneath territory borders; generation version 3 and picking remain unchanged. This remains a cached CPU renderer, not the original GPU renderer. STAR-02D preserves the continental silhouette while decoupling coastal falloff from inland altitude. Up to 28 independently distributed mountain systems use narrow, bounded, max-blended peak stamps rather than additive broad massifs. Up to eight additional deliberately carved inland basins are placed after relief with enclosed shore buffers. Pine height is approximately halved, density increased within a 6,000-tree budget, and projected relief reduced by 25%. Terrain remains deterministic; the v4 generation changes inland geography and sector boundaries for existing seeds.

This is a map exploration prototype, not a finished conquest campaign. Terrain appearance remains subject to visual tuning. Fixed-angle projection is implemented; free orbit, GPU rendering, configurable rivers, world forge detail, local battles, turns, economy, diplomacy, AI, armies and persistent saves are not implemented. Generation version 4 changes inland geography for old seeds while preserving the established ocean coastline; no campaign saves exist yet. A seed recreates the map, not a saved campaign.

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
| rendering/vegetation.js | Independent seeded grove distribution and depth-tested pine geometry |
| rendering/map-renderer.js | Cached map compositing, labels, selection and minimap |
| input/map-input.js | Desktop/touch camera gestures |
| ui/interface.js | Main menu, inspector and legend bindings |
| ui/style.css | Shared game appearance and responsive layout |

Regression: node tests/test-gpt-starfall.cjs from the repository root. Full repository check: node core/check.cjs. See [AGENTS.md](AGENTS.md) and [ROADMAP.md](ROADMAP.md).
