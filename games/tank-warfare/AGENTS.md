# Tank Warfare contributor guide
Build upon the existing game rather than recreating it. Read root AGENTS.md.
- Keep DOM-free deterministic world data and vehicle state separate from Three.js presentation.
- World units are metres, Y up, +Z vehicle forward. Simulation fixed step 60 Hz; renderer frame rate independent. Keep collision probes and world bounds authoritative.
- Use original or properly licensed assets. Batch repeated scenery; avoid per-frame world scans, unbounded particles and per-object foliage updates.
- Pin Three.js imports; preserve WebGPU initialization and WebGL 2 fallback. Keep quality options and error screen functional. Network needed for CDN dependency; no offline promise.
- Team field test includes roaming AI and player visual arcade firing only; no AI firing, damage or scoring yet. Future gameplay must use separate modules, not landscape or renderer code.
- Run node tests/test-tank-warfare.cjs and node core/check.cjs; manually smoke-test both renderers, keyboard/touch, reset, pause, camera and collision. Measure FPS on actual hardware.

## Environment ownership
- `src/environment/vegetation-config.mjs`: style and quality budgets; `grass-data.mjs`: pure deterministic scatter/selection; `grass-geometry.mjs`: shared blade templates; `grass-material.mjs`: TSL wind/fade and static fallback; `grass-field.mjs`: cell lifecycle and instance buffers. Keep all placement stable across quality changes. Maintain identity transforms for grass patch meshes (shader uses world-aligned local positions). `trees.mjs` owns trees; `geometry.mjs` owns generic batching/geometry assembly; `terrain-detail.mjs` owns meadow macro coverage. `vegetation.mjs` is the landscape-facing facade.
- Do not alter the approved road material/mesh when tuning grass. Do not update per-instance matrices every frame for wind. Preserve prefetch margin, bounded pool, shared quality config and static fallback. Run `node tests/test-tank-warfare-grass.cjs` in addition to existing checks.

## Lighting and soft vegetation
- `src/rendering/lighting.mjs` owns sun direction, shadow camera and lighting quality; `cinematic.mjs` owns optional post-processing and direct-render fallback. Keep pinned r180 imports consistent; never make optional effects a startup dependency without fallback. `environment/habitat.mjs` owns continuous world-space vegetation density. `woody-geometry.mjs` owns shared bark/leaf materials and branch/card helpers; `shrubs.mjs` owns visual shrub templates; `shrub-data.mjs` owns stable IDs, soft spatial query and deterministic group placement. Keep shrubs out of the hard collision index, and preserve `querySoftVegetation` as the future interaction hook. Run `node tests/test-tank-warfare-environment.cjs`.

- `rendering/graphics-settings.mjs` owns coalesced frame-boundary quality/bloom requests and single drawing-buffer resizing. Keep native input controls interactive; do not prime the grass pool on quality changes (reserve synchronous priming for startup/reset). Verify the checkbox, keyboard activation, and Low → High → Low transitions on both renderer backends.

## Vehicle and map ownership
- `vehicle/model.mjs` owns cached shared model geometry/materials and articulation groups; `tank.mjs` owns transforms, tracks and view articulation. `vehicle/aim-state.mjs` is renderer-independent traverse, cooldown, recoil and bounded heightfield trace; `aim-view.mjs` owns cursor projection and range HUD; `shot-effects.mjs` owns a single bounded flash/smoke/dust/tracer pool. Do not allocate GPU assets per shot or duplicate shared meshes per vehicle. Preserve independent hull movement and turret aim.
- Map dimensions come from WORLD; keep terrain tiles, road, minimap, shrubs and grass bounds derived from it. Near/far grass pools remain bounded at 81/225 slots regardless of map area. Validate `node tests/test-tank-warfare-aim.cjs` with existing tests. For future team battles measure 10/25/50/100 vehicles; no 60 FPS claim without a browser benchmark.

- `rendering/camera-response.mjs` owns bounded cursor camera offsets; `vehicle/track-path.mjs` owns pure distance-based per-vehicle track sampling; `tread-marks.mjs` owns the shared bounded stamp mesh, and `vehicle-audio.mjs` owns lazy browser audio and its lifecycle. Keep terrain marks independent of physics, stop/mute audio when paused or hidden, and do not allocate render resources per shot. Run `node tests/test-tank-warfare-presentation.cjs`.

- `vehicle/dispersion.mjs` owns arcade accuracy state and HUD scale. `environment/meadow-pattern.mjs` owns continuous world-space field variation; use separate UV channels for warped detail and unwarped macro coverage. Concealment eligibility is data only; keep bushes out of hard collision. Renderer counters count submitted triangles across render passes; do not traverse the scene to estimate them. Run `node tests/test-tank-warfare-meadow.cjs`.

## Team field-test ownership
- `environment/building-data.mjs` owns deterministic site selection, footprints and team spawn definitions; `buildings.mjs` owns shared rural meshes. Reserve footprints and spawn clearances before placing vegetation. `teams/team-state.mjs` owns fixed-rate roaming and dynamic collision; `team-render.mjs` owns instanced AI presentation and interpolated terrain pose. Player stays at 60 Hz; AI moves at 20 Hz with staggered decisions. Keep player and AI counts within a shared roster. Do not instantiate full detailed tank views for all AI by default. Screen-edge rotation belongs to `rendering/camera-response.mjs`. Run `node tests/test-tank-warfare-teams.cjs`.
