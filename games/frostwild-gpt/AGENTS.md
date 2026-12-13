# AGENTS.md — Frostwild GPT
Scope: this standalone game only. Read the [repository guide](../../AGENTS.md), [Arcade standard](../../docs/standards/arcade.md), [runtime standard](../../docs/standards/runtime.md), and [delivery standard](../../docs/standards/delivery.md). Read README.md and ROADMAP.md before implementing.

Build upon the existing game rather than recreating it. Preserve the first-person visual identity, deterministic world, arrow/WASD controls, default inverted vertical look, desktop-only mouse/keyboard support, stable URLs and working features.

## Architecture
- Keep one cohesive responsibility per file. Split growing systems by purpose, not arbitrary line counts. Avoid giant app/model/renderer files, minified source, duplicate logic, circular dependencies and speculative empty layers.
- core/ owns shared configuration and pure utilities; world/ owns terrain, deterministic object placement and spatial collision; simulation/ owns authoritative player/gameplay rules. Use stable IDs and data-driven registries for future assets, items, enemies and quests. Do not hardcode content-specific behavior in shared systems.
- rendering/ owns geometry, materials/shaders, camera projection, culling, GPU resource lifecycle and presentation. Derive visuals from world data; never put gameplay or collision decisions in rendering. Use the same heightfield triangles for ground contact and visuals. Cull conservatively, including animated bounds; visibility must never change simulation.
- input/ owns desktop pointer and keyboard lifecycle; ui/ owns menu/HUD/style; content/ owns release records. app.js is the composition root and frame lifecycle only. Keep HTML thin, classic scripts explicitly ordered, no runtime CDN or mandatory build/backend. Add persistence/ only when needed, with versioned migrations.
- Prefer reusable systems before adding new ones. Keep deterministic placement separate from visual randomness and future gameplay RNG.

## Performance and verification
- Target 60 FPS on desktop where practical; measure before claiming it. Batch static geometry, upload only on initialization or invalidation, reuse camera vectors, bound memory/resolution, avoid full-world per-frame traversal/allocations, stop rendering while paused/hidden unless invalidated. Keep GPU wind and visual effects independent of gameplay.
- Handle WebGL failure/context restoration, pointer-lock denial, focus loss, resize and desktop input cancellation. Preserve explicit quality choices and inverted Y default.
- Add focused tests for every changed foundation. Run node tests/test-frostwild.cjs, node core/check.cjs and the scoped browser smoke test when available. Compare warmed device captures; software WebGL is correctness evidence, not hardware FPS evidence. Never claim visual parity without inspecting the game.

## Release discipline
- Prepend one unique version/date/title/notes entry in content/releases.js for each intentional game change; keep history, update changed script/style query versions, README/ROADMAP and Arcade source catalogue timestamp (regenerate catalogue), plus one Nexus What's New entry.
- Read latest main, preserve concurrent work, use non-force commits; verify pushed commit, CI and deployment separately. Report failures and incomplete checks honestly.

## Open-world contract
- Generation version 3 (alpine terrain; no existing saves, surviving placement IDs unchanged): 2048 × 2048 m, 32 m chunks. Stable object IDs derive from global coordinates, never streaming order or LOD. Do not change generation without compatibility review.
- world/grid.js, world/placements.js and world/locations.js own authoritative data. Location/settlement definitions and exclusion radii are independent of render residency. Never generate full-world geometry or collision arrays. Future settlement simulation and persistence need separate lifecycles.
- rendering/stream.js owns the 121-chunk window, one in-flight request, one upload per tick, eviction and LOD hysteresis. Worker/fallback share the builder; keep old meshes until replacements upload, reject stale replies, release GPU buffers and respect 64 MiB mesh budget.
- LOD is visual only. Preserve anchors, identity and collision across levels. Terrain uses shared 2 m triangle grid across seams.
- Map uses sampled world data, not 3D meshes. Map pauses active simulation. Desktop-only is an explicit constraint: no mobile GPU initialization or touch gameplay. Touch laptops with mouse/trackpad remain eligible.
