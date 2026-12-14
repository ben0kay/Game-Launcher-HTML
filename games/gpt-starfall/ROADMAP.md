# GPT Starfall — development roadmap

Build on the existing game; follow [AGENTS.md](AGENTS.md). Keep phase IDs stable and separate the map appearance from campaign simulation.

| Phase | Scope | Status |
| --- | --- | --- |
| STAR-01 | Standalone main menu, seeded world generation, faction territory data, selection and map camera | Implemented in v0.1.0; browser validation pending |
| STAR-02 | Angled 3D heightfield, snow-capped ranges, Xenon palette, inland lakes, ravines, depth-tested picking and faction borders | Implemented foundation in v0.2.1; configurable rivers and browser/visual validation pending |
| STAR-02B | Original-inspired proportions (34.4° camera, 24-unit relief), broader mountain profiles, restricted snow coverage, original-style Xenon palette and coastal water, surface interpolation | Implemented in v0.2.1; visual parity not verified |
| STAR-02C | Sharper cached raster, world-space material detail, refined coastal shading, seeded depth-tested pine groves | Implemented in v0.2.2; browser visual and performance verification pending |
| STAR-02D | Continental-scale relief with distributed mountain chains, more enclosed lakes, broader lowlands and smaller pine scenery | Implemented in v0.2.3; generation v4, focused checks passed, browser validation pending |
| STAR-03 | Expand world forge presets, generation diagnostics and topology validation | Proposed |
| STAR-04 | Versioned campaign state, save/load and turn/economy foundation | Proposed |
| STAR-05 | Armies, movement and faction orders on the strategic adjacency graph | Proposed |
| STAR-06 | Terrain-linked tactical map foundation using the same world data | Proposed |

Later scope is provisional, not implemented; approve and refine each phase before expanding it.
