# GPT Starfall — development roadmap

Build on the existing game; follow [AGENTS.md](AGENTS.md). Keep phase IDs stable and separate the map appearance from campaign simulation.

| Phase | Scope | Status |
| --- | --- | --- |
| STAR-01 | Standalone main menu, seeded world generation, faction territory data, selection and map camera | Implemented in v0.1.0; browser validation pending |
| STAR-02 | Refine coastline, elevation, terrain materials, rivers/lakes and territory border visuals; evaluate real 3D renderer against the shared heightfield | Proposed |
| STAR-03 | Expand world forge presets, generation diagnostics and topology validation | Proposed |
| STAR-04 | Versioned campaign state, save/load and turn/economy foundation | Proposed |
| STAR-05 | Armies, movement and faction orders on the strategic adjacency graph | Proposed |
| STAR-06 | Terrain-linked tactical map foundation using the same world data | Proposed |

Later scope is provisional, not implemented; approve and refine each phase before expanding it.
