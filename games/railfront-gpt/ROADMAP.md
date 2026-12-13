# Railfront GPT — Main expansion plan
- RAIL-01 — Stationary cab and world foundation: initial implementation (hardware/browser validation pending). Deterministic terrain, track, chunk streaming, three LODs and mouse look. v0.1.1 adds a start/loading/menu lifecycle, version history, worker-driven rendering, LOD hysteresis and track depth/terrain fixes. v0.2.0 adds a naturalistic material, vegetation, cabin and lighting pass; hardware and visual checks remain separate.
- RAIL-02 — Railway geometry: route segments, curves, grades, track profiles, terrain grading and validation. Preserve stable route IDs and metric distance sampling.
- RAIL-03 — Train motion: fixed-step speed, traction, braking and route following, with actual controls and instrumentation driven by simulation state.
- RAIL-04 — Camera modes: cab, external orbit, chase and trackside, shared camera registry and input routing.
- RAIL-05 — World content: countryside scenery, stations, signals, crossings and terrain materials using deterministic data-driven placement.
- RAIL-06 — Scale and performance: measure hardware frame times, streaming while moving, LOD hysteresis, geometry/index batching and long-distance terrain visibility. Tune against reproducible runs before asserting 60 FPS.
