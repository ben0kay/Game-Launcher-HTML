# GPT Starfall — development roadmap

Build on the existing game; follow [AGENTS.md](AGENTS.md). Keep phase IDs stable and separate the map appearance from campaign simulation.

| Phase | Scope | Status |
| --- | --- | --- |
| STAR-01 | Standalone main menu, seeded world generation, faction territory data, selection and map camera | Implemented in v0.1.0; browser validation pending |
| STAR-02 | Angled 3D heightfield, snow-capped ranges, Xenon palette, inland lakes, ravines, depth-tested picking and faction borders | Implemented foundation in v0.2.0; browser/visual validation and configurable rivers pending |
| STAR-03 | Expand world forge presets, generation diagnostics and topology validation | Proposed |
| STAR-04 | Versioned campaign state, save/load and turn/economy foundation | Proposed |
| STAR-05 | Armies, movement and faction orders on the strategic adjacency graph | Proposed |
| STAR-06 | Terrain-linked tactical map foundation using the same world data | Proposed |

Later scope is provisional, not implemented; approve and refine each phase before expanding it.
