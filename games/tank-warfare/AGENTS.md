# Tank Warfare contributor guide
Build upon the existing game rather than recreating it. Read root AGENTS.md.
- Keep DOM-free deterministic world data and vehicle state separate from Three.js presentation.
- World units are metres, Y up, +Z vehicle forward. Simulation fixed step 60 Hz; renderer frame rate independent. Keep collision probes and world bounds authoritative.
- Use original or properly licensed assets. Batch repeated scenery; avoid per-frame world scans, unbounded particles and per-object foliage updates.
- Pin Three.js imports; preserve WebGPU initialization and WebGL 2 fallback. Keep quality options and error screen functional. Network needed for CDN dependency; no offline promise.
- No combat in initial free roam. Future gameplay must use separate modules, not landscape or renderer code.
- Run node tests/test-tank-warfare.cjs and node core/check.cjs; manually smoke-test both renderers, keyboard/touch, reset, pause, camera and collision. Measure FPS on actual hardware.

## Environment ownership
- `src/environment/vegetation-config.mjs`: style and quality budgets; `grass-data.mjs`: pure deterministic scatter/selection; `grass-geometry.mjs`: shared blade templates; `grass-material.mjs`: TSL wind/fade and static fallback; `grass-field.mjs`: cell lifecycle and instance buffers. Keep all placement stable across quality changes. Maintain identity transforms for grass patch meshes (shader uses world-aligned local positions). `trees.mjs` owns trees; `geometry.mjs` owns generic batching/geometry assembly; `terrain-detail.mjs` owns meadow macro coverage. `vegetation.mjs` is the landscape-facing facade.
- Do not alter the approved road material/mesh when tuning grass. Do not update per-instance matrices every frame for wind. Preserve prefetch margin, bounded pool, shared quality config and static fallback. Run `node tests/test-tank-warfare-grass.cjs` in addition to existing checks.
